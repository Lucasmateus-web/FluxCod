/* Percorre a Home so com o controle remoto.
   CHROME=/caminho/chrome npm test   (use Chromium 79 e 87 para reproduzir webOS 6.0 e 22) */
const p=require('puppeteer-core'),path=require('path'),SH=process.env.SHOTS;
(async()=>{const libs=process.env.CHROME_LIBS,old=!!process.env.OLD;
const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',env:libs?{...process.env,LD_LIBRARY_PATH:libs}:process.env,args:['--no-sandbox','--headless','--allow-file-access-from-files'].concat(old?['--disable-gpu','--single-process','--no-zygote']:[]),defaultViewport:{width:1920,height:1080}});
const g=await b.newPage(),errs=[];g.on('pageerror',e=>errs.push(e.message));g.on('requestfailed',r=>errs.push(r.url()));
await g.goto('file://'+path.resolve(__dirname,'../index.html'));const w=t=>new Promise(r=>setTimeout(r,t));await w(1200);console.log(await b.version());
const M={U:'ArrowUp',D:'ArrowDown',L:'ArrowLeft',R:'ArrowRight',O:'Enter',B:'Escape'};let bad=0;
const T=async(s,want)=>{for(const c of s){await g.keyboard.press(M[c]);await w(30)}await w(450);const r=await g.evaluate(()=>Flux.key+'|'+(Flux.open||''));if(r!==want){bad++;console.log('FALHA',s,r,'esperado',want)}};
const shot=async f=>{if(SH){await w(700);await g.screenshot({path:SH+f+'.jpg',type:'jpeg',quality:85})}};
await shot('home');
await T('RR','hero-next|');await T('R','trend-vidro|');await T('L','hero-next|');await T('LLL','nav-p0|');await T('L','side-home|');await shot('side');await T('R','nav-p0|');
await T('R','hero-play|');await T('D','rec-vidro|');await T('RRRR','rec-orbita|');await shot('rec');await T('LLLL','rec-vidro|');await T('D','dock-1|');await T('U','rec-vidro|');
await T('O','det-play|det');await shot('det');await T('RO','det-save|det');await T('B','rec-vidro|');await T('B','hero-play|');
await T('U','tabs-filme|');await T('RO','tabs-serie|');await T('B','hero-play|');await T('D','rec-cidade|');await T('B','hero-play|');await T('ULO','tabs-all|');
await T('RRRR','tabs-note|');await T('O','note-0|note');await shot('note');await T('B','tabs-note|');await T('RR','srch-0|');await T('O','keys-a|busca');
await T('RRRRRDO','keys-l|busca');await T('LLLLLDRRO','keys-o|busca');await shot('busca');await T('B','srch-0|');
await T('DDDDD','cont-orbita|');await T('D','dock-7|');await T('U','cont-orbita|');await T('B','hero-play|');
await T('LL','side-home|');await T('DDDDO','cats-0|set');await T('R','opts-azul|set');await shot('set');await T('O','opts-azul|set');await T('BB','side-set|');await T('R','nav-p0|');await shot('azul');
let out=0;for(let i=0;i<400;i++){await g.keyboard.press(M['UDLRUDLROB'[Math.random()*10|0]]);if(i%20===0){await w(700);const v=await g.evaluate(()=>{const o=document.querySelectorAll('.f.on');if(o.length!==1)return'focos='+o.length;const r=o[0].getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.left>=0&&r.top>=0&&r.right<=1920&&r.bottom<=1080&&o[0].contains(e)?'':Flux.key+'|'+Flux.open+JSON.stringify(r)});if(v){out++;console.log('FOCO',v)}}}
console.log('falhas',bad,'| foco fora',out,'| erros',errs.length,errs);await b.close();process.exit(bad||out||errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
