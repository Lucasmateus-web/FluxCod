/* Navegacao por zonas: cada direcao so alcanca zonas declaradas aqui, entao o foco nunca pula de regiao. */
(function(F){'use strict';
var tv=document.getElementById('tv'),C=['tabs','hero','rec'],R=['srch','trend','cont'];
var MAP={side:{right:['nav']},
 nav:{left:['side'],right:C,down:['dock']},
 tabs:{left:['nav'],right:['srch'],down:['hero']},
 hero:{left:['nav'],right:R,up:['tabs'],down:['rec','dock']},
 rec:{left:['nav'],right:['cont'],up:['hero'],down:['dock']},
 srch:{left:['tabs'],down:['trend']},trend:{left:C,up:['srch'],down:['cont']},cont:{left:C,up:['trend'],down:['dock']},
 dock:{left:['side'],up:['nav','rec','cont']}};
var VERT={side:1,nav:1,trend:1,cont:1},OPP={up:'down',down:'up',left:'right',right:'left'},origin=null;
F.cur=null;F.key=null;
F.find=function(k){return k?tv.querySelector('[data-k="'+k+'"]'):null};
F.list=function(z){return[].slice.call(tv.querySelectorAll('[data-z="'+z+'"]'))};
F.first=function(z){return F.list(z)[0]||null};
function mid(e){var r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}
function best(zs,e,h){var c=mid(e),b=null,s=1e9,cl=document.getElementById('clip').getBoundingClientRect();
 zs.forEach(function(z){F.list(z).forEach(function(q){var m=mid(q);if(z==='rec'&&(m[0]<cl.left||m[0]>cl.right))return;
  var dx=Math.abs(m[0]-c[0]),dy=Math.abs(m[1]-c[1]),v=h?dy*3+dx:dx*3+dy;if(v<s){s=v;b=q}})});return b}
F.focus=function(e){if(!e)return;if(F.cur)F.cur.classList.remove('on');F.cur=e;F.key=e.dataset.k;e.classList.add('on');F.onfocus(e)};
/* Depois de redesenhar um bloco, devolve o destaque ao mesmo item. */
F.refocus=function(){var e=F.find(F.key);if(e&&e!==F.cur){F.cur=e;e.classList.add('on')}};
F.jump=function(e){origin=null;F.focus(e)};
F.move=function(d){var e=F.cur;if(!e)return;if(F.open)return F.moveIn(d,e);
 var z=e.dataset.z,L=F.list(z),i=L.indexOf(e),v=d==='up'||d==='down',n=null,step=d==='up'||d==='left'?-1:1;
 if(z==='side'&&d==='right'){F.jump(F.find(F.back)||F.first('hero'));return}
 if(!!VERT[z]===v)n=L[i+step];
 if(!n&&origin&&origin.to===F.key&&origin.d===OPP[d])n=F.find(origin.from);
 if(!n&&MAP[z][d]){var zs=MAP[z][d];if(z==='hero'&&d==='down')zs=F.first('rec')?['rec']:['dock'];n=z==='nav'&&d==='left'?F.first('side'):best(zs,e,!v)}
 if(n){var x=n.dataset.z!==z;origin=x?{from:F.key,to:n.dataset.k,d:d}:null;F.focus(n)}};
F.near=function(z,d,e){var c=mid(e),h=d==='left'||d==='right',b=null,s=1e9;F.list(z).forEach(function(q){if(q===e)return;
 var m=mid(q),dx=m[0]-c[0],dy=m[1]-c[1],p=d==='up'?-dy:d==='down'?dy:d==='left'?-dx:dx,o=Math.abs(h?dy:dx);
 if(p>4&&o<=p*1.2&&p+o*3<s){s=p+o*3;b=q}});return b};
F.closest=function(zs,e){return best(zs,e,true)};
})(window.Flux);
