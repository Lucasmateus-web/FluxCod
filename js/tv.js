/* Ponte com a TV. Tudo que a Home mostra vem daqui.
   1. Luna (API publica): modelo, rede, abrir apps, conferir se um app esta instalado.
   2. Servico de controle remoto da LG (SSAP, ws://127.0.0.1:3000): lista de apps, entradas, canais e volume.
      Exige que a pessoa aceite um pedido na tela da TV. A chave fica somente neste app. */
(function(F){'use strict';
var PORT='ws://127.0.0.1:3000',KS='fluxcode-chave',KC='fluxcode-tv',SELF='com.fluxcode.tv';
var T=F.tv={real:!!(window.PalmServiceBridge||window.WebOSServiceBridge),link:'off',apps:[],inputs:[],channels:[],channel:null,volume:null,muted:false,net:null,info:{},why:''};
var ws=null,seq=0,wait={},tries=0,timer=0,bridges=[],full=false;
function get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function changed(){clearTimeout(changed.t);changed.t=setTimeout(function(){if(F.ontv)F.ontv()},40)}
T.hasKey=function(){return!!get(KS)};
/* Luna */
function luna(uri,p,cb){var B=window.PalmServiceBridge||window.WebOSServiceBridge;if(!B){cb({returnValue:false,errorText:'fora da TV'});return}
 var b=new B();bridges.push(b);b.onservicecallback=function(m){var r;try{r=JSON.parse(m)}catch(e){r={returnValue:false,errorText:'resposta invalida'}}if(!p.subscribe){var i=bridges.indexOf(b);if(i>=0)bridges.splice(i,1)}cb(r)};
 try{b.call('luna://'+uri,JSON.stringify(p))}catch(e){cb({returnValue:false,errorText:String(e)})}return b}
/* Mesmo jeito de um WebSocket, mas feito pelo auxiliar do app (service/) */
function Aux(){var me=this;me.readyState=0;function end(){if(me.readyState<3){me.readyState=3;if(me.onclose)me.onclose()}}
 me.b=luna('com.fluxcode.tv.service/conectar',{subscribe:true},function(r){if(me.readyState>2)return;if(r.returnValue===false||r.evento==='fechado')return end();
  if(r.evento==='aberto'){me.readyState=1;me.onopen()}else if(r.evento==='mensagem'&&me.onmessage)me.onmessage({data:r.dados})});
 me.send=function(t){luna('com.fluxcode.tv.service/enviar',{dados:t},function(){})};
 me.close=function(){me.readyState=3;if(me.b&&me.b.cancel)me.b.cancel()}}
function icons(L){var i=0;(function go(){var x=L[i++];if(!x)return cache();if(!x.icon||x.icon.indexOf('data:')===0)return go();luna('com.fluxcode.tv.service/icone',{url:x.icon},function(r){if(r.returnValue!==false&&r.dados){x.icon=icon(r.dados);changed()}go()})})()}
/* Normalizacao */
var PAL=['#3d6f80','#4d5f8c','#6b5f86','#3f7a70','#7a6757','#566b7a','#80606c'];
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
function color(c,id){return/^#[0-9a-f]{6}$/i.test(c||'')?c:PAL[hash(id)%PAL.length]}
function icon(u){return/^(https?:\/\/(127\.0\.0\.1|localhost|\d+\.\d+\.\d+\.\d+)[:\/]|data:image\/)/.test(u||'')?u:''}
function mk(type,id,t,o){return Object.assign({type:type,id:String(id),t:String(t||id),scene:hash(String(id))%5,color:color(o.color,String(id)),icon:icon(o.icon),sub:(o.sub||'').replace(/^./,function(c){return c.toUpperCase()})},o.x||{})}
function isInput(id){return/\.(hdmi\d|externalinput|av\d|scart|component)/i.test(id)}
function cache(){put(KC,{apps:T.apps,inputs:T.inputs,channels:T.channels.slice(0,300)})}
function setApps(L){var seen={};T.apps=L.filter(function(a){return a&&a.id&&a.id.indexOf(SELF)!==0&&!isInput(a.id)&&!seen[a.id]&&(seen[a.id]=1)}).map(function(a){
  var s=/^com\.(webos|lge|palm)\./.test(a.id);return mk('app',a.id,a.title,{icon:icon(a.extraLargeIcon)||icon(a.mediumLargeIcon)||icon(a.largeIcon)||a.icon,color:a.iconColor||a.bgColor,sub:F.streaming.test(a.id)?'Streaming':s?'Da TV':'Aplicativo',x:{splash:[a.splashBackground,a.bgImage,(a.bgImages||[])[0],a.imageForRecents].map(icon).filter(Boolean),cat:F.streaming.test(a.id)?'s':s?'t':'o'}})});if(T.via==='aux')icons(T.apps);full=true;cache();changed()}
function setInputs(L){T.inputs=(L||[]).filter(function(d){return d&&(d.id||d.appId)}).map(function(d){var c=d.connected!==false&&d.connected!=='false',id=d.id||d.appId;
  return mk('input',id,d.label||d.deviceName||String(id).replace('_',' '),{icon:'',sub:(d.label&&d.id&&d.label!==String(d.id).replace('_',' ')?String(d.id).replace('_',' ')+', ':'')+(c?'conectada':'sem sinal'),x:{app:d.appId||'com.webos.app.'+String(id).toLowerCase().replace('_',''),on:c}})});cache();changed()}
function setChannels(L){T.channels=(L||[]).filter(function(c){return c&&c.channelId&&!c.Invisible}).map(function(c){return mk('channel',c.channelId,c.channelName||'Canal',{sub:'Canal '+(c.channelNumber||''),x:{num:String(c.channelNumber||'')}})});cache();changed()}
T.find=function(type,id){return({app:T.apps,input:T.inputs,channel:T.channels}[type]||[]).filter(function(x){return x.id===id})[0]||null};
/* SSAP */
function send(type,uri,p,cb){if(!ws||ws.readyState!==1){if(cb)cb({returnValue:false,errorText:'sem acesso'});return}var id='f'+(++seq);if(cb)wait[id]={cb:cb,keep:type==='subscribe'};ws.send(JSON.stringify({type:type,id:id,uri:uri,payload:p||{}}))}
function state(s,why){T.link=s;T.why=why||'';changed()}
function load(){
 send('request','ssap://com.webos.applicationManager/listLaunchPoints',{},function(r){if(r.launchPoints)setApps(r.launchPoints);else T.why='apps: '+(r.errorText||'recusado')});
 send('subscribe','ssap://tv/getExternalInputList',{},function(r){if(r.devices)setInputs(r.devices)});
 send('subscribe','ssap://audio/getVolume',{},function(r){var v=r.volumeStatus||r;if(typeof v.volume==='number'){T.volume=v.volume;T.muted=!!(v.muteStatus!==undefined?v.muteStatus:v.muted);changed()}});
 send('request','ssap://tv/getChannelList',{},function(r){if(r.channelList)setChannels(r.channelList)});
 send('subscribe','ssap://tv/getCurrentChannel',{},function(r){if(r.channelId){T.channel=r.channelId;changed()}});
}
T.via=get('fluxcode-via')||'ws';
T.connect=function(asked,again){
 if(ws&&ws.readyState<2)return;clearTimeout(timer);var key=get(KS),done=false,heard=false,s;if(!key&&!asked)return;
 state(key?'joining':'asking');
 try{s=ws=T.via==='aux'?new Aux():new WebSocket(PORT)}catch(e){state('fail','socket');return}
 var limit=setTimeout(function(){if(!done){end(key?'fail':'timeout')}},key?8000:90000),mute=setTimeout(function(){if(!heard)end('mudo')},7000);
 function end(why){if(done&&why!=='drop')return;clearTimeout(limit);clearTimeout(mute);if(ws===s)ws=null;wait={};try{s.onclose=null;s.close()}catch(e){}
  /* A TV nem respondeu: tenta uma vez pelo outro caminho */
  if(!heard&&!again&&T.real){T.via=T.via==='aux'?'ws':'aux';T.connect(asked,true);return}
  if(why==='refused'){state('refused');return}state('fail',why);
  if(get(KS)&&tries<3&&!document.hidden)timer=setTimeout(function(){T.connect()},[2000,5000,15000][tries++])}
 s.onopen=function(){var p={forcePairing:false,pairingType:'PROMPT',manifest:{manifestVersion:1,appVersion:'2.0',permissions:['READ_INSTALLED_APPS','LAUNCH','CONTROL_AUDIO','READ_INPUT_DEVICE_LIST','CONTROL_INPUT_TV','READ_TV_CHANNEL_LIST','READ_CURRENT_CHANNEL']}};if(key)p['client-key']=key;s.send(JSON.stringify({type:'register',id:'reg',payload:p}))};
 s.onmessage=function(e){var m;try{m=JSON.parse(e.data)}catch(x){return}heard=true;
  if(m.id==='reg'){if(m.type==='registered'){done=true;tries=0;put('fluxcode-via',T.via);clearTimeout(limit);if(m.payload&&m.payload['client-key'])put(KS,m.payload['client-key']);state('ok');load()}
   else if(m.type==='error'){if(key){try{localStorage.removeItem(KS)}catch(x){}key=null}end(/denied|reject|cancel|403/i.test(m.error||'')?'refused':String(m.error||'erro'))}
   else if(m.payload&&m.payload.pairingType==='PROMPT')state('asking');return}
  var w=wait[m.id];if(!w)return;if(!w.keep)delete wait[m.id];var r=m.payload||{};if(m.type==='error'){r=Object.assign({},r,{returnValue:false,errorText:m.error||r.errorText})}w.cb(r)};
 s.onerror=function(){};s.onclose=function(){if(done){done=false;end('drop')}else end('closed')};
};
/* Imagem da propria TV como dado, para o fundo do aplicativo */
T.image=function(u,cb){if(!u||u.indexOf('data:')===0)return cb(u||null);luna('com.fluxcode.tv.service/icone',{url:u},function(r){cb(r.returnValue!==false&&r.dados?r.dados:null)})};
/* Acoes */
T.open=function(x,cb){function ok(r){cb(r.returnValue!==false&&!r.errorText,r)}
 function viaLuna(id){luna('com.webos.applicationManager/launch',{id:id},function(r){if(r.returnValue!==false&&!r.errorCode)return cb(true,r);if(T.link==='ok')send('request','ssap://system.launcher/launch',{id:id},ok);else cb(false,r)})}
 if(x.type==='app')viaLuna(x.id);
 else if(x.type==='input'){if(T.link==='ok')send('request','ssap://tv/switchInput',{inputId:x.id},function(r){if(r.returnValue===false||r.errorText)viaLuna(x.app);else cb(true,r)});else viaLuna(x.app)}
 else send('request','ssap://tv/openChannel',{channelId:x.id},function(r){if(r.returnValue===false||r.errorText)return cb(false,r);viaLuna('com.webos.app.livetv')})};
T.setVolume=function(v){v=Math.max(0,Math.min(100,v));T.volume=v;T.muted=false;send('request','ssap://audio/setVolume',{volume:v});changed()};
T.mute=function(){T.muted=!T.muted;send('request','ssap://audio/setMute',{mute:T.muted});changed()};
/* Sem permissao de listar: mostra so o que a TV confirma como instalado */
function probe(){var got=[],left=F.catalog.length;F.catalog.forEach(function(c,i){luna('com.webos.applicationManager/getAppLoadStatus',{appId:c[0]},function(r){if(r.returnValue!==false&&r.exist)got.push([i,{id:c[0],title:c[1]}]);
  if(--left===0&&!full&&got.length){setApps(got.sort(function(a,b){return a[0]-b[0]}).map(function(g){return g[1]}));full=false}})})}
T.start=function(){
 if(window.FLUX_DEMO&&!T.real){window.FLUX_DEMO(T,{apps:setApps,inputs:setInputs,channels:setChannels});return}
 var c=get(KC);if(c){T.apps=(c.apps||[]).map(function(a){a.splash=a.splash||[];return a});T.inputs=c.inputs||[];T.channels=c.channels||[]}
 luna('com.webos.service.tv.systemproperty/getSystemInfo',{keys:['modelName','firmwareVersion','UHD','sdkVersion']},function(r){if(r.returnValue!==false){T.info=r;changed()}});
 luna('com.palm.connectionmanager/getStatus',{subscribe:true},function(r){if(r.returnValue===false)return;var w=r.wifi||{},e=r.wired||{};T.net=e.state==='connected'?'Cabo':w.state==='connected'?(w.ssid||'Wi-Fi'):'Sem rede';T.online=!!r.isInternetConnectionAvailable;changed()});
 luna('com.webos.service.eim/getAllInputStatus',{subscribe:true},function(r){if(r.devices&&T.link!=='ok')setInputs(r.devices)});
 if(T.hasKey())T.connect();if(!T.apps.length)probe();changed();
 document.addEventListener('visibilitychange',function(){if(!document.hidden){if(F.returned)F.returned();if(T.hasKey()&&!ws){tries=0;T.connect()}}})};
})(window.Flux);
