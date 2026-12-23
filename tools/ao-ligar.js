/* Vigia do computador: quando a TV liga e mostra a tela inicial da LG, abre o FluxCode.
   Nao altera nada na TV. Uso:
     npm run ligar -- 192.168.1.107            testa agora, nesta janela
     npm run ligar -- 192.168.1.107 instalar   inicia junto com o Windows
     npm run ligar -- remover                  desfaz
   Opcao: --so-ao-ligar  nao mexe no botao Inicio do controle */
'use strict';
const WebSocket = require('ws'), tls = require('tls'), fs = require('fs'), path = require('path'), os = require('os');
const APP = 'com.fluxcode.tv', HOME = 'com.webos.app.home', args = process.argv.slice(2), only = args.includes('--so-ao-ligar');
const dir = process.env.FLUXCODE_DIR || path.join(process.env.APPDATA || path.join(os.homedir(), '.config'), 'FluxCode'), file = path.join(dir, 'vigia.json');
const start = path.join(process.env.APPDATA || '', 'Microsoft/Windows/Start Menu/Programs/Startup/FluxCode ao ligar.vbs');
const log = (...a) => console.log(new Date().toLocaleTimeString('pt-BR'), ...a);
let cfg = {}; try { cfg = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {}
const save = () => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, JSON.stringify(cfg), { mode: 0o600 }); };
const ip = args.find(a => /^\d{1,3}(\.\d{1,3}){3}$/.test(a)) || cfg.ip;
if (args.includes('remover')) { if (fs.existsSync(start)) fs.unlinkSync(start); log('Pronto: o vigia não inicia mais com o Windows. Se ele estiver rodando, encerre a sessão ou reinicie o computador.'); process.exit(0); }
if (!ip) { console.log('Informe o IP da TV. Exemplo: npm run ligar -- 192.168.1.107'); process.exit(1); }
if (cfg.ip !== ip) cfg = { ip }; save();
if (args.includes('instalar')) {
  if (process.platform !== 'win32') { console.log('A instalação automática é só para Windows.'); process.exit(1); }
  if (!cfg.key) { console.log('Primeiro rode sem "instalar" e aceite o pedido na TV.'); process.exit(1); }
  const q = s => '""' + s + '""';
  fs.writeFileSync(start, '\ufeffCreateObject("WScript.Shell").Run "' + q(process.execPath) + ' ' + q(__filename) + ' ' + ip + (only ? ' --so-ao-ligar' : '') + '", 0, False\r\n', 'utf16le');
  log('Instalado. A partir do próximo login no Windows, o vigia roda sozinho.'); process.exit(0);
}
let wait = 3000, last = 0, front = null, fresh = true;
/* O certificado da TV e autoassinado: guardamos o primeiro e recusamos se mudar */
function secure(cb) {
  const s = tls.connect({ host: ip, port: +process.env.PORTA_TLS || 3001, rejectUnauthorized: false, timeout: 4000 }, () => { const f = s.getPeerCertificate().fingerprint256; s.destroy(); cb(f); });
  s.on('error', () => cb(null)); s.on('timeout', () => { s.destroy(); cb(null); });
}
function run() {
  secure(fp => {
    if (fp && cfg.cert && cfg.cert !== fp) { log('A identidade da TV mudou. Se você trocou ou redefiniu a TV, apague', file, 'e rode de novo.'); return again(); }
    if (!fp && cfg.cert) return again();
    const url = fp ? 'wss://' + ip + ':' + (+process.env.PORTA_TLS || 3001) : 'ws://' + ip + ':3000';
    const ws = new WebSocket(url, { rejectUnauthorized: false, handshakeTimeout: 5000, checkServerIdentity: () => undefined });
    let ok = false, alive = true, beat; const send = (type, id, uri, payload) => ws.send(JSON.stringify({ type, id, uri: 'ssap://' + uri, payload: payload || {} }));
    ws.on('open', () => {
      if (fp && ws._socket.getPeerCertificate && ws._socket.getPeerCertificate().fingerprint256 !== fp) return ws.terminate();
      const payload = { forcePairing: false, pairingType: 'PROMPT', manifest: { manifestVersion: 1, appVersion: '1.0', permissions: ['LAUNCH', 'READ_RUNNING_APPS', 'READ_APP_STATUS', 'READ_INSTALLED_APPS'] } };
      if (cfg.key) payload['client-key'] = cfg.key; else log('Aceite o pedido que apareceu na TV.');
      ws.send(JSON.stringify({ type: 'register', id: 'reg', payload }));
    });
    ws.on('pong', () => { alive = true; });
    ws.on('message', d => {
      let m; try { m = JSON.parse(d); } catch (e) { return; }
      if (m.type === 'registered') { ok = true; wait = 3000; cfg.key = m.payload['client-key'] || cfg.key; if (fp) cfg.cert = fp; save(); log('Conectado à TV. Aguardando ela mostrar a tela inicial.'); front = null; fresh = true; send('subscribe', 'fg', 'com.webos.applicationManager/getForegroundAppInfo'); beat = setInterval(() => { if (!alive) return ws.terminate(); alive = false; ws.ping(); }, 10000); return; }
      if (m.id === 'reg' && m.type === 'error') { log('A TV recusou o pedido:', m.error); if (cfg.key) { delete cfg.key; save(); } else { process.exitCode = 1; stop = true; } return ws.close(); }
      if (m.id === 'fg' && m.payload && (m.type === 'error' || m.payload.returnValue === false)) return log('A TV não informou o app aberto:', m.error || m.payload.errorText);
      if (m.id === 'fg' && m.payload && 'appId' in m.payload) {
        const id = m.payload.appId || '', was = front, on = fresh || was === ''; front = id;
        if (id && id !== HOME) fresh = false;
        if (id !== HOME || (only && !on)) return;
        fresh = false;
        /* Inicio apertado duas vezes em 3 s: fica na tela da LG */
        if (Date.now() - last < 3000) { last = 0; return log('Início apertado de novo: mantendo a tela da LG.'); }
        last = Date.now(); send('request', 'go', 'system.launcher/launch', { id: APP }); log('Abrindo o FluxCode.');
      }
      if (m.id === 'go' && (m.type === 'error' || (m.payload && m.payload.returnValue === false))) log('Não abriu:', m.error || m.payload.errorText || 'confira se o FluxCode está instalado');
    });
    ws.on('error', () => {}); ws.on('close', () => { clearInterval(beat); if (ok) log('A TV desligou ou saiu da rede. Vou continuar esperando.'); again(); });
  });
}
let stop = false; function again() { if (stop) return; setTimeout(run, wait); wait = Math.min(wait * 1.6, 15000); }
log('Procurando a TV em', ip); run();
