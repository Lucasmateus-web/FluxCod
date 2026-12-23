/* Gera dist/preview.html: a mesma Home em um unico arquivo, com controle na tela. Uso: npm run preview */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const uri=(f,m)=>'data:'+m+';base64,'+fs.readFileSync(path.join(root,f)).toString('base64');
let css=rd('css/tokens.css').replace(/url\(\.\.\/(assets\/fonts\/[^)]+)\)/g,(_,f)=>`url(${uri(f,'font/woff2')})`)+rd('css/app.css')+rd('preview/remote.css');
const art={};for(const f of fs.readdirSync(path.join(root,'assets/art')))art[path.basename(f,'.jpg')]=uri('assets/art/'+f,'image/jpeg');
const js=['icons','data','state','tv','fx','cena','focus','panels','app'].map(n=>`<script>\n${rd('js/'+n+'.js')}</script>`).join('\n');
const meta='<meta name="claude:search" content="Protótipo navegável da Home do FluxCode para Smart TVs LG webOS. A pessoa navega com setas, OK e Voltar, ou com o controle na tela, por slides em tela inteira que passam sozinhos, painéis de vidro, oito temas de cor, efeitos, aplicativos, entradas, canais, busca e dock. Visual escuro e cinematográfico. TV app UI mockup.">';
let h=rd('index.html').replace('</title>',()=>'</title>\n'+meta).replace(/<link rel="stylesheet"[^>]*>\n/g,'').replace('</head>',()=>`<style>\n${css}</style>\n</head>`)
 .replace(/<script src[\s\S]*<\/script>/,()=>rd('preview/remote.html')+`<script>window.FLUX_ART=${JSON.stringify(art)}</script>\n<script>\n${rd('preview/sample.js')}</script>\n${js}\n<script>\n${rd('preview/remote.js')}</script>`);
fs.mkdirSync(path.join(root,'dist'),{recursive:true});fs.writeFileSync(path.join(root,'dist/preview.html'),h);console.log('dist/preview.html',(h.length/1024|0)+' KB');
