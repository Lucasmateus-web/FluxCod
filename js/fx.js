/* Temas, efeitos de ambiente e transicoes do slide. Tudo roda em transform e opacity. */
(function(F){'use strict';
var $=function(i){return document.getElementById(i)},root=document.documentElement;
/* nome, fundo, relevo, brilho, destaque, cenas proprias do tema */
F.themes={abissal:['Abissal','#041024','#14557e','#8fcbe6',['mare','sinal','ilhas','orbita','gelo']],grafite:['Grafite','#0d0e11','#4a525a','#a6d3dd',['canion','baleia','tunel','cidade','mare']],aurora:['Aurora','#03181a','#2a7c68','#9adbbd',['aurora','floresta','farol','ilhas','gelo']],jabuticaba:['Jabuticaba','#140b22','#6a4582','#cfb4e2',['baleia','vidro','orbita','cidade','mare']],cobre:['Cobre','#1a0e09','#9c5730','#e8b993',['canion','vidro','farol','tunel','gelo']],mata:['Mata','#0d140c','#566c41','#bfd2a3',['floresta','ilhas','canion','farol','baleia']],vinho:['Vinho','#1c0810','#8a3247','#ebaab0',['mare','gelo','cidade','floresta','orbita']],duna:['Duna','#17130d','#8a7048','#dfc99b',['vidro','canion','ilhas','baleia','farol']]};
F.options={fx:[['poeira','Poeira de luz'],['brasas','Brasas'],['chuva','Chuva'],['neve','Neve'],['veu','Véu de luz'],['nenhum','Nenhum']],
 trans:[['deslizar','Deslizar'],['cortina','Cortina'],['profundidade','Profundidade'],['dissolver','Dissolver']],
 ring:[['contorno','Contorno'],['halo','Halo'],['dupla','Moldura dupla']],
 every:[[6,'6 segundos'],[8,'8 segundos'],[12,'12 segundos'],[20,'20 segundos']],
 idle:[[1,'Após 1 minuto'],[3,'Após 3 minutos'],[10,'Após 10 minutos'],[0,'Desligada']]};
F.scene=function(n){var S=F.themes[F.S.tema][4];return F.art(F.S.tema+'-'+S[n%S.length])};
function rnd(s){return function(){s=(s*16807)%2147483647;return s/2147483647}}
function tile(type,k,col){var c=document.createElement('canvas');c.width=960;c.height=540;var g=c.getContext('2d'),r=rnd(97+k*31),n,i;
 function dot(x,y,q,a){var G=g.createRadialGradient(x,y,0,x,y,q);G.addColorStop(0,'rgba('+col+','+a+')');G.addColorStop(1,'rgba('+col+',0)');g.fillStyle=G;[-540,0,540].forEach(function(o){g.setTransform(1,0,0,1,0,o);g.fillRect(x-q,y-q,q*2,q*2)});g.setTransform(1,0,0,1,0,0)}
 if(type==='chuva'){g.lineCap='round';n=k?70:110;for(i=0;i<n;i++){var x=r()*960,y=r()*540,l=(k?34:20)+r()*20;g.strokeStyle='rgba('+col+','+(k?.2:.11)+')';g.lineWidth=k?1.3:.8;[-540,0,540].forEach(function(o){g.beginPath();g.moveTo(x,y+o);g.lineTo(x-l*.12,y+o+l);g.stroke()})}}
 else{n={poeira:[60,26],brasas:[46,22],neve:[120,46]}[type][k];for(i=0;i<n;i++){var big=type==='poeira'&&k&&r()>.7;dot(r()*960,r()*540,(big?9:type==='neve'?1.6+k*1.7:1.3+k*1.3)*(1+r()),(big?.1:.3+r()*.4))}}
 return c.toDataURL()}
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)}).join(',')}
F.ambient=function(){var t=F.S.still?'nenhum':F.S.fx,k=t+F.S.tema,e=$('fx');if(e._k===k)return;e._k=k;
 if(t==='nenhum'){e.innerHTML='';return}var T=F.themes[F.S.tema];
 if(t==='veu'){e.innerHTML=[[-200,-300,T[3],23],[900,-420,T[2],31],[300,300,T[2],27]].map(function(b){return'<div class="o" style="left:'+b[0]+'px;top:'+b[1]+'px;background:radial-gradient(closest-side,rgba('+rgb(b[2])+',.62),rgba('+rgb(b[2])+',0));animation:veil '+b[3]+'s ease-in-out infinite"></div>'}).join('');return}
 var col=t==='brasas'?'255,176,112':t==='poeira'?rgb(T[3]):'235,244,250',sp={poeira:[70,46],brasas:[26,17],chuva:[1.5,1],neve:[26,15]}[t],d=t==='poeira'||t==='brasas'?'up':'down';
 e.innerHTML=[0,1].map(function(i){return'<div class="w"'+(t==='chuva'?'':' style="animation:sway '+(9+i*4)+'s ease-in-out infinite alternate"')+'><div class="l" style="background-image:url('+tile(t,i,col)+');animation:'+d+' '+sp[i]+'s linear infinite"></div></div>'}).join('')};
/* Destaque acompanha a cor do app, sempre suavizada */
F.tint=function(hex){var st=root.style;if(!F.S.viva||!hex){st.removeProperty('--accent');return}var c=[1,3,5].map(function(i){return parseInt(hex.substr(i,2),16)/255}),M=Math.max.apply(0,c),m=Math.min.apply(0,c),d=M-m,h=0;
 if(d<.08){st.removeProperty('--accent');return}h=M===c[0]?((c[1]-c[2])/d+6)%6:M===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4;st.setProperty('--accent','hsl('+Math.round(h*60)+',48%,78%)')};
var n=0,url='';
/* modo: auto (transicao escolhida) ou foco (troca rapida e discreta) */
F.slide=function(src,mode,back){if(src===url)return;var own=typeof src!=='string';$('shadeb').classList.toggle('own',own);url=src;var L=$('slides').children,o=L[n],a=L[n^=1],s=a.firstChild,img=s.firstChild,t=F.S.still?'dissolver':mode==='auto'?F.S.trans:'dissolver',d=back?-1:1,D=mode==='auto'&&!F.S.still?1150:420,E='cubic-bezier(.7,0,.16,1)';
 [o,a,s].forEach(function(e){(e._a||[]).forEach(function(x){x.cancel()});e._a=[]});function run(e,f,ms){if(e.animate)e._a.push(e.animate(f,{duration:ms||D,easing:t==='dissolver'?'ease':E,fill:'both'}))}
 img.innerHTML='';if(own){img.style.backgroundImage='none';img.appendChild(src)}else img.style.backgroundImage='url('+src+')';a.style.zIndex=2;o.style.zIndex=1;
 if(t==='deslizar'){run(a,[{transform:'translateX('+100*d+'%)'},{transform:'none'}]);run(o,[{transform:'none'},{transform:'translateX('+-34*d+'%)'}])}
 else if(t==='cortina'){run(a,[{transform:'translateX('+100*d+'%)'},{transform:'none'}]);run(s,[{transform:'translateX('+-100*d+'%)'},{transform:'none'}])}
 else if(t==='profundidade'){run(a,[{opacity:0,transform:'scale(1.22)'},{opacity:1,transform:'none'}]);run(o,[{transform:'none'},{transform:'scale(.92)'}])}
 else run(a,[{opacity:0},{opacity:1}])};
F.look=function(){var c=root.classList;Object.keys(F.themes).forEach(function(k){c.toggle('t-'+k,k===F.S.tema)});var tv=$('tv');['halo','dupla'].forEach(function(k){tv.classList.toggle('r-'+k,F.S.ring===k)});tv.style.setProperty('--every',F.S.every+'s');F.ambient()};
F.wipe=function(){var w=$('wipe');if(F.S.still||!w.animate)return;w.style.background=F.themes[F.S.tema][3];w.animate([{transform:'scale(.1)',opacity:.75},{transform:'scale(7)',opacity:0}],{duration:900,easing:'cubic-bezier(.2,.7,.2,1)'})};
})(window.Flux);
