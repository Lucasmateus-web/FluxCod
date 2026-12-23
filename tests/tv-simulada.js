/* TV LG de mentira: servico SSAP em 127.0.0.1:3000 com pareamento e a ponte Luna. */
const {Server}=require('ws');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==','base64');
exports.start=(opt={})=>{const st={log:[],vol:12,muted:false,key:'k'+Math.random(),prompts:0,opt};
const http=require('http').createServer((q,r)=>{if(q.url.includes('quebrado')){r.statusCode=404;return r.end()}r.setHeader('content-type','image/png');r.end(png)});
const wss=new Server({server:http});
const apps=['netflix:Netflix','youtube.leanback.v4:YouTube','com.webos.app.browser:Navegador','com.fluxcode.tv:FluxCode','com.webos.app.hdmi1:HDMI 1','app.xss:<img src=x onerror=window.XSS=1>','app.quebrado:Sem ícone'].concat([...Array(18)].map((_,i)=>`app.n${i}:Aplicativo de nome bem comprido ${i+1}`));
wss.on('connection',s=>{let ok=false;const say=(id,type,payload,error)=>s.send(JSON.stringify({id,type,payload,error}));
s.on('message',d=>{const m=JSON.parse(d);st.log.push(m);
if(m.type==='register'){const k=m.payload['client-key'];const go=()=>{ok=true;say(m.id,'registered',{'client-key':st.key})};if(k===st.key)return go();st.prompts++;say(m.id,'response',{pairingType:'PROMPT',returnValue:true});setTimeout(()=>opt.refuse?say(m.id,'error',{},'403 User denied access'):go(),opt.delay||500);return}
if(!ok)return say(m.id,'error',{},'401 not registered');const u=m.uri.replace('ssap://',''),R=p=>say(m.id,'response',Object.assign({returnValue:true},p));
const vol=()=>({volumeStatus:{volume:st.vol,muteStatus:st.muted}});
if(u.endsWith('listLaunchPoints'))R({launchPoints:apps.map(a=>{const i=a.indexOf(':');return{id:a.slice(0,i),title:a.slice(i+1),icon:`http://127.0.0.1:3000/resources/${a.includes('quebrado')?'quebrado':'x'}/icon.png`,iconColor:'#335566'}})});
else if(u==='tv/getExternalInputList')R({devices:[1,2,3].map(n=>({id:'HDMI_'+n,label:n===1?'Console':'HDMI '+n,appId:'com.webos.app.hdmi'+n,connected:n<3}))});
else if(u==='audio/getVolume')R(vol());else if(u==='audio/setVolume'){st.vol=m.payload.volume;R({})}else if(u==='audio/setMute'){st.muted=m.payload.mute;R({})}
else if(u==='tv/getChannelList')R({channelList:[...Array(200)].map((_,i)=>({channelId:'ch'+i,channelName:'Canal '+i,channelNumber:i+'.1'}))});
else R({})})});
return new Promise(r=>http.listen(3000,'127.0.0.1',()=>r(Object.assign(st,{stop:()=>new Promise(z=>{wss.clients.forEach(c=>c.terminate());http.close(z)})}))))};
/* Roda dentro da pagina */
exports.bridge=()=>{window.LUNA=[];window.PalmServiceBridge=function(){const b=this;b.call=(u,p)=>{p=JSON.parse(p);window.LUNA.push([u,p]);let r={returnValue:false,errorCode:-1,errorText:'Denied method call'};
if(u.endsWith('getSystemInfo'))r={returnValue:true,modelName:'OLED55TESTE',firmwareVersion:'03.40.10',sdkVersion:'7.3.0'};if(u.endsWith('getStatus'))r={returnValue:true,isInternetConnectionAvailable:true,wired:{state:'disconnected'},wifi:{state:'connected',ssid:'Casa'}};
if(u.endsWith('getAppLoadStatus'))r={returnValue:true,exist:/netflix|livetv|browser/.test(p.appId)};if(u.endsWith('/launch'))r=p.id==='app.n0'?{returnValue:false,errorCode:-101,errorText:'not found'}:{returnValue:true};setTimeout(()=>b.onservicecallback(JSON.stringify(r)),20)}}};
