/* Fundo de cada aplicativo, feito com material dele: tela de abertura (quando a TV informa), icone e cor.
   Desenhado uma vez em canvas e guardado; na tela so ha transform e opacity. */
(function(F){'use strict';
var W=1280,H=720,CX=800,CY=236,memo={},order=[];
var KIND=[['musica',/spotify|deezer|tidal|music|música|musica|radio|rádio|podcast|soundcloud/i],['jogo',/game|jogo|geforce|xbox|luna\b|boosteroid|twitch/i],['web',/browser|navegador|web$|internet/i],['foto',/photo|foto|gallery|galeria|media/i],['loja',/discovery|loja|store|apps/i],['vivo',/livetv|ao vivo|channel|canais|guia|guide|news|notíc|sport|esport/i]];
F.kindOf=function(x){if(x.type==='channel')return'vivo';for(var i=0;i<KIND.length;i++)if(KIND[i][1].test(x.id)||KIND[i][1].test(x.t))return KIND[i][0];return x.cat==='s'?'video':'geral'};
function hsl(hex){var c=[1,3,5].map(function(i){return parseInt(hex.substr(i,2),16)/255}),M=Math.max.apply(0,c),m=Math.min.apply(0,c),d=M-m,l=(M+m)/2,h=0;if(d){h=M===c[0]?((c[1]-c[2])/d+6)%6:M===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4}return[h*60,d?d/(1-Math.abs(2*l-1)):0,l]}
/* Cor dominante do icone, ignorando branco, preto e cinza */
function main(img){try{var c=document.createElement('canvas');c.width=c.height=24;var g=c.getContext('2d');g.drawImage(img,0,0,24,24);var d=g.getImageData(0,0,24,24).data,b={},top=null;
 for(var i=0;i<d.length;i+=4){if(d[i+3]<128)continue;var M=Math.max(d[i],d[i+1],d[i+2]),m=Math.min(d[i],d[i+1],d[i+2]);if(M-m<40||M<50)continue;var k=(d[i]>>5)+','+(d[i+1]>>5)+','+(d[i+2]>>5),q=b[k]=b[k]||[0,0,0,0];q[0]+=d[i];q[1]+=d[i+1];q[2]+=d[i+2];q[3]++;if(!top||q[3]>top[3])top=q}
 return top&&top[3]>12?'#'+[0,1,2].map(function(i){return('0'+Math.round(top[i]/top[3]).toString(16)).slice(-2)}).join(''):null}catch(e){return null}}
/* Tela de abertura lisa ou so com um spinner nao serve de fundo */
function rich(img){if(img.naturalWidth<800)return false;try{var c=document.createElement('canvas');c.width=48;c.height=27;var g=c.getContext('2d');g.drawImage(img,0,0,48,27);var d=g.getImageData(0,0,48,27).data,s=0,q=0,n=48*27;for(var i=0;i<d.length;i+=4){var v=d[i]*.3+d[i+1]*.59+d[i+2]*.11;s+=v;q+=v*v}return Math.sqrt(q/n-(s/n)*(s/n))>14}catch(e){return false}}
function rnd(s){return function(){s=(s*16807)%2147483647;return s/2147483647}}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
var MOTIF={
video:function(g,c,r){g.globalCompositeOperation='lighter';for(var i=0;i<7;i++){var a=2.35+i*.13+r()*.05,w=.035+r()*.05,G=g.createLinearGradient(1210,-40,1210+Math.cos(a)*1100,-40+Math.sin(a)*1100);G.addColorStop(0,c(82,.34));G.addColorStop(1,c(60,0));g.fillStyle=G;g.beginPath();g.moveTo(1210,-40);g.lineTo(1210+Math.cos(a-w)*1400,-40+Math.sin(a-w)*1400);g.lineTo(1210+Math.cos(a+w)*1400,-40+Math.sin(a+w)*1400);g.fill()}g.globalCompositeOperation='source-over';
 for(i=0;i<9;i++){var t=i/8,x=360+t*860,y=560-Math.sin(t*3.1)*70;g.save();g.translate(x,y);g.rotate(-.2+t*.4);g.globalAlpha=.16+t*.16;rr(g,-52,-34,104,68,10);g.fillStyle=c(70,.5);g.fill();g.fillStyle=c(12,.8);for(var k=0;k<5;k++){g.fillRect(-44+k*19,-29,9,6);g.fillRect(-44+k*19,23,9,6)}g.restore()}},
musica:function(g,c){for(var i=1;i<9;i++){g.strokeStyle=c(70,.30-i*.03);g.lineWidth=2+i*.5;g.beginPath();g.arc(CX,CY,130+i*44,0,7);g.stroke()}for(i=0;i<74;i++){var x=300+i*13.500,h=30+Math.abs(Math.sin(i*.42)*Math.cos(i*.13))*210,G=g.createLinearGradient(0,520-h/2,0,520+h/2);G.addColorStop(0,c(78,.7));G.addColorStop(1,c(45,.08));g.fillStyle=G;rr(g,x,520-h/2,7,h,3.500);g.fill()}},
jogo:function(g,c){g.lineWidth=2;for(var i=-14;i<15;i++){g.strokeStyle=c(65,.3);g.beginPath();g.moveTo(CX+i*22,400);g.lineTo(CX+i*170,720);g.stroke()}for(i=0;i<9;i++){var y=400+Math.pow(i/8,2)*320;g.strokeStyle=c(65,.1+i*.035);g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
 g.lineWidth=9;g.lineCap='round';g.lineJoin='round';[[520,130,34],[960,110,26],[610,330,22],[930,350,30]].forEach(function(p,i){g.strokeStyle=c(76,.5);g.beginPath();var x=p[0],y=p[1],s=p[2];if(i===0)g.arc(x,y,s,0,7);if(i===1){g.moveTo(x-s,y-s);g.lineTo(x+s,y+s);g.moveTo(x+s,y-s);g.lineTo(x-s,y+s)}if(i===2){g.moveTo(x,y-s);g.lineTo(x+s,y+s*.8);g.lineTo(x-s,y+s*.8);g.closePath()}if(i===3)g.rect(x-s,y-s,s*2,s*2);g.stroke()})},
web:function(g,c,r){g.lineWidth=2;for(var i=0;i<7;i++){g.strokeStyle=c(72,.34-i*.02);g.beginPath();g.ellipse(CX,CY+40,330*Math.cos(i*.26),330,0,0,7);g.stroke();g.beginPath();g.ellipse(CX,CY+40+(i-3)*92,Math.sqrt(Math.max(0,330*330-Math.pow((i-3)*92,2))),26,0,0,7);g.stroke()}for(i=0;i<26;i++){var a=r()*6.28,q=330*Math.sqrt(r());g.fillStyle=c(86,.7);g.beginPath();g.arc(CX+Math.cos(a)*q,CY+40+Math.sin(a)*q,2+r()*4,0,7);g.fill()}},
foto:function(g,c,r){for(var i=0;i<8;i++){g.save();g.translate(430+i*92,(i%2?430:120)+r()*60);g.rotate((r()-.5)*.6);g.globalAlpha=.62;g.fillStyle=c(90,.8);rr(g,-74,-58,148,122,8);g.fill();var G=g.createLinearGradient(0,-50,0,40);G.addColorStop(0,c(62,1));G.addColorStop(1,c(24,1));g.fillStyle=G;g.fillRect(-65,-49,130,84);g.fillStyle=c(86,.9);g.beginPath();g.arc(28,-24,11,0,7);g.fill();g.fillStyle=c(14,.9);g.beginPath();g.moveTo(-65,35);g.lineTo(-22,-12);g.lineTo(6,18);g.lineTo(26,2);g.lineTo(65,35);g.fill();g.restore()}},
loja:function(g,c,r){g.save();g.translate(CX,CY+60);g.rotate(-.42);g.transform(1,0,-.18,.86,0,0);for(var y=-4;y<5;y++)for(var x=-5;x<6;x++){g.fillStyle=c(40+r()*42,.1+r()*.32);rr(g,x*108-46,y*108-46,92,92,24);g.fill()}g.restore()},
vivo:function(g,c){for(var i=0;i<11;i++){g.strokeStyle=c(30+i*5,.42);g.lineWidth=30;g.beginPath();g.arc(1320,760,240+i*62,3.0,4.9);g.stroke()}},
geral:function(g,c,r){for(var i=0;i<6;i++){g.save();g.translate(CX,CY);g.rotate(-.5+i*.12);g.strokeStyle=c(70,.34-i*.04);g.lineWidth=2.500;g.beginPath();g.ellipse(0,0,220+i*74,90+i*46,0,0,7);g.stroke();var a=r()*6.28;g.fillStyle=c(84,.8);g.beginPath();g.arc(Math.cos(a)*(220+i*74),Math.sin(a)*(90+i*46),5+r()*8,0,7);g.fill();g.restore()}}};
function draw(x,icon,splash){var cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d'),hex=(icon&&main(icon))||x.color,h=hsl(hex),s=Math.round(Math.min(.78,Math.max(h[1]<.08?.06:.34,h[1]))*100),c=function(l,a){return'hsla('+Math.round(h[0])+','+s+'%,'+Math.round(l)+'%,'+a+')'},r=rnd(x.id.length*977+x.id.charCodeAt(0)*31+7);cv.main=hex;
 g.imageSmoothingQuality='high';var G=g.createLinearGradient(0,H,W,0);G.addColorStop(0,c(5,1));G.addColorStop(.5,c(15,1));G.addColorStop(1,c(30,1));g.fillStyle=G;g.fillRect(0,0,W,H);
 if(splash){/* tela de abertura real, deslocada para nao ficar sob o titulo */
  var k=Math.max(W/splash.naturalWidth,H/splash.naturalHeight),w=splash.naturalWidth*k,q=splash.naturalHeight*k,dx=210;g.drawImage(splash,0,0,2,splash.naturalHeight,0,(H-q)/2,dx+2,q);g.drawImage(splash,dx,(H-q)/2,w,q);cv.real=true;return cv}
 G=g.createRadialGradient(CX,CY,20,CX,CY,620);G.addColorStop(0,c(50,.95));G.addColorStop(1,c(24,0));g.fillStyle=G;g.fillRect(0,0,W,H);
 if(icon){var m=document.createElement('canvas');m.width=m.height=10;var t=m.getContext('2d');t.drawImage(icon,0,0,10,10);g.globalAlpha=.5;g.drawImage(m,CX-640,CY-640,1280,1280);g.globalAlpha=1}
 g.save();MOTIF[F.kindOf(x)](g,c,r);g.restore();
 function tile(px,py,z,rot,a){g.save();g.translate(px,py);g.rotate(rot);g.globalAlpha=a;g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=z*.24;g.shadowOffsetY=z*.12;rr(g,-z/2,-z/2,z,z,z*.25);g.fillStyle=x.color;g.fill();g.shadowColor='transparent';g.clip();
  if(icon)g.drawImage(icon,-z/2,-z/2,z,z);else{g.fillStyle='#fff';g.font='800 '+z*.5+'px Figtree,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(x.type==='channel'?x.num:x.t.charAt(0).toUpperCase(),0,z*.03)}
  G=g.createLinearGradient(-z/2,-z/2,z/2,z/2);G.addColorStop(0,'rgba(255,255,255,.26)');G.addColorStop(.42,'rgba(255,255,255,0)');g.fillStyle=G;g.fillRect(-z/2,-z/2,z,z);g.restore()}
 tile(CX-205,CY+128,74,.24,.5);tile(CX+196,CY-112,58,-.3,.42);tile(CX,CY,216,-.1,1);return cv}
function load(src,cb){if(!src)return cb(null);var i=new Image();i.onload=function(){cb(i)};i.onerror=function(){cb(null)};i.src=src}
function keep(id,cv){if(!memo[id]){order.push(id);if(order.length>10)delete memo[order.shift()]}memo[id]=cv}
/* cb recebe o canvas; pode ser chamado de novo quando chega material melhor */
F.appScene=function(x,cb){var id=x.type+x.id,m=memo[id];if(m)return cb(m);load(x.icon,function(ic){var first=draw(x,ic);keep(id,first);cb(first);
  if(!F.tv.real||!F.tv.image||x.type!=='app')return;
  F.tv.image(x.icon,function(d){load(d,function(real){
   (function next(i){if(i>=x.splash.length){if(real){var b=draw(x,real);if(b.main!==first.main){keep(id,b);cb(b)}}return}F.tv.image(x.splash[i],function(u){load(u,function(im){if(im&&rich(im)){var s=draw(x,real||ic,im);keep(id,s);cb(s)}else next(i+1)})})})(0)})})})};
F.sceneReset=function(){memo={};order=[]};
})(window.Flux);
