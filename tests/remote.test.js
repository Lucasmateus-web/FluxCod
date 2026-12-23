/* Percorre a Home com o controle remoto, ligada a uma TV simulada.
   CHROME=/caminho/chrome npm test   (use Chromium 79 e 87 para reproduzir webOS 6.0 e 22) */
const p=require('puppeteer-core'),path=require('path'),TV=require('./tv-simulada'),SH=process.env.SHOTS;
(async()=>{const libs=process.env.CHROME_LIBS,old=!!process.env.OLD;let tv=await TV.start({delay:900});
const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',env:libs?{...process.env,LD_LIBRARY_PATH:libs}:process.env,args:['--no-sandbox','--headless','--allow-file-access-from-files'].concat(old?['--disable-gpu','--single-process','--no-zygote']:[]),defaultViewport:{width:1920,height:1080}});
console.log(await b.version());const g=await b.newPage(),errs=[];g.on('pageerror',e=>errs.push(e.message));await g.evaluateOnNewDocument(TV.bridge);
const w=t=>new Promise(r=>setTimeout(r,t)),url='file://'+path.resolve(__dirname,'../index.html');await g.goto(url);
const M={U:'ArrowUp',D:'ArrowDown',L:'ArrowLeft',R:'ArrowRight',O:'Enter',B:'Escape'};let bad=0;
const eq=(n,a,x)=>{if(JSON.stringify(a)!==JSON.stringify(x)){bad++;console.log('FALHA',n,JSON.stringify(a),'esperado',JSON.stringify(x))}};
const where=()=>g.evaluate(()=>Flux.key+'|'+(Flux.open||''));
const T=async(s,want)=>{for(const c of s){await g.keyboard.press(M[c]);await w(40)}await w(480);eq(s,await where(),want)};
const shot=async f=>{if(SH){await w(900);await g.screenshot({path:SH+f+'.jpg',type:'jpeg',quality:85})}};
const uris=()=>tv.log.filter(m=>m.uri).map(m=>m.uri.replace('ssap://',''));
// primeiro uso: convite, pedido na TV, dados reais
await w(2000);eq('convite',await where(),'link-go|link');eq('sem pedido antes do OK',tv.prompts,0);eq('apps confirmados pela TV',await g.evaluate(()=>Flux.tv.apps.map(a=>a.id)),['netflix','com.webos.app.livetv','com.webos.app.browser']);await shot('link');
await g.keyboard.press('Enter');await w(400);eq('aguardando',await g.evaluate(()=>Flux.tv.link),'asking');await w(3200);eq('aceito',await where(),'hero-go|');eq('um pedido',tv.prompts,1);
eq('apps',await g.evaluate(()=>[Flux.tv.apps.length,Flux.tv.inputs.length,Flux.tv.channels.length,Flux.tv.volume,Flux.tv.net,Flux.tv.info.modelName]),[23,3,200,12,'Casa','OLED55TESTE']);
eq('sem HTML injetado',await g.evaluate(()=>[!!window.XSS,document.querySelectorAll('img[src="x"]').length]),[false,0]);
await shot('home');
await T('D','chips-all|');await T('D','rec-app:netflix|');await T('RRRRRRRR','rec-app:app.n3|');await shot('rec');await T('LLLLLLLL','rec-app:netflix|');await T('L','side-set|');await shot('side');await T('B','rec-app:netflix|');
await T('B','hero-go|');await T('RRRR','trend-inputHDMI_3|');await T('L','hero-auto|');await T('B','hero-go|');await T('U','top-srch|');await T('RR','top-vol|');await T('D','trend-inputHDMI_1|');await T('B','hero-go|');
await T('L','side-vol|');await T('O','vol-v|vol');await T('RRR','vol-v|vol');eq('volume na TV',tv.vol,15);await T('DO','vol-m|vol');eq('mudo na TV',tv.muted,true);await shot('vol');await T('B','side-vol|');
await T('UO','apps-netflix|apps');await T('DDDDD','apps-app.n13|apps');await shot('apps');await T('B','side-apps|');await T('DDO','cats-0|set');
// cores e efeitos
await T('R','opts-abissal|set');await g.evaluate(()=>Flux.focus(Flux.find('opts-cobre')));await T('O','opts-cobre|set');eq('tema',await g.evaluate(()=>[document.documentElement.classList.contains('t-cobre'),/cobre-/.test(document.querySelector('#slides').innerHTML)]),[true,true]);await shot('cores');
await g.evaluate(()=>{Flux.focus(Flux.find('cats-1'));Flux.setCat(Flux.cur)});await T('R','opts-auto|set');await T('DDR','opts-trans|set');eq('transicao',await g.evaluate(()=>Flux.S.trans),'cortina');await T('DRR','opts-fx|set');eq('efeito',await g.evaluate(()=>[Flux.S.fx,document.querySelectorAll('#fx .l').length]),['chuva',2]);await shot('efeitos');await T('B','cats-1|set');await T('DD','cats-3|set');await T('R','opts-link|set');await shot('set');await T('BB','side-set|');
// fundo do aplicativo em foco
await g.evaluate(()=>{Flux.S.every=2;Flux.apply();Flux.close();Flux.jump(Flux.find('rec-app:netflix'))});await w(3500);eq('fundo do app',await g.evaluate(()=>[document.querySelectorAll('#slides canvas').length>0,document.querySelector('#ht h1').textContent]),[true,'Netflix']);await g.evaluate(()=>Flux.jump(Flux.find('hero-go')));await w(2800);eq('slides voltam',await g.evaluate(()=>document.querySelector('#ht h1').textContent!=='Netflix'),true);await g.evaluate(()=>Flux.jump(Flux.find('side-set')));
// slide automatico: passa, pausa, continua, nao anda com painel aberto
await T('B','hero-go|').catch(()=>0);await g.evaluate(()=>{Flux.S.every=2;Flux.apply();Flux.jump(Flux.find('hero-go'));Flux.arm()});
const slide=()=>g.evaluate(()=>document.querySelector('#ht h1').textContent);const a0=await slide();await w(3000);const a1=await slide();eq('slide andou',a0!==a1,true);await w(2100);eq('andou de novo',a1!==await slide(),true);await shot('slide');
await g.evaluate(()=>Flux.jump(Flux.find('hero-auto')));await T('O','hero-auto|');const p0=await slide();await w(3500);eq('pausado',await slide(),p0);await T('O','hero-auto|');await g.evaluate(()=>Flux.show('vol'));const p1=await slide();await w(3500);eq('parado com painel',await slide(),p1);await g.evaluate(()=>{Flux.close();Flux.S.every=20;Flux.apply();Flux.arm()});
await g.evaluate(()=>Flux.idle());await shot('vitrine');const k0=await where();await T('R',k0);eq('vitrine saiu',await g.evaluate(()=>document.querySelector('#tv').classList.contains('vitrine')),false);await T('B','hero-go|');
// abrir app, entrada e erro
await g.evaluate(()=>{Flux.jump(Flux.find('rec-app:netflix'))});await T('','rec-app:netflix|');await g.keyboard.press('Enter');await w(260);if(SH)await g.screenshot({path:SH+'fly.jpg',type:'jpeg'});await w(700);
eq('abriu',await g.evaluate(()=>LUNA.filter(l=>/launch$/.test(l[0])).pop()[1].id),'netflix');await g.evaluate(()=>Flux.returned());await w(400);eq('recente',await g.evaluate(()=>document.querySelector('#cont .cw span').firstChild.data),'Netflix');
await g.evaluate(()=>Flux.jump(Flux.find('trend-inputHDMI_1')));await g.keyboard.press('Enter');await w(900);eq('entrada',uris().includes('tv/switchInput'),true);await g.evaluate(()=>Flux.returned());
await g.evaluate(()=>Flux.jump(Flux.find('hero-go')));await w(300);
// fixar
await g.evaluate(()=>Flux.jump(Flux.find('dock-app:netflix')));await w(700);await g.evaluate(()=>Flux.jump(Flux.find('hero-pin')));await T('O','hero-pin|');eq('dock',await g.evaluate(()=>[Flux.list('dock').length,!!Flux.find('dock-app:netflix')]),[7,false]);await T('O','hero-pin|');
// canais e busca
await g.evaluate(()=>Flux.jump(Flux.find('chips-channels')));await T('O','chips-channels|');eq('canais',await g.evaluate(()=>Flux.list('rec').length),120);await shot('canais');await g.evaluate(()=>Flux.jump(Flux.find('chips-all')));await T('O','chips-all|');
await g.evaluate(()=>Flux.jump(Flux.find('top-srch')));await T('O','keys-a|busca');for(const k of 'you'){await g.evaluate(k=>Flux.focus(Flux.find('keys-'+k)),k);await g.keyboard.press('Enter')}await w(200);eq('busca',await g.evaluate(()=>Flux.list('res').map(e=>e.dataset.a)),['run:app:youtube.leanback.v4']);await shot('busca');await T('B','top-srch|');
// caminhada aleatoria sem OK
let out=0;for(let i=0;i<300;i++){await g.keyboard.press(M['UDLRUDLRB'[Math.random()*9|0]]);if(i%20===0){await w(800);const v=await g.evaluate(()=>{const o=document.querySelectorAll('.f.on');if(o.length!==1)return'focos='+o.length+' '+Flux.key;const r=o[0].getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.left>=0&&r.top>=0&&r.right<=1921&&r.bottom<=1081&&o[0].contains(e)?'':Flux.key+'|'+Flux.open+JSON.stringify(r)});if(v){out++;console.log('FOCO',v)}}}
// segunda abertura: sem novo pedido; TV cai e volta
await g.goto(url);await w(1800);eq('sem novo pedido',[tv.prompts,await g.evaluate(()=>Flux.tv.link),await g.evaluate(()=>Flux.open)],[1,'ok',null]);
const key=tv.key;await tv.stop();await w(600);tv=await TV.start({});tv.key=key;await w(3500);eq('reconectou',await g.evaluate(()=>Flux.tv.link),'ok');await tv.stop();
// recusa
tv=await TV.start({refuse:true});await g.evaluate(()=>localStorage.clear());await g.goto(url);await w(2000);await g.keyboard.press('Enter');await w(1200);eq('recusado',await g.evaluate(()=>[Flux.tv.link,Flux.open]),['refused','link']);await shot('recusa');await T('RO','hero-go|');await tv.stop();
console.log('falhas',bad,'| foco fora',out,'| erros',errs.length,errs);await b.close();process.exit(bad||out||errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
