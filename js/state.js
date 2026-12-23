/* Preferencias salvas na TV. */
(function(F){'use strict';
var KEY='fluxcode-v2';
F.defaults={tema:'abissal',viva:true,fundo:true,fx:'poeira',trans:'deslizar',ring:'contorno',auto:true,every:8,idle:1,alpha:2,dim:0,scale:1,still:false,night:false,pins:null,recent:[],asked:false};
var s;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
F.S=Object.assign({},F.defaults,s||{});
if(!s&&window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)F.S.still=true;
if(!/^(abissal|grafite|aurora|jabuticaba|cobre|mata|vinho|duna)$/.test(F.S.tema))F.S.tema='abissal';
F.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})};
F.apply=function(){var S=F.S,r=document.documentElement,q=function(i){return document.getElementById(i)};
 r.style.setProperty('--pa',[.96,.8,.62,.46,.3][S.alpha]);r.style.setProperty('--fs',[1.03,1.05,1.08][S.scale]);
 q('tv').classList.toggle('still',S.still);
 q('night').style.opacity=S.night?.28:0;q('dimm').style.opacity=S.dim*.13;if(F.look)F.look();
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
})(window.Flux);
