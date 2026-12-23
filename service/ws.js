/* Cliente WebSocket minimo, sem dependencias. Compativel com Node 8 (webOS 6.0). */
'use strict';
const net = require('net'), tls = require('tls'), crypto = require('crypto');
function frame(op, data) {
  const n = data.length, mask = crypto.randomBytes(4);
  const head = n < 126 ? Buffer.from([0x80 | op, 0x80 | n]) : n < 65536 ? Buffer.from([0x80 | op, 0xfe, n >> 8, n & 255]) : (() => { const b = Buffer.alloc(10); b[0] = 0x80 | op; b[1] = 0xff; b.writeUInt32BE(0, 2); b.writeUInt32BE(n, 6); return b; })();
  const body = Buffer.from(data); for (let i = 0; i < n; i++) body[i] ^= mask[i & 3];
  return Buffer.concat([head, mask, body]);
}
/* on: { open, message(texto), close(motivo) } */
module.exports = function connect(host, port, secure, on) {
  const key = crypto.randomBytes(16).toString('base64');
  let buf = Buffer.alloc(0), up = false, over = false, parts = [];
  /* O certificado da TV e autoassinado; so aceitamos isso por ser o proprio aparelho */
  const s = secure ? tls.connect({ host, port, rejectUnauthorized: false }) : net.connect({ host, port });
  const end = why => { if (over) return; over = true; clearTimeout(limit); s.destroy(); on.close(why); };
  const limit = setTimeout(() => end('tempo'), 5000);
  s.on(secure ? 'secureConnect' : 'connect', () => s.write('GET / HTTP/1.1\r\nHost: ' + host + ':' + port + '\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ' + key + '\r\nSec-WebSocket-Version: 13\r\n\r\n'));
  s.on('error', e => end(e.code || 'erro')); s.on('close', () => end('fechou'));
  s.on('data', d => {
    buf = Buffer.concat([buf, d]);
    if (!up) {
      const i = buf.indexOf('\r\n\r\n'); if (i < 0) { if (buf.length > 16384) end('resposta'); return; }
      const h = buf.slice(0, i).toString(), ok = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
      if (!/^HTTP\/1\.1 101/.test(h) || h.indexOf(ok) < 0) return end('recusado');
      up = true; clearTimeout(limit); buf = buf.slice(i + 4); on.open();
    }
    for (;;) {
      if (over || buf.length < 2) return;
      let n = buf[1] & 127, p = 2;
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); p = 4; }
      else if (n === 127) { if (buf.length < 10) return; if (buf.readUInt32BE(2)) return end('grande'); n = buf.readUInt32BE(6); p = 10; }
      if (n > 8e6) return end('grande');
      if (buf.length < p + n) return;
      const op = buf[0] & 15, fin = buf[0] & 128, data = buf.slice(p, p + n); buf = buf.slice(p + n);
      if (op === 8) return end('codigo ' + (n > 1 ? data.readUInt16BE(0) : 0));
      if (op === 9) s.write(frame(10, data));
      else if (op < 3) { parts.push(data); if (fin) { const t = Buffer.concat(parts).toString(); parts = []; on.message(t); } }
    }
  });
  return { send: t => { if (up && !over) s.write(frame(1, Buffer.from(t))); }, close: () => { if (up && !over) s.write(frame(8, Buffer.alloc(0))); end('encerrado'); } };
};
