/* Montagem da Home, slides automaticos, acoes e entrada do controle remoto. */
(function(F){'use strict';
var $=function(i){return document.getElementById(i)},tv=$('tv'),ic=F.ic,at=F.at,esc=F.esc,T=F.tv,view='apps',tab='',X=0,sel=null,shown='',own=false,prev=null,when=0;
$('defs').innerHTML=Object.keys(F.icons).map(function(k){return'<symbol id="i-'+k+'" viewBox="0 0 24 24">'+F.icons[k]+'</symbol>'}).join('');
F.back='hero-go';
function sb(k,i,t,a){return'<div class="f"'+at('side',k,a)+' aria-label="'+t+'"><b>'+ic(i)+'</b><span>'+t+'</span></div>'}
$('c1').innerHTML=sb('home','home','Início','home')+sb('pins','heart','Fixados','tab:p')+sb('apps','grid','Todos os apps','open:apps')+sb('vol','sound','Som e tela','open:vol');
$('c2').innerHTML=sb('set','gear','Configurações','open:set');
function key(x){return x.type+':'+x.id}
function byKey(k){var i=k.indexOf(':');return T.find(k.slice(0,i),k.slice(i+1))}
function pins(){return F.S.pins?F.S.pins.map(byKey).filter(Boolean):T.apps.slice(0,8)}
function pinned(x){return pins().some(function(p){return key(p)===key(x)})}
function recent(){return F.S.recent.map(function(r){var x=byKey(r.k);return x&&[x,r.at]}).filter(Boolean)}
function items(){if(view==='inputs')return T.inputs;if(view==='channels')return T.channels.slice(0,120);
 return tab==='p'?pins():T.apps.filter(function(a){return!tab||a.cat===tab})}
/* Slides: o que foi aberto por ultimo, aparelhos ligados e fixados */
function reel(){var s={},L=recent().slice(0,2).map(function(r){return r[0]}).concat(T.inputs.filter(function(i){return i.on}).slice(0,1),pins());return L.filter(function(x){return!s[key(x)]&&(s[key(x)]=1)}).slice(0,6)}
function html(id,h){var e=$(id);if(e._h!==h){e._h=h;e.innerHTML=h}}
F.draw=function(){
 html('top','<div class="f sb"'+at('top','srch','open:busca')+'>'+ic('search')+'<span>Buscar na TV</span></div><div class="f rnd"'+at('top','link','open:link')+' aria-label="Acesso à TV: '+F.linkName()+'">'+ic('tv')+'<em class="dot '+T.link+'"></em></div><div class="f me"'+at('top','vol','open:vol')+' aria-label="Volume">'+ic(T.muted?'mute':'sound')+'<span>'+(T.volume===null?'Som':T.muted?'Mudo':T.volume)+'</span></div><div id="clock">'+clock+'</div>');
 var ch=function(k,t,a,on,n){return'<div class="f tb '+(on?'sel':'')+'"'+at('chips',k,a)+'>'+t+(n?'<em>'+n+'</em>':'')+'</div>'},A=view==='apps';
 html('chips',ch('all','Aplicativos','tab:',A&&!tab,T.apps.length)+ch('s','Streaming','tab:s',A&&tab==='s')+ch('p','Fixados','tab:p',A&&tab==='p')+ch('t','Da TV','tab:t',A&&tab==='t')+ch('inputs','Entradas','view:inputs',view==='inputs',T.inputs.length)+ch('channels','Canais','view:channels',view==='channels',T.channels.length));
 var L=items();X=Math.min(X,Math.max(0,L.length-7));
 html('rec',L.map(function(x,i){return'<div class="f pc'+(x.on===false?' off':'')+'" style="left:'+i*218+'px;--c:'+x.color+'"'+at('rec',key(x),F.run(x))+'><div class="in" style="animation-delay:'+Math.min(i,9)*45+'ms">'+F.icon(x)+'<span><b>'+esc(x.t)+'</b><small>'+esc(x.sub)+'</small></span></div></div>'}).join('')||'<p id="none">'+({inputs:'Nenhuma entrada informada pela TV.',channels:'Nenhum canal sintonizado nesta TV.'}[view]||(tab==='p'?'Nada fixado. No slide de um aplicativo, escolha Fixar.':tab?'Nenhum aplicativo deste tipo nesta TV.':'Conecte à TV para ver seus aplicativos.'))+'</p>');row(X);
 html('trend',T.inputs.length?T.inputs.slice().sort(function(a,b){return(b.on?1:0)-(a.on?1:0)}).slice(0,3).map(function(x){return F.row('trend',x)}).join(''):'<div class="f cw"'+at('trend','link','open:link')+'><div class="ico" style="background:var(--accent-2)">'+ic('plug')+'</div><span>Conectar à TV<small>Mostrar entradas</small></span><div class="go">'+ic('next')+'</div></div>');
 var R=recent().slice(0,2);html('cont',R.map(function(r){return F.row('cont',r[0],ago(r[1]))}).join('')||'<p class="hint">O que você abrir por aqui aparece nesta lista.</p>');
 var D=pins().slice(0,8);html('dock',D.length?D.map(function(x){return'<div class="f app"'+at('dock',key(x),F.run(x))+'>'+F.icon(x)+'<span>'+esc(x.t)+'</span></div>'}).join(''):'<div class="f app w"'+at('dock','link','open:link')+'>'+ic('plug')+'<span>Conectar à TV</span></div>');
 $('dock').style.left=(1920-(D.length?D.length*150+14:304))/2+'px';
 sel=(sel&&byKey(key(sel)))||reel()[0]||T.apps[0]||null;show('foco');
 [].forEach.call(tv.querySelectorAll('[data-z="side"]'),function(e){e.classList.toggle('sel',e.dataset.k===(A&&tab==='p'?'side-pins':'side-home'))});
 F.refocus()};
function ago(t){var m=Math.round((Date.now()-t)/60000);return m<2?'Agora há pouco':m<60?'Há '+m+' min':m<1440?'Há '+Math.round(m/60)+' h':m<2880?'Ontem':'Há '+Math.round(m/1440)+' dias'}
function row(n){X=n;$('rec').style.transform='translateX('+-n*218+'px)'}
function fresh(){var e=$('rec');e.classList.remove('fresh');void e.offsetWidth;e.classList.add('fresh')}
function letters(t){var n=0;return t.split(' ').map(function(w){return'<span>'+w.split('').map(function(c){return'<i style="animation-delay:'+Math.min(n++,26)*24+'ms">'+esc(c)+'</i>'}).join('')+'</span>'}).join(' ')}
function show(mode,back){var x=sel,mine=own&&F.S.fundo&&x&&x.type!=='input',id=(x?key(x):'vazio')+F.S.tema+(mine?'app':''),t=$('ht'),R=reel(),at0=x?R.map(key).indexOf(key(x)):-1;
 $('hb').children[0].lastChild.textContent=x?'Abrir':'Conectar à TV';$('hb').children[1].lastChild.textContent=x&&pinned(x)?'Desafixar':'Fixar';
 html('pg',R.map(function(r,i){return'<u class="'+(i===at0?'cur':'')+'"><i></i></u>'}).join(''));
 if(id===shown)return;shown=id;when=Date.now();F.tint(x&&x.color);if(mine)F.appScene(x,function(cv){if(shown!==id)return;F.slide(cv,mode,back);F.tint(cv.main)});else F.slide(F.scene(cena()),mode,back);t.classList.add('out');
 clearTimeout(show.t);show.t=setTimeout(function(){var big=mode==='auto'&&!F.S.still,n=x?x.t:'Bem-vindo',h=t.children[1];
  t.className=(big?'big':'')+(mine?' mine':'');$('hk').innerHTML=x?F.icon(x)+'<span>'+esc(x.sub)+'</span>':'';h.className=n.length>15?'lg':'';h.innerHTML=big?letters(n):esc(n);
  t.children[2].textContent=!x?'Conecte uma vez para reunir aqui os aplicativos, entradas e canais da sua TV.':x.type==='input'?(x.on?'Um aparelho está ligado nesta entrada.':'Ligue um aparelho nesta entrada para ver a imagem.'):x.type==='channel'?'Assista agora na TV ao vivo.':line(x)},mode==='auto'&&!F.S.still?330:150)}
/* Slides seguidos nunca repetem a cena */
function cena(){var i=sel?reel().map(key).indexOf(key(sel)):0;return i>=0?i:sel.scene}
function line(x){var r=F.S.recent.filter(function(r){return r.k===key(x)})[0],h=new Date().getHours();return r?'Você abriu '+ago(r.at).replace(/^./,function(c){return c.toLowerCase()})+'.':x.cat==='s'?(h<5?'Para a madrugada.':h<12?'Uma boa companhia para a manhã.':h<18?'Uma pausa para a tarde.':'A noite é sua. Dê o play.'):'Instalado na sua TV e pronto para abrir.'}
/* Passagem automatica: qualquer tecla reinicia a contagem */
var timer;
function next(mode,back){var R=reel();if(!R.length)return;var i=sel?R.map(key).indexOf(key(sel)):-1,x=R[(i+(back?-1:1)+R.length)%R.length];if(sel&&key(x)===key(sel))return;prev=sel;sel=x;own=false;show(mode||'auto',back)}
F.arm=function(){clearTimeout(timer);tv.classList.remove('run');var b=$('hb').children[3];if(b){b.firstChild.innerHTML=ic(F.S.auto?'pause':'play');b.setAttribute('aria-label',F.S.auto?'Pausar slides':'Continuar slides')}$('pg').classList.toggle('st',!F.S.auto);
 /* em cima de um app, o fundo dele fica; os slides voltam ao sair dali ou na vitrine */
 if(F.S.fundo&&F.cur&&F.cur.dataset.a.indexOf('run:')===0&&!tv.classList.contains('vitrine'))return;
 if(!F.S.auto||F.open||busy||document.hidden||reel().length<2)return;void tv.offsetWidth;tv.classList.add('run');timer=setTimeout(function(){next('auto');F.arm()},F.S.every*1000)};
F.demo=function(){shown='';F.slide(F.scene(cena()+1+Math.floor(Math.random()*3)),'auto')};
/* Vitrine */
var idleT;function idle(){clearTimeout(idleT);if(F.S.idle)idleT=setTimeout(function(){if(F.open||busy)return idle();F.idle()},F.S.idle*60000)}
F.idle=function(){tv.classList.add('vitrine');F.arm()};
function wake(){idle();if(tv.classList.contains('vitrine')){tv.classList.remove('vitrine');F.arm();return true}F.arm();return false}
var selT;
F.onfocus=function(e){var z=e.dataset.z,a=e.dataset.a;
 if(z==='apps'&&$('gg')){var i=F.list('apps').indexOf(e),r=Math.floor(i/6),y=Math.max(0,Math.min(r-1,Math.ceil(T.apps.length/6)-3))*200;F.gy=y;$('gg').style.transform='translateY('+-y+'px)'}
 if(!F.open){tv.classList.toggle('side',z==='side');if(z!=='side')F.back=F.key;
  if(z==='rec'){var j=F.list('rec').indexOf(e);if(j<X)row(j);else if(j>X+6)row(j-6)}
  clearTimeout(selT);if(a.indexOf('run:')===0)selT=setTimeout(function(){var x=byKey(a.slice(4));if(x){sel=x;own=true;show('foco')}},150);F.arm()}
 if(F.onpan)F.onpan()};
F.toast=function(t){var e=$('toast');e.firstChild.textContent=t;e.classList.add('on');clearTimeout(F.toast.t);F.toast.t=setTimeout(function(){e.classList.remove('on')},2600)};
/* Abertura: o item cresce ate ocupar a tela e so entao a TV troca de app */
var busy=false,flyT;
function fly(e,x){var f=$('fly'),r=e.getBoundingClientRect(),b=tv.getBoundingClientRect(),k=b.width/1920;f.style.transition='none';f.style.background=x.color;f.style.transform='translate('+(r.left-b.left)/k+'px,'+(r.top-b.top)/k+'px) scale('+r.width/k/1920+','+r.height/k/1080+')';f.style.opacity=.2;
 $('flyi').innerHTML=F.icon(x)+'<span>'+esc(x.t)+'</span>';void f.offsetWidth;f.style.transition='';f.style.transform='none';f.style.opacity=1;tv.classList.add('fly')}
F.returned=function(){clearTimeout(flyT);busy=false;tv.classList.remove('fly');$('fly').style.opacity=0;F.draw();wake()};
function launch(x,e){if(busy)return;busy=true;F.arm();fly(e,x);clearTimeout(flyT);flyT=setTimeout(function(){
  if(!T.real){F.toast(x.t+' abre na sua TV. Aqui é só a prévia.');flyT=setTimeout(F.returned,900);remember(x);return}
  var before=F.S.recent;remember(x);
  T.open(x,function(ok,r){if(ok){flyT=setTimeout(F.returned,5000)}else{F.S.recent=before;F.apply();F.returned();F.toast((r&&r.errorCode===-101?'A TV não encontrou ':'A TV não permitiu abrir ')+x.t)}})},F.S.still?0:430)}
function remember(x){F.S.recent=[{k:key(x),at:Date.now()}].concat(F.S.recent.filter(function(r){return r.k!==key(x)})).slice(0,12);F.apply()}
function act(){var e=F.cur;if(!e)return;var a=e.dataset.a,i=a.indexOf(':'),c=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1),S=F.S;
 switch(c){
 case'open':F.show(v);break;case'close':S.asked=true;F.apply();F.close();break;
 case'home':view='apps';tab='';X=0;F.draw();F.jump(F.first('hero'));break;
 case'view':view=v;tab='';X=0;F.draw();fresh();break;
 case'tab':view='apps';tab=v;X=0;F.draw();fresh();if(e.dataset.z==='side')F.jump(F.first('rec')||F.first('hero'));break;
 case'run':var x=byKey(v);if(x)launch(x,e);break;
 /* Se o slide virou no instante do OK, vale o que estava na tela */
 case'go':var g=prev&&Date.now()-when<550?prev:sel;if(g)launch(g,$('slides'));else F.show('link');break;
 case'next':next('auto');F.arm();break;
 case'auto':S.auto=!S.auto;F.apply();F.arm();F.toast(S.auto?'Slides passando sozinhos':'Slides pausados');break;
 case'pin':if(!sel)break;var P=pins().map(key),k=key(sel),on=P.indexOf(k)>=0;if(!on&&P.length>=8){F.toast('O dock tem 8 lugares. Desafixe um para trocar.');break}S.pins=on?P.filter(function(p){return p!==k}):P.concat(k);F.apply();F.draw();F.toast(sel.t+(on?' saiu do dock':' está no dock'));break;
 case'connect':S.asked=true;F.apply();T.connect(true);break;
 case'mute':T.mute();F.paint();break;
 case'tema':S.tema=v;F.apply();F.wipe();show('auto');F.paint();break;
 case'opt':F.opt(v,1);break;
 case'tog':S[v]=!S[v];F.apply();if(v==='viva')F.tint(sel&&sel.color);if(v==='fundo')show('foco');F.paint();break;
 case'adj':if(v==='vol')break;var end={alpha:S.alpha===4,scale:S.scale===2,dim:S.dim===0}[v];F.adj(v,end?-4:1);break;
 case'cat':F.enterCat();break;case'key':F.type(v);break;case'del':F.type(null);break;
 case'reset':F.S=Object.assign({},F.defaults,{pins:S.pins,recent:S.recent,asked:S.asked});F.apply();show('auto');F.paint();F.toast('Padrões restaurados');break}}
function goBack(){if(busy)return;if(F.open){F.backIn();F.arm();return}if(F.cur&&F.cur.dataset.z==='side')return F.jump(F.find(F.back)||F.first('hero'));
 if(F.key!=='hero-go')return F.jump(F.first('hero'));
 var p=window.webOSSystem||window.PalmSystem;if(p&&p.platformBack)p.platformBack()}
F.ontv=function(){if(F.open)F.paint();F.draw();F.arm();if(F.open==='link'&&T.link==='ok'&&!F.linked){F.linked=true;setTimeout(function(){if(F.open==='link'){F.close();F.arm()}},1500)}};
/* 461 = Voltar no controle LG */
var KEY={37:'left',38:'up',39:'right',40:'down'},lt=0;
F.press=function(k,rep){if(busy||wake())return;if(KEY[k]){var t=Date.now();if(rep&&t-lt<110)return;lt=t;F.move(KEY[k])}else if(k===13&&!rep)act();else if((k===461||k===27||k===8)&&!rep)goBack();else if(k===36){if(F.open)F.close();F.jump(F.first('hero'))}};
addEventListener('keydown',function(e){var k=e.keyCode;if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.closest&&e.target.closest('#rc')&&(k===13||k===9))return;if(KEY[k]||k===13||k===461||k===27||k===8||k===36){e.preventDefault();F.press(k,e.repeat)}});
/* Icone que nao carregou: fica a inicial */
tv.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.style.display='none'},true);
/* Ponteiro do Magic Remote: so movimento real muda o foco */
function hit(e){var f=e.target.closest&&e.target.closest('.f');if(!f)return null;return!F.open||f.closest('#p-'+F.open)?f:null}
var mx=-1,my=-1,wt=0;
tv.addEventListener('mousemove',function(e){if(Math.abs(e.clientX-mx)+Math.abs(e.clientY-my)<3)return;mx=e.clientX;my=e.clientY;if(F.zoomed||busy)return;if(tv.classList.contains('vitrine')){wake();return}var f=hit(e);if(f&&f!==F.cur){wake();F.jump(f);F.setCat(f)}});
tv.addEventListener('click',function(e){if(busy||wake())return;var f=hit(e);if(f){F.jump(f);F.setCat(f);act()}else if(F.open&&e.target.id==='scrim'){F.close();F.arm()}});
tv.addEventListener('wheel',function(e){var t=Date.now();if(busy||t-wt<260||!e.deltaY)return;wt=t;if(!wake())F.move(e.deltaY>0?'down':'up')},{passive:true});
document.addEventListener('visibilitychange',function(){F.arm()});
F.fit=function(){var s=Math.min(innerWidth/1920,innerHeight/1080);tv.style.transform='scale('+s+')';$('box').style.cssText='width:'+1920*s+'px;height:'+1080*s+'px;margin:0 auto'};
addEventListener('resize',function(){F.fit()});
var clock='';
function tick(){var d=new Date(),p=function(n){return('0'+n).slice(-2)},h=p(d.getHours())+':'+p(d.getMinutes()),D=['domingo','segunda','terça','quarta','quinta','sexta','sábado'][d.getDay()],M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][d.getMonth()],n=h+'<small>'+D.slice(0,3)+', '+d.getDate()+' '+M+'</small>';if(n===clock)return;clock=n;if($('clock'))$('clock').innerHTML=n;$('top')._h='';$('vit').innerHTML='<b>'+h+'</b><small>'+D+', '+d.getDate()+' de '+['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][d.getMonth()]+'</small>';
 /* protege telas OLED: o relogio da vitrine muda de lugar a cada minuto */
 $('vit').style.left=178+(d.getMinutes()%5)*34+'px';$('vit').style.bottom=110+(d.getMinutes()%4)*26+'px'}
tick();setInterval(tick,5000);
$('hb').innerHTML='<div class="f btn p"'+at('hero','go','go')+'>'+ic('play')+'<span></span></div><div class="f btn"'+at('hero','pin','pin')+'>'+ic('heart')+'<span></span></div><div class="f btn"'+at('hero','next','next')+'>'+ic('next')+'<span>Próximo</span></div><div class="f btn play"'+at('hero','auto','auto')+'><span></span><div class="pg" id="pg"></div></div>';
F.apply();F.fit();T.start();F.draw();F.jump(F.first('hero'));idle();
setTimeout(function(){tv.classList.remove('boot');fresh();F.arm();if(T.real&&!T.hasKey()&&!F.S.asked)setTimeout(function(){if(!F.open)F.show('link')},900)},60);
})(window.Flux);
