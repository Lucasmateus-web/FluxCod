/* Testa o auxiliar da TV e o vigia do computador contra a TV simulada, com TLS autoassinado. */
const TV=require('./tv-simulada'),cp=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),Module=require('module');
const w=t=>new Promise(r=>setTimeout(r,t)),D=fs.mkdtempSync(path.join(os.tmpdir(),'flux-'));let bad=0;const eq=(n,a,b)=>{const ok=JSON.stringify(a)===JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok   ':'FALHA',n,ok?'':JSON.stringify(a)+' esperado '+JSON.stringify(b))};
const cert=n=>{cp.execSync(`openssl req -x509 -newkey rsa:2048 -nodes -keyout ${D}/k${n} -out ${D}/c${n} -days 2 -subj /CN=tv${n}`,{stdio:'ignore'});return{key:fs.readFileSync(`${D}/k${n}`),cert:fs.readFileSync(`${D}/c${n}`)}};
(async()=>{const tls=cert(1);
/* auxiliar: webos-service so existe na TV, entao entra um substituto */
const M={},real=Module._load;Module._load=function(n,...a){return n==='webos-service'?function(){this.register=(k,f,c)=>{M[k]=[f,c]}}:real.call(this,n,...a)};require('../service/service.js');Module._load=real;
if(process.argv[2]!=='vigia'){const p=require('puppeteer-core');let tv=await TV.start({tls,semNavegador:true});
const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',env:process.env.CHROME_LIBS?{...process.env,LD_LIBRARY_PATH:process.env.CHROME_LIBS}:process.env,args:['--no-sandbox','--headless','--allow-file-access-from-files'],defaultViewport:{width:1920,height:1080}}),g=await b.newPage(),msgs={};
await g.exposeFunction('auxCall',(id,k,payload)=>{if(k==='cancelar'){const m=msgs[id];if(m)M[m.k][1](m);return}const m=msgs[id]={k,payload,respond:r=>g.evaluate((i,r)=>window.auxCb[i]&&window.auxCb[i](r),id,r).catch(()=>{})};M[k][0](m)});
await g.evaluateOnNewDocument(TV.bridge);await g.goto('file://'+path.resolve(__dirname,'../index.html'));await w(2000);await g.keyboard.press('Enter');await w(4500);
eq('tela barrada pela TV',tv.barrados>0,true);eq('apps pelo auxiliar',await g.evaluate(()=>[Flux.tv.link,Flux.tv.via,Flux.tv.apps.length,Flux.tv.inputs.length,Flux.tv.volume]),['ok','aux',23,3,12]);
eq('icones embutidos',await g.evaluate(()=>Flux.tv.apps.filter(a=>a.icon.indexOf('data:image/png')===0).length),22);eq('um pedido so',tv.prompts,1);
await g.evaluate(()=>Flux.tv.setVolume(33));await w(300);eq('volume',tv.vol,33);
const cena=id=>g.evaluate(id=>new Promise(r=>{let c;Flux.appScene(Flux.tv.find('app',id),v=>c=v);setTimeout(()=>r([!!c.real,c.main]),1500)}),id);eq('fundo com a tela de abertura do app',(await cena('netflix'))[0],true);eq('tela lisa e trocada pelo cenario',(await cena('youtube.leanback.v4'))[0],false);
const n=tv.barrados;await g.reload();await w(2200);eq('segunda vez vai direto',await g.evaluate(()=>[Flux.tv.link,Flux.tv.via]),['ok','aux']);eq('sem nova recusa',[tv.barrados,tv.prompts],[n,1]);
const no=[];M.icone[0]({payload:{url:'http://192.168.0.1:80/x'},respond:r=>no.push(r.errorText)});eq('icone so da TV',no,['endereco']);await b.close();await tv.stop()}
/* vigia */
let tv=await TV.start({tls,front:'com.webos.app.hdmi1'});const env={...process.env,FLUXCODE_DIR:D+'/cfg'},go=(...a)=>{const c=cp.spawn(process.execPath,[path.join(__dirname,'../tools/ao-ligar.js'),'127.0.0.1',...a],{env});c.out='';c.stdout.on('data',d=>c.out+=d);c.stderr.on('data',d=>c.out+=d);return c};
let c=go();await w(2500);const L=()=>(tv.launched||[]).length;eq('nao interrompe o HDMI',[tv.prompts,L()],[1,0]);tv.front('com.webos.app.home');await w(300);eq('abre ao aparecer a Home',tv.launched,['com.fluxcode.tv']);tv.front('com.webos.app.home');await w(300);eq('dois toques em Inicio ficam na LG',L(),1);await w(3000);tv.front('netflix');tv.front('com.webos.app.home');await w(300);eq('volta a abrir',L(),2);
const key=tv.key;await tv.stop();await w(1500);tv=await TV.start({tls,front:'com.webos.app.home'});tv.key=key;await w(9000);eq('TV desligou e ligou',[tv.launched,tv.prompts],[['com.fluxcode.tv'],0]);c.kill();
c=go('--so-ao-ligar');await w(2500);const n0=L();tv.front('netflix');tv.front('com.webos.app.home');await w(400);eq('so ao ligar',[n0,L()],[2,2]);c.kill();await tv.stop();
tv=await TV.start({tls:cert(2),front:'com.webos.app.home'});c=go();await w(2500);eq('outra TV no mesmo IP e recusada',[tv.conns||0,/identidade da TV mudou/.test(c.out)],[0,true]);c.kill();await tv.stop();
console.log('falhas',bad);process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
