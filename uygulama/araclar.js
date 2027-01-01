/* Ses kaydı ve panoyu resme çevirme. Ekranlar uygulama.js'te. */
const Kayit = (() => {
  let mr = null, akis = null, parca = [], t0 = 0, no = 0;
  const kapat = () => { akis?.getTracks().forEach(t => t.stop()); akis = mr = null; };
  return {
    var: () => !window.claude && !!navigator.mediaDevices?.getUserMedia && !!window.MediaRecorder,
    suruyor: () => !!mr, sn: () => Math.round((Date.now() - t0) / 1000),
    /* false: beklerken pencere kapandı */
    async basla() {
      const n = ++no, a = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (n !== no) { a.getTracks().forEach(t => t.stop()); return false; }
      akis = a; parca = [];
      const tur = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t));
      mr = new MediaRecorder(a, { ...(tur ? { mimeType: tur } : {}), audioBitsPerSecond: 48000 });
      mr.ondataavailable = e => e.data.size && parca.push(e.data); mr.start(1000); t0 = Date.now(); return true;
    },
    dur() {
      const m = mr, sn = Math.max(1, this.sn()); if (!m) return Promise.resolve(null);
      return new Promise(ok => { m.onstop = () => { const b = new Blob(parca, { type: (m.mimeType || 'audio/webm').split(';')[0] }); kapat(); ok(b.size ? { b, sn } : null); }; m.stop(); });
    },
    iptal() { no++; if (mr) { mr.onstop = null; try { mr.stop(); } catch {} } kapat(); }
  };
})();

/* Panoyu 1800 piksel genişlikte bir resme çizer. gizli: açılmamış sürpriz pano, içi zarf kalır. */
async function panoResim({ b, parcalar, kisiler, en, ip, gizli, sayfaOku }) {
  const W = 1200, H = 800, UST = 84, o = 1.5, cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.width = W * o; cv.height = (H + UST) * o; g.scale(o, o);
  await Promise.all([500, 700].map(k => document.fonts.load(`${k} 24px Caveat`, 'ğüşıİöç').catch(() => {})));
  const f = (n, k = 500) => { g.font = `${k} ${n}px Caveat, "Shantell Sans", cursive`; };
  const resim = async id => { const u = Depo.url(id); if (!u) return null; const im = new Image(); im.src = u; try { await im.decode(); return im; } catch { return null; } };
  const cikartma = n => { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg(100, 100, CIKARTMA[n]?.[1] || '')); return im.decode().then(() => im, () => null); };
  const sar = (t, w) => { const l = []; for (const par of String(t || '').split('\n')) { let s = ''; for (let k of par.split(/\s+/)) { while (g.measureText(k).width > w && k.length > 1) { let n = k.length - 1; while (n > 1 && g.measureText(k.slice(0, n)).width > w) n--; if (s) { l.push(s); s = ''; } l.push(k.slice(0, n)); k = k.slice(n); } if (s && g.measureText(s + ' ' + k).width > w) { l.push(s); s = k; } else s = s ? s + ' ' + k : k; } l.push(s); } return l[0] === '' && l.length === 1 ? [] : l; };
  const yaz = (l, x, y, lh, orta) => { g.fillStyle = '#241a10'; g.textAlign = orta ? 'center' : 'left'; g.textBaseline = 'top'; l.forEach((s, i) => g.fillText(s, x, y + i * lh)); };
  const kagit = (x, y, w, h, renk) => { g.save(); g.shadowColor = 'rgba(50,25,5,.35)'; g.shadowBlur = 8; g.shadowOffsetX = 3; g.shadowOffsetY = 6; g.fillStyle = renk; g.fillRect(x, y, w, h); g.restore(); };
  const kapla = (im, x, y, w, h) => { if (!im) { g.fillStyle = '#e4ddd0'; g.fillRect(x, y, w, h); return; } const iw = im.naturalWidth || w, ih = im.naturalHeight || h, k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k; g.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h); };
  const kes = (t, n) => t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t;

  g.fillStyle = '#1b525d'; g.fillRect(0, 0, W, UST); g.fillStyle = '#f4f8f3'; g.textBaseline = 'middle'; g.textAlign = 'left';
  let boy = 48; do f(boy, 700); while (g.measureText(b.title).width > W - 340 && --boy > 20); g.fillText(b.title, 28, UST / 2 + 2);
  g.textAlign = 'right'; f(30); g.fillText(new Date(b.date + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), W - 28, UST / 2 + 2);
  g.translate(0, UST); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  g.fillStyle = '#cf9f62'; g.fillRect(0, 0, W, H);
  for (const [r, n, dx, dy, c] of [[1.8, 0, 23, 29, '#a8733a'], [2.3, 9, 31, 37, '#e8c48c'], [1.3, 5, 17, 19, '#8f5e2c'], [3.4, 21, 53, 47, '#dcb277']]) { g.fillStyle = c; g.beginPath(); for (let x = n; x < W; x += dx) for (let y = n; y < H; y += dy) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill(); }
  if (b.view === 'ip') { g.lineCap = 'round'; g.lineWidth = 4; for (const it of parcalar) { const k = kisiler.find(p => p.id === it.who); if (!k) continue; const y = new Path2D(ip(it)); g.save(); g.translate(3, 6); g.strokeStyle = 'rgba(50,25,5,.28)'; g.stroke(y); g.restore(); g.strokeStyle = k.renk; g.stroke(y); } }
  for (const it of parcalar) {
    const k = kisiler.find(p => p.id === it.who); if (!k) continue;
    const s = Number(it.s) || 1, w = gizli ? 190 : en[it.type] * s, x = -w / 2; let h = 60;
    g.save(); g.translate(it.x, it.y + 4); g.rotate((Number(it.rot) || 0) * Math.PI / 180); g.translate(0, -4);
    if (gizli) { h = w * .7; kagit(x, 0, w, h, k.renk); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(0, h * .57); g.lineTo(-x, 0); g.fill(); g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(0, h * .55, 17, 0, 7); g.fill(); }
    else if (it.type === 'postit') { const n = 25 * s; f(n); const l = sar(it.text, w - 28); h = Math.max(148 * s, 38 + l.length * n * 1.12); kagit(x, 0, w, h, it.color || '#ffe36b'); yaz(l, x + 14, 24, n * 1.12); }
    else if (it.type === 'foto') { const iw = w - 24, ih = iw / 1.12; f(25); const l = sar(it.text, iw); h = 12 + ih + 7 + Math.max(25, l.length * 28) + 8; kagit(x, 0, w, h, '#fff'); kapla(await resim(it.img), x + 12, 12, iw, ih); yaz(l, 0, 12 + ih + 7, 28, true); }
    else if (it.type === 'cizim') { const im = await resim(it.img), iw = w - 16, ih = im ? iw * (im.naturalHeight || 3) / (im.naturalWidth || 4) : iw * .75; f(24); const l = sar(it.text, iw); h = 16 + ih + (l.length ? 4 + l.length * 27 : 0); kagit(x, 0, w, h, '#fffefa'); kapla(im, x + 8, 8, iw, ih); yaz(l, 0, 12 + ih, 27, true); }
    else if (it.type === 'kart') { const ic = w - 14, rw = ic * .46, tw = ic - rw - 22, n = 21 * s; f(n); const l = sar(it.text, tw), ih = Math.max(172 * s, 54 + l.length * n * 1.12); h = ih + 14; kagit(x, 0, w, h, '#fff'); g.fillStyle = '#fffaf0'; g.fillRect(x + 7, 7, ic, ih); kapla(await resim(it.img), x + 7, 7, rw, ih); const tx = x + 7 + rw + 12; if (it.kime) { f(n, 700); yaz(sar(it.kime, tw - 34).slice(0, 1), tx, 16, n); g.fillStyle = '#d8c7a8'; g.fillRect(tx, 16 + Math.max(26, n * 1.15), tw, 2); f(n); } const p = await cikartma('kalp'); if (p) g.drawImage(p, x + w - 40, 14, 24, 24); yaz(l, tx, 52, n * 1.12); }
    else if (it.type === 'cikartma') { const im = await cikartma(it.st); h = w; if (im) { g.shadowColor = 'rgba(50,25,5,.4)'; g.shadowBlur = 5; g.shadowOffsetY = 4; g.drawImage(im, x, 0, w, w); g.shadowColor = 'transparent'; } }
    else if (it.type === 'ses') { h = w * .62; kagit(x, 0, w, h, '#2b2f36'); g.fillStyle = '#fff8e8'; g.fillRect(x + 12, 12, w - 24, h * .4); g.fillStyle = k.renk; g.fillRect(x + 12, 12 + h * .4, w - 24, 8); for (const q of [-.22, .22]) { g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(w * q, h * .76, h * .11, 0, 7); g.fill(); g.fillStyle = '#2b2f36'; g.beginPath(); g.arc(w * q, h * .76, h * .05, 0, 7); g.fill(); } f(24 * s); yaz(sar(it.text || 'Ses kaydı', w - 44).slice(0, 1), 0, 12 + h * .1, 26, true); }
    else { const p = sayfaOku(it), im = p?.media[0] && await resim(p.media[0].id), iw = w - 24, ih = im ? iw * (im.naturalHeight || 3) / (im.naturalWidth || 4) : 0; f(22, 700); const a = sar(p ? p.title || 'Başlıksız sayfa' : '', iw); f(22); const l = sar(p ? kes(p.text, im ? 60 : 150) : 'Bu sayfa artık paylaşılmıyor.', iw); h = 34 + (a.length + l.length) * 27 + (ih ? ih + 16 : 0); kagit(x, 0, w, h, '#fff'); g.fillStyle = '#cfe0f5'; for (let y = 25; y < h; y += 27) g.fillRect(x, y, w, 2); f(22, 700); yaz(a, x + 12, 22, 27); let y = 22 + a.length * 27; if (im) { kapla(im, x + 12, y + 8, iw, ih); y += ih + 16; } f(22); yaz(l, x + 12, y, 27); }
    const r = it.type === 'cikartma' && !gizli ? 8 : 12, y0 = 3; g.save(); g.shadowColor = 'rgba(50,25,5,.45)'; g.shadowBlur = 4; g.shadowOffsetY = 6; g.fillStyle = k.renk; g.beginPath(); g.arc(0, y0, r, 0, 7); g.fill(); g.restore(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(-r * .3, y0 - r * .35, r * .28, 0, 7); g.fill();
    if (b.view === 'isim') { f(22, 700); const nw = g.measureText(k.ad).width + 24; g.fillStyle = k.renk; g.fillRect(-nw / 2, h - 8, nw, 28); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(k.ad, 0, h - 5); }
    if (it.likes?.length && !gizli) { const im = await cikartma('kalp'); g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(-x - 36, h - 16, 52, 30, 15) : g.rect(-x - 36, h - 16, 52, 30); g.fill(); if (im) g.drawImage(im, -x - 28, h - 10, 19, 19); f(20, 700); yaz([String(it.likes.length)], -x - 4, h - 12, 20); }
    g.restore();
  }
  g.fillStyle = '#7a4a26'; g.fillRect(0, 0, W, 44); g.fillStyle = '#5b3417'; g.fillRect(0, 44, W, 3);
  kisiler.forEach((p, i) => { const mx = W * (i + .5) / kisiler.length, enc = W / kisiler.length - 16; f(25, 700); let ad = p.ad; while (ad.length > 1 && g.measureText(ad).width + 48 > enc) ad = ad.slice(0, -1); const nw = g.measureText(ad).width + 48; g.fillStyle = '#fff8e8'; g.fillRect(mx - nw / 2, 5, nw, 34); g.fillStyle = p.renk; g.beginPath(); g.arc(mx - nw / 2 + 18, 22, 8, 0, 7); g.fill(); g.fillStyle = '#241a10'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(ad, mx - nw / 2 + 34, 23); });
  g.restore(); return cv;
}
