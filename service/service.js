/* Usado so quando a TV recusa a conexao feita pela tela do app.
   Fala apenas com a propria TV (127.0.0.1) e so depois que a pessoa aceita o pedido. */
'use strict';
const Service = require('webos-service'), connect = require('./ws'), http = require('http'), https = require('https');
const service = new Service('com.fluxcode.tv.service'); let sock = null, owner = null;
service.register('conectar', m => {
  if (sock) { const o = sock; sock = null; o.close(); }
  owner = m; const say = p => { if (owner === m) m.respond(Object.assign({ returnValue: true, subscribed: true }, p)); };
  const go = i => {
    const [port, tls] = [[3001, true], [3000, false]][i]; let opened = false, me;
    me = connect('127.0.0.1', port, tls, {
      open: () => { opened = true; say({ evento: 'aberto', porta: port }); },
      message: t => say({ evento: 'mensagem', dados: t }),
      close: w => { if (sock !== me) return; if (!opened && i === 0) return go(1); sock = null; say({ evento: 'fechado', motivo: w }); }
    });
    sock = me;
  };
  go(0);
}, m => { if (owner === m) { owner = null; if (sock) { const o = sock; sock = null; o.close(); } } });
service.register('enviar', m => { if (sock && typeof m.payload.dados === 'string') { sock.send(m.payload.dados); m.respond({ returnValue: true }); } else m.respond({ returnValue: false, errorText: 'sem conexao' }); });
/* Icones: busca somente na propria TV */
service.register('icone', m => {
  const u = /^(https?):\/\/(?:127\.0\.0\.1|localhost):(\d+)(\/[^\s#]*)$/.exec(m.payload.url || ''); let done = false;
  const fim = r => { if (!done) { done = true; m.respond(r); } }, nao = t => fim({ returnValue: false, errorText: t });
  if (!u || (u[2] !== '3000' && u[2] !== '3001')) return nao('endereco');
  const q = (u[1] === 'https' ? https : http).get({ host: '127.0.0.1', port: +u[2], path: u[3], rejectUnauthorized: false, timeout: 5000 }, r => {
    const t = String(r.headers['content-type'] || '').split(';')[0], b = []; let n = 0;
    if (r.statusCode !== 200) { r.resume(); return nao('codigo ' + r.statusCode); }
    r.on('data', d => { n += d.length; if (n > 3000000) { q.abort(); nao('grande'); } else b.push(d); });
    r.on('end', () => { const B = Buffer.concat(b), tipo = /^image\/(png|jpeg|webp|gif)$/.test(t) ? t : B[0] === 0x89 ? 'image/png' : B[0] === 0xff ? 'image/jpeg' : ''; tipo ? fim({ returnValue: true, dados: 'data:' + tipo + ';base64,' + B.toString('base64') }) : nao('tipo'); });
  });
  q.on('error', e => nao(e.code || 'erro')); q.on('timeout', () => { q.abort(); nao('tempo'); });
});
