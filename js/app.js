/* Montagem da Home, animacoes, acoes e entrada do controle remoto. */
(function(F){'use strict';
var $=function(i){return document.getElementById(i)},tv=$('tv'),ic=F.ic,at=F.at,esc=F.esc,T=F.tv,view='apps',tab='',X=0,sel=null,heroN=0,heroId='';
$('defs').innerHTML=Object.keys(F.icons).map(function(k){return'<symbol id="i-'+k+'" viewBox="0 0 24 24">'+F.icons[k]+'</symbol>'}).join('');
$('room').style.backgroundImage='url('+F.art('sala')+')';
F.back='hero-go';
function sb(k,i,t,a){return'<div class="f"'+at('side',k,a)+' aria-label="'+t+'"><b>'+ic(i)+'</b><span>'+t+'</span></div>'}
$('c1').innerHTML=sb('home','home','Início','home')+sb('pins','heart','Fixados','tab:p')+sb('apps','grid','Todos os apps','open:apps')+sb('vol','sound','Som e tela','open:vol');
$('c2').innerHTML=sb('set','gear','Configurações','open:set');
$('srch').innerHTML='<div class="f sb"'+at('srch',0,'open:busca')+'>'+ic('search')+'<span>Buscar na TV</span></div>';
function key(x){return x.type+':'+x.id}
function byKey(k){var i=k.indexOf(':');return T.find(k.slice(0,i),k.slice(i+1))}
function pins(){return F.S.pins?F.S.pins.map(byKey).filter(Boolean):T.apps.slice(0,8)}
function pinned(x){return pins().some(function(p){return key(p)===key(x)})}
function items(){if(view==='inputs')return T.inputs;if(view==='channels')return T.channels.slice(0,120);
 return tab==='p'?pins():T.apps.filter(function(a){return!tab||a.cat===tab})}
function html(id,h){var e=$(id);if(e._h!==h){e._h=h;e.innerHTML=h}}
F.draw=function(){var n=function(k,i,t,c){return'<div class="f ni '+(view===k?'sel':'')+'"'+at('nav',k,'view:'+k)+'>'+ic(i)+'<span>'+t+'</span>'+(c?'<div class="num">'+c+'</div>':'')+'</div>'},r=function(k,i,t,a){return'<div class="f ni"'+at('nav',k,a)+'>'+ic(i)+'<span class="el">'+esc(t)+'</span></div>'};
 html('nav',n('apps','grid','Aplicativos',T.apps.length)+n('inputs','plug','Entradas',T.inputs.length)+n('channels','tv','Canais',T.channels.length)+'<h2>Sua TV</h2>'+r('model','info',T.info.modelName||'Informações','tvinfo')+r('net','web',T.net||'Rede','tvinfo'));
 html('tabs',[['','Todos'],['s','Streaming'],['p','Fixados'],['t','Da TV']].map(function(t){return'<div class="f tb '+(view==='apps'&&tab===t[0]?'sel':'')+'"'+at('tabs',t[0]||'all','tab:'+t[0])+'>'+t[1]+'</div>'}).join('')+'<span></span><div class="f rnd"'+at('tabs','link','open:link')+' aria-label="Acesso à TV: '+F.linkName()+'">'+ic('tv')+'<em class="dot '+T.link+'"></em></div><div class="f me"'+at('tabs','vol','open:vol')+' aria-label="Volume">'+ic(T.muted?'mute':'sound')+'<span>'+(T.volume===null?'Som':T.muted?'Mudo':T.volume)+'</span></div>');
 var L=items();X=Math.min(X,Math.max(0,L.length-3));
 $('rt').textContent=view==='inputs'?'Entradas da TV':view==='channels'?'Canais sintonizados':{'':'Seus aplicativos',s:'Streaming',p:'Fixados',t:'Da TV'}[tab];
 html('rec',L.map(function(x,i){return'<div class="f pc'+(x.on===false?' off':'')+'" style="left:'+i*234+'px;--c:'+x.color+'"'+at('rec',key(x),F.run(x))+'><div class="in" style="animation-delay:'+Math.min(i,5)*55+'ms">'+F.icon(x)+'<span><b>'+esc(x.t)+'</b><small>'+esc(x.sub)+'</small></span></div></div>'}).join('')||'<p id="none">'+({inputs:'Nenhuma entrada informada pela TV.',channels:'Nenhum canal sintonizado nesta TV.'}[view]||(tab==='p'?'Nada fixado. Abra um aplicativo no destaque e escolha Fixar.':'Conecte à TV para ver seus aplicativos.'))+'</p>');slide(X);
 html('trend',T.inputs.length?T.inputs.slice().sort(function(a,b){return(b.on?1:0)-(a.on?1:0)}).slice(0,4).map(function(x){return F.row('trend',x)}).join(''):'<div class="f cw"'+at('trend','link','open:link')+'><div class="ico" style="background:var(--accent-2)">'+ic('plug')+'</div><span>Conectar à TV<small>Mostrar entradas</small></span><div class="go">'+ic('next')+'</div></div>');
 var rec=F.S.recent.map(function(r){var x=byKey(r.k);return x&&[x,r.at]}).filter(Boolean).slice(0,3);
 html('cont',rec.map(function(r){return F.row('cont',r[0],ago(r[1]))}).join('')||'<p class="hint">O que você abrir por aqui aparece nesta lista.</p>');
 var D=pins().slice(0,8);if(!D.length)html('dock','<div class="f app w"'+at('dock','link','open:link')+'>'+ic('plug')+'<span>Conectar à TV</span></div>');
 else html('dock',D.map(function(x){return'<div class="f app"'+at('dock',key(x),F.run(x))+'>'+F.icon(x)+'<span>'+esc(x.t)+'</span></div>'}).join(''));
 var w=D.length?D.length*150+18:308;$('dock').style.left=(1920-w)/2+'px';
 if(!sel||!byKey(key(sel)))sel=rec[0]?rec[0][0]:D[0]||T.apps[0]||null;else sel=byKey(key(sel));hero();
 [].forEach.call(tv.querySelectorAll('[data-z="side"]'),function(e){e.classList.toggle('sel',e.dataset.k===(view==='apps'&&tab==='p'?'side-pins':'side-home'))});
 F.refocus()};
function ago(t){var m=Math.round((Date.now()-t)/60000);return m<2?'Agora há pouco':m<60?'Há '+m+' min':m<1440?'Há '+Math.round(m/60)+' h':m<2880?'Ontem':'Há '+Math.round(m/1440)+' dias'}
function slide(n){X=n;$('rec').style.transform='translateX('+-n*234+'px)'}
function fresh(){var e=$('rec');e.classList.remove('fresh');void e.offsetWidth;e.classList.add('fresh')}
/* Destaque: acompanha o item em foco, com troca de cena em duas camadas */
function hero(){var x=sel,id=x?key(x):'vazio',p=x&&pinned(x);
 $('hb').querySelector('.pin span').textContent=p?'Desafixar':'Fixar';$('hb').querySelector('.p span').textContent=x?'Abrir':'Conectar à TV';
 if(id===heroId)return;heroId=id;var a=$('hero').querySelectorAll('i'),n=a[heroN^=1],o=a[heroN^1],t=$('ht'),h=$('hi');
 n.firstChild.style.backgroundImage='url('+F.art(x?x.scene:'mare')+')';n.classList.add('on');o.classList.remove('on');t.classList.add('out');h.classList.add('out');
 clearTimeout(hero.t);hero.t=setTimeout(function(){t.children[0].textContent=x?x.sub:'FluxCode';t.children[1].textContent=x?x.t:'Bem-vindo';
  t.children[2].textContent=x?(x.type==='input'?(x.on?'Um aparelho está ligado nesta entrada.':'Ligue um aparelho nesta entrada para ver a imagem.'):x.type==='channel'?'Assista agora na TV ao vivo.':'Instalado na sua TV e pronto para abrir.'):'Conecte uma vez para reunir aqui os aplicativos, entradas e canais da sua TV.';
  h.innerHTML=x?F.icon(x):'';t.classList.remove('out');h.classList.remove('out')},F.S.still?0:200)}
var selT;
F.onfocus=function(e){var z=e.dataset.z,r=e.getBoundingClientRect(),b=tv.getBoundingClientRect(),a=e.dataset.a;
 if(!F.S.still)$('room').style.transform='scale(1.05) translate('+(18-(r.left+r.width/2-b.left)/b.width*36)+'px,'+(12-(r.top+r.height/2-b.top)/b.height*24)+'px)';
 if(z==='apps'&&$('gg')){var i=F.list('apps').indexOf(e),row=Math.floor(i/6),y=Math.max(0,Math.min(row-1,Math.ceil(T.apps.length/6)-3))*200;F.gy=y;$('gg').style.transform='translateY('+-y+'px)'}
 if(!F.open){tv.classList.toggle('side',z==='side');if(z!=='side')F.back=F.key;
  if(z==='rec'){var j=F.list('rec').indexOf(e);if(j<X)slide(j);else if(j>X+2)slide(j-2)}
  clearTimeout(selT);if(a.indexOf('run:')===0)selT=setTimeout(function(){var x=byKey(a.slice(4));if(x){sel=x;hero()}},170)}
 if(F.onpan)F.onpan()};
F.toast=function(t){var e=$('toast');e.firstChild.textContent=t;e.classList.add('on');clearTimeout(F.toast.t);F.toast.t=setTimeout(function(){e.classList.remove('on')},2600)};
/* Abertura: o item cresce ate ocupar a tela e so entao a TV troca de app */
var busy=false,flyT;
function fly(e,x){var f=$('fly'),r=e.getBoundingClientRect(),b=tv.getBoundingClientRect(),k=b.width/1920;f.style.transition='none';f.style.background=x.color;f.style.transform='translate('+(r.left-b.left)/k+'px,'+(r.top-b.top)/k+'px) scale('+r.width/k/1920+','+r.height/k/1080+')';f.style.opacity=.2;
 $('flyi').innerHTML=F.icon(x)+'<span>'+esc(x.t)+'</span>';void f.offsetWidth;f.style.transition='';f.style.transform='none';f.style.opacity=1;tv.classList.add('fly')}
F.returned=function(){clearTimeout(flyT);busy=false;tv.classList.remove('fly');$('fly').style.opacity=0;F.draw()};
function launch(x,e){if(busy)return;busy=true;fly(e,x);clearTimeout(flyT);flyT=setTimeout(function(){
  if(!T.real){F.toast(x.t+' abre na sua TV. Aqui é só a prévia.');flyT=setTimeout(F.returned,900);remember(x);return}
  var before=F.S.recent;remember(x);
  T.open(x,function(ok,r){if(ok){flyT=setTimeout(F.returned,5000)}else{F.S.recent=before;F.apply();F.returned();F.toast((r&&r.errorCode===-101?'A TV não encontrou ':'A TV não permitiu abrir ')+x.t)}})},F.S.still?0:430)}
function remember(x){F.S.recent=[{k:key(x),at:Date.now()}].concat(F.S.recent.filter(function(r){return r.k!==key(x)})).slice(0,12);F.apply()}
function act(){var e=F.cur;if(!e)return;var a=e.dataset.a,i=a.indexOf(':'),c=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1),S=F.S;
 switch(c){
 case'open':F.show(v);break;case'close':S.asked=true;F.apply();F.close();break;case'tvinfo':F.show('set',2);break;
 case'home':view='apps';tab='';X=0;F.draw();F.jump(F.first('hero'));break;
 case'view':view=v;tab='';X=0;F.draw();fresh();break;
 case'tab':view='apps';tab=v;X=0;F.draw();fresh();if(e.dataset.z==='side')F.jump(F.first('rec')||F.first('hero'));break;
 case'run':var x=byKey(v);if(x)launch(x,e);break;
 case'go':if(sel)launch(sel,$('hero'));else F.show('link');break;
 case'pin':if(!sel)break;var P=pins().map(key),k=key(sel),on=P.indexOf(k)>=0;if(!on&&P.length>=8){F.toast('O dock tem 8 lugares. Desafixe um para trocar.');break}S.pins=on?P.filter(function(p){return p!==k}):P.concat(k);F.apply();F.draw();F.toast(sel.t+(on?' saiu do dock':' está no dock'));break;
 case'connect':S.asked=true;F.apply();T.connect(true);break;
 case'mute':T.mute();F.paint();break;
 case'tog':S[v]=!S[v];F.apply();F.paint();break;
 case'adj':if(v==='vol')break;var end={alpha:S.alpha===4,scale:S.scale===2,dim:S.dim===0}[v];F.adj(v,end?-4:1);break;
 case'cat':F.enterCat();break;case'key':F.type(v);break;case'del':F.type(null);break;
 case'reset':F.S=Object.assign({},F.defaults,{pins:S.pins,recent:S.recent,asked:S.asked});F.apply();F.paint();F.toast('Padrões restaurados');break}}
function goBack(){if(busy)return;if(F.open)return F.backIn();if(F.cur&&F.cur.dataset.z==='side')return F.jump(F.find(F.back)||F.first('hero'));
 if(F.key!=='hero-go')return F.jump(F.first('hero'));
 var p=window.webOSSystem||window.PalmSystem;if(p&&p.platformBack)p.platformBack()}
F.ontv=function(){if(F.open)F.paint();F.draw();if(F.open==='link'&&T.link==='ok'&&!F.linked){F.linked=true;setTimeout(function(){if(F.open==='link')F.close()},1500)}};
/* 461 = Voltar no controle LG */
var KEY={37:'left',38:'up',39:'right',40:'down'},lt=0;
F.press=function(k,rep){if(busy)return;if(KEY[k]){var t=Date.now();if(rep&&t-lt<110)return;lt=t;F.move(KEY[k])}else if(k===13&&!rep)act();else if((k===461||k===27||k===8)&&!rep)goBack();else if(k===36){if(F.open)F.close();F.jump(F.first('hero'))}};
addEventListener('keydown',function(e){var k=e.keyCode;if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.closest&&e.target.closest('#rc')&&(k===13||k===9))return;if(KEY[k]||k===13||k===461||k===27||k===8||k===36){e.preventDefault();F.press(k,e.repeat)}});
/* Icone que nao carregou: fica a inicial */
tv.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.style.display='none'},true);
/* Ponteiro do Magic Remote: so movimento real muda o foco */
function hit(e){var f=e.target.closest&&e.target.closest('.f');if(!f)return null;return!F.open||f.closest('#p-'+F.open)?f:null}
var mx=-1,my=-1,wt=0;
tv.addEventListener('mousemove',function(e){if(Math.abs(e.clientX-mx)+Math.abs(e.clientY-my)<3)return;mx=e.clientX;my=e.clientY;if(F.zoomed||busy)return;var f=hit(e);if(f&&f!==F.cur){F.jump(f);F.setCat(f)}});
tv.addEventListener('click',function(e){if(busy)return;var f=hit(e);if(f){F.jump(f);F.setCat(f);act()}else if(F.open&&e.target.id==='scrim')F.close()});
tv.addEventListener('wheel',function(e){var t=Date.now();if(busy||t-wt<260||!e.deltaY)return;wt=t;F.move(e.deltaY>0?'down':'up')},{passive:true});
F.fit=function(){var s=Math.min(innerWidth/1920,innerHeight/1080);tv.style.transform='scale('+s+')';$('box').style.cssText='width:'+1920*s+'px;height:'+1080*s+'px;margin:0 auto'};
addEventListener('resize',function(){F.fit()});
function tick(){var d=new Date(),p=function(n){return('0'+n).slice(-2)};$('clock').innerHTML=p(d.getHours())+':'+p(d.getMinutes())+'<small>'+['domingo','segunda','terça','quarta','quinta','sexta','sábado'][d.getDay()]+', '+d.getDate()+' '+['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][d.getMonth()]+'</small>'}
tick();setInterval(tick,10000);
$('hb').innerHTML='<div class="f btn p"'+at('hero','go','go')+'>'+ic('play')+'<span></span></div><div class="f btn pin"'+at('hero','pin','pin')+'>'+ic('heart')+'<span></span></div><div class="f btn"'+at('hero','all','open:apps')+'>'+ic('grid')+'<span>Todos</span></div>';
F.apply();F.fit();T.start();F.draw();F.jump(F.first('hero'));
setTimeout(function(){tv.classList.remove('boot');fresh();if(T.real&&!T.hasKey()&&!F.S.asked)setTimeout(function(){if(!F.open)F.show('link')},900)},60);
})(window.Flux);
