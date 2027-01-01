/* Çizim masası: kalem, parmak, fare. Kalem algılanınca avuç içi yok sayılır. */
const Cizim = (() => {
  const dlg = document.getElementById('cizim'), cv = dlg.querySelector('canvas'), cx = cv.getContext('2d', { willReadFrequently: false });
  let izler = [], ileri = [], simdi = null, arka = null, zemin = 'duz', renk, kal, silgi = false, kova = false, kalemVar = false, bitir, kalinliklar, degisti = false;
  const zeminCiz = () => {
    cx.fillStyle = '#fffefa'; cx.fillRect(0, 0, cv.width, cv.height);
    if (arka) { const o = Math.min(cv.width / arka.naturalWidth || 1, cv.height / arka.naturalHeight || 1), w = (arka.naturalWidth || cv.width) * o, h = (arka.naturalHeight || cv.height) * o; cx.drawImage(arka, (cv.width - w) / 2, (cv.height - h) / 2, w, h); }
    if (zemin === 'cizgili' || zemin === 'kareli') { cx.strokeStyle = '#a9c4e6'; cx.lineWidth = 2; cx.beginPath(); for (let y = 90; y < cv.height; y += 80) { cx.moveTo(0, y); cx.lineTo(cv.width, y); } if (zemin === 'kareli') for (let x = 80; x < cv.width; x += 80) { cx.moveTo(x, 0); cx.lineTo(x, cv.height); } cx.stroke(); }
  };
  /* silgi zemini silmesin diye çizgiler ayrı katmanda durur */
  const kat = document.createElement('canvas'), kx = kat.getContext('2d');
  const parca = (g, z, a) => {
    const p = z.n, i = a;
    g.globalCompositeOperation = z.silgi ? 'destination-out' : 'source-over';
    g.strokeStyle = g.fillStyle = z.renk; g.lineCap = g.lineJoin = 'round';
    if (p.length === 1) { g.beginPath(); g.arc(p[0][0], p[0][1], z.kal * p[0][2] / 2, 0, 7); g.fill(); return; }
    if (i < 1) return;
    const m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], b = i > 1 ? m(p[i - 2], p[i - 1]) : p[0], s = m(p[i - 1], p[i]);
    g.lineWidth = z.kal * (p[i - 1][2] + p[i][2]) / 2; g.beginPath(); g.moveTo(b[0], b[1]); g.quadraticCurveTo(p[i - 1][0], p[i - 1][1], s[0], s[1]); g.stroke();
  };
  /* sahne çizgileri ve çizgi roman çerçeveleri boyanın üstünde durur */
  const sahne = {};
  const ustCiz = () => {
    const W = cv.width, H = cv.height;
    if (zemin === 'roman') { const m = 36, w = (W - m * 3) / 2, h = (H - m * 3) / 2; cx.fillStyle = '#fffefa'; for (const [x, y, a, b] of [[0, 0, W, m], [0, m + h, W, m], [0, H - m, W, m], [0, 0, m, H], [m + w, 0, m, H], [W - m, 0, m, H]]) cx.fillRect(x, y, a, b); cx.strokeStyle = '#20232b'; cx.lineWidth = 7; for (const x of [m, m * 2 + w]) for (const y of [m, m * 2 + h]) cx.strokeRect(x, y, w, h); return; }
    if (!SAHNE[zemin]) return; const im = sahne[zemin];
    if (!im) { const y = sahne[zemin] = new Image(); y.src = 'data:image/svg+xml,' + encodeURIComponent(svg(1600, 1200, `<g fill="none" stroke="#2a1b00" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${SAHNE[zemin][1]}</g>`)); y.onload = goster; return; }
    if (!im.complete) return; const o = Math.min(W / 1600, H / 1200); cx.drawImage(im, (W - 1600 * o) / 2, (H - 1200 * o) / 2, 1600 * o, 1200 * o);
  };
  const goster = () => { zeminCiz(); cx.drawImage(kat, 0, 0); ustCiz(); };
  /* boya kovası: ekranda görünen alanı doldurur, sonucu kırpılmış resim olarak saklar */
  const doldur = (x0, y0) => {
    const W = cv.width, H = cv.height, a = cx.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H), b = (y0 * W + x0) * 4, r = a[b], g = a[b + 1], l = a[b + 2], ayni = i => !m[i] && Math.abs(a[i * 4] - r) + Math.abs(a[i * 4 + 1] - g) + Math.abs(a[i * 4 + 2] - l) < 90, yig = [y0 * W + x0];
    let xa = x0, xb = x0, ya = y0, yb = y0;
    while (yig.length) {
      const i = yig.pop(); if (!ayni(i)) continue; const y = i / W | 0, bas = y * W; let s = i, t = i;
      while (s > bas && ayni(s - 1)) s--; while (t < bas + W - 1 && ayni(t + 1)) t++; m.fill(1, s, t + 1);
      xa = Math.min(xa, s - bas); xb = Math.max(xb, t - bas); ya = Math.min(ya, y); yb = Math.max(yb, y);
      for (const k of [-W, W]) { const n = s + k; if (n < 0 || n >= W * H) continue; for (let j = n, e = t + k, ic = false; j <= e; j++) { const v = ayni(j); if (v && !ic) yig.push(j); ic = v; } }
    }
    /* çizgi kenarındaki ince beyazlığı kapatmak için iki piksel taşır */
    const P = 2; xa = Math.max(0, xa - P); ya = Math.max(0, ya - P); xb = Math.min(W - 1, xb + P); yb = Math.min(H - 1, yb + P);
    const w = xb - xa + 1, h = yb - ya + 1, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w; c.height = h; const im = q.createImageData(w, h), o = im.data, R = parseInt(renk.slice(1, 3), 16), G = parseInt(renk.slice(3, 5), 16), B = parseInt(renk.slice(5, 7), 16);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = y * W + x; if (m[i] || (x >= P && m[i - P]) || (x < W - P && m[i + P]) || (y >= P && m[i - P * W]) || (y < H - P && m[i + P * W])) { const k = ((y - ya) * w + x - xa) * 4; o[k] = R; o[k + 1] = G; o[k + 2] = B; o[k + 3] = 255; } }
    q.putImageData(im, 0, 0); return { im: c, x: xa, y: ya };
  };
  const hepsi = () => { kx.clearRect(0, 0, kat.width, kat.height); izler.forEach(z => z.im ? (kx.globalCompositeOperation = 'source-over', kx.drawImage(z.im, z.x, z.y)) : z.n.forEach((_, i) => parca(kx, z, z.n.length === 1 ? 0 : i || -1))); goster(); dugme(); };
  const dugme = () => { dlg.querySelector('[data-c=geri]').disabled = !izler.length; dlg.querySelector('[data-c=ileri]').disabled = !ileri.length; };
  const nokta = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height, e.pointerType === 'pen' ? .35 + (e.pressure || .5) * 1.3 : 1]; };
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'pen') kalemVar = true;
    if (simdi || (kalemVar && e.pointerType === 'touch') || e.button > 0) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {}
    if (kova) { const n = nokta(e), x = Math.floor(n[0]), y = Math.floor(n[1]); if (x < 0 || y < 0 || x >= cv.width || y >= cv.height) return; const z = doldur(x, y); izler.push(z); ileri = []; degisti = true; kx.globalCompositeOperation = 'source-over'; kx.drawImage(z.im, z.x, z.y); goster(); dugme(); return; }
    simdi = { pid: e.pointerId, renk, kal: silgi ? kal * 2 : kal, silgi, n: [nokta(e)] }; ileri = []; degisti = true; parca(kx, simdi, 0); goster();
  });
  cv.addEventListener('pointermove', e => {
    if (!simdi || e.pointerId !== simdi.pid) return;
    const l = e.getCoalescedEvents?.() || []; (l.length ? l : [e]).forEach(o => { simdi.n.push(nokta(o)); parca(kx, simdi, simdi.n.length - 1); }); goster();
  });
  const birak = e => { if (!simdi || e.pointerId !== simdi.pid) return; izler.push(simdi); simdi = null; dugme(); };
  cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
  const arac = () => {
    const g = dlg._g;
    dlg.querySelector('.renkler').innerHTML = g.renkler.map((r, i) => `<button class="renk" data-c="renk" data-v="${r}" style="--r:${r}" aria-pressed="${!silgi && r === renk}" aria-label="Renk ${i + 1}"></button>`).join('');
    dlg.querySelector('.kalinliklar').innerHTML = g.kalinlik.map((k, i) => `<button class="kal" data-c="kal" data-v="${k}" aria-pressed="${k === kal}" aria-label="${['İnce', 'Orta', 'Kalın', 'Çok kalın'][i]} uç"><i style="width:${6 + i * 7}px;height:${6 + i * 7}px"></i></button>`).join('');
    dlg.querySelector('[data-c=silgi]').setAttribute('aria-pressed', silgi); dlg.querySelector('[data-c=kova]').setAttribute('aria-pressed', kova); dlg.querySelector('[data-c=kova]').hidden = dlg._yazi;
    dlg.querySelector('.zeminler').innerHTML = (dlg._yazi || g.id !== 'kucuk' ? [['duz', 'Düz'], ['cizgili', 'Çizgili'], ['kareli', 'Kareli'], ...(dlg._yazi ? [] : [['roman', 'Çizgi roman']])] : [['duz', 'Boş'], ...Object.entries(SAHNE).map(([k, v]) => [k, v[0]])]).map(([k, a]) => `<button data-c="zemin" data-v="${k}" aria-pressed="${k === zemin}">${a}</button>`).join('');
  };
  const olc = () => { const k = dlg.querySelector('.tuval').getBoundingClientRect(), o = Math.min((k.width - 16) / cv.width, (k.height - 16) / cv.height); cv.style.width = cv.width * o + 'px'; cv.style.height = cv.height * o + 'px'; };
  addEventListener('resize', () => dlg.open && olc());
  /* kayıt bitmeden masa kapanmaz: olmazsa çizim ekranda kalır */
  const mesgul = m => { if (m) document.getElementById('duyuru').classList.remove('acik'); dlg.inert = m; dlg.setAttribute('aria-busy', m); dlg.querySelector('[data-c=tamam]').textContent = m ? 'Kaydediliyor…' : 'Tamam'; };
  const kaydet = async () => {
    if (dlg.inert) return; mesgul(true); await new Promise(r => setTimeout(r, 40));
    try { const id = await Depo.resimKoy(tuvalBlob(cv, arka && !arka._cizim ? 'image/jpeg' : 'image/png', .88)); mesgul(false); kapat(id); }
    catch (h) { mesgul(false); masa.hata?.(h?.message || 'Çizim kaydedilemedi. Yeniden dene.'); }
  };
  const kapat = v => { dlg.close(); const f = bitir; bitir = null; f?.(v); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); if (!dlg.inert) dlg.querySelector('[data-c=vazgec]').click(); });
  dlg.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return; const v = b.dataset.v;
    const vz = dlg.querySelector('[data-c=vazgec]'); if (b !== vz) vz.textContent = 'Vazgeç';
    ({
      renk() { renk = v; silgi = false; arac(); }, kal() { kal = +v; kova = false; arac(); }, silgi() { silgi = !silgi; kova = false; arac(); }, kova() { kova = !kova; silgi = false; arac(); },
      geri() { ileri.push(izler.pop()); hepsi(); }, ileri() { izler.push(ileri.pop()); hepsi(); },
      zemin() { zemin = v; arac(); goster(); },
      vazgec() { if (degisti && izler.length && b.textContent === 'Vazgeç') { b.textContent = 'Çizimi at'; return; } kapat(null); },
      tamam: kaydet
    })[b.dataset.c]();
  });
  const masa = {
    ac(grup, { ustune, yazi, cizimMi } = {}) {
      return new Promise(async ok => {
        bitir = ok; dlg._g = grup; dlg._yazi = !!yazi; izler = []; ileri = []; simdi = null; silgi = kova = false; degisti = false; kalemVar = false; arka = null; zemin = yazi ? 'cizgili' : 'duz'; renk = grup.renkler[yazi ? 0 : grup.id === 'kucuk' ? 4 : 0]; kal = grup.kalinlik[yazi ? 0 : 1];
        const dik = innerHeight > innerWidth; cv.width = kat.width = dik ? 1200 : 1600; cv.height = kat.height = dik ? 1500 : 1200;
        if (ustune) { const im = new Image(); im.src = ustune; try { await im.decode(); arka = im; arka._cizim = cizimMi; if (im.naturalWidth) { const o = 1600 / Math.max(im.naturalWidth, im.naturalHeight); cv.width = kat.width = Math.round(im.naturalWidth * o); cv.height = kat.height = Math.round(im.naturalHeight * o); } } catch {} }
        dlg.dataset.g = grup.id; dlg.querySelector('.zeminler').hidden = !!ustune; arac(); dlg.showModal(); olc(); hepsi();
      });
    }
  };
  return masa;
})();
