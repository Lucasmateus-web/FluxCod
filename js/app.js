/* Montagem da Home, acoes e entrada do controle remoto. */
(function(F){'use strict';
var $=function(i){return document.getElementById(i)},tv=$('tv'),ic=F.ic,at=F.at,S=F.S,hi=0,view='home',kind='',X=0;
$('defs').innerHTML=Object.keys(F.icons).map(function(k){return'<symbol id="i-'+k+'" viewBox="0 0 24 24">'+F.icons[k]+'</symbol>'}).join('');
$('room').style.backgroundImage='url('+F.art('sala')+')';
F.back='hero-play';
var soon=Object.keys(F.works).filter(function(k){return F.works[k].soon});
var VIEWS={home:'Recomendados',disc:'Descobrir',soon:'Em breve',saved:'Salvos'};
function items(){var a=Object.keys(F.works);
 if(view==='soon')a=soon;else if(view==='saved')a=F.S.saved;else{a=a.filter(function(k){return!F.works[k].soon});a=view==='disc'?['orbita','cidade','sinal','vidro','gelo','mare']:['vidro','cidade','gelo','sinal','orbita','mare']}
 return a.filter(function(k){return!kind||F.works[k].k===kind})}
function sb(k,i,t,a){return'<div class="f"'+at('side',k,a)+' aria-label="'+t+'"><b>'+ic(i)+'</b><span>'+t+'</span></div>'}
$('c1').innerHTML=sb('home','home','Início','view:home')+sb('saved','heart','Salvos','view:saved')+sb('apps','grid','Aplicativos','open:apps')+sb('quick','quick','Menu rápido','open:quick');
$('c2').innerHTML=sb('set','gear','Configurações','open:set');
$('dock').innerHTML=F.app('dock');
$('srch').innerHTML='<div class="f sb"'+at('srch',0,'open:busca')+'>'+ic('search')+'<span>Buscar títulos</span></div>';
$('hero').insertAdjacentHTML('afterbegin',F.hero.map(function(k){return'<i data-h="'+k+'" style="background-image:url(\''+F.art(k)+'\')"></i>'}).join(''));
$('hb').innerHTML='<div class="f btn p"'+at('hero','play','play')+'>'+ic('play')+'Assistir</div><div class="f btn"'+at('hero','det','hdet')+'>'+ic('info')+'Detalhes</div><div class="f btn"'+at('hero','next','next')+'>'+ic('next')+'Próximo</div>';
$('trend').innerHTML=F.trend.map(function(k){return'<div class="f tc" style="'+F.bg(k)+'"'+at('trend',k,'det:'+k)+'><em></em><span>'+F.works[k].t+'<small>'+F.works[k].g+'</small></span><div class="go">'+ic('play')+'</div></div>'}).join('');
$('cont').innerHTML=F.cont.map(function(c){return'<div class="f cw"'+at('cont',c[0],'det:'+c[0])+'><i style="'+F.bg(c[0])+'"></i><span>'+F.works[c[0]].t+'<small>'+c[1]+'</small></span><div class="go">'+ic('play')+'</div></div>'}).join('');
function av(i){var p=F.profiles[i];return'<div class="av" style="background:'+p[1]+'">'+p[0][0]+'</div>'}
F.draw=function(){S=F.S;
 var n=function(k,i,t,x){return'<div class="f ni '+(view===k?'sel':'')+'"'+at('nav',k,'view:'+k)+'>'+ic(i)+'<span>'+t+'</span>'+(x||'')+'</div>'};
 $('nav').innerHTML=n('home','home','Início')+n('disc','compass','Descobrir')+n('soon','clock','Em breve','<div class="num">'+soon.length+'</div>')+'<h2>Quem está assistindo</h2>'+F.profiles.map(function(p,i){return'<div class="f ni '+(i===S.prof?'sel':'')+'"'+at('nav','p'+i,'prof:'+i)+'>'+av(i)+'<span>'+p[0]+'</span></div>'}).join('');
 $('tabs').innerHTML=[['','Tudo'],['filme','Filmes'],['serie','Séries'],['doc','Documentários']].map(function(t){return'<div class="f tb '+(kind===t[0]?'sel':'')+'"'+at('tabs',t[0]||'all','kind:'+t[0])+'>'+t[1]+'</div>'}).join('')+'<span></span><div class="f rnd"'+at('tabs','note','open:note')+' aria-label="Notificações">'+ic('bell')+(S.notes.length?'<div class="num">'+S.notes.length+'</div>':'')+'</div><div class="f me"'+at('tabs','me','open:prof')+'>'+av(S.prof)+'<span>'+F.profiles[S.prof][0]+'</span></div>';
 var L=items();$('rt').textContent=VIEWS[view];
 $('rec').innerHTML=L.map(function(k,i){var w=F.works[k];return'<div class="f pc" style="left:'+i*234+'px;'+F.bg(k)+'"'+at('rec',k,'det:'+k)+'><em></em><span>'+w.t+'<small>'+(w.soon||w.g)+'</small></span></div>'}).join('')||'<p id="none">'+(view==='saved'?'Nada salvo aqui ainda. Abra um título e escolha Salvar.':'Nenhum título desse tipo nesta seção.')+'</p>';
 $('rec').style.width=L.length*234+'px';slide(Math.min(X,Math.max(0,L.length-3)));
 [].forEach.call(tv.querySelectorAll('[data-z="side"]'),function(e){e.classList.toggle('sel',e.dataset.a==='view:'+view)});
 F.refocus()};
function slide(n){X=n;$('rec').style.transform='translateX('+-n*234+'px)'}
function hero(i,first){hi=i;var k=F.hero[i],w=F.works[k],t=$('ht');[].forEach.call($('hero').children,function(e){if(e.dataset.h)e.classList.toggle('on',e.dataset.h===k)});
 function put(){t.children[0].textContent=F.kinds[w.k]+', '+w.d;t.children[1].textContent=w.t;t.children[2].textContent=w.s;t.classList.remove('out')}
 if(first)put();else{t.classList.add('out');clearTimeout(hero.t);hero.t=setTimeout(put,S.still?0:220)}}
F.onfocus=function(e){var z=e.dataset.z;if(!F.open){tv.classList.toggle('side',z==='side');if(z!=='side')F.back=F.key;
  if(z==='rec'){var i=F.list('rec').indexOf(e);if(i<X)slide(i);else if(i>X+2)slide(i-2)}}
 if(F.onpan)F.onpan()};
F.toast=function(t){var e=$('toast');e.firstChild.textContent=t;e.classList.add('on');clearTimeout(F.toast.t);F.toast.t=setTimeout(function(){e.classList.remove('on')},2400)};
function act(){var e=F.cur;if(!e)return;var a=e.dataset.a,i=a.indexOf(':'),c=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1);S=F.S;
 switch(c){
 case'open':F.show(v);break;case'close':F.close();break;
 case'view':view=v;X=0;F.draw();if(e.dataset.z==='side')F.jump(v==='home'?F.first('hero'):F.first('rec')||F.find('nav-home'));break;
 case'kind':kind=v;X=0;F.draw();break;
 /* INTEGRACAO: abrir app (webOS.service / applicationManager) e player entram aqui. */
 case'app':F.toast(F.apps[v][1]+' abriria aqui (exemplo)');break;case'play':F.toast('O player ainda não foi conectado');break;
 case'remind':F.toast('Lembrete marcado (exemplo)');break;
 case'next':hero((hi+1)%F.hero.length);break;case'hdet':F.det=F.hero[hi];F.show('det');break;case'det':F.det=v;F.show('det');break;
 case'save':var s=S.saved.indexOf(F.det);S.saved=s>=0?S.saved.filter(function(k){return k!==F.det}):[F.det].concat(S.saved);F.apply();F.paint();F.toast(s>=0?'Removido dos salvos':'Adicionado aos salvos');break;
 case'tog':S[v]=!S[v];F.apply();F.paint();break;case'timer':S.timer=(S.timer+1)%4;F.apply();F.paint();break;
 case'adj':var end={alpha:S.alpha===4,scale:S.scale===2,dim:S.dim===0}[v];F.adj(v,end?-4:1);break;
 case'read':var q=S.notes.indexOf(+v);S.notes=S.notes.filter(function(n){return n!==+v});F.apply();F.paint();var L=F.list('note');F.focus(L[Math.min(q,L.length-1)]);break;
 case'clear':S.notes=[];F.apply();F.paint();F.focus(F.first('note'));break;
 case'prof':S.prof=+v;F.apply();if(F.open)F.close();else F.draw();F.toast('Perfil '+F.profiles[S.prof][0]+' ativo');break;
 case'cat':F.enterCat();break;case'key':F.type(v);break;case'del':F.type(null);break;
 case'reset':F.S=Object.assign({},F.defaults,{saved:S.saved,notes:S.notes,prof:S.prof});F.apply();F.paint();F.toast('Padrões restaurados');break}}
function goBack(){if(F.open)return F.backIn();if(F.cur.dataset.z==='side')return F.jump(F.find(F.back)||F.first('hero'));
 if(F.key!=='hero-play')return F.jump(F.first('hero'));
 var p=window.webOSSystem||window.PalmSystem;if(p&&p.platformBack)p.platformBack()}
/* 461 = Voltar no controle LG */
var KEY={37:'left',38:'up',39:'right',40:'down'},lt=0;
F.press=function(k,rep){if(KEY[k]){var t=Date.now();if(rep&&t-lt<110)return;lt=t;F.move(KEY[k])}else if(k===13&&!rep)act();else if((k===461||k===27||k===8)&&!rep)goBack();else if(k===36){if(F.open)F.close();F.jump(F.first('hero'))}};
addEventListener('keydown',function(e){var k=e.keyCode;if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.closest&&e.target.closest('#rc')&&(k===13||k===9))return;if(KEY[k]||k===13||k===461||k===27||k===8||k===36){e.preventDefault();F.press(k,e.repeat)}});
/* Ponteiro do Magic Remote: so movimento real muda o foco */
function hit(e){var f=e.target.closest&&e.target.closest('.f');if(!f)return null;return!F.open||f.closest('#p-'+F.open)?f:null}
var mx=-1,my=-1,wt=0;
tv.addEventListener('mousemove',function(e){if(Math.abs(e.clientX-mx)+Math.abs(e.clientY-my)<3)return;mx=e.clientX;my=e.clientY;if(F.zoomed)return;var f=hit(e);if(f&&f!==F.cur){F.jump(f);F.setCat(f)}});
tv.addEventListener('click',function(e){var f=hit(e);if(f){F.jump(f);F.setCat(f);act()}else if(F.open&&e.target.id==='scrim')F.close()});
tv.addEventListener('wheel',function(e){var t=Date.now();if(t-wt<260||!e.deltaY)return;wt=t;F.move(e.deltaY>0?'down':'up')},{passive:true});
F.fit=function(){var s=Math.min(innerWidth/1920,innerHeight/1080);tv.style.transform='scale('+s+')';$('box').style.cssText='width:'+1920*s+'px;height:'+1080*s+'px;margin:0 auto'};
addEventListener('resize',function(){F.fit()});
function tick(){var d=new Date(),p=function(n){return('0'+n).slice(-2)};$('clock').innerHTML=p(d.getHours())+':'+p(d.getMinutes())+'<small>'+['domingo','segunda','terça','quarta','quinta','sexta','sábado'][d.getDay()]+', '+d.getDate()+' '+['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][d.getMonth()]+'</small>'}
tick();setInterval(tick,10000);
F.apply();F.draw();hero(0,true);F.jump(F.first('hero'));F.fit();
})(window.Flux);
