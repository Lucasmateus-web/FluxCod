/* Paineis flutuantes: aplicativos, configuracoes, menu rapido, avisos, perfil, detalhes e busca. */
(function(F){'use strict';
var $=function(i){return document.getElementById(i)},tv=$('tv'),ic=F.ic,cat=0,ret=null,q='';
F.det='mare';F.open=null;
F.at=function(z,k,a){return' role="button" data-z="'+z+'" data-k="'+z+'-'+k+'" data-a="'+a+'"'};
F.bg=function(k){return'background-image:url(\''+F.art(k)+'\');background-position:'+F.works[k].p};
F.app=function(z){return F.apps.map(function(a,i){return'<div class="f app"'+F.at(z,i,'app:'+i)+'>'+ic(a[0])+'<span>'+a[1]+'</span></div>'}).join('')};
function sl(n,m){var s='';for(var i=1;i<=m;i++)s+='<i class="'+(i<=n?'y':'')+'"></i>';return'<span class="sl">'+s+'</span>'}
function sw(v){return'<span class="sw '+(v?'y':'')+'"></span>'}
function li(z,k,a,i,t,sub,end,x){return'<div class="f li '+(x||'')+'"'+F.at(z,k,a)+'>'+ic(i)+'<span>'+t+(sub?'<small>'+sub+'</small>':'')+'</span>'+(end||'<span></span>')+'</div>'}
function plain(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
var P={
apps:function(){return'<h3>Aplicativos</h3><div class="g">'+F.app('apps')+'</div>'},
quick:function(){var S=F.S;return'<h3>Menu rápido</h3>'+li('quick','dim','adj:dim','sun','Brilho','',sl(5-S.dim,5))+li('quick','night','tog:night','moon','Modo noturno','Tons quentes',sw(S.night))+li('quick','still','tog:still','wave','Reduzir movimento','',sw(S.still))+li('quick','timer','timer','clock','Temporizador','','<span class="val">'+F.timers[S.timer]+'</span>')},
note:function(){var n=F.S.notes;return'<h3>Notificações</h3>'+(n.length?n.map(function(i){var x=F.notes[i];return li('note',i,'read:'+i,x[2],x[0],x[1])}).join('')+li('note','all','clear','x','Limpar tudo')+'<p class="hint">OK marca como lida</p>':li('note','none','close','back','Tudo em dia','Nenhum aviso novo'))},
prof:function(){return'<h3>Quem está assistindo?</h3>'+F.profiles.map(function(p,i){return li('prof',i,'prof:'+i,'user',p[0],i===F.S.prof?'Perfil atual':'','',i===F.S.prof?'cur':'')}).join('')},
set:function(){var S=F.S,o,m=/Chrom\w*\/(\d+)/.exec(navigator.userAgent),c=[['layers','Aparência'],['wave','Movimento'],['info','Sistema']].map(function(x,i){return li('cats',i,'cat:'+i,x[0],x[1],'','',i===cat?'cur':'')}).join('');
 if(cat===0)o=li('opts','azul','tog:azul','moon','Tema','OK alterna entre os dois','<span class="val">'+(S.azul?'Azul profundo':'Grafite')+'</span>')+li('opts','alpha','adj:alpha','layers','Transparência das janelas','',sl(S.alpha,4))+li('opts','dim','adj:dim','sun','Brilho da interface','',sl(5-S.dim,5));
 else if(cat===1)o=li('opts','still','tog:still','wave','Reduzir movimento','Mantém contorno e destaque',sw(S.still))+li('opts','scale','adj:scale','grid','Ampliação do foco','',sl(S.scale+1,3));
 else o=li('opts','eng','noop','web','Motor web',m?'Chromium '+m[1]:'Outro navegador')+li('opts','ver','noop','info','Versão','FluxCode 1.3')+li('opts','reset','reset','back','Restaurar padrões');
 return'<h3>Configurações</h3><div class="cols"><div>'+c+'</div><div>'+o+'<p class="hint">Setas laterais ajustam. Voltar retorna às categorias.</p></div></div>'},
det:function(){var w=F.works[F.det],s=F.S.saved.indexOf(F.det)>=0;return'<div class="pic" style="'+F.bg(F.det)+'"></div><div class="tx"><h3>'+w.t+'</h3><p class="m">'+F.kinds[w.k]+', '+w.g+', '+w.d+'</p><p>'+w.s+'</p></div><div class="bs">'+(w.soon?'<div class="f btn p"'+F.at('det','play','remind')+'>'+ic('bell')+'Lembrar em '+w.soon+'</div>':'<div class="f btn p"'+F.at('det','play','play')+'>'+ic('play')+'Assistir</div>')+'<div class="f btn"'+F.at('det','save','save')+'>'+ic('heart')+(s?'Remover':'Salvar')+'</div></div>'},
busca:function(){var k='abcdefghijklmnopqrstuvwxyz0123456789'.slice(0,30).split('').map(function(c){return'<div class="f key"'+F.at('keys',c,'key:'+c)+'>'+c+'</div>'}).join('');
 var r=Object.keys(F.works).filter(function(i){var w=F.works[i];return q&&plain(w.t+' '+w.g+' '+F.kinds[w.k]).indexOf(q.replace(/\s+$/,''))>=0}).slice(0,5);
 return'<h3>Buscar</h3><div id="q" class="'+(q?'':'e')+'">'+(q||'Título, gênero ou tipo')+'</div><div id="keys">'+k.replace(/<div class="f key"[^>]*keys-[0-3]"[^>]*>.<\/div>/g,'')+'<div class="f key w"'+F.at('keys','sp','key: ')+'>Espaço</div><div class="f key w"'+F.at('keys','del','del')+'>Apagar</div></div><div id="res">'+(r.length?r.map(function(i){return'<div class="f cw"'+F.at('res',i,'det:'+i)+'><i style="'+F.bg(i)+'"></i><span>'+F.works[i].t+'<small>'+F.works[i].g+'</small></span>'+ic('next')+'</div>'}).join(''):'<p class="hint">'+(q?'Nenhum título encontrado.':'Os resultados aparecem aqui enquanto você digita.')+'</p>')+'</div>'}
};
$('panels').outerHTML=Object.keys(P).map(function(k){return'<div id="p-'+k+'" class="panel"></div>'}).join('');
F.paint=function(){if(F.open){$('p-'+F.open).innerHTML=P[F.open]();F.refocus()}};
F.show=function(n){if(!F.open)ret=F.key;else $('p-'+F.open).classList.remove('open');F.open=n;if(n==='set')cat=0;if(n==='busca')q='';
 var p=$('p-'+n);p.innerHTML=P[n]();p.classList.add('open');tv.classList.add('modal');tv.classList.remove('side');
 F.focus(n==='prof'?F.find('prof-'+F.S.prof):p.querySelector('.f'))};
F.close=function(){if(!F.open)return;$('p-'+F.open).classList.remove('open');F.open=null;tv.classList.remove('modal');F.draw();F.jump(F.find(ret)||F.first('rec')||F.first('hero'))};
F.setCat=function(e){if(e.dataset.z==='cats'){var c=+e.dataset.k.slice(5);if(c!==cat){cat=c;F.paint()}}};
F.type=function(c){if(c===null)q=q.slice(0,-1);else if(q.length<22&&!(c===' '&&!q))q+=c;F.paint()};
F.adj=function(k,n){var S=F.S,c=function(v,m){return Math.max(0,Math.min(m,v))};if(k==='alpha')S.alpha=c(S.alpha+n,4);if(k==='scale')S.scale=c(S.scale+n,2);if(k==='dim')S.dim=c(S.dim-n,4);F.apply();F.paint()};
F.moveIn=function(d,e){var a=e.dataset.a,z=e.dataset.z,n;
 if((d==='left'||d==='right')&&a.indexOf('adj:')===0)return F.adj(a.slice(4),d==='right'?1:-1);
 if(z==='cats'&&d==='right')return F.focus(F.first('opts'));
 if(z==='opts'&&d==='left')return F.focus(F.find('cats-'+cat));
 if(z==='res'&&d==='left')return F.focus(F.closest(['keys'],e));
 n=F.near(z,d,e);if(!n&&z==='keys'&&d==='right'&&F.first('res'))n=F.closest(['res'],e);
 if(n){F.focus(n);F.setCat(n)}};
F.backIn=function(){if(F.cur.dataset.z==='opts')F.focus(F.find('cats-'+cat));else F.close()};
F.enterCat=function(){F.focus(F.first('opts'))};
})(window.Flux);
