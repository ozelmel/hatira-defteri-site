/* Ekranlar ve etkileşim. Kullanıcıdan gelen her metin e() ile kaçırılır. */
{
const $ = (s, k = document) => k.querySelector(s), kok = $('#kok'), pen = $('#pencere'), dosya = $('#dosya');
const e = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const ik = n => `<svg class="ik" aria-hidden="true"><use href="#ik-${n}"/></svg>`;
const st = n => CIKARTMA[n] ? `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none">${CIKARTMA[n][1]}</svg>` : '';
const hv = n => HAVA[n] ? `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none">${HAVA[n][1]}</svg>` : '';
const gunYaz = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(d + 'T12:00').toLocaleDateString('tr-TR', o);
const kisaGun = d => gunYaz(d, d.slice(0, 4) === bugun().slice(0, 4) ? { day: 'numeric', month: 'long' } : undefined);
const kisiler = () => [...S.people.values()].sort((a, b) => a.sira - b.sira);
const yilFark = g => { const b = bugun(); return b.slice(0, 4) - g.slice(0, 4) - (b.slice(5) < g.slice(5) ? 1 : 0); };
const yas = p => !p.dogum ? 0 : p.dt ? yilFark(p.dt) : p.yasGir ? p.yasGir.n + yilFark(p.yasGir.gun) : yilNo() - p.dogum;
const grupKi = p => p?.dogum ? grupBul(yas(p)) : GRUPLAR[3];
const sayfalar = id => [...S.pages.values()].filter(p => p.who === id && !p.silindi).sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at);
const panolar = () => [...S.boards.values()].filter(b => !b.silindi).sort((a, b) => b.at - a.at);
const kisalt = (t, n) => t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t;
const muhurlu = p => p.kapsul && p.kapsul > bugun();
const panodaki = id => [...S.items.values()].filter(i => i.page === id && S.boards.has(i.board) && !S.boards.get(i.board).silindi);
const silinen = t => [...S[t].values()].filter(x => x.silindi && (t === 'boards' || x.who === ben?.id)).sort((a, b) => b.silindi.localeCompare(a.silindi));
const say = (n, t) => `${n} ${t}`;
const kitapDisi = new Set(), kitapSayfa = () => sayfalar(ben.id).filter(p => p.date > gunEkle(bugun(), -366) && !muhurlu(p)).reverse();
let V = { v: 'raf' }, ben = null, taslak = null, secili = null, suz = null, surukle = false, yakin = false, ara = '', arEt = '', tkAc = false, tkAy = '', panoTur = '', zaman, duyT, odak = false;

const duyur = (m, geri) => { const d = $('#duyuru'); d.innerHTML = `<span>${e(m)}</span>${geri ? '<button data-a="geriAl">Geri al</button>' : ''}`; d._geri = geri; if (d.showPopover) { d.popover = 'manual'; if (d.matches(':popover-open')) d.hidePopover(); d.showPopover(); } d.classList.add('acik'); clearTimeout(duyT); duyT = setTimeout(() => d.classList.remove('acik'), geri ? 7000 : 4200); };
const git = (v, id) => { if (v !== 'sayfa' && v !== 'defter') gorunen = PARCA; taslakYaz(); sesDur(); calDur(); $('#duyuru').classList.remove('acik'); V = { v, id }; secili = suz = null; yakin = false; odak = false; ciz(); scrollTo(0, 0); $('h1')?.focus({ preventScroll: true }); };
const pencere = (h, sinif = '') => { pen.className = sinif; pen.innerHTML = `<button class="kapa" data-a="kapa" aria-label="Kapat">${ik('kapat')}</button>${h}`; if (!pen.open) pen.showModal(); pen.scrollTop = 0; };
const kapa = () => pen.open && pen.close();

/* ---- ses çalma ---- */
let calan = null;
const sureYaz = n => `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, '0')}`;
const calDugme = (id, sn) => `<button type="button" class="cal" data-a="cal" data-v="${e(id)}" data-sn="${Number(sn) || 0}" aria-pressed="${calan?.id === id}">${ik('cal')}<span>${calan?.id === id ? 'Durdur' : `Dinle, ${sureYaz(Number(sn) || 0)}`}</span></button>`;
const calGoster = () => document.querySelectorAll('.cal').forEach(b => { const c = calan?.id === b.dataset.v; b.setAttribute('aria-pressed', c); $('span', b).textContent = c ? 'Durdur' : `Dinle, ${sureYaz(+b.dataset.sn)}`; });
function calDur() { if (!calan) return; calan.a.pause(); calan = null; calGoster(); }

/* ---- kendini yenileyen panolar ---- */
const donemBas = (k, g) => k === 'ay' ? g.slice(0, 7) + '-01' : gunEkle(g, -((new Date(g + 'T12:00').getDay() + 6) % 7));
const donemAd = (k, g) => { const b = donemBas(k, g); if (k === 'ay') return gunYaz(b, { month: 'long', year: 'numeric' }); const s = gunEkle(b, 6), t = { day: 'numeric', month: 'long' }; return b.slice(0, 7) === s.slice(0, 7) ? `${+b.slice(8)}-${gunYaz(s, t)}` : `${gunYaz(b, t)} - ${gunYaz(s, t)}`; };
/* Dönem bitince serinin yeni panosu açılır; eskisi boş kaldıysa yenisi açılmaz, tarihi ilerler. */
const kalanGun = g => { const n = Math.max(0, 30 - Math.round((Date.parse(bugun()) - Date.parse(g)) / 864e5)); return n ? `${n} gün sonra tamamen silinir` : 'Bugün tamamen silinir'; };
const tamSil = (t, id) => { if (t === 'boards') parcalar(id).forEach(i => Depo.sil('items', i.id)); Depo.sil(t, id); };
const seriBak = () => {
  if (S.mod !== 'cihaz' && S.mod !== 'bulut') return;
  for (const t of ['pages', 'boards']) [...S[t].values()].forEach(x => x.silindi && x.silindi < gunEkle(bugun(), -30) && tamSil(t, x.id));
  panolar().filter(b => b.tekrar && b.seri).forEach(b => {
    const yeni = donemBas(b.kind, bugun()); if (donemBas(b.kind, b.date) >= yeni) return;
    const title = `${b.seriAd}: ${donemAd(b.kind, yeni)}`;
    if (!parcalar(b.id).length) return Depo.koy('boards', { ...b, date: yeni, title });
    const { acildi, ...kal } = b; Depo.koy('boards', { ...b, tekrar: false }); Depo.koy('boards', { ...kal, id: `${b.seri}-${yeni}`, date: yeni, title, at: Date.now() });
  });
};

/* ---- özel günler ---- */
const dini = () => S.meta.get('aile')?.dini !== false;
const ozelListe = () => ozelUret(kisiler(), S.meta.get('aile')?.gunler).filter(o => dini() || !o.dini);
const uzun = o => Date.parse(o.bit || o.bas) - Date.parse(o.bas);
const ozelBul = () => { const b = bugun(); return ozelListe().filter(o => b >= gunEkle(o.bas, -o.once) && b <= (o.bit || o.bas)).sort((x, y) => (x.bas <= b ? 1 : 0) - (y.bas <= b ? 1 : 0) || x.bas.localeCompare(y.bas) || uzun(x) - uzun(y))[0]; };
const yaklasan = () => ozelListe().filter(o => (o.bit || o.bas) >= bugun()).sort((x, y) => x.bas.localeCompare(y.bas)).slice(0, 5);
/* geçen yıllarda bu hafta */
const eskiBuHafta = l => { const b = bugun(); for (let y = 1; y < 12; y++) { const h = `${b.slice(0, 4) - y}${b.slice(4)}`, x = l.find(k => Math.abs(Date.parse(k.date) - Date.parse(h)) < 4.5 * 864e5); if (x) return [x, y === 1 ? 'Geçen yıl bu hafta' : `${y} yıl önce bu hafta`]; } };
const kacGun = d => { const n = Math.round((Date.parse(d) - Date.parse(bugun())) / 864e5); return n < 0 ? 'Şu günlerde' : n === 0 ? 'Bugün' : n === 1 ? 'Yarın' : n + ' gün sonra'; };
const haftaSonu = () => { const g = new Date().getDay(); return g === 0 || g === 6 || g === 1; };

/* ---- mantar pano ---- */
const PW = 1200, PH = 800;
const EN = { postit: 158, foto: 196, kart: 292, cizim: 200, sayfa: 184, cikartma: 86, ses: 210 };
const civi = id => { const l = kisiler(), i = l.findIndex(p => p.id === id); return i < 0 ? null : PW * (i + .5) / l.length; };
const ipYol = it => { const x = civi(it.who), y = 50; if (x == null) return ''; const dx = it.x - x, sark = 26 + Math.abs(dx) * .1; return `M${x} ${y}Q${x + dx / 2} ${(y + it.y) / 2 + sark} ${it.x} ${it.y + 4}`; };
const parcaIc = it => {
  const im = it.img ? `<img src="${e(Depo.url(it.img))}" alt="${e(it.text || 'Fotoğraf')}" draggable="false">` : '';
  if (it.type === 'postit') return `<p>${e(it.text)}</p>`;
  if (it.type === 'foto') return `${im}<p>${e(it.text)}</p>`;
  if (it.type === 'cizim') return `${im}${it.text ? `<p>${e(it.text)}</p>` : ''}`;
  if (it.type === 'kart') return `${im}<div><svg class="pul" viewBox="0 0 100 100" aria-hidden="true" fill="none">${CIKARTMA.kalp[1]}</svg>${it.kime ? `<b>${e(it.kime)}</b>` : ''}<p>${e(it.text)}</p></div>`;
  if (it.type === 'cikartma') return st(it.st);
  if (it.type === 'ses') return `<b>${e(it.text || 'Ses kaydı')}</b><span class="makara"><i></i><small>${sureYaz(Number(it.sn) || 0)}</small><i></i></span>`;
  const p = S.pages.get(it.page); if (!p || muhurlu(p)) return '<p>Bu sayfa artık paylaşılmıyor.</p>';
  return `<b>${e(p.title || 'Başlıksız sayfa')}</b>${p.media[0] ? `<img src="${e(Depo.url(p.media[0].id))}" alt="" draggable="false">` : ''}<p>${e(kisalt(p.text, p.media[0] ? 60 : 150))}</p>`;
};
const gizli = (it, b) => b.surpriz && !b.acildi && it.who !== ben?.id;
const zarf = '<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M0 0h120v84H0z" fill="var(--k)"/><path d="M0 0l60 48L120 0" fill="rgba(255,255,255,.28)"/><path d="M0 84l44-46M120 84L76 38" stroke="rgba(0,0,0,.22)" stroke-width="2"/><circle cx="60" cy="46" r="11" fill="#fff8e8"/></svg>';
const parcaHtml = (it, b, canli) => {
  const p = S.people.get(it.who); if (!p) return ''; const gz = gizli(it, b), num = v => Number(v) || 0;
  const w = gz ? 190 : EN[it.type] * (num(it.s) || 1);
  return `<${canli ? 'button type="button"' : 'div'} class="it ${gz ? 'zarf' : it.type}${secili === it.id ? ' sec' : ''}${suz && suz !== it.who ? ' sonuk' : ''}" data-it="${e(it.id)}" ${canli ? `aria-label="${gz ? `${e(p.ad)} bir sürpriz astı` : ''}${gz ? '' : e(p.ad) + ' ekledi: '}${gz ? '' : e(it.text || { foto: 'fotoğraf', cizim: 'çizim', cikartma: 'çıkartma', sayfa: 'defter sayfası', ses: 'ses kaydı' }[it.type] || '')}"` : ''} style="left:${num(it.x)}px;top:${num(it.y)}px;width:${w}px;margin-left:${-w / 2}px;--rot:${num(it.rot)}deg;--k:${e(p.renk)};--z:${e(it.color || '')};--o:${num(it.s) || 1};z-index:${Math.round(num(it.z))}"><i class="igne"></i><span class="yuz">${gz ? zarf : parcaIc(it)}</span>${b.view === 'isim' ? `<em>${e(p.ad)}</em>` : ''}${it.likes?.length ? `<span class="kalpler">${st('kalp')}${it.likes.length}</span>` : ''}</${canli ? 'button' : 'div'}>`;
};
const parcalar = id => [...S.items.values()].filter(i => i.board === id).sort((a, b) => a.z - b.z);
const panoHtml = (b, canli) => {
  const l = parcalar(b.id), ks = kisiler();
  return `<div class="mantar${V.acilis === b.id ? ' acilis' : ''}" data-pano="${e(b.id)}"><div class="cita">${ks.map(p => `<${canli ? `button data-a="suz" data-v="${e(p.id)}" aria-pressed="${suz === p.id}"` : 'span'} class="isim" style="--k:${e(p.renk)};left:${(ks.indexOf(p) + .5) * 100 / ks.length}%;max-width:${100 / ks.length - 1}%">${e(p.ad)}</${canli ? 'button' : 'span'}>`).join('')}</div>
  ${l.map(i => parcaHtml(i, b, canli)).join('')}
  ${b.view === 'ip' ? `<svg class="ipler" viewBox="0 0 ${PW} ${PH}" aria-hidden="true">${l.map(i => { const d = ipYol(i), s = suz && suz !== i.who ? ' class="sonuk"' : ''; return `<g data-ip="${e(i.id)}"${s}><path d="${d}" class="golge"/><path d="${d}" stroke="${e(S.people.get(i.who)?.renk || '#888')}"/></g>`; }).join('')}</svg>` : ''}
  ${!l.length ? `<p class="bos">Pano boş. ${canli ? 'Aşağıdan ilk post-it\'i, fotoğrafı ya da kartpostalı as.' : ''}</p>` : ''}</div>`;
};
const olcekle = () => document.querySelectorAll('.cerceve').forEach(c => {
  const m = $('.mantar', c); if (!m) return; const w = c.clientWidth;
  let k = w / PW;
  if (c.classList.contains('canli')) { const tam = Math.min(w / PW, (innerHeight - 300) / PH < .3 ? 1 : 9); k = yakin ? Math.max(tam * 1.7, .85) : (innerWidth < 760 ? Math.max(tam, Math.min(.72, (innerHeight - 330) / PH)) : tam); }
  c.firstElementChild.style.cssText = `width:${PW * k}px;height:${PH * k}px`; m.style.transform = `scale(${k})`; m.dataset.k = k; m.style.setProperty('--gen', w / k); if ($('.bos', m)) c.scrollLeft = (PW * k - w) / 2;
});
new ResizeObserver(olcekle).observe(kok); addEventListener('resize', olcekle);

/* ---- ekranlar ---- */
const kapak = p => { const g = grupKi(p); return `<button class="kapak ${g.id}" data-a="ac" data-v="${e(p.id)}" style="--k:${e(p.renk)}"><span class="sirt"></span><b>${e(p.ad)}</b><small>${p.dogum ? say(yas(p), 'yaş') : p.rol === 'ebeveyn' ? 'Ebeveyn' : 'Aileden'}</small><span class="mhr">${ik(p.kilit || p.ornekKilit ? 'kilit' : 'defter')}${p.kilit || p.ornekKilit ? 'Kilitli' : 'Aç'}</span></button>`; };
const ozelKart = () => {
  const o = ozelBul();
  if (o) { const var1 = panolar().find(b => b.occ === o.id); return `<section class="ozel"><img src="${Depo.url('r:' + o.resim)}" alt=""><div><p class="ne">${kacGun(o.bas)}: ${e(o.ad)}</p><h2>${e(o.pano)}</h2><p>${e(o.soz)}</p><button class="ana" data-a="ozelPano" data-v="${o.id}">${var1 ? 'Panoya git' : 'Bu panoyu başlat'}</button></div></section>`; }
  return `<section class="ozel"><img src="${Depo.url('r:orman')}" alt=""><div><h2>${haftaSonu() ? 'Hafta sonu ne yaptınız?' : 'Bu haftayı panoya dökün'}</h2><p>${haftaSonu() ? 'Herkes gününden tek bir an seçip assın.' : 'Kısa bir not ya da tek bir fotoğraf yeter.'}</p><button class="ana" data-a="haftaPano">Haftanın panosunu başlat</button></div></section>`;
};
/* örnek ailede gezilecek yerler; gidilenler sayfa açık kaldıkça işaretli */
const TUR = [['not', 'Panoya kendi notunu as', 'postit'], ['elif', "9 yaşındaki Elif'in defteri", 'defter'], ['defne', "16 yaşındaki Defne'nin defteri", 'defter'], ['ciz', 'Resim yap, boya kovasını dene', 'kova'], ['izle', 'Geziyi baştan sona izle', 'cal']], turGez = new Set();
const turHtml = () => `<section class="tur"><h2>Buradan başla</h2><ol>${TUR.map(([v, ad, i]) => `<li><button data-a="tur" data-v="${v}" ${turGez.has(v) ? `class="gezildi" aria-label="${e(ad)}, baktın"` : ''}>${ik(turGez.has(v) ? 'tamam' : i)}<span>${e(ad)}</span></button></li>`).join('')}</ol></section>`;
const eskiPano = () => { const x = eskiBuHafta(panolar()); return x ? `<button class="serit eski" data-a="pano" data-v="${e(x[0].id)}"><b>${e(x[0].title)}</b><span>${x[1]}</span></button>` : ''; };
const E = {
  raf() {
    const b = panolar()[0];
    return `<header class="ust"><h1 tabindex="-1">Hatıra Defteri</h1>${window.KUR_ADRES ? `<a class="ana" href="${e(KUR_ADRES)}" target="_blank" rel="noopener">Kendi aileni kur</a>` : S.mod === 'ornek' ? `<button class="ana" data-a="kur" ${S.kurulabilir ? '' : 'disabled'}>Kendi aileni kur</button>` : `<button class="sade" data-a="panolar">Tüm panolar</button>`}</header>
    ${S.mod === 'ornek' ? `<p class="not">${e(S.hata || 'Bu örnek bir aile. İstediğini dene, burada yaptıkların kaydedilmez.')}${DEMO && !new URLSearchParams(location.search).has('cerceve') ? ' <a href="../index.html">Tanıtım sayfasına dön</a>' : ''}</p>` : S.hata ? `<p class="not">${e(S.hata)}</p>` : ''}
    <main class="raf">${b ? `<section class="duvar"><button class="cerceve on" data-a="pano" data-v="${e(b.id)}" aria-label="${e(b.title)} panosunu aç"><div>${panoHtml(b)}</div></button><div class="altyazi"><h2>${e(b.title)}</h2><button class="sade" data-a="panolar">Tüm panolar</button></div></section>` : ''}${S.mod === 'ornek' ? turHtml() : ''}
    <section class="defterler"><h2>Kimin defteri?</h2><div class="kapaklar">${kisiler().map(kapak).join('')}</div></section>${ozelKart()}${eskiPano()}</main>${S.mod === 'ornek' && !DEMO && !window.claude ? `<p class="not"><button class="sade" data-a="yedekSec">Yedek ya da pano dosyam var</button></p>` : ''}`;
  },
  panolar() {
    return `${ust('Aile panoları')}<main class="dar"><div class="sirala"><button class="ana" data-a="yeniPano">${ik('arti')}Yeni pano</button></div>
    ${ozelKart()}${(t => t.length > 1 ? `<div class="secmeli" role="group" aria-label="Pano türü">${[['', 'Hepsi'], ...t.map(k => [k, PT[k][1]])].map(([k, a]) => `<button data-a="panoSuz" data-v="${k}" aria-pressed="${panoTur === k}">${a}</button>`).join('')}</div>` : '')(Object.keys(PT).filter(k => panolar().some(b => b.kind === k)))}<div class="panolar">${panolar().filter(b => !panoTur || b.kind === panoTur).map(b => `<article><button class="cerceve on" data-a="pano" data-v="${e(b.id)}" aria-label="${e(b.title)} panosunu aç"><div>${panoHtml(b)}</div></button><h2>${e(b.title)}</h2><p>${e(PT[b.kind][0])}, ${kisaGun(b.date)}${b.tekrar ? `. Her ${b.kind === 'ay' ? 'ay' : 'hafta'} yenilenir` : ''}</p></article>`).join('')}</div>
    <section class="yaklasan"><h2>Yaklaşan günler</h2>${yaklasan().map(o => `<button data-a="ozelPano" data-v="${o.id}"><b>${e(o.ad)}</b><span>${gunYaz(o.bas)}</span><span>${kacGun(o.bas)}</span></button>`).join('')}<button class="gunEkle" data-a="gunler">Ailemizin gününü ekle</button></section>${dosyaVar() || (ben?.rol === 'ebeveyn' && silinen('boards').length) ? `<div class="altisler">${dosyaVar() ? `<button data-a="yedekSec">${ik('pano')}Pano dosyası aç</button>` : ''}${ben?.rol === 'ebeveyn' && silinen('boards').length ? `<button data-a="silinenler" data-v="boards">${ik('sil')}Silinen panolar</button>` : ''}</div>` : ''}</main>${alt()}`;
  },
  pano() {
    const b = S.boards.get(V.id); if (!b || b.silindi) return E.panolar();
    const it = S.items.get(secili), sahip = it && ben && (it.who === ben.id || ben.rol === 'ebeveyn');
    return `${ust(b.title, 'panolar', `<button class="sade" data-a="panoAyar">${ik('ayar')}<span>Düzenle</span></button>`)}<main class="panoEk">
    <div class="ayrac"><div class="secmeli" role="group" aria-label="Kim ekledi, nasıl görünsün?"><span>Kim ekledi?</span>${[['ip', 'İple'], ['raptiye', 'Renkle'], ['isim', 'İsimle']].map(([v, a]) => `<button data-a="gorunum" data-v="${v}" aria-pressed="${b.view === v}">${a}</button>`).join('')}</div><div class="ayracSag">${gosteriVar(b) ? `<button class="sade" data-a="gosteri">${ik('cal')}İzle</button>` : ''}<button class="sade" data-a="panoPaylas">${ik('paylas')}Paylaş</button><button class="sade" data-a="yakin">${ik(yakin ? 'uzak' : 'yakin')}${yakin ? 'Tamamını gör' : 'Yaklaş'}</button></div></div>
    ${b.surpriz && !b.acildi ? `<div class="surpriz"><p><b>Sürpriz pano.</b> ${new Set(parcalar(b.id).map(i => i.who)).size}/${kisiler().length} kişi ekledi. Herkes ekleyince zarflar birlikte açılacak.</p>${ben?.rol === 'ebeveyn' ? `<button data-a="surprizAc">Şimdi aç</button>` : ''}</div>` : ''}
    <div class="cerceve canli" tabindex="-1"><div>${panoHtml(b, 1)}</div></div>
    ${it ? `<div class="secim"><b>${e(S.people.get(it.who)?.ad)} ekledi</b>${it.type !== 'cikartma' && !gizli(it, b) ? `<button data-a="buyut">${it.type === 'ses' ? `${ik('cal')}Dinle` : `${ik('bak')}Büyüt`}</button>` : ''}<button data-a="begen" aria-pressed="${!!ben && !!it.likes?.includes(ben.id)}">${ik('kalp')}Kalp bırak</button>${sahip ? `<button data-a="boyut">${ik('boyut')}Boyut</button><button data-a="cevir">${ik('cevir')}Çevir</button><button data-a="itSil">${ik('sil')}Kaldır</button>` : ''}<button data-a="birak">Tamam</button></div>`
    : `<div class="ekle"><button data-a="kimEkle" class="kim" style="--k:${e(ben?.renk || '#777')}">${ben ? `<i></i>${e(ben.ad)} ekliyor` : 'Kim ekliyor?'}</button>${[['postit', 'Post-it'], ['foto', 'Fotoğraf'], ['kart', 'Kartpostal'], ['cizim', 'Çizim'], ['cikartma', 'Çıkartma'], ...(Kayit.var() ? [['ses', 'Sesim']] : []), ['sayfa', 'Defterimden']].map(([v, a]) => `<button data-a="ekle" data-v="${v}">${ik(v)}${a}</button>`).join('')}</div>`}
    ${b.sorular?.length ? `<section class="fikir"><h2>Ne assak?</h2><div>${b.sorular.map(s => `<button data-a="ekleSoru" data-v="${e(s)}">${e(s)}</button>`).join('')}</div></section>` : ''}</main>${alt()}`;
  },
  defter() {
    const g = grupKi(ben), l = sayfalar(ben.id), k = g.id === 'kucuk', soru = soruBul(), pay = [...S.pages.values()].filter(p => p.shared.includes(ben.id) && !muhurlu(p) && !p.silindi).sort((a, b) => b.at - a.at), o = ozelBul();
    return `${ust(k ? `Merhaba ${ben.ad}!` : ben.ad, 'raf', `<button class="sade" data-a="kilitKur">${ik('kilit')}<span>${ben.kilit || ben.ornekKilit ? 'Kilidi değiştir' : 'Kilit koy'}</span></button>`)}<main class="defter">
    ${ben.kilitSifir ? `<p class="not">Kilidini ${gunYaz(ben.kilitSifir.gun, { day: 'numeric', month: 'long' })} günü ${e(ben.kilitSifir.kim)} sıfırladı.${ben.kilit ? '' : ' Yeni bir kilit seçebilirsin.'} <button class="sade" data-a="sifirGordum">Gördüm</button></p>` : ''}
    ${yedekGerek() ? `<div class="not yedekNot"><p>${ben.yedek ? 'Son yedeğinin üstünden bir ay geçti.' : 'Defterin yalnızca bu cihazda duruyor.'} ${k ? 'Bir büyüğünle yedeğini alın.' : 'Cihaz bozulursa kaybolmasın.'}</p><div><button class="ana" data-a="yedek">Yedek al</button><button data-a="yedekSonra">Sonra</button></div></div>` : ''}
    <section class="soru"><p>${soru.kimden ? `${e(soru.kimden)} sana sordu` : gunYaz(bugun(), { weekday: 'long', day: 'numeric', month: 'long' })}</p><h2>${e(soru.text)}</h2>
    <div class="isler">${k ? [['yaz', 'Yaz'], ['cizim', 'Çiz'], ['foto', 'Fotoğraf'], ['ses', 'Anlat']].map(([v, a]) => `<button class="is ${v}" data-a="yeni" data-v="${v}">${ik(v)}${a}</button>`).join('') : `<button class="ana" data-a="yeni" data-v="yaz">Bunu yaz</button><button data-a="yeni" data-v="bos">${ik('arti')}Boş sayfa</button><button data-a="yeni" data-v="cizim">${ik('cizim')}Çizim</button><button data-a="yeni" data-v="foto">${ik('foto')}Fotoğraf</button><button data-a="yeni" data-v="ses">${ik('ses')}Sesle</button>`}</div>${soru.kimden ? '' : `<button class="baska" data-a="baskaSoru">Başka soru sor</button>`}</section>
    ${o ? `<button class="serit" data-a="${o.id.startsWith('yilbasi') ? 'yil' : 'ozelPano'}" data-v="${o.id}"><b>${o.id.startsWith('yilbasi') ? (k ? 'Bu yıl neler yaptın?' : 'Son bir yılına dön, bak') : e(o.pano)}</b><span>${kacGun(o.bas)}: ${e(o.ad)}</span></button>` : ''}
    ${(x => x ? `<button class="serit eski" data-a="sayfa" data-v="${e(x[0].id)}"><b>${e(x[0].title || kisalt(x[0].text, 40) || 'Bir sayfan')}</b><span>${k ? x[1] + '. Hatırlıyor musun?' : x[1]}</span></button>` : '')(eskiBuHafta(l.filter(p => !muhurlu(p))))}
    <section class="liste"><div class="listeBas"><h2>Sayfalarım</h2><div class="secmeli" role="group" aria-label="Sayfalar nasıl görünsün?">${[['', 'Liste'], ['1', 'Takvim']].map(([v, a]) => `<button data-a="takvim" data-v="${v}" aria-pressed="${tkAc === !!v}">${a}</button>`).join('')}</div></div>${tkAc ? takvimHtml() : `${g.arama && l.length ? `<label class="ara">${ik('ara')}<input id="ara" type="search" placeholder="Sayfalarında ara" aria-label="Sayfalarında ara" value="${e(ara)}"></label>` : ''}<div id="sonuc">${sonuc()}</div>`}</section>
    ${pay.length ? `<section class="liste"><h2>Seninle paylaşılanlar</h2><div class="kartlar">${pay.map(p => sKart(p, 1)).join('')}</div></section>` : ''}<div class="altisler"><button data-a="sorKime">${ik('soru')}Aileden birine soru sor</button><button data-a="iri" aria-pressed="${!!ben.iri}">${ik('yakin')}Büyük yazı</button>${window.claude || S.mod === 'ornek' ? '' : `<button data-a="yedek">${ik('defter')}Yedek al</button>`}${silinen('pages').length ? `<button data-a="silinenler" data-v="pages">${ik('sil')}Son silinenler</button>` : ''}</div></main>${alt()}`;
  },
  sayfa() {
    const p = taslak, g = grupKi(ben), k = g.id === 'kucuk';
    return `<header class="ust"><button class="sade" data-a="bitti">${ik('geri')}<span>${k ? 'Defterim' : 'Sayfalar'}</span></button><p id="kayit" role="status">${S.mod === 'ornek' ? 'Örnek, kaydedilmez' : ''}</p>${g.odak ? `<button class="sade" data-a="odak" aria-pressed="${odak}">${ik('bak')}<span>Odak</span></button>` : ''}<button class="ana" data-a="bitti">Bitti</button></header>
    <main class="yazim"><h1 class="sesli" tabindex="-1">${gunYaz(p.date)} sayfası</h1><article class="kagit ${e(p.paper)}">
    <div class="tarih"><input type="date" id="s-tarih" value="${e(p.date)}" max="${bugun()}" aria-label="Sayfanın tarihi"><div class="hava" role="group" aria-label="${k ? 'Bugün nasılsın?' : 'Günün havası'}">${Object.keys(HAVA).map(h => `<button data-a="hava" data-v="${h}" aria-pressed="${p.mood === h}" aria-label="${HAVA[h][0]}" title="${HAVA[h][0]}">${hv(h)}</button>`).join('')}</div></div>
    ${p.soru ? `<p class="sorusu">${e(p.soru)}</p>` : ''}
    <input id="s-baslik" class="baslik" value="${e(p.title)}" placeholder="${k ? 'Başlık koy' : 'Başlık'}" aria-label="Başlık" maxlength="90">
    <textarea id="s-metin" placeholder="${k ? 'Buraya yaz…' : 'Yazmaya başla…'}" aria-label="Sayfanın metni">${e(p.text)}</textarea><p id="tahmin" aria-live="polite"></p>
    ${p.media.length ? `<div class="media">${p.media.map((m, i) => `<button data-a="medya" data-v="${i}" class="${m.k}"><img src="${e(Depo.url(m.id))}" alt="${m.k === 'cizim' ? 'Çizim' : 'Fotoğraf'} ${i + 1}"></button>`).join('')}</div>` : ''}
    ${p.sesler?.length ? `<div class="sesler">${p.sesler.map((x, i) => `<div>${calDugme(x.id, x.sn)}<button data-a="sesSil" data-v="${i}" aria-label="Ses kaydını sil">${ik('sil')}</button></div>`).join('')}</div>` : ''}
    ${g.etiket ? `<div class="etiketler">${p.tags.map(t => `<button data-a="etSil" data-v="${e(t)}" aria-label="${e(t)} etiketini kaldır">${e(t)}${ik('kapat')}</button>`).join('')}<input id="s-etiket" placeholder="Etiket ekle" aria-label="Etiket ekle" maxlength="24" enterkeyhint="done"></div>` : ''}
    ${p.stickers.map((s, i) => `<button class="yapis" data-yapis="${i}" style="left:${s.x}%;top:${s.y}%" aria-label="${e(CIKARTMA[s.s]?.[0])} çıkartması. Silmek için Delete">${st(s.s)}</button>`).join('')}</article>
    <div class="araclar">${[['ses', k ? 'Anlat' : 'Sesle yaz'], ['cizim', 'Çiz'], ['elyazi', 'El yazısı'], ['foto', 'Fotoğraf'], ['yapistir', 'Çıkartma'], ...(Kayit.var() ? [['kayit', k ? 'Sesini sakla' : 'Ses kaydı']] : [])].map(([v, a]) => `<button data-a="arac" data-v="${v}">${ik(v === 'yapistir' ? 'cikartma' : v === 'kayit' ? 'kaset' : v)}${a}</button>`).join('')}${g.kagit ? `<button data-a="arac" data-v="kagit">${ik('sayfa')}Kâğıt</button>` : ''}${g.kapsul ? `<button data-a="arac" data-v="kapsul">${ik('kilit')}Zaman kapsülü</button>` : ''}<button data-a="arac" data-v="paylas">${ik('paylas')}Paylaş</button><button data-a="arac" data-v="sil">${ik('sil')}Sil</button></div>
    <p class="kim-gorur">${ik('kilit')}<span id="gorur">${gorur(p)}</span></p></main>`;
  },
  yil() {
    const g = grupKi(ben), l = sayfalar(ben.id), b = bugun(), bas = gunEkle(b, -365), AY = [...Array(12)].map((_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 11 + i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; });
    const MV = [['Kış', [12, 1, 2], 'kar', 1], ['İlkbahar', [3, 4, 5], 'sofra', 4], ['Yaz', [6, 7, 8], 'deniz', 7], ['Sonbahar', [9, 10, 11], 'orman', 10]];
    const kut = g.donem === 'mevsim' ? MV.map(([ad, ay, r, orta]) => { let d = `${yilNo()}-${String(orta).padStart(2, '0')}-15`; if (d > b) d = `${yilNo() - 1}${d.slice(4)}`; return { ad, r, d, l: l.filter(p => p.date > bas && ay.includes(+p.date.slice(5, 7))) }; })
      : AY.map(a => { const o = a + '-15'; return { ad: gunYaz(o, { month: 'long', year: 'numeric' }), d: o > b ? b : o, l: l.filter(p => p.date.startsWith(a)) }; });
    const n = kut.reduce((t, x) => t + x.l.length, 0), dolu = kut.filter(x => x.l.length).length;
    return `${ust(g.id === 'kucuk' ? 'Bir yılım' : 'Son bir yılım', 'defter')}<main class="yil"><p class="giris">${n ? `Son bir yılda ${n} sayfa yazdın. ${dolu < kut.length ? 'Boş kalan yerleri hatırladıkça doldurabilirsin.' : 'Her dönemden bir anın var.'}` : 'Aklına gelen ilk anıdan başla.'}</p><div class="donemler ${g.donem}">${kut.map(x => `<section><h2>${x.ad}</h2>${x.l.length ? `<div class="kartlar">${x.l.map(p => sKart(p)).join('')}</div>` : x.r ? `<img src="${Depo.url('r:' + x.r)}" alt="">` : ''}<button data-a="hatirla" data-v="${x.d}">${ik('arti')}${x.l.length ? 'Bir anı daha' : 'Hatırladığını yaz'}</button></section>`).join('')}</div><div class="yan">${yilGosteri().length > 1 ? `<button data-a="yilIzle">${ik('cal')}${g.id === 'kucuk' ? 'Yılımı izle' : 'Yılını izle'}</button>` : ''}${n ? `<button class="ana" data-a="kitap">${g.id === 'kucuk' ? 'Yıl kitabımı yap' : 'Yıl kitabını hazırla'}</button>` : ''}</div><button data-a="ozelPano" data-v="${(ozelBul()?.id || '').startsWith('yilbasi') ? ozelBul().id : ''}" ${(ozelBul()?.id || '').startsWith('yilbasi') ? '' : 'hidden'}>Yılın anını aile panosuna as</button></main>${alt()}`;
  },
  kitap() {
    const l = kitapSayfa(), v = l.filter(p => !kitapDisi.has(p.id)), k = grupKi(ben).id === 'kucuk', ilk = v[0], son = v.at(-1);
    return `${ust(k ? 'Yıl kitabım' : 'Yıl kitabı', 'yil', window.claude ? '' : `<button class="ana" data-a="yazdir" ${v.length ? '' : 'disabled'}>Yazdır</button>`)}<main class="kitap"><p class="giris yazma">${k ? 'Kitabına girmesini istemediğin sayfayı çıkar. Sonra bir büyüğünle yazdır.' : 'İstemediğin sayfaları çıkar. Yazdırırken "PDF olarak kaydet" seçersen kitabın dosya olur.'}${window.claude ? ' Yazdırma, web ve Android sürümünde açık.' : ''}</p>
    <section class="kapakSayfa"><h2>${e(ben.ad)}</h2><p>${ilk ? `${gunYaz(ilk.date, { month: 'long', year: 'numeric' })} ile ${gunYaz(son.date, { month: 'long', year: 'numeric' })} arası` : ''}</p><p>${v.length} sayfa</p></section>
    ${l.map(p => `<section class="kitapSayfa${kitapDisi.has(p.id) ? ' disi' : ''}"><button class="yazma" data-a="kitapSec" data-v="${e(p.id)}">${kitapDisi.has(p.id) ? 'Kitaba geri al' : 'Kitaptan çıkar'}</button><article class="kagit ${e(p.paper)}"><p class="tarih">${gunYaz(p.date)}</p><h2>${e(p.title)}</h2><p class="metin">${e(p.text)}</p>${p.media.map(m => `<img src="${e(Depo.url(m.id))}" alt="">`).join('')}${p.sesler?.length ? `<p class="sesNot">Bu sayfanın ses kaydı uygulamada duruyor.</p>` : ''}</article></section>`).join('')}</main>`;
  },
  aile() {
    const hb = gunEkle(bugun(), -6);
    return `${ust('Aile', 'defter')}<main class="dar aile"><p class="giris">Çocukların sayfalarını burada göremezsin. Yalnızca ne sıklıkta yazdıklarını görür, onlara soru bırakabilirsin.</p>
    ${kisiler().map(p => { const l = sayfalar(p.id), n = l.filter(x => x.date >= hb).length, bek = [...S.asks.values()].filter(a => a.to === p.id && !a.bitti).length; return `<section style="--k:${e(p.renk)}"><h2>${e(p.ad)}</h2><p>${p.dogum ? `${yas(p)} yaşında, ${grupKi(p).ad} görünümü` : p.rol === 'ebeveyn' ? 'Ebeveyn' : 'Aileden'}</p>${p.rol === 'cocuk' ? `<p class="ozet"><b>${n}</b> sayfa bu hafta${l[0] ? `, son sayfa ${kisaGun(l[0].date)}` : ''}${bek ? `, ${bek} sorun yanıt bekliyor` : ''}</p>` : ''}<div>${p.id !== ben.id ? `<button data-a="sor" data-v="${e(p.id)}">${ik('soru')}Soru bırak</button>` : ''}<button data-a="kisi" data-v="${e(p.id)}">${ik('ayar')}Düzenle</button>${p.kilit && p.id !== ben.id && p.rol === 'cocuk' ? `<button data-a="kilitSifirla" data-v="${e(p.id)}">${ik('kilit')}Kilidi sıfırla</button>` : ''}</div></section>`; }).join('')}
    <button class="ana" data-a="kisi" data-v="">${ik('arti')}Kişi ekle</button><label class="anahtar"><input type="checkbox" id="dini" ${dini() ? 'checked' : ''}>Dini bayram ve kandilleri de hatırlat</label>${window.Yerel ? `<label class="anahtar"><input type="checkbox" id="bildirim" ${S.meta.get('aile')?.bildirim ? 'checked' : ''}>Özel günlerde telefona hatırlatma gönder</label>` : ''}</main>${alt()}`;
  }
};
const GA = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const takvimHtml = () => {
  const ay = tkAy || bugun().slice(0, 7), ilk = ay + '-01', bos = (new Date(ilk + 'T12:00').getDay() + 6) % 7, n = new Date(+ay.slice(0, 4), +ay.slice(5), 0).getDate(), l = sayfalar(ben.id), k = grupKi(ben).id === 'kucuk';
  return `<div class="takvimim"><div class="ayBas"><button data-a="ayGit" data-v="-1" aria-label="Önceki ay">${ik('geri')}</button><h3 aria-live="polite">${gunYaz(ilk, { month: 'long', year: 'numeric' })}</h3><button data-a="ayGit" data-v="1" aria-label="Sonraki ay" class="ters" ${ay >= bugun().slice(0, 7) ? 'disabled' : ''}>${ik('geri')}</button></div>
  <div class="gunler">${GA.map(x => `<span aria-hidden="true">${x}</span>`).join('')}${'<i></i>'.repeat(bos)}${[...Array(n)].map((_, i) => { const g = `${ay}-${String(i + 1).padStart(2, '0')}`, s = l.filter(p => p.date === g), h = s.find(p => p.mood && !muhurlu(p)); return `<button data-a="gunAc" data-v="${g}" class="${s.length ? 'dolu' : ''}${g === bugun() ? ' bugun' : ''}" ${g > bugun() ? 'disabled' : ''} aria-label="${gunYaz(g, { day: 'numeric', month: 'long' })}, ${s.length ? s.length + ' sayfa' : 'boş'}"><b>${i + 1}</b>${h ? hv(h.mood) : s.length ? ik(s.every(muhurlu) ? 'kilit' : 'defter') : ''}</button>`; }).join('')}</div>
  <p>${k ? 'Boş bir güne bas, o gün ne yaptığını yaz.' : 'Dolu gün sayfanı açar, boş güne dokununca o günü yazarsın.'}</p></div>`;
};
const dosyaVar = () => !window.claude && S.mod === 'cihaz';
const yedekGerek = () => dosyaVar() && sayfalar(ben.id).length > 4 && (ben.yedek || '') < gunEkle(bugun(), -30) && (ben.yedekSonra || '') <= bugun();
const PT = { gun: ['Günlük pano', 'Günlük'], hafta: ['Haftalık pano', 'Haftalık'], ay: ['Aylık pano', 'Aylık'], donem: ['Dönem panosu', 'Dönem'] };
const PO = { gun: 'Pazar gezisi', hafta: 'Haftamız', ay: 'Bu ay biz', donem: 'Yaz tatili' };
const PSO = { gun: ['Günün en komik anı', 'Bir dahaki sefere ne yapalım?', 'Unutmak istemediğim ayrıntı'], hafta: ['Haftanın en güzel anı', 'Beni güldüren şey', 'Birlikte yediğimiz en güzel yemek'], ay: ['Bu ay ilk kez yaptığım', 'Bu ayın fotoğrafı', 'Gelecek ay ne yapalım?'], donem: ['Bu dönemden saklayacağım an', 'En çok nereye gittik?', 'Kiminle daha çok vakit geçirdim?'] };
const tekrarSoz = k => `Her ${k === 'ay' ? 'ay' : 'hafta'} yenisi kendiliğinden açılsın`;
const ust = (b, geri = 'raf', ek = '') => { if (geri === 'defter' && !ben) geri = 'raf'; return `<header class="ust"><button class="sade" data-a="${geri === 'raf' ? 'cik' : geri}">${ik('geri')}<span>${geri === 'raf' ? 'Kapat' : 'Geri'}</span></button><h1 tabindex="-1">${e(b)}</h1>${ek}</header>`; };
const alt = () => ben ? `<nav class="alt" aria-label="Bölümler">${[['defter', 'Defterim', 'defter'], ['panolar', 'Panolar', 'pano'], ['yil', 'Bir yılım', 'yil'], ...(ben.rol === 'ebeveyn' ? [['aile', 'Aile', 'aile']] : [])].map(([v, a, i]) => `<button data-a="${v}" ${V.v === v || (V.v === 'pano' && v === 'panolar') ? 'aria-current="page"' : ''}>${ik(i)}${a}</button>`).join('')}</nav>` : '';
const gorur = p => { const a = p.shared.map(i => S.people.get(i)?.ad).filter(Boolean), as = panodaki(p.id).length; return a.length || as ? `Bu sayfayı görenler: ${e([...a, ...(as ? ['aile panosuna bakanlar'] : [])].join(', '))}` : 'Bu sayfayı yalnızca sen görüyorsun'; };
const sKart = (p, baskasi) => {
  if (muhurlu(p)) return `<button class="skart kapsul" data-a="kapsulBak" data-v="${e(p.id)}">${ik('kilit')}<b>Zaman kapsülü</b><small>${gunYaz(p.kapsul)} günü açılacak</small></button>`;
  return `<button class="skart" data-a="${baskasi ? 'oku' : 'sayfa'}" data-v="${e(p.id)}" ${baskasi ? `style="--k:${e(S.people.get(p.who)?.renk)}"` : ''}>${p.media[0] ? `<img src="${e(Depo.url(p.media[0].id))}" alt="">` : ''}<span><b>${e(p.title || p.text.slice(0, 40) || (p.sesler?.length ? 'Ses kaydı' : 'Başlıksız sayfa'))}</b><small>${baskasi ? e(S.people.get(p.who)?.ad) + ', ' : ''}${kisaGun(p.date)}${p.sesler?.length ? ', sesli' : ''}</small>${p.media[0] || !p.title ? '' : `<span class="oz">${e(kisalt(p.text, 110))}</span>`}</span>${p.mood ? `<i>${hv(p.mood)}</i>` : ''}</button>`;
};
const PARCA = 48; let gorunen = PARCA;
const sonuc = () => {
  const g = grupKi(ben), hep = sayfalar(ben.id), q = ara.toLocaleLowerCase('tr'), l = hep.filter(p => (!arEt || (p.tags.includes(arEt) && !muhurlu(p))) && (!q || (!muhurlu(p) && (p.title + ' ' + p.text + ' ' + p.tags.join(' ')).toLocaleLowerCase('tr').includes(q))));
  const et = g.etiket ? [...new Set(hep.filter(p => !muhurlu(p)).flatMap(p => p.tags))] : [];
  return `${et.length ? `<div class="etsec">${et.map(t => `<button data-a="etSuz" data-v="${e(t)}" aria-pressed="${arEt === t}">${e(t)}</button>`).join('')}</div>` : ''}${l.length ? `<div class="kartlar">${l.slice(0, gorunen).map(p => sKart(p)).join('')}</div>${l.length > gorunen ? `<button class="dahaCok" data-a="dahaCok">Eski sayfaları da göster (${l.length - gorunen})</button>` : ''}` : `<p class="yok">${hep.length ? 'Buna uyan sayfa yok.' : g.id === 'kucuk' ? 'Defterin tertemiz! Yukarıdan bir düğmeye bas, ilk sayfan olsun.' : 'Henüz sayfa yok. Yukarıdaki soruyla başlayabilirsin.'}</p>`}`;
};
let soruNo = Math.floor(Date.now() / 864e5);
const soruBul = () => { const a = [...S.asks.values()].filter(x => x.to === ben.id && !x.bitti).sort((x, y) => x.at - y.at)[0]; if (a) return { text: a.text, kimden: S.people.get(a.from)?.ad || 'Ailen', ask: a.id, from: a.from }; const l = SORULAR[grupKi(ben).id]; return { text: l[soruNo % l.length] }; };

function ciz() {
  if (S.mod === 'acilis') return;
  if (ben) ben = S.people.get(ben.id) || null;
  if (!ben && ['defter', 'sayfa', 'yil', 'kitap', 'aile'].includes(V.v)) V = { v: 'raf' };
  if (V.v === 'aile' && ben.rol !== 'ebeveyn') V = { v: 'defter' };
  const tema = ben && !['raf'].includes(V.v) ? grupKi(ben).id : 'duvar', c = $('.cerceve.canli'), kx = c?.scrollLeft, ky = c?.scrollTop;
  document.body.dataset.g = tema; document.body.dataset.v = V.v; document.body.classList.toggle('odak', odak); document.body.classList.toggle('iri', !!ben?.iri && V.v !== 'raf'); document.body.style.setProperty('--k', ben?.renk || '#d1495b');
  kok.innerHTML = E[V.v](); olcekle();
  if (V.v === 'pano') { const n = $('.cerceve.canli'); if (n) { n.scrollLeft = c ? kx : (n.scrollWidth - n.clientWidth) / 2; n.scrollTop = ky || 0; } }
  if (V.v === 'sayfa') boyla();
}
/* Claude önizlemesinde adres sorgusu yok, tanıtım sitesi #elif gibi bir ekle yollar; gerçek ailede işlemez */
let yolBakildi = false;
const uzakDegisti = () => { if (!yolBakildi && S.mod !== 'acilis') { yolBakildi = true; if (window.claude && S.mod === 'ornek' && location.hash) queueMicrotask(() => yolla(location.hash.slice(1))); } seriBak(); if (V.v === 'sayfa' || pen.open || surukle || $('#cizim').open || document.activeElement?.id === 'ara') return; ciz(); };
const boyla = () => { const t = $('#s-metin'); if (t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; } };

/* ---- sayfa yazma ---- */
const doluMu = p => p.title.trim() || p.text.trim() || p.media.length || p.stickers.length || p.sesler?.length || p.mood;
const yeniSayfa = (x = {}) => ({ id: Depo.yeniId(), who: ben.id, date: bugun(), title: '', text: '', mood: '', media: [], stickers: [], tags: [], shared: [], paper: grupKi(ben).id === 'genc' || grupKi(ben).id === 'yetiskin' ? 'duz' : 'cizgili', at: Date.now(), ...x });
let kirli = false;
function taslakYaz() {
  clearTimeout(zaman); if (!taslak || !kirli) return; kirli = false;
  if (!doluMu(taslak) && !S.pages.has(taslak.id)) return;
  const k = $('#kayit'); if (k && S.mod !== 'ornek') k.textContent = 'Kaydediliyor…';
  Depo.koy('pages', { ...taslak, guncel: Date.now() }).then(ok => { const n = $('#kayit'); if (n && S.mod !== 'ornek') n.textContent = ok === false ? 'Kaydedilemedi' : 'Kaydedildi'; });
}
const degis = (hemen) => { kirli = true; clearTimeout(zaman); hemen ? taslakYaz() : zaman = setTimeout(taslakYaz, 900); };
addEventListener('pagehide', taslakYaz); document.addEventListener('visibilitychange', () => document.hidden && taslakYaz());

const kucult = async f => {
  const im = new Image(), u = URL.createObjectURL(f); im.src = u;
  try { await im.decode(); } catch { URL.revokeObjectURL(u); throw new Error('Bu dosya açılamadı. JPEG ya da PNG bir fotoğraf dene.'); }
  const o = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * o); c.height = Math.round(im.naturalHeight * o);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
  return tuvalBlob(c, 'image/jpeg', .82);
};
let dosyaIs = null;
const fotoSec = (cok, f) => { dosya.multiple = cok; dosya.value = ''; dosyaIs = f; dosya.click(); };
dosya.addEventListener('change', async () => {
  const f = dosyaIs, l = [...dosya.files]; dosyaIs = null; if (!f || !l.length) return; duyur(l.length > 1 ? 'Fotoğraflar ekleniyor…' : 'Fotoğraf ekleniyor…'); const ids = [];
  for (const x of l) try { ids.push(await Depo.resimKoy(await kucult(x))); } catch (h) { duyur(h.message || 'Fotoğraf yüklenemedi. Yeniden dene.'); }
  if (ids.length) { if (ids.length === l.length) $('#duyuru').classList.remove('acik'); f(ids); }
});
const resimEkle = (p, ids, k) => { if (taslak !== p) return; p.media.push(...ids.map(id => ({ id, k }))); degis(1); ciz(); };
Cizim.hata = duyur;
const cizimAc = async (p, o = {}) => { const id = await Cizim.ac(grupKi(ben), o); if (id) resimEkle(p, [id], 'cizim'); };

/* ---- sesle yazdırma ---- */
let D = null, SR = null, dinliyor = false;
const sesYaz = t => { const m = $('#s-metin'); if (!m || !taslak) return; const v = m.value; m.value = v + (v && !/\s$/.test(v) && !/^\s/.test(t) ? ' ' : '') + (v ? t : t.trimStart()); m.dispatchEvent(new Event('input', { bubbles: true })); };
const sesDurum = d => { dinliyor = d; const b = $('[data-a=arac][data-v=ses]'); if (b) { b.setAttribute('aria-pressed', d); b.lastChild.textContent = d ? 'Dinliyorum, bitince bas' : grupKi(ben).id === 'kucuk' ? 'Anlat' : 'Sesle yaz'; } if (!d) { const t = $('#tahmin'); if (t) t.textContent = ''; } };
const sesYok = () => { $('#s-metin')?.focus(); duyur('Klavyendeki mikrofon tuşuna bas ve konuş, söylediklerin buraya yazılır.'); };
if (window.claude?.use) claude.use('dictation').then(d => { D = d; if (!d) return; d.onFinal(x => sesYaz(x.text)); d.onPartial(x => { const t = $('#tahmin'); if (t) t.textContent = x.text; }); d.onState(x => sesDurum(x.state === 'listening' || x.state === 'starting')); });
function sesBas() {
  if (dinliyor) return sesDur();
  if (D) { D.start({ language: 'tr' }).catch(h => { if (h.code === 'stopped') return; if (h.code === 'not_granted') duyur('Mikrofona izin verilmedi. Klavyenle yazmaya devam edebilirsin.'); else if (h.code === 'unavailable') { D = null; sesYok(); } else duyur('Ses alınamadı. Birazdan yeniden dene.'); }); return; }
  if (window.Yerel) { let son = ''; Yerel.ses(t => { son = t; const n = $('#tahmin'); if (n) n.textContent = t; }, h => { if (son) sesYaz(son); sesDurum(false); if (h) h === 'izin' ? duyur('Mikrofona izin verilmedi. Klavyenle yazmaya devam edebilirsin.') : sesYok(); }); return sesDurum(true); }
  const R = !window.claude && (window.SpeechRecognition || window.webkitSpeechRecognition); if (!R) return sesYok();
  SR = new R(); SR.lang = 'tr-TR'; SR.continuous = SR.interimResults = true;
  SR.onresult = ev => { let t = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) ev.results[i].isFinal ? sesYaz(ev.results[i][0].transcript) : t += ev.results[i][0].transcript; const n = $('#tahmin'); if (n) n.textContent = t; };
  SR.onerror = () => sesYok(); SR.onend = () => sesDurum(false); SR.start(); sesDurum(true);
}
function sesDur() { if (!dinliyor) return; D ? D.stop().catch(() => {}) : window.Yerel ? Yerel.sesDur() : SR?.stop(); }

/* ---- ses kaydı ---- */
let kayitIs = null, kayitSa = 0;
const KAYIT_SN = 180;
const kayitAc = (sonra, adli) => { sesDur(); calDur(); kayitIs = { sonra, adli }; kayitCiz(); };
const kayitCiz = () => {
  const k = kayitIs, d = k.son ? 'son' : k.acik ? 'acik' : 'bos';
  pencere(`<form data-f="kayit" class="kayit ${d}"><h2>${{ bos: 'Sesini kaydet', acik: 'Seni dinliyorum', son: 'Böyle oldu' }[d]}</h2>${d === 'bos' ? '<p>Bir anı anlat, bir şarkı söyle ya da evin sesini yakala. En çok üç dakika.</p>' : ''}
  ${d === 'son' ? calDugme(k.gecici, k.son.sn) : `<p class="sure" role="timer">0:00</p><button type="button" class="kayitDug" data-a="kayitBas"><i></i>${d === 'acik' ? 'Bitir' : 'Kaydı başlat'}</button>`}
  ${d === 'son' ? `${k.adli ? '<label>Üstüne ne yazalım?<input name="text" maxlength="28" placeholder="Dedemin hikâyesi"></label>' : ''}<div class="yan"><button class="ana">${k.adli ? 'Panoya as' : 'Sayfaya ekle'}</button><button type="button" data-a="kayitYeni">Yeniden kaydet</button></div>` : ''}</form>`, 'dar');
};
const kayitSon = async () => { clearInterval(kayitSa); const k = kayitIs; if (!k || k.biter) return; k.biter = true; const r = await Kayit.dur(); k.biter = false; if (!k || k !== kayitIs) return; k.acik = false; if (!r) { kayitCiz(); return duyur('Ses alınamadı. Yeniden dene.'); } k.son = r; k.gecici = 'g:' + Depo.yeniId(); Depo.gecici(k.gecici, r.b); kayitCiz(); };
const kayitBirak = () => { clearInterval(kayitSa); Kayit.iptal(); if (kayitIs?.gecici) Depo.gecici(kayitIs.gecici); kayitIs = null; };

/* ---- gösteri: parçalar tek tek, tam ekran ---- */
let gs = null;
const gosteriVar = b => !(b.surpriz && !b.acildi) && gosteriParca(b).length > 1;
const gosteriParca = b => parcalar(b.id).filter(i => i.type !== 'cikartma' && S.people.has(i.who)).sort((x, y) => (x.at || 0) - (y.at || 0)).map(i => { const p = S.pages.get(i.page), k = S.people.get(i.who), s = p && !muhurlu(p) ? p : null; return i.type === 'sayfa' ? s && { img: s.media[0]?.id, bas: s.title, text: kisalt(s.text, 260), kim: k.ad, renk: k.renk } : { tur: i.type, img: i.img, bas: i.kime, text: i.text, z: i.color, ses: i.ses, sn: i.sn, kim: k.ad, renk: k.renk }; }).filter(Boolean);
const yilGosteri = () => kitapSayfa().filter(p => p.media.length || p.text.trim() || p.sesler?.length).map(p => ({ img: p.media[0]?.id, bas: p.title, text: kisalt(p.text, 260), ses: p.sesler?.[0]?.id, sn: p.sesler?.[0]?.sn, kim: gunYaz(p.date), renk: ben.renk }));
const gosteriAc = l => { if (l.length) { gs = { l, i: 0, dur: false }; gsCiz(true); } };
const gsGit = n => { if (!gs) return; const i = gs.i + n; if (i < 0) return; if (i >= gs.l.length) return kapa(); gs.i = i; gsCiz(!gs.dur); };
function gsCiz(oyna) {
  const x = gs.l[gs.i], son = gs.i === gs.l.length - 1, od = document.activeElement?.dataset?.g; clearTimeout(gs.t); if (oyna) calDur();
  pencere(`<div class="gs" style="--k:${e(x.renk)}"><p class="gsYol" aria-hidden="true">${gs.l.map((_, i) => `<i class="${i <= gs.i ? 'gecti' : ''}"></i>`).join('')}</p><figure class="${x.img ? '' : 'yazili'}${x.tur === 'postit' ? ' postit' : ''}" style="--z:${e(x.z || '')}">${x.img ? `<img src="${e(Depo.url(x.img))}" alt="">` : x.ses ? ik('kaset') : ''}${x.bas || x.text ? `<figcaption>${x.bas ? `<b>${e(x.bas)}</b>` : ''}${x.text ? `<span>${e(x.text)}</span>` : ''}</figcaption>` : ''}</figure><p class="gsKim" role="status"><i></i>${e(x.kim)}</p><div class="gsDug"><button data-a="gsGit" data-g="o" data-v="-1" aria-label="Önceki" ${gs.i ? '' : 'disabled'}>${ik('geri')}</button><button data-a="gsDur" data-g="d">${gs.dur ? 'Devam et' : 'Durdur'}</button><button data-a="gsGit" data-g="s" data-v="1" aria-label="${son ? 'Bitir' : 'Sonraki'}" class="ters">${ik('geri')}</button></div></div>`, 'gosteri');
  $(`[data-g=${od || 'd'}]`, pen)?.focus(); if (!oyna) return;
  const sure = Math.max(5000, Math.min(14000, 3500 + (x.text || '').length * 60)), sonra = () => gs && !gs.dur && gsGit(1);
  if (x.ses && Depo.url(x.ses)) { A.cal(x.ses); if (calan) { calan.a.onended = () => { calDur(); sonra(); }; calan.a.onerror = () => { gs && (gs.t = setTimeout(sonra, 3000)); }; return; } }
  gs.t = setTimeout(sonra, sure);
}

/* ---- kilit ---- */
const ozetle = async (id, s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id + '|' + s)))].map(x => x.toString(16).padStart(2, '0')).join('');
let kl = null;
const KR = Object.keys(CIKARTMA).slice(0, 9);
const kilitCiz = (m = '') => {
  const r = kl.tur === 'resim', n = r ? 3 : 4;
  pencere(`<div class="kilit"><h2>${e(kl.baslik)}</h2><p>${e(kl.soz)}</p><div class="noktalar" aria-label="${kl.g.length} / ${n}">${[...Array(n)].map((_, i) => `<i class="${i < kl.g.length ? 'dolu' : ''}">${r && kl.yeni && kl.g[i] ? st(kl.g[i]) : ''}</i>`).join('')}</div><p class="hata" role="alert">${e(m)}</p><div class="tuslar ${kl.tur}">${r ? KR.map(k => `<button data-a="kt" data-v="${k}" aria-label="${CIKARTMA[k][0]}">${st(k)}</button>`).join('') : [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'sil'].map(k => k === '' ? '<span></span>' : `<button data-a="kt" data-v="${k}">${k === 'sil' ? 'Sil' : k}</button>`).join('')}</div></div>`, 'dar');
};
const yanlis = new Map();
const kilitSor = p => new Promise(ok => { const t = p.kilitTur || 'pin'; kl = { tur: t, g: [], baslik: `${p.ad}, kilidini aç`, soz: p.ornekKilit ? `Örnek kilit: ${p.ornekKilit}` : t === 'resim' ? 'Üç resmini sırayla seç.' : 'Dört rakamını gir.', async bitti(s) { if ((yanlis.get(p.id)?.son || 0) > Date.now()) { kl.g = []; return kilitCiz(`${Math.ceil((yanlis.get(p.id).son - Date.now()) / 1000)} saniye sonra yeniden dene.`); } if (p.kilit ? await ozetle(p.id, s) === p.kilit : s === p.ornekKilit) { yanlis.delete(p.id); kapa(); ok(true); } else { kl.g = []; const n = yanlis.get(p.id) || { n: 0, son: 0 }; if (++n.n % 5 === 0) n.son = Date.now() + 30000 * (n.n / 5); yanlis.set(p.id, n); kilitCiz(n.son > Date.now() ? 'Çok denedin. Biraz bekleyip yeniden dene.' : 'Bu değil, yeniden dene.'); } } }; kilitCiz(); });
const gir = async p => { if (p.kilit || p.ornekKilit) await kilitSor(p); return S.people.get(p.id); };

/* ---- panoya ekleme ---- */
const yerBul = b => { const l = parcalar(b.id); let en = [600, 300], iyi = -1; for (let i = 0; i < 90; i++) { const x = 150 + Math.random() * 900, y = 120 + Math.random() * 420, m = Math.min(1e9, ...l.map(k => Math.hypot(k.x - x, (k.y - y) * 1.2))); if (m > iyi) { iyi = m; en = [x, y]; } } return en; };
const as = (tur, d) => { const b = S.boards.get(V.id), [x, y] = yerBul(b), it = { id: Depo.yeniId(), board: b.id, who: ben.id, type: tur, x, y, rot: Math.round(Math.random() * 10 - 5), s: innerWidth < 760 ? 1.2 : 1, z: Math.max(0, ...parcalar(b.id).map(i => i.z || 0)) + 1, likes: [], at: Date.now(), ...d }; Depo.koy('items', it); kapa(); secili = it.id; ciz(); $(`[data-it="${it.id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); surprizBak(b) || duyur('Panoya asıldı. Sürükleyip yerini değiştirebilirsin.'); };
const surprizAc = (b, m) => { Depo.koy('boards', { ...b, acildi: true }); V.acilis = b.id; secili = null; ciz(); delete V.acilis; duyur(m); return true; };
const surprizBak = b => { if (!b.surpriz || b.acildi) return false; const v = new Set(parcalar(b.id).map(i => i.who)); return kisiler().every(p => v.has(p.id)) && surprizAc(b, 'Herkes ekledi, sürpriz açıldı!'); };
const kimSec = sonra => { pencere(`<h2>Kim ekliyor?</h2><p>Astığın her şey senin renginle bağlanır.</p><div class="kisisec">${kisiler().map(p => `<button data-a="kimOldu" data-v="${e(p.id)}" style="--k:${e(p.renk)}"><i></i>${e(p.ad)}</button>`).join('')}</div>`, 'dar'); pen._s = sonra; };
const ekleAc = async (tur, soru = '') => {
  if (!ben) return kimSec(() => ekleAc(tur, soru));
  if (tur === 'postit') return pencere(`<form data-f="postit"><h2>${e(soru || 'Post-it yaz')}</h2><textarea name="text" class="postitYaz" maxlength="180" required aria-label="Post-it metni" style="--z:${POSTIT[0]}" autofocus></textarea><fieldset class="renksec"><legend>Rengi</legend>${POSTIT.map((r, i) => `<label style="--r:${r}"><input type="radio" name="color" value="${r}" ${i ? '' : 'checked'} aria-label="Renk ${i + 1}"></label>`).join('')}</fieldset><button class="ana">Panoya as</button></form>`);
  if (tur === 'kart') return pencere(`<form data-f="kart"><h2>Kartpostal hazırla</h2><fieldset class="onyuz"><legend>Ön yüzü</legend>${KART.map((k, i) => `<label><input type="radio" name="img" value="r:${k}" ${(ozelBul()?.resim || 'orman') === k ? 'checked' : ''}><img src="${Depo.url('r:' + k)}" alt="${e(RESIM[k][0])}"></label>`).join('')}<button type="button" data-a="kartFoto">${ik('foto')}Kendi fotoğrafım</button></fieldset><label>Kime<input name="kime" maxlength="30" placeholder="Hepimize"></label><label>${e(soru || 'Mesajın')}<textarea name="text" maxlength="140" required></textarea></label><button class="ana">Panoya as</button></form>`);
  if (tur === 'cikartma') return pencere(`<h2>Çıkartma seç</h2><div class="cikartmalar">${Object.keys(CIKARTMA).map(k => `<button data-a="cikAs" data-v="${k}" aria-label="${CIKARTMA[k][0]}">${st(k)}</button>`).join('')}</div>`, 'dar');
  if (tur === 'foto') return fotoSec(false, ([img]) => pencere(`<form data-f="foto"><h2>Fotoğrafın altına ne yazalım?</h2><img class="onizle" src="${e(Depo.url(img))}" alt="Seçtiğin fotoğraf"><input type="hidden" name="img" value="${e(img)}"><label>Kısa not<input name="text" maxlength="40" placeholder="İstersen boş bırak"></label><button class="ana">Panoya as</button></form>`));
  if (tur === 'ses') return kayitAc((id, sn, text) => as('ses', { ses: id, sn, text }), true);
  if (tur === 'cizim') { const id = await Cizim.ac(grupKi(ben)); if (id) as('cizim', { img: id, text: '' }); return; }
  const l = sayfalar(ben.id).filter(p => !muhurlu(p));
  if ((ben.kilit || ben.ornekKilit) && !acik.has(ben.id)) { await kilitSor(ben); acik.add(ben.id); }
  pencere(`<h2>Hangi sayfanı asalım?</h2><p>Astığın sayfayı panoya bakan herkes okuyabilir.</p>${l.length ? `<div class="kartlar">${l.map(p => sKart(p).replace('data-a="sayfa"', 'data-a="sayfaAs"')).join('')}</div>` : '<p>Henüz sayfan yok. Önce defterine bir şey yaz.</p>'}`);
};
const acik = new Set();
const oku = p => { const w = S.people.get(p.who); pencere(`<article class="kagit ${e(p.paper)} okuma"><p class="tarih">${e(w?.ad)}, ${gunYaz(p.date)}</p><h2>${e(p.title)}</h2><p class="metin">${e(p.text)}</p>${p.media.map(m => `<img src="${e(Depo.url(m.id))}" alt="${m.k === 'cizim' ? 'Çizim' : 'Fotoğraf'}">`).join('')}${p.sesler?.length ? `<div class="sesler">${p.sesler.map(x => calDugme(x.id, x.sn)).join('')}</div>` : ''}</article>`, 'genis'); };
const kisiSatir = (p = {}) => `<div class="kisiSatir"><label>Adı<input name="ad" maxlength="20" required value="${e(p.ad || '')}" autocomplete="off"></label><label>Kim<select name="rol">${[['ebeveyn', 'Ebeveyn'], ['cocuk', 'Çocuk'], ['aile', 'Aileden biri']].map(([v, a]) => `<option value="${v}" ${p.rol === v ? 'selected' : ''}>${a}</option>`).join('')}</select></label><label class="yasi" ${p.rol === 'cocuk' ? '' : 'hidden'}>Yaşı<input name="yas" type="number" inputmode="numeric" min="4" max="25" value="${p.dogum ? yas(p) : ''}" ${p.rol === 'cocuk' ? 'required' : ''}></label></div>`;
const panoYap = d => { const b = { id: Depo.yeniId(), view: 'ip', date: bugun(), sorular: [], at: Date.now(), ...d }; Depo.koy('boards', b); kapa(); git('pano', b.id); };

/* ---- eylemler ---- */
const A = {
  cal(v) { if (calan?.id === v) return calDur(); calDur(); const u = Depo.url(v); if (!u) return duyur('Bu ses kaydı bulunamadı.'); const a = new Audio(u), c = calan = { id: v, a }; a.onended = () => calan === c && calDur(); a.play().catch(h => { if (calan !== c) return; calDur(); if (h.name !== 'AbortError') duyur('Ses çalınamadı.'); }); calGoster(); },
  async kayitBas() { const k = kayitIs; if (!k || k.bekle) return; if (Kayit.suruyor()) return kayitSon(); k.bekle = true; try { if (!await Kayit.basla() || k !== kayitIs) return; k.acik = true; kayitCiz(); clearInterval(kayitSa); kayitSa = setInterval(() => { const n = $('.sure', pen); if (n) n.textContent = sureYaz(Kayit.sn()); if (Kayit.sn() >= KAYIT_SN) kayitSon(); }, 250); } catch (h) { duyur(h?.name === 'NotAllowedError' ? 'Mikrofona izin verilmedi. Cihazının ayarlarından açabilirsin.' : 'Mikrofona ulaşılamadı.'); } finally { k.bekle = false; } },
  kayitYeni() { const { sonra, adli, gecici } = kayitIs; calDur(); Depo.gecici(gecici); kayitIs = { sonra, adli }; kayitCiz(); },
  sesSil(v) { const p = taslak, [x] = p.sesler.splice(+v, 1); calDur(); degis(1); ciz(); duyur('Ses kaydı silindi.', () => { if (taslak === p) { p.sesler.splice(+v, 0, x); degis(1); ciz(); } }); },
  takvim(v) { tkAc = !!v; tkAy = ''; ciz(); },
  ayGit(v) { const a = tkAy || bugun().slice(0, 7), d = new Date(+a.slice(0, 4), +a.slice(5) - 1 + +v, 1); tkAy = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; ciz(); $(`[data-a=ayGit][data-v="${v}"]`)?.focus(); },
  gunAc(v) { const l = sayfalar(ben.id).filter(p => p.date === v); if (!l.length) { taslak = yeniSayfa({ date: v }); V = { v: 'sayfa' }; ciz(); scrollTo(0, 0); return $('#s-metin').focus(); } if (l.length === 1) return muhurlu(l[0]) ? A.kapsulBak(l[0].id) : A.sayfa(l[0].id); pencere(`<h2>${gunYaz(v)}</h2><div class="kartlar">${l.map(p => sKart(p)).join('')}</div>`); },
  panoSuz(v) { panoTur = v; ciz(); },
  panoPaylas() { if (!dosyaVar()) return A.panoResmi(); pencere(`<h2>Panoyu paylaş</h2><div class="secenek"><button data-a="panoResmi">${ik('foto')}<span><b>Resmini gönder</b>Tek bir fotoğraf olur, herkes açabilir.</span></button><button data-a="panoVer">${ik('pano')}<span><b>Başka telefona gönder</b>Karşıdaki dosyayı bu uygulamada açar, kendi anısını ekler ve geri gönderir. Sen de açınca iki pano birleşir.</span></button></div>${parcalar(V.id).some(i => i.type === 'sayfa') ? '<p>Panoya asılan defter sayfaları dosyaya girmez.</p>' : ''}`, 'dar'); },
  async panoVer() {
    const b = S.boards.get(V.id), l = parcalar(b.id).filter(i => i.type !== 'sayfa');
    try { await dosyaVer(`pano-${b.date}.json`, JSON.stringify({ tur: 'hatira-pano', s: 1, b, parcalar: l, kisiler: kisiler().map(({ id, ad, rol, dogum, yasGir, renk, sira }) => ({ id, ad, rol, dogum, yasGir, renk, sira })), img: await resimVerisi(l.flatMap(i => [i.img, i.ses])) })); kapa(); duyur('Pano dosyası hazır. Karşıdaki "Pano dosyası aç" ile açar.'); } catch { duyur('Dosya hazırlanamadı. Yeniden dene.'); }
  },
  panoAlTamam() { if (gelenPano) panoAlTamam(); },
  gosteri() { const b = S.boards.get(V.id); gosteriAc(gosteriParca(b)); },
  yilIzle() { gosteriAc(yilGosteri()); },
  gsGit(v) { gsGit(+v); }, gsDur() { gs.dur = !gs.dur; if (gs.dur) { clearTimeout(gs.t); calan?.a.pause(); } gsCiz(!gs.dur); },
  async panoResmi() {
    const b = S.boards.get(V.id); duyur('Panonun resmi hazırlanıyor…');
    try {
      const cv = await panoResim({ b, parcalar: parcalar(b.id), kisiler: kisiler(), en: EN, ip: ipYol, gizli: b.surpriz && !b.acildi, sayfaOku: it => { const p = S.pages.get(it.page); return p && !muhurlu(p) ? p : null; } });
      const u = cv.toDataURL('image/jpeg', .9); $('#duyuru').classList.remove('acik'); if (V.v !== 'pano' || V.id !== b.id) return;
      pencere(`<h2>Panonun resmi</h2><p>${window.claude ? 'Kaydetmek için resme basılı tut ya da sağ tıkla.' : 'Uzaktaki büyüklere gönderebilir ya da saklayabilirsin.'}</p><img class="onizle" src="${u}" alt="${e(b.title)} panosunun resmi">${window.claude ? '' : `<div class="yan"><button class="ana" data-a="resimVer">${window.Yerel || matchMedia('(pointer:coarse)').matches ? 'Paylaş' : 'İndir'}</button></div>`}`, 'genis'); pen._r = { u, ad: `pano-${b.date}.jpg` };
    } catch { duyur('Resim hazırlanamadı. Yeniden dene.'); }
  },
  async resimVer() {
    const { u, ad } = pen._r;
    try {
      if (window.Yerel) return await Yerel.paylasDosya(ad, u.split(',')[1]);
      const f = new File([await (await fetch(u)).blob()], ad, { type: 'image/jpeg' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] });
      const a = document.createElement('a'); a.href = u; a.download = ad; a.click(); duyur('Resim indirildi.');
    } catch (h) { if (h?.name !== 'AbortError') duyur('Resim paylaşılamadı. Yeniden dene.'); }
  },
  kapa, cik() { ben = null; acik.clear(); ara = arEt = tkAy = ''; tkAc = false; seriBak(); git('raf'); },
  defter() { git(ben ? 'defter' : 'raf'); }, panolar() { git('panolar'); }, yil() { git('yil'); }, aile() { git('aile'); }, pano(v) { git('pano', v); },
  geriAl() { const f = $('#duyuru')._geri; $('#duyuru').classList.remove('acik'); f?.(); },
  async ac(v) { ben = await gir(S.people.get(v)); acik.add(v); git('defter'); },
  baskaSoru() { soruNo++; $('.soru h2').textContent = soruBul().text; },
  yeni(v) { const s = soruBul(); taslak = yeniSayfa(v === 'yaz' || v === 'ses' || s.kimden && v !== 'bos' ? { soru: s.text, ...(s.ask ? { ask: s.ask } : {}) } : {}); const p = taslak; V = { v: 'sayfa' }; ciz(); scrollTo(0, 0); if (v === 'cizim') cizimAc(p); else if (v === 'foto') fotoSec(true, ids => resimEkle(p, ids, 'foto')); else if (v === 'ses') sesBas(); else $('#s-metin').focus(); },
  hatirla(v) { taslak = yeniSayfa({ date: v, soru: gunYaz(v, { month: 'long', year: 'numeric' }) + ' deyince aklına ilk ne geliyor?' }); V = { v: 'sayfa' }; ciz(); scrollTo(0, 0); $('#s-metin').focus(); },
  sayfa(v) { const p = S.pages.get(v); if (p.who !== ben.id) return; kapa(); taslak = structuredClone(p); V = { v: 'sayfa' }; ciz(); scrollTo(0, 0); },
  oku(v) { const p = S.pages.get(v); if (p && !p.silindi && p.shared.includes(ben?.id)) oku(p); },
  bitti() { taslakYaz(); const s = taslak, d = s && S.pages.has(s.id), a = s?.ask && S.asks.get(s.ask); taslak = null; if (d && a && !a.bitti) Depo.koy('asks', { ...a, bitti: true }); git('defter'); if (d && a && !s.shared.includes(a.from)) { const k = S.people.get(a.from); if (k) duyurSor(s, k); } else if (d) duyur('Sayfan defterinde.'); },
  hava(v) { taslak.mood = taslak.mood === v ? '' : v; degis(1); document.querySelectorAll('.hava button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === taslak.mood)); },
  odak() { odak = !odak; document.body.classList.toggle('odak', odak); $('[data-a=odak]').setAttribute('aria-pressed', odak); },
  etSil(v) { taslak.tags = taslak.tags.filter(t => t !== v); degis(1); ciz(); },
  etSuz(v) { arEt = arEt === v ? '' : v; $('#sonuc').innerHTML = sonuc(); },
  arac(v) {
    const p = taslak;
    ({
      ses: sesBas, cizim: () => cizimAc(p), elyazi: () => cizimAc(p, { yazi: true }), foto: () => fotoSec(true, ids => resimEkle(p, ids, 'foto')),
      kayit: () => kayitAc((id, sn) => { if (taslak !== p) return; (p.sesler ??= []).push({ id, sn }); degis(1); ciz(); }),
      yapistir: () => pencere(`<h2>Çıkartma seç</h2><div class="cikartmalar">${Object.keys(CIKARTMA).map(k => `<button data-a="yapistir" data-v="${k}" aria-label="${CIKARTMA[k][0]}">${st(k)}</button>`).join('')}</div>`, 'dar'),
      kagit: () => pencere(`<h2>Kâğıdını seç</h2><div class="kagitlar">${[['duz', 'Düz'], ['cizgili', 'Çizgili'], ['kareli', 'Kareli'], ['noktali', 'Noktalı']].map(([k, a]) => `<button data-a="kagit" data-v="${k}" aria-pressed="${p.paper === k}"><i class="kagit ${k}"></i>${a}</button>`).join('')}</div>`, 'dar'),
      kapsul: () => pencere(`<form data-f="kapsul"><h2>Zaman kapsülü</h2><p>Sayfa seçtiğin güne kadar mühürlenir. O gün gelmeden sen de açamazsın.</p><label>Açılacağı gün<input type="date" name="gun" required min="${gunEkle(bugun(), 1)}" value="${gunEkle(bugun(), 365)}"></label><button class="ana">Sayfayı mühürle</button></form>`, 'dar'),
      paylas: () => { if (!doluMu(p)) return duyur('Önce sayfana bir şey ekle.'); kirli = true; taslakYaz(); const as1 = panodaki(p.id)[0]; pencere(`<h2>Bu sayfayı kim görsün?</h2><p>Yalnızca bu sayfa paylaşılır. Defterinin kalanı sende kalır. İstediğin an vazgeçebilirsin.</p><div class="kisisec">${kisiler().filter(k => k.id !== ben.id).map(k => `<button data-a="paylas" data-v="${e(k.id)}" aria-pressed="${p.shared.includes(k.id)}" style="--k:${e(k.renk)}"><i></i>${e(k.ad)}</button>`).join('')}</div><h3>Aile panosuna as</h3>${as1 ? `<button data-a="panodanAl" data-v="${e(as1.id)}">Panodan kaldır</button>` : `<div class="kisisec">${panolar().slice(0, 5).map(b => `<button data-a="panoyaAs" data-v="${e(b.id)}">${e(b.title)}</button>`).join('') || '<p>Henüz pano yok.</p>'}</div>`}<button class="ana" data-a="kapa">Tamam</button>`, 'dar'); },
      sil: () => { clearTimeout(zaman); kirli = false; const eski = S.pages.get(p.id), bagli = [...S.items.values()].filter(i => i.page === p.id); taslak = null; if (eski) { Depo.koy('pages', { ...p, silindi: bugun() }); bagli.forEach(i => Depo.sil('items', i.id)); } git('defter'); duyur('Sayfa silindi.', () => { Depo.koy('pages', p); bagli.forEach(i => Depo.koy('items', i)); ciz(); }); }
    })[v]();
  },
  paylas(v, b) { const l = taslak || S.pages.get(pen._p); l.shared = l.shared.includes(v) ? l.shared.filter(x => x !== v) : [...l.shared, v]; b.setAttribute('aria-pressed', l.shared.includes(v)); degis(1); const g = $('#gorur'); if (g) g.innerHTML = gorur(l); },
  panoyaAs(v) { const b = S.boards.get(v), [x, y] = yerBul(b); Depo.koy('items', { id: Depo.yeniId(), board: v, who: ben.id, type: 'sayfa', page: taslak.id, x, y, rot: 3, s: 1.1, z: Date.now() % 1e6 + 1e3, likes: [], at: Date.now() }); if (b.surpriz && !b.acildi && kisiler().every(p => parcalar(v).some(i => i.who === p.id))) Depo.koy('boards', { ...b, acildi: true }); kapa(); $('#gorur').innerHTML = gorur(taslak); duyur(`Sayfan "${b.title}" panosunda.`); },
  panodanAl(v) { Depo.sil('items', v); kapa(); $('#gorur').innerHTML = gorur(taslak); duyur('Sayfan panodan kaldırıldı.'); },
  soruPaylas(v, b) { const p = S.pages.get(b.dataset.p); Depo.koy('pages', { ...p, shared: [...p.shared, v] }); kapa(); ciz(); duyur(`${S.people.get(v).ad} bu sayfayı görebilir.`); },
  kagit(v) { taslak.paper = v; degis(1); kapa(); ciz(); },
  yapistir(v) {
    /* kâğıdın o an ekranda görünen yerine */
    const r = $('.kagit').getBoundingClientRect(), alt = r.height - 50, a = Math.max(Math.min(110, r.height * .18), 90 - r.top), z = Math.min(alt, innerHeight - 130 - r.top), y = z > a ? a + Math.random() * Math.min(260, z - a) : Math.max(50, Math.min(alt, innerHeight / 2 - r.top));
    taslak.stickers.push({ s: v, x: 60 + Math.random() * 28, y: y * 100 / r.height }); degis(1); kapa(); ciz(); [...document.querySelectorAll('.yapis')].at(-1).scrollIntoView({ block: 'nearest' }); duyur('Çıkartmayı sürükleyebilirsin. Kaldırmak için kâğıdın dışına bırak.'); },
  medya(v) { const m = taslak.media[+v]; pencere(`<img class="onizle" src="${e(Depo.url(m.id))}" alt="Büyük görünüm"><div class="yan"><button data-a="ustuneCiz" data-v="${v}">${ik('cizim')}Üstüne çiz</button><button data-a="medyaSil" data-v="${v}">${ik('sil')}Sayfadan çıkar</button></div>`, 'genis'); },
  medyaSil(v) { const p = taslak, [m] = p.media.splice(+v, 1); degis(1); kapa(); ciz(); duyur('Sayfadan çıkarıldı.', () => { if (taslak === p) { p.media.splice(+v, 0, m); degis(1); ciz(); } }); },
  async ustuneCiz(v) { const p = taslak, m = p.media[+v]; kapa(); const id = await Cizim.ac(grupKi(ben), { ustune: Depo.url(m.id), cizimMi: m.k === 'cizim' }); if (!id) return; p.media[+v] = { id, k: m.k }; degis(1); ciz(); },
  kapsulBak(v) { kapa(); duyur(`Bu kapsül ${gunYaz(S.pages.get(v).kapsul)} günü açılacak.`); },
  /* kilit */
  kilitKur() { const p = ben, t = grupKi(p).kilit; let ilk = ''; kl = { tur: t, g: [], yeni: true, baslik: t === 'resim' ? 'Gizli resimlerini seç' : 'Dört rakam seç', soz: t === 'resim' ? 'Üç resme sırayla bas ve sırasını aklında tut.' : 'Defterini açarken bunu gireceksin.', async bitti(s) { if (!ilk) { ilk = s; kl.g = []; kl.baslik = 'Bir kez daha'; kl.soz = 'Aynısını yeniden seç.'; return kilitCiz(); } if (s !== ilk) { ilk = ''; kl.g = []; kl.baslik = 'Baştan alalım'; return kilitCiz('İkisi aynı olmadı.'); } const { ornekKilit, ...k } = p; await Depo.koy('people', { ...k, kilit: await ozetle(p.id, s), kilitTur: t }); kapa(); ciz(); duyur('Defterin artık kilitli.'); } }; kilitCiz(); },
  async kt(v) { const n = kl.tur === 'resim' ? 3 : 4; if (v === 'sil') kl.g.pop(); else if (kl.g.length < n) kl.g.push(v); const odakV = v; kilitCiz(); $(`[data-a=kt][data-v="${odakV}"]`)?.focus(); if (kl.g.length === n) { const k = kl, s = k.g.join(''); setTimeout(() => k === kl && k.bitti(s), 160); } },
  kilitSifirla(v) { const p = S.people.get(v); pencere(`<h2>${e(p.ad)} kilidini mi unuttu?</h2><p>Sıfırlarsan ${e(p.ad)} bunu defterinde senin adınla ve tarihiyle görür.</p><button class="ana" data-a="kilitSifirla2" data-v="${e(v)}">Kilidi sıfırla</button>`, 'dar'); },
  kilitSifirla2(v) { const { kilit, kilitTur, ornekKilit, ...p } = S.people.get(v); Depo.koy('people', { ...p, kilitSifir: { kim: ben.ad, gun: bugun() } }); kapa(); ciz(); duyur('Kilit sıfırlandı.'); },
  /* pano */
  surprizAc() { surprizAc(S.boards.get(V.id), 'Zarflar açıldı.'); },
  gorunum(v) { const b = S.boards.get(V.id); Depo.koy('boards', { ...b, view: v }); ciz(); }, yakin() { yakin = !yakin; ciz(); },
  suz(v) { suz = suz === v ? null : v; ciz(); }, birak() { secili = null; ciz(); },
  kimEkle() { kimSec(() => ciz()); },
  async kimOldu(v) { const f = pen._s, eski = ben?.id; kapa(); if (v !== eski) { const p = await gir(S.people.get(v)); acik.add(v); ben = p; } ciz(); f?.(); },
  ekle(v) { ekleAc(v); }, ekleSoru(v) { pencere(`<h2>${e(v)}</h2><p>Nasıl anlatmak istersin?</p><div class="nasil">${[['postit', 'Post-it'], ['kart', 'Kartpostal'], ['foto', 'Fotoğraf'], ['cizim', 'Çizim'], ...(Kayit.var() ? [['ses', 'Sesim']] : [])].map(([k, a]) => `<button data-a="ekleSoru2" data-v="${k}" data-s="${e(v)}">${ik(k)}${a}</button>`).join('')}</div>`, 'dar'); },
  ekleSoru2(v, b) { const s = b.dataset.s; kapa(); ekleAc(v, s); },
  cikAs(v) { as('cikartma', { st: v }); }, sayfaAs(v) { as('sayfa', { page: v }); },
  kartFoto() { const f = $('form', pen), h = Object.fromEntries(new FormData(f)); fotoSec(false, ([id]) => { if (!f.isConnected) return; const l = document.createElement('label'); l.innerHTML = `<input type="radio" name="img" value="${e(id)}" checked><img src="${e(Depo.url(id))}" alt="Kendi fotoğrafın">`; $('.onyuz', f).insertBefore(l, $('.onyuz label', f)); }); },
  buyut() { const it = S.items.get(secili); if (gizli(it, S.boards.get(it.board))) return duyur('Zarf, herkes ekleyince açılacak.'); if (it.type === 'sayfa') { const p = S.pages.get(it.page); return p && !muhurlu(p) ? oku(p) : duyur('Bu sayfa artık paylaşılmıyor.'); } if (it.type === 'ses') { pencere(`<h2>${e(it.text || 'Ses kaydı')}</h2><p>${e(S.people.get(it.who)?.ad)} kaydetti</p><div class="sesler">${calDugme(it.ses, it.sn)}</div>`, 'dar'); return A.cal(it.ses); } pencere(`<figure class="buyuk ${it.type}" style="--z:${e(it.color || '')}">${it.img ? `<img src="${e(Depo.url(it.img))}" alt="">` : ''}${it.kime ? `<b>${e(it.kime)}</b>` : ''}<figcaption>${e(it.text)}</figcaption></figure><p>${e(S.people.get(it.who)?.ad)} ekledi${it.likes?.length ? `. Kalp bırakanlar: ${e(it.likes.map(i => S.people.get(i)?.ad).filter(Boolean).join(', '))}` : ''}</p>`, 'genis'); },
  begen() { if (!ben) return kimSec(() => A.begen()); const it = S.items.get(secili); if (!it) return; const l = it.likes || []; Depo.koy('items', { ...it, likes: l.includes(ben.id) ? l.filter(x => x !== ben.id) : [...l, ben.id] }); ciz(); },
  boyut() { const it = S.items.get(secili), b = [.8, 1, 1.25, 1.55]; Depo.koy('items', { ...it, s: b.find(x => x > it.s + .01) || b[0] }); ciz(); },
  cevir() { const it = S.items.get(secili); Depo.koy('items', { ...it, rot: it.rot >= 12 ? -12 : (it.rot || 0) + 4 }); ciz(); },
  itSil() { const it = S.items.get(secili), iz = f => { const b = S.boards.get(it.board); if (b) Depo.koy('boards', { ...b, silinen: f(b.silinen || []) }, true); }; Depo.sil('items', it.id); iz(l => [...l, it.id]); secili = null; ciz(); duyur('Panodan kaldırıldı.', () => { Depo.koy('items', it); iz(l => l.filter(x => x !== it.id)); ciz(); }); },
  ozelPano(v) { const o = ozelListe().find(x => x.id === v), b = panolar().find(x => x.occ === v); b ? git('pano', b.id) : panoYap({ title: o.pano, kind: 'donem', occ: v, sorular: o.sorular }); },
  haftaPano() { panoYap({ title: haftaSonu() ? 'Hafta sonumuz' : 'Bu hafta', kind: 'hafta', sorular: ['Haftanın en güzel anı', 'Beni güldüren şey', 'Birlikte yediğimiz en güzel yemek'] }); },
  yeniPano() { pencere(`<form data-f="pano"><h2>Yeni pano</h2><fieldset class="turler"><legend>Ne kadar sürsün?</legend>${Object.entries(PT).map(([k, a], i) => `<label><input type="radio" name="kind" value="${k}" ${i ? '' : 'checked'}><span>${a[1]}</span></label>`).join('')}</fieldset><label>Adı<input name="title" maxlength="50" required placeholder="${PO.gun}" autofocus></label><label>Tarihi<input type="date" name="date" required value="${bugun()}"></label><label class="anahtar" id="tekrarSat" hidden><input type="checkbox" name="tekrar"><span></span></label><label class="anahtar"><input type="checkbox" name="surpriz">Sürpriz olsun: herkes ekleyene kadar zarflar kapalı</label><button class="ana">Panoyu aç</button></form>`, 'dar'); },
  panoAyar() { const b = S.boards.get(V.id); pencere(`<form data-f="panoAd"><h2>Panoyu düzenle</h2><label>Adı<input name="title" maxlength="50" required value="${e(b.title)}"></label><label>Tarihi<input type="date" name="date" required value="${e(b.date)}"></label>${b.kind === 'hafta' || b.kind === 'ay' ? `<label class="anahtar"><input type="checkbox" name="tekrar" ${b.tekrar ? 'checked' : ''}>${tekrarSoz(b.kind)}</label>` : ''}<button class="ana">Kaydet</button></form>${ben?.rol === 'ebeveyn' ? `<button class="tehlike" data-a="panoSil">Panoyu sil</button>` : '<p>Panoyu yalnızca ebeveynler silebilir.</p>'}`, 'dar'); },
  panoSil() { const b = S.boards.get(V.id); Depo.koy('boards', { ...b, silindi: bugun() }); kapa(); git('panolar'); duyur('Pano silindi. 30 gün içinde geri getirebilirsin.', () => { Depo.koy('boards', b); ciz(); }); },
  silinenler(v) { const l = silinen(v); if (!l.length) return kapa(); pencere(`<h2>Son silinenler</h2><p>Silinenler 30 gün burada bekler, sonra tamamen gider.</p>${l.map(x => `<div class="gunSatir silik"><span><b>${e(x.title || kisalt(x.text || '', 40) || 'Başlıksız sayfa')}</b><small>${kalanGun(x.silindi)}</small></span><span><button data-a="geriGetir" data-v="${e(x.id)}" data-t="${v}">Geri getir</button><button class="sade" data-a="tamSil" data-v="${e(x.id)}" data-t="${v}">Tamamen sil</button></span></div>`).join('')}`, 'dar'); },
  geriGetir(v, b) { const t = b.dataset.t, { silindi, ...x } = S[t].get(v); Depo.koy(t, t === 'pages' ? { ...x, shared: [] } : x); ciz(); A.silinenler(t); duyur(t === 'pages' ? 'Sayfan defterine döndü. Yalnızca sen görüyorsun.' : 'Pano geri geldi.'); },
  tamSil(v, b) { if (!b._emin) { b._emin = 1; b.textContent = 'Eminim, sil'; return; } tamSil(b.dataset.t, v); ciz(); A.silinenler(b.dataset.t); },
  /* aile */
  kitap() { kitapDisi.clear(); git('kitap'); }, kitapSec(v) { kitapDisi.has(v) ? kitapDisi.delete(v) : kitapDisi.add(v); const y = scrollY; ciz(); scrollTo(0, y); },
  yazdir() { window.Yerel ? Yerel.yazdir(ben.ad + ' yıl kitabı') : print(); },
  sifirGordum() { const { kilitSifir, ...p } = ben; Depo.koy('people', p); ciz(); },
  sorKime() { pencere(`<h2>Kime sormak istersin?</h2><p>Soru, defterini açınca karşısına çıkar.</p><div class="kisisec">${kisiler().filter(p => p.id !== ben.id).map(p => `<button data-a="sor" data-v="${e(p.id)}" style="--k:${e(p.renk)}"><i></i>${e(p.ad)}</button>`).join('')}</div>`, 'dar'); },
  gunler() { const l = S.meta.get('aile')?.gunler || []; pencere(`<form data-f="gun"><h2>Ailemizin günleri</h2><p>Her yıl bir hafta önceden hatırlatılır. Doğum günlerini Aile sayfasında kişinin yanına ekleyebilirsin.</p>${l.map(g => `<div class="gunSatir"><span>${e(g.ad)}, ${gunYaz('2028-' + g.ag, { day: 'numeric', month: 'long' })}</span><button type="button" data-a="gunSil" data-v="${e(g.id)}">Kaldır</button></div>`).join('')}<label>Günün adı<input name="ad" maxlength="40" required placeholder="Evlilik yıl dönümü"></label><label>Tarihi<input type="date" name="gun" required></label><button class="ana">Ekle</button></form>`, 'dar'); },
  gunSil(v) { const m = S.meta.get('aile'); Depo.koy('meta', { ...m, gunler: m.gunler.filter(g => g.id !== v) }); A.gunler(); },
  /* yedek: kişi yalnız kendi defterini alır, ebeveyn panoları alır; kilitler dosyaya girmez */
  yedek() { pencere(`<h2>Yedek al</h2><p>Defterler yalnızca bu cihazda duruyor. Yedek dosyasını başka bir yerde sakla. Dosyayı açan herkes içini okuyabilir.</p><div class="yan"><button class="ana" data-a="yedekAl" data-v="kisi">Defterimi indir</button>${ben.rol === 'ebeveyn' ? '<button data-a="yedekAl" data-v="aile">Aileyi ve panoları indir</button>' : ''}</div><h3>Yedekten geri getir</h3><button data-a="yedekSec">Dosya seç</button>`, 'dar'); },
  async yedekAl(v) {
    const al = { pages: [], items: [], boards: [], people: [], meta: [] };
    if (v === 'kisi') al.pages = sayfalar(ben.id);
    else { al.people = kisiler().map(({ kilit, kilitTur, ornekKilit, ...p }) => p); al.boards = panolar(); al.items = [...S.items.values()].filter(i => !S.boards.get(i.board)?.silindi && (i.type !== 'sayfa' || i.who === ben.id)); al.meta = [...S.meta.values()]; }
    const img = await resimVerisi([...al.pages.flatMap(p => [...p.media, ...(p.sesler || [])].map(m => m.id)), ...al.items.flatMap(i => [i.img, i.ses])]);
    const ad = `hatira-${v === 'kisi' ? 'defterim' : 'aile'}-${bugun()}.json`, met = JSON.stringify({ tur: 'hatira-yedek', s: 1, kapsam: v, kim: ben.id, al, img });
    try { await dosyaVer(ad, met); if (v === 'kisi' && ben) Depo.koy('people', { ...S.people.get(ben.id), yedek: bugun() }); kapa(); ciz(); duyur('Yedek dosyan hazır.'); } catch { duyur('Yedek kaydedilemedi. Yeniden dene.'); }
  },
  dahaCok() { const n = gorunen; gorunen += PARCA; $('#sonuc').innerHTML = sonuc(); document.querySelectorAll('#sonuc [data-a=sayfa]')[n]?.focus({ preventScroll: true }); },
  iri() { Depo.koy('people', { ...S.people.get(ben.id), iri: !ben.iri }); ciz(); $('[data-a=iri]')?.scrollIntoView({ block: 'center' }); $('[data-a=iri]')?.focus({ preventScroll: true }); },
  yedekSonra() { Depo.koy('people', { ...ben, yedekSonra: gunEkle(bugun(), 7) }); ciz(); },
  yedekSec() { const i = document.createElement('input'); i.type = 'file'; if (!window.Yerel) i.accept = '.json,application/json'; i.onchange = () => i.files[0] && yedekAc(i.files[0]); i.click(); },
  tur(v) {
    turGez.add(v); const gir = k => { ben = S.people.get(k); acik.add(k); };
    if (v === 'not' || v === 'izle') { git('pano', 'pazar'); return v === 'izle' ? A.gosteri() : A.ekle('postit'); }
    gir(v === 'ciz' ? 'elif' : v); git('defter'); if (v === 'ciz') A.yeni('cizim');
  },
  kur() { if (DEMO) { const y = new URL('index.html', location).href; try { top.location.href = y; } catch { location.href = y; } return; } pencere(`<form data-f="kur"><h2>Aileni kur</h2><p>Herkesin ayrı bir defteri olacak. Çocuğun görünümü yaşına göre seçilir ve büyüdükçe değişir.</p><div id="satirlar">${kisiSatir({ rol: 'ebeveyn' })}${kisiSatir({ rol: 'cocuk' })}</div><button type="button" data-a="satir">${ik('arti')}Kişi ekle</button><label class="anahtar"><input type="checkbox" name="dini">Dini bayram ve kandilleri de hatırlat</label><button class="ana">Defterleri oluştur</button></form>`); },
  satir() { $('#satirlar').insertAdjacentHTML('beforeend', kisiSatir({ rol: 'cocuk' })); $('#satirlar').lastElementChild.querySelector('input').focus(); },
  kisi(v) { const p = S.people.get(v); pencere(`<form data-f="kisi" data-id="${e(v)}"><h2>${p ? 'Kişiyi düzenle' : 'Kişi ekle'}</h2>${kisiSatir(p || { rol: 'cocuk' })}<label>Doğum tarihi (istersen)<input type="date" name="dt" max="${bugun()}" value="${e(p?.dt || '')}"></label><fieldset class="renksec"><legend>İp ve raptiye rengi</legend>${KISI_RENK.map(([r, a]) => `<label style="--r:${r}"><input type="radio" name="renk" value="${r}" aria-label="${a}" ${(p?.renk || KISI_RENK.find(([x]) => !kisiler().some(k => k.renk === x))?.[0] || KISI_RENK[0][0]) === r ? 'checked' : ''}></label>`).join('')}</fieldset><button class="ana">Kaydet</button></form>`, 'dar'); },
  sor(v) { pencere(`<form data-f="sor" data-id="${e(v)}"><h2>${e(S.people.get(v).ad)} için bir soru</h2><p>Soru defterini açınca karşısına çıkar. Yanıtını seninle paylaşıp paylaşmamak ona kalır.</p><textarea name="text" maxlength="140" required aria-label="Sorun" placeholder="Bugün seni ne şaşırttı?" autofocus></textarea><button class="ana">Soruyu bırak</button></form>`, 'dar'); }
};
/* Dosya dışarıdan gelir: yalnız beklenen alanlar, doğru türde alınır. */
const id = v => typeof v === 'string' && /^[\w-]{1,60}$/.test(v), met = v => typeof v === 'string' ? v : '', num = v => Number(v) || 0, tar = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : bugun(), renk = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '#1c6fe0', im = v => typeof v === 'string' && /^(r:\w+|[ya]:[\w-]+)$/.test(v) ? v : '', dz = v => Array.isArray(v) ? v : [];
const kisiTem = p => ({ id: p.id, ad: met(p.ad).slice(0, 20), rol: ['ebeveyn', 'cocuk'].includes(p.rol) ? p.rol : 'aile', dogum: num(p.dogum), renk: renk(p.renk), sira: num(p.sira), ...(p.dt ? { dt: tar(p.dt) } : {}), ...(p.yasGir ? { yasGir: { n: num(p.yasGir.n), gun: tar(p.yasGir.gun) } } : {}) });
const panoTem = b => ({ id: b.id, title: met(b.title), kind: Object.hasOwn(PT, b.kind) ? b.kind : 'gun', date: tar(b.date), view: ['ip', 'raptiye', 'isim'].includes(b.view) ? b.view : 'ip', sorular: dz(b.sorular).map(met), at: num(b.at), ...(id(b.occ) ? { occ: b.occ } : {}), surpriz: !!b.surpriz, acildi: !!b.acildi, ...(id(b.seri) ? { seri: b.seri, seriAd: met(b.seriAd), tekrar: !!b.tekrar && (b.kind === 'hafta' || b.kind === 'ay') } : {}), ...(b.guncel ? { guncel: num(b.guncel) } : {}), silinen: dz(b.silinen).filter(id) });
const parcaTem = i => ({ id: i.id, board: i.board, who: i.who, type: i.type, x: num(i.x), y: num(i.y), rot: num(i.rot), s: num(i.s) || 1, z: num(i.z), at: num(i.at), likes: dz(i.likes).filter(id), text: met(i.text), kime: met(i.kime), img: im(i.img), ...(i.type === 'ses' ? { ses: im(i.ses), sn: num(i.sn) } : {}), color: i.color ? renk(i.color) : '', st: Object.hasOwn(CIKARTMA, i.st) ? i.st : 'kalp', ...(id(i.page) ? { page: i.page } : {}), ...(i.guncel ? { guncel: num(i.guncel) } : {}) });
const resimAl = y => Object.entries(y.img || {}).filter(([k, v]) => /^y:[\w-]+$/.test(k) && /^data:(image\/(png|jpeg|webp)|audio\/(webm|mp4|ogg));base64,/.test(v)).map(([k, v]) => fetch(v).then(r => r.blob()).then(b => Depo.resimGeri(k, b)));
const resimVerisi = async ids => { const img = {}; for (const k of new Set(ids)) if (k?.startsWith('y:')) { const x = await Depo.resimOku(k); if (x) img[k] = x; } return img; };
const dosyaVer = async (ad, met) => { if (window.Yerel) return Yerel.paylas(ad, met); const f = new File([met], ad, { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); };
/* ---- iki cihaz arasında pano ----
   Kişi önce kimliğiyle, yoksa adıyla eşlenir. Aynı parçanın yenisi kalır, kalpler birleşir, silinen parça geri gelmez. */
let gelenPano = null;
function panoAl(y) {
  const ilk = S.mod === 'ornek', b = y.b && id(y.b.id) ? panoTem(y.b) : null, ks = dz(y.kisiler).filter(p => p && id(p.id) && met(p.ad).trim()).map(kisiTem), es = new Map(), yeni = [];
  if (!b || !ks.length || !b.title) return duyur('Bu pano dosyası okunamadı.');
  if (ilk && (DEMO || !S.kurulabilir)) return duyur('Örnek ailede dosya açılamaz. Önce uygulamayı aç.');
  const ad = p => p.ad.trim().toLocaleLowerCase('tr'); ks.forEach(p => { const v = !ilk && (S.people.get(p.id) || kisiler().find(k => ad(k) === ad(p))); if (v) es.set(p.id, v.id); else { es.set(p.id, p.id); yeni.push(p); } });
  if (ilk && !ks.some(p => p.rol === 'ebeveyn')) return duyur('Bu dosyada aile bilgisi yok.');
  if (!ilk && yeni.length && ben?.rol !== 'ebeveyn') return duyur(`Bu panoda yeni kişiler var: ${yeni.map(p => p.ad).join(', ')}. Bir ebeveyn kendi defterini açıp yüklemeli.`);
  const l = dz(y.parcalar).filter(i => i && id(i.id) && Object.hasOwn(EN, i.type) && i.type !== 'sayfa' && es.has(i.who)).map(i => ({ ...parcaTem(i), board: b.id, who: es.get(i.who), likes: dz(i.likes).filter(k => es.has(k)).map(k => es.get(k)) }));
  gelenPano = { y, b, l, yeni, ilk }; const var1 = !ilk && S.boards.has(b.id), sil = new Set([...(S.boards.get(b.id)?.silinen || []), ...b.silinen]), gel = l.filter(i => !sil.has(i.id)), ek = gel.filter(i => !S.items.has(i.id)).length;
  pencere(`<h2>${e(b.title)}</h2><p>${var1 ? `Bu pano sende de var. ${ek ? `${ek} yeni parça eklenecek` : 'Yeni parça yok, kalpler ve düzeltmeler birleşecek'}, seninkiler yerinde kalacak.` : `Dosyada ${gel.length} parça var.`}</p>${yeni.length ? `<p>${ilk ? 'Bu cihazda şu defterler açılacak' : 'Aileye yeni eklenecekler'}: ${e(yeni.map(p => p.ad).join(', '))}</p>` : ''}<div class="yan"><button class="ana" data-a="panoAlTamam">${var1 ? 'Birleştir' : 'Panoyu ekle'}</button><button data-a="kapa">Vazgeç</button></div>`, 'dar');
}
async function panoAlTamam() {
  const { y, b, l, yeni, ilk } = gelenPano; gelenPano = null; if (ilk) { Depo.kur(); kaliciYap(); Depo.koy('meta', { id: 'aile', dini: false }); }
  const is = yeni.map(p => Depo.koy('people', p)), v = S.boards.get(b.id), sil = new Set([...(v?.silinen || []), ...b.silinen]), yas1 = x => x.guncel || x.at || 0;
  const { silindi, ...son } = v && yas1(v) >= yas1(b) ? v : { ...v, ...b }; is.push(...resimAl(y));
  is.push(Depo.koy('boards', { ...son, silinen: [...sil], acildi: !!(v?.acildi || b.acildi) }, true));
  for (const i of l) { const m = S.items.get(i.id); if (sil.has(i.id) || (m && m.board !== b.id)) continue; is.push(Depo.koy('items', { ...(m && yas1(m) >= yas1(i) ? m : i), likes: [...new Set([...(m?.likes || []), ...i.likes])] }, true)); }
  parcalar(b.id).filter(i => sil.has(i.id)).forEach(i => is.push(Depo.sil('items', i.id)));
  const ok = (await Promise.allSettled(is)).every(r => r.status === 'fulfilled' && r.value !== false);
  kapa(); git('pano', b.id); const s = S.boards.get(b.id); if (ok && surprizBak(s)) return; duyur(ok ? (v ? 'İki pano birleşti.' : 'Pano eklendi. Kendi adınla ekleyip dosyayı geri gönderebilirsin.') : 'Panonun bir kısmı yüklenemedi. Yeniden dene.');
}
const kaliciYap = () => navigator.storage?.persist?.().catch(() => {});
async function yedekAc(f) {
  let y; try { y = JSON.parse(await f.text()); if (!['hatira-yedek', 'hatira-pano'].includes(y.tur)) throw 0; } catch { return duyur('Bu dosya bir Hatıra Defteri dosyası değil.'); }
  if (y.tur === 'hatira-pano') return panoAl(y);
  const l = t => dz(y.al?.[t]).filter(x => x && id(x.id)), kur = !ben && S.mod === 'ornek';
  if (kur && y.kapsam !== 'aile') return duyur('Önce ebeveynin indirdiği aile dosyasını aç. Defterleri sonra herkes kendi yükler.');
  if (y.kapsam === 'kisi' && y.kim !== ben?.id) return duyur('Bu yedek başka birinin defteri. Sahibi kendi defterinden yüklemeli.');
  if (y.kapsam === 'aile' && !kur && ben?.rol !== 'ebeveyn') return duyur('Aile yedeğini bir ebeveyn yükleyebilir.');
  if (kur && !l('people').some(p => p.rol === 'ebeveyn')) return duyur('Bu dosyada aile bilgisi yok.');
  if (kur) { Depo.kur(); kaliciYap(); }
  const is = [];
  if (y.kapsam === 'aile') {
    l('people').forEach(p => { if (!S.people.has(p.id)) is.push(Depo.koy('people', kisiTem(p))); });
    l('boards').forEach(b => is.push(Depo.koy('boards', panoTem(b))));
    l('items').forEach(i => EN[i.type] && S.boards.has(i.board) && S.people.has(i.who) && is.push(Depo.koy('items', parcaTem(i))));
    const m = l('meta').find(x => x.id === 'aile'); if (m && !S.meta.has('aile')) is.push(Depo.koy('meta', { id: 'aile', dini: !!m.dini, gunler: dz(m.gunler).filter(g => id(g.id) && /^\d\d-\d\d$/.test(g.ag)).map(g => ({ id: g.id, ad: met(g.ad), ag: g.ag })) }));
  }
  if (y.kapsam === 'kisi') l('pages').forEach(p => is.push(Depo.koy('pages', { id: p.id, who: ben.id, date: tar(p.date), title: met(p.title), text: met(p.text), mood: HAVA[p.mood] ? p.mood : '', media: dz(p.media).filter(m => im(m.id)).map(m => ({ id: m.id, k: m.k === 'cizim' ? 'cizim' : 'foto' })), sesler: dz(p.sesler).filter(m => im(m?.id)).map(m => ({ id: m.id, sn: num(m.sn) })), stickers: dz(p.stickers).filter(s => CIKARTMA[s.s]).map(s => ({ s: s.s, x: num(s.x), y: num(s.y) })), tags: dz(p.tags).map(met), shared: dz(p.shared).filter(k => S.people.has(k)), paper: ['duz', 'cizgili', 'kareli', 'noktali'].includes(p.paper) ? p.paper : 'duz', at: num(p.at), soru: met(p.soru), ...(p.kapsul ? { kapsul: tar(p.kapsul) } : {}) })));
  is.push(...resimAl(y));
  const ok = (await Promise.allSettled(is)).every(r => r.status === 'fulfilled' && r.value !== false);
  kapa(); if (kur) git('raf'); else ciz(); duyur(ok ? 'Yedek geri geldi.' : 'Yedeğin bir kısmı yüklenemedi. Yeniden dene.');
}
const duyurSor = (s, k) => pencere(`<h2>${e(k.ad)} bu yanıtı görsün mü?</h2><p>Soruyu ${e(k.ad)} sormuştu. Paylaşmazsan yalnızca sende kalır.</p><div class="yan"><button class="ana" data-a="soruPaylas" data-v="${e(k.id)}" data-p="${e(s.id)}">Paylaş</button><button data-a="kapa">Bende kalsın</button></div>`, 'dar');
const F = {
  async kayit(d) { const k = kayitIs; if (!k?.son || k.bitti) return; k.bitti = true; try { const id = await Depo.resimKoy(k.son.b); if (k !== kayitIs) return; const sn = k.son.sn; kapa(); k.sonra(id, sn, (d.text || '').trim()); } catch (h) { k.bitti = false; duyur(h.message || 'Ses kaydedilemedi. Yeniden dene.'); } },
  postit(d) { as('postit', { text: d.text.trim(), color: d.color }); }, kart(d) { as('kart', { text: d.text.trim(), kime: d.kime.trim(), img: d.img || 'r:orman' }); }, foto(d) { as('foto', { text: d.text.trim(), img: d.img }); },
  kapsul(d) { const p = taslak; if (!doluMu(p)) { kapa(); return duyur('Önce sayfana bir şey yaz.'); } const eski = structuredClone(p), bagli = [...S.items.values()].filter(i => i.page === p.id); p.kapsul = d.gun; p.shared = []; bagli.forEach(i => Depo.sil('items', i.id)); degis(1); taslak = null; kapa(); git('defter'); duyur(`Mühürlendi. ${gunYaz(d.gun)} günü açılacak.`, () => { Depo.koy('pages', eski); bagli.forEach(i => Depo.koy('items', i)); ciz(); }); },
  pano(d) { const t = d.title.trim(), tk = d.tekrar && (d.kind === 'hafta' || d.kind === 'ay'); panoYap({ title: tk ? `${t}: ${donemAd(d.kind, d.date)}` : t, kind: d.kind, date: d.date, ...(d.surpriz ? { surpriz: true } : {}), ...(tk ? { tekrar: true, seri: Depo.yeniId(), seriAd: t } : {}), sorular: PSO[d.kind] }); },
  panoAd(d) { const b = S.boards.get(V.id), t = d.title.trim(), tk = !!d.tekrar; Depo.koy('boards', { ...b, title: t, date: d.date, ...(tk || b.seri ? { tekrar: tk, seri: b.seri || Depo.yeniId(), seriAd: b.seriAd && t === b.title ? b.seriAd : t } : {}) }); kapa(); ciz(); },
  sor(d, f) { Depo.koy('asks', { id: Depo.yeniId(), from: ben.id, to: f.dataset.id, text: d.text.trim(), at: Date.now() }); kapa(); ciz(); duyur('Sorun defterinde onu bekliyor.'); },
  kisi(d, f) { const p = S.people.get(f.dataset.id), y = { ...(p || { id: Depo.yeniId(), sira: Date.now() }), ad: d.ad.trim(), rol: d.rol, dogum: d.rol === 'cocuk' ? yilNo() - d.yas : 0, renk: d.renk }; if (p?.rol === 'ebeveyn' && y.rol !== 'ebeveyn' && kisiler().filter(k => k.rol === 'ebeveyn').length < 2) return duyur('Ailede en az bir ebeveyn kalmalı.'); if (y.rol === 'cocuk' && !(p?.dogum && yas(p) === +d.yas)) y.yasGir = { n: +d.yas, gun: bugun() }; delete y.dt; if (d.dt) { y.dt = d.dt; if (y.dogum) y.dogum = +d.dt.slice(0, 4); } Depo.koy('people', y); kapa(); ciz(); },
  gun(d) { const m = S.meta.get('aile') || { id: 'aile' }; Depo.koy('meta', { ...m, gunler: [...(m.gunler || []), { id: Depo.yeniId(), ad: d.ad.trim(), ag: d.gun.slice(5) }] }); kapa(); ciz(); duyur('Gününüz eklendi.'); },
  kur(d, f) {
    const l = [...f.querySelectorAll('.kisiSatir')].map((r, i) => { const g = n => $(`[name=${n}]`, r).value; return { id: Depo.yeniId() + i, ad: g('ad').trim(), rol: g('rol'), dogum: g('rol') === 'cocuk' ? yilNo() - g('yas') : 0, ...(g('rol') === 'cocuk' ? { yasGir: { n: +g('yas'), gun: bugun() } } : {}), renk: KISI_RENK[i % 8][0], sira: i }; });
    if (!l.some(p => p.rol === 'ebeveyn')) return duyur('En az bir ebeveyn ekle.');
    Depo.kur(); kaliciYap(); l.forEach(p => Depo.koy('people', p)); Depo.koy('meta', { id: 'aile', dini: !!d.dini }); kapa(); ben = null; git('raf'); duyur('Defterler hazır. Her çocuk kendi defterini açıp kilit koyabilir.');
  }
};
document.addEventListener('click', ev => {
  if (ev.target === pen) return;
  const b = ev.target.closest('[data-a]'); if (b && !b.disabled) return A[b.dataset.a]?.(b.dataset.v, b);
});
document.addEventListener('submit', ev => { ev.preventDefault(); const f = ev.target; F[f.dataset.f]?.(Object.fromEntries(new FormData(f)), f); });
document.addEventListener('input', ev => {
  const t = ev.target;
  if (taslak && t.id === 's-metin') { taslak.text = t.value; boyla(); degis(); } else if (taslak && t.id === 's-baslik') { taslak.title = t.value; degis(); }
  else if (taslak && t.id === 's-tarih') { if (t.value && t.value <= bugun()) { taslak.date = t.value; degis(); } }
  else if (t.id === 'ara') { ara = t.value; $('#sonuc').innerHTML = sonuc(); }
  else if (t.name === 'color') $('.postitYaz', pen).style.setProperty('--z', t.value);
});
document.addEventListener('change', async ev => { const t = ev.target; if (t.id === 'bildirim') { const m = S.meta.get('aile') || { id: 'aile' }, ok = t.checked ? await Yerel.hatirlat(ozelListe()) : (await Yerel.hatirlat([]), true); if (!ok) { t.checked = false; duyur('Bildirim izni verilmedi.'); } Depo.koy('meta', { ...m, bildirim: t.checked }); } if (t.id === 'dini') Depo.koy('meta', { ...(S.meta.get('aile') || { id: 'aile' }), dini: t.checked }); if (t.name === 'kind') { const f = t.form, r = $('#tekrarSat', f), v = t.value === 'hafta' || t.value === 'ay'; f.elements.title.placeholder = PO[t.value]; r.hidden = !v; if (!v) f.elements.tekrar.checked = false; else $('span', r).textContent = tekrarSoz(t.value); } if (t.name === 'rol') { const y = $('.yasi', t.closest('.kisiSatir')), c = t.value === 'cocuk'; y.hidden = !c; $('input', y).required = c; } });
const etiketAl = t => { const v = t.value.trim().replace(/^#/, '').toLocaleLowerCase('tr'); if (!v || !taslak) return false; if (!taslak.tags.includes(v)) taslak.tags.push(v); degis(1); return true; };
document.addEventListener('focusout', ev => { if (ev.target.id === 's-etiket' && etiketAl(ev.target)) setTimeout(() => V.v === 'sayfa' && !pen.open && ciz()); });
document.addEventListener('keydown', ev => {
  if (gs && pen.open && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) { ev.preventDefault(); return gsGit(ev.key === 'ArrowLeft' ? -1 : 1); }
  if (ev.target.id === 's-etiket' && (ev.key === 'Enter' || ev.key === ',')) { ev.preventDefault(); const t = ev.target; if (etiketAl(t)) { t.value = ''; ciz(); $('#s-etiket').focus(); } return; }
  const y = ev.target.closest?.('[data-yapis]'), i = ev.target.closest?.('.canli [data-it]'), ok = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
  if (y && taslak) { const n = +y.dataset.yapis, s = taslak.stickers[n]; if (ev.key === 'Delete' || ev.key === 'Backspace') { taslak.stickers.splice(n, 1); degis(1); ciz(); } else if (ok) { ev.preventDefault(); s.x = Math.max(2, Math.min(98, s.x + ok[0] * 2)); s.y = Math.max(2, Math.min(98, s.y + ok[1] * 2)); y.style.left = s.x + '%'; y.style.top = s.y + '%'; degis(); } return; }
  if (i && ok && secili === i.dataset.it) { const it = S.items.get(secili); if (!benim(it)) return; ev.preventDefault(); const n = { ...it, x: sin(it.x + ok[0] * 20, 60, PW - 60), y: sin(it.y + ok[1] * 20, 80, PH - 90) }; S.items.set(n.id, n); yerle(i, n); clearTimeout(i._t); i._t = setTimeout(() => Depo.koy('items', S.items.get(n.id)), 500); }
});
const sin = (v, a, b) => Math.max(a, Math.min(b, v));
const benim = it => it && ben && (it.who === ben.id || ben.rol === 'ebeveyn');
const yerle = (el, it) => { el.style.left = it.x + 'px'; el.style.top = it.y + 'px'; document.querySelectorAll(`[data-ip="${it.id}"] path`).forEach(p => p.setAttribute('d', ipYol(it))); };

/* sürükleme: fareyle doğrudan, dokunuşla önce seç sonra taşı (pano kaydırılabilsin diye) */
kok.addEventListener('pointerdown', ev => {
  if (ev.button > 0) return;
  const y = ev.target.closest('[data-yapis]'), el = ev.target.closest('.canli [data-it]');
  if (y && taslak) {
    ev.preventDefault(); y.focus(); const s = taslak.stickers[+y.dataset.yapis], r = $('.kagit').getBoundingClientRect(); y.setPointerCapture(ev.pointerId); surukle = true; let oynadi = false;
    y.onpointermove = m => { oynadi = true; s.x = (m.clientX - r.left) / r.width * 100; s.y = (m.clientY - r.top) / r.height * 100; y.style.left = s.x + '%'; y.style.top = s.y + '%'; y.classList.toggle('at', s.x < -2 || s.x > 102 || s.y < -2 || s.y > 102); };
    y.onpointerup = y.onpointercancel = () => { y.onpointermove = y.onpointerup = y.onpointercancel = null; surukle = false; if (!oynadi) return; if (y.classList.contains('at')) { taslak.stickers.splice(+y.dataset.yapis, 1); degis(1); ciz(); } else degis(1); };
    return;
  }
  if (!el) return;
  const it = S.items.get(el.dataset.it); if (!it || !benim(it) || (ev.pointerType !== 'mouse' && secili !== it.id)) return;
  const k = +$('.mantar', el.closest('.cerceve')).dataset.k, x0 = ev.clientX, y0 = ev.clientY; let n = null; el.setPointerCapture(ev.pointerId);
  el.onpointermove = m => { if (!n && Math.hypot(m.clientX - x0, m.clientY - y0) < 5) return; surukle = true; el.classList.add('havada'); n = { ...it, x: sin(it.x + (m.clientX - x0) / k, 60, PW - 60), y: sin(it.y + (m.clientY - y0) / k, 80, PH - 90) }; yerle(el, n); };
  el.onpointerup = el.onpointercancel = () => { el.onpointermove = el.onpointerup = el.onpointercancel = null; surukle = false; if (!n) return; el._oynadi = true; n.z = Math.max(0, ...parcalar(it.board).map(i => i.z || 0)) + 1; Depo.koy('items', n); secili = it.id; setTimeout(ciz); };
});
kok.addEventListener('click', ev => {
  const el = ev.target.closest('.canli [data-it]'); if (el) { if (el._oynadi) return; if (secili === el.dataset.it) { if (S.items.get(secili).type !== 'cikartma') A.buyut(); return; } secili = el.dataset.it; ciz(); $(`[data-it="${secili}"]`)?.focus({ preventScroll: true }); return; }
  if (secili && ev.target.closest('.canli')) { secili = null; ciz(); }
});
pen.addEventListener('close', () => { if (!pen.open) { kayitBirak(); calDur(); clearTimeout(gs?.t); gs = null; } if (V.v !== 'sayfa' && !surukle) ciz(); });

/* Android'de saat ve simgeler arkalarındaki renge göre açık ya da koyu yazılır */
const cubuk = () => {
  if (!window.Yerel?.cubuk) return;
  const koyu = el => { const [r, g, b] = getComputedStyle(el).backgroundColor.match(/[\d.]+/g).map(Number); return r * .299 + g * .587 + b * .114 < 128; };
  const pay = parseFloat(document.documentElement.style.getPropertyValue('--safe-area-inset-top')) > 0, ust = !pay || pen.open || koyu($('#cizim').open ? $('#cizim') : document.body), alt = !pen.open && !$('#cizim').open && $('.alt');
  Yerel.cubuk(ust, !pay || (alt ? koyu(alt) : ust));
};

/* ---- başla ---- */
if (window.Yerel?.cubuk) { const g = new MutationObserver(cubuk); [document.documentElement, document.body, pen, $('#cizim')].forEach(e => g.observe(e, { attributes: true, attributeFilter: ['data-g', 'data-v', 'open', 'style', 'class'] })); }
const basla = () => { Depo.ac(uzakDegisti, m => duyur(m)); if (window.Yerel) Yerel.geri(() => { if (pen.open) kapa(); else if ($('#cizim').open) $('#cizim [data-c=vazgec]').click(); else if (V.v === 'raf') return true; else $('.ust button').click(); }); };
const yolla = h => { if (S.people.has(h)) { ben = S.people.get(h); acik.add(h); git('defter'); } else if (S.boards.has(h)) git('pano', h); else if (TUR.some(t => t[0] === h)) A.tur(h); };
/* demo kendi başlar: Claude görüntüleyicisinin hazır haberi iç çerçeveye gelmez, sonradan gelince de açılan defteri sıfırlar */
if (DEMO) { basla(); yolla(new URLSearchParams(location.search).get('ornek')); } else {
window.claude?.hot?.snapshot?.(() => { taslakYaz(); return { V, ben: ben?.id }; });
window.claude?.hot?.ready ? claude.hot.ready(basla) : basla(window.claude?.hot?.data);
}
}
