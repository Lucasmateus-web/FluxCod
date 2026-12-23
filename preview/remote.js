/* Controle na tela e enquadramento para celular. So entra na previa, nunca no app da TV. */
(function(F){'use strict';
var $=function(i){return document.getElementById(i)},tv=$('tv'),sc=1,bw=0;F.zoomed=false;
F.onpan=function(){var x=0;if(F.zoomed&&F.cur){var a=F.cur.getBoundingClientRect(),t=tv.getBoundingClientRect(),r=(a.left-t.left+a.width/2)/(t.width/1920);x=Math.max(bw-1920*sc,Math.min(0,bw/2-r*sc))}tv.style.transform='translateX('+x+'px) scale('+sc+')'};
F.fit=function(){var w=innerWidth,h=innerHeight,port=w/h<1.15,land=!port&&matchMedia('(pointer:coarse)').matches&&h<620,b=$('box').style;if(!port)F.zoomed=false;
 document.body.className=port?'port':land?'land':'';var aw=port?w-(w<700?0:32):land?w-214:w;bw=aw;
 if(F.zoomed)sc=Math.max(Math.min(h-370,h*.52)/1080,aw/1920);else{sc=Math.min(aw/1920,(port?h-(h>700?330:300):h)/1080);bw=1920*sc}
 b.cssText='width:'+bw+'px;height:'+1080*sc+'px';tv.classList.remove('pan');F.onpan();void tv.offsetWidth;tv.classList.toggle('pan',F.zoomed)};
$('rc').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.id==='zoom'){F.zoomed=!F.zoomed;b.textContent=F.zoomed?'Ver tudo':'Aproximar';F.fit()}else F.press(+b.dataset.k)});
F.fit();try{window.focus()}catch(e){}
})(window.Flux);
