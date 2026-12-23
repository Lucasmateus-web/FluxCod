/* Preferencias salvas na TV. */
(function(F){'use strict';
var KEY='fluxcode-v2';
F.defaults={azul:false,alpha:2,dim:0,scale:1,still:false,night:false,pins:null,recent:[],asked:false};
var s;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
F.S=Object.assign({},F.defaults,s||{});
if(!s&&window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)F.S.still=true;
F.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})};
F.apply=function(){var S=F.S,r=document.documentElement,q=function(i){return document.getElementById(i)};
 r.style.setProperty('--pa',[1,.9,.82,.72,.6][S.alpha]);r.style.setProperty('--fs',[1.03,1.05,1.08][S.scale]);
 r.classList.toggle('azul',S.azul);q('tv').classList.toggle('still',S.still);
 q('night').style.opacity=S.night?.28:0;q('dimm').style.opacity=S.dim*.13;
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
})(window.Flux);
