/* Paineis flutuantes: todos os apps, volume, configuracoes, busca e acesso a TV. */
(function(F){'use strict';
var $=function(i){return document.getElementById(i)},tv=$('tv'),ic=F.ic,esc=F.esc,cat=0,ret=null,q='';
F.open=null;
F.at=function(z,k,a){return' role="button" data-z="'+z+'" data-k="'+z+'-'+esc(k)+'" data-a="'+esc(a)+'"'};
F.run=function(x){return'run:'+x.type+':'+x.id};
/* Icone real da TV; a inicial fica por baixo caso a imagem nao carregue */
F.icon=function(x){return'<div class="ico" style="background:'+x.color+'">'+(x.type==='input'?ic('plug'):x.type==='channel'?'<b>'+esc(x.num)+'</b>':'<b>'+esc(x.t.charAt(0).toUpperCase())+'</b>')+(x.icon?'<img alt="" src="'+esc(x.icon)+'">':'')+'</div>'};
F.row=function(z,x,sub){return'<div class="f cw"'+F.at(z,x.type+x.id,F.run(x))+'>'+F.icon(x)+'<span>'+esc(x.t)+'<small>'+esc(sub||x.sub)+'</small></span><div class="go">'+ic('next')+'</div></div>'};
function sl(n,m){var s='';for(var i=1;i<=m;i++)s+='<i class="'+(i<=n?'y':'')+'"></i>';return'<span class="sl">'+s+'</span>'}
function sw(v){return'<span class="sw '+(v?'y':'')+'"></span>'}
function li(z,k,a,i,t,sub,end,x){return'<div class="f li '+(x||'')+'"'+F.at(z,k,a)+'>'+ic(i)+'<span>'+t+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+(end||'<span></span>')+'</div>'}
function val(s){return'<span class="val">'+esc(s)+'</span>'}
function plain(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
F.linkName=function(){return{off:'Não conectado',joining:'Conectando',asking:'Aguardando você aceitar',ok:'Conectado',refused:'Recusado',fail:'Sem resposta'}[F.tv.link]};
var LINK={off:['Mostrar os apps da sua TV','A TV vai perguntar se o FluxCode pode acessar seus aplicativos, entradas, canais e volume. Você aceita uma vez só, com o controle.','Conectar'],
 joining:['Conectando','Só um instante.','Aguarde'],asking:['Aceite na tela da TV','Um pedido da LG apareceu na tela. Escolha Aceitar ou Permitir para o FluxCode ler seus aplicativos.','Aguardando'],
 ok:['Tudo conectado','Seus aplicativos, entradas e volume já aparecem na Home.','Concluir'],
 refused:['Acesso recusado','Sem essa permissão, a Home mostra só os aplicativos mais conhecidos que estiverem instalados.','Tentar de novo'],
 fail:['A TV não respondeu','Nas configurações da TV, procure por LG Connect Apps ou Gerenciamento de conexão móvel, ative e tente de novo.','Tentar de novo']};
var P={
apps:function(){return'<h3>Todos os aplicativos</h3><div id="gw"><div id="gg">'+F.tv.apps.map(function(x){return'<div class="f ga"'+F.at('apps',x.id,F.run(x))+'>'+F.icon(x)+'<span>'+esc(x.t)+'</span></div>'}).join('')+'</div></div>'+(F.tv.apps.length?'':'<div class="bs">'+'<div class="f btn p"'+F.at('apps','link','open:link')+'>'+ic('plug')+'Conectar à TV</div></div>')},
vol:function(){var T=F.tv,ok=T.volume!==null;return'<h3>Som e tela</h3>'+(ok?li('vol','v','adj:vol','sound','Volume',T.muted?'Sem som':'','<span class="big">'+T.volume+'</span>')+'<div class="meter"><i style="transform:scaleX('+(T.muted?0:T.volume/100)+')"></i></div>'+li('vol','m','mute','mute','Mudo','',sw(T.muted)):li('vol','link','open:link','plug','Conectar à TV','Necessário para controlar o volume'))+li('vol','n','tog:night','moon','Modo noturno','Tons quentes no FluxCode',sw(F.S.night))+(ok?'<p class="hint">Setas laterais mudam o volume</p>':'')},
set:function(){var S=F.S,T=F.tv,o,m=/Chrom\w*\/(\d+)/.exec(navigator.userAgent),c=[['drop','Cores'],['spark','Efeitos'],['layers','Interface'],['tv','Sua TV']].map(function(x,i){return li('cats',i,'cat:'+i,x[0],x[1],'','',i===cat?'cur':'')}).join('');
 function op(k,i,t,s){return li('opts',k,'opt:'+k,i,t,s,val(F.options[k].filter(function(x){return x[0]===S[k]})[0][1]))}
 if(cat===0)o='<div class="sws">'+Object.keys(F.themes).map(function(k){var t=F.themes[k];return'<div class="f sc '+(S.tema===k?'sel':'')+'"'+F.at('opts',k,'tema:'+k)+' style="--s1:'+t[2]+';--s3:'+t[3]+'"><div class="bg" style="background:'+t[1]+'"></div><div class="ok">'+ic('check')+'</div><span>'+t[0]+'</span></div>'}).join('')+'</div>'+li('opts','viva','tog:viva','drop','Destaque com a cor do app','Suavizada para não cansar',sw(S.viva))+li('opts','fundo','tog:fundo','layers','Fundo do aplicativo em foco','Usa a imagem, o ícone e a cor dele',sw(S.fundo))+'<p class="hint">Cada tema troca também as cenas dos slides.</p>';
 else if(cat===1)o=li('opts','auto','tog:auto','play','Slide automático','Pausa enquanto um painel está aberto',sw(S.auto))+op('every','clock','Tempo de cada slide')+op('trans','next','Transição do slide')+op('fx','spark','Efeito de ambiente')+op('ring','grid','Estilo do foco')+op('idle','moon','Vitrine','Cena e relógio quando ninguém usa');
 else if(cat===2)o=li('opts','alpha','adj:alpha','layers','Transparência dos painéis','',sl(S.alpha,4))+li('opts','dim','adj:dim','sun','Brilho da interface','',sl(5-S.dim,5))+li('opts','scale','adj:scale','grid','Ampliação do foco','',sl(S.scale+1,3))+li('opts','still','tog:still','wave','Reduzir movimento','Desliga efeitos e deslizes',sw(S.still))+li('opts','reset','reset','back','Restaurar padrões');
 else o=li('opts','link','open:link','plug','Acesso aos aplicativos',T.apps.length+' apps, '+T.inputs.length+' entradas, '+T.channels.length+' canais',val(F.linkName()))+li('opts','model','noop','tv','Modelo',T.info.firmwareVersion?'Firmware '+T.info.firmwareVersion:'',val(T.info.modelName||'Não informado'))+li('opts','os','noop','info','webOS',m?'Motor Chromium '+m[1]:'',val(T.info.sdkVersion||'Não informado'))+li('opts','net','noop','web','Rede',T.net?(T.online?'Com internet':'Sem internet'):'',val(T.net||'Não informada'))+'<p class="hint">FluxCode 3.2'+(T.link==='ok'?', conexão '+(T.via==='aux'?'pelo auxiliar':'direta'):T.why?', aviso: '+esc(T.why):'')+'</p>';
 return'<h3>Configurações</h3><div class="cols"><div>'+c+'</div><div>'+o+'</div></div>'},
link:function(){var s=F.tv.link,x=LINK[s];return'<div class="orb '+(s==='asking'||s==='joining'?'go2':s==='ok'?'yes':'')+'"><u></u><u></u>'+ic(s==='ok'?'check':'tv')+'</div><h3>'+x[0]+'</h3><p>'+x[1]+'</p><div class="bs"><div class="f btn p"'+F.at('link','go',s==='ok'?'close':'connect')+'>'+x[2]+'</div>'+(s==='ok'?'':'<div class="f btn"'+F.at('link','no','close')+'>Agora não</div>')+'</div>'},
busca:function(){var k='abcdefghijklmnopqrstuvwxyz'.split('').map(function(c){return'<div class="f key"'+F.at('keys',c,'key:'+c)+'>'+c+'</div>'}).join(''),t=plain(q).replace(/\s+$/,'');
 var r=t?F.tv.apps.concat(F.tv.inputs,F.tv.channels).filter(function(x){return plain(x.t+' '+x.sub).indexOf(t)>=0}).slice(0,5):[];
 return'<h3>Buscar na TV</h3><div id="q" class="'+(q?'':'e')+'">'+(q||'Aplicativo, entrada ou canal')+'</div><div id="keys">'+k+'<div class="f key w"'+F.at('keys','sp','key: ')+'>Espaço</div><div class="f key w"'+F.at('keys','del','del')+'>Apagar</div></div><div id="res">'+(r.length?r.map(function(x){return F.row('res',x)}).join(''):'<p class="hint">'+(t?'Nada encontrado nesta TV.':'Os resultados aparecem aqui enquanto você digita.')+'</p>')+'</div>'}
};
$('panels').outerHTML=Object.keys(P).map(function(k){return'<div id="p-'+k+'" class="panel"></div>'}).join('');
F.paint=function(){if(!F.open)return;var y=F.gy||0;$('p-'+F.open).innerHTML=P[F.open]();if(F.open==='apps'&&$('gg'))$('gg').style.transform='translateY('+-y+'px)';F.refocus()};
F.show=function(n,c){if(!F.open)ret=F.key;else $('p-'+F.open).classList.remove('open');F.open=n;F.gy=0;if(n==='set')cat=c||0;if(n==='busca')q='';
 var p=$('p-'+n);p.innerHTML=P[n]();p.classList.add('open');tv.classList.add('modal');tv.classList.toggle('look',n==='set');tv.classList.remove('side');F.arm();F.focus(n==='set'&&c?F.find('cats-'+c):p.querySelector('.f'))};
F.close=function(){if(!F.open)return;$('p-'+F.open).classList.remove('open');F.open=null;tv.classList.remove('modal');tv.classList.remove('look');F.draw();F.jump(F.find(ret)||F.first('hero'))};
F.setCat=function(e){if(e.dataset.z==='cats'){var c=+e.dataset.k.slice(5);if(c!==cat){cat=c;F.paint()}}};
F.type=function(c){if(c===null)q=q.slice(0,-1);else if(q.length<22&&!(c===' '&&!q))q+=c;F.paint()};
F.adj=function(k,n){var S=F.S,c=function(v,m){return Math.max(0,Math.min(m,v))};if(k==='vol'){F.tv.setVolume(F.tv.volume+n);F.paint();return}if(k==='alpha')S.alpha=c(S.alpha+n,4);if(k==='scale')S.scale=c(S.scale+n,2);if(k==='dim')S.dim=c(S.dim-n,4);F.apply();F.paint()};
F.opt=function(k,n){var L=F.options[k],i=L.map(function(x){return x[0]}).indexOf(F.S[k]);F.S[k]=L[(i+n+L.length)%L.length][0];F.apply();F.paint();if(k==='trans')F.demo()};
F.moveIn=function(d,e){var a=e.dataset.a,z=e.dataset.z,n;
 if((d==='left'||d==='right')&&a.indexOf('adj:')===0)return F.adj(a.slice(4),d==='right'?1:-1);
 if((d==='left'||d==='right')&&a.indexOf('opt:')===0)return F.opt(a.slice(4),d==='right'?1:-1);
 if(z==='cats'&&d==='right')return F.focus(F.first('opts'));
 if(z==='opts'&&d==='left'&&!F.near(z,d,e))return F.focus(F.find('cats-'+cat));
 if(z==='res'&&d==='left')return F.focus(F.closest(['keys'],e));
 n=F.near(z,d,e);if(!n&&z==='apps'&&d==='down'){var L=F.list(z),i=L.indexOf(e);if(Math.floor(i/6)<Math.floor((L.length-1)/6))n=L[L.length-1]}
 if(!n&&z==='keys'&&d==='right'&&F.first('res'))n=F.closest(['res'],e);
 if(n){F.focus(n);F.setCat(n)}};
F.backIn=function(){if(F.cur&&F.cur.dataset.z==='opts')F.focus(F.find('cats-'+cat));else F.close()};
F.enterCat=function(){F.focus(F.first('opts'))};
})(window.Flux);
