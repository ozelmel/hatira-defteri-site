/* Kayıt katmanı. Üç hâli var:
   ornek : bellekte, sayfa kapanınca silinir
   bulut : hesabın özel alanı (data/users/<id>/...), fotoğraflar assets'te
   cihaz : claude.ai dışında açılırsa IndexedDB */
/* index.html?ornek[=kisi|pano] : kayıtlı aile olsa bile örnek aileyi açar, hiçbir şey kaydetmez */
/* toBlob işi tarayıcının boş anına bırakır, telefonda 13 saniye bekletebiliyor. Bu hemen kodlar. */
const tuvalBlob = (c, tur, k) => {
  const [bas, v] = c.toDataURL(tur, k).split(','); if (!v) throw new Error('Resim hazırlanamadı. Yeniden dene.');
  const s = atob(v), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new Blob([b], { type: bas.slice(5, bas.indexOf(';')) });
};
const DEMO = new URLSearchParams(location.search).has('ornek');
const TURLER = ['people', 'pages', 'boards', 'items', 'asks', 'meta'];
const S = { mod: 'acilis', hata: '' };
TURLER.forEach(t => S[t] = new Map());
const Depo = (() => {
  let db, uid, assets, idb, resimler = new Map(), bekleyen = new Map(), dinle = () => {}, uyar = () => {};
  const col = t => db.collection(`data/users/${uid}/lists/${t}`);
  const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const bosalt = () => TURLER.forEach(t => S[t].clear());
  const ornekYukle = () => { bosalt(); const o = ornekAile(); TURLER.forEach(t => o[t].forEach(d => S[t].set(d.id, d))); S.mod = 'ornek'; };
  const idbAc = () => new Promise((ok, no) => { const r = indexedDB.open('hatira-defteri', 1); r.onupgradeneeded = () => [...TURLER, 'img'].forEach(t => r.result.createObjectStore(t)); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const idbIs = (t, kip, f) => new Promise((ok, no) => { const tx = idb.transaction(t, kip), q = f(tx.objectStore(t)); tx.oncomplete = () => ok(q.result); tx.onerror = tx.onabort = () => no(tx.error || q.error); });
  /* IndexedDB dolunca e.name, Claude'da e.code gelir */
  const hataSoz = e => e?.code === 'quota_exceeded' ? 'Kayıt alanı doldu. Eski fotoğraflardan birkaçını sil, sonra yeniden dene.' : e?.name === 'QuotaExceededError' ? 'Cihazda yer kalmadı. Kullanmadığın dosyaları ya da uygulamaları silip yeniden dene.' : S.mod === 'cihaz' ? 'Kaydedilemedi. Biraz sonra yeniden dene.' : 'Kaydedilemedi. İnternetini kontrol et, yazdığın ekranda duruyor.';

  /* aynı belgeye aynı anda tek yazma; arada gelenlerden yalnız sonuncusu yazılır */
  const isler = new Map();
  const yaz = (t, id) => { const k = t + '/' + id; if (bekleyen.has(k)) { bekleyen.set(k, true); return isler.get(k); } const p = yazAsil(t, id, k).finally(() => isler.delete(k)); isler.set(k, p); return p; };
  async function yazAsil(t, id, k) {
    bekleyen.set(k, false);
    let ok = true;
    do {
      bekleyen.set(k, false);
      const d = S[t].get(id);
      const dene = () => S.mod === 'bulut' ? (d ? col(t).doc(id).set(d) : col(t).doc(id).delete()) : idbIs(t, 'readwrite', s => d ? s.put(d, id) : s.delete(id));
      try { await dene(); ok = true; }
      catch (e) {
        if (e?.code === 'unavailable') { await new Promise(r => setTimeout(r, 700 + Math.random() * 800)); try { await dene(); ok = true; continue; } catch (e2) { e = e2; } }
        ok = false; uyar(hataSoz(e));
      }
    } while (bekleyen.get(k));
    bekleyen.delete(k);
    return ok;
  }
  /* hiçbir sayfada ve panoda kalmayan fotoğrafları açılışta siler */
  const sahipsiz = () => { const v = new Set(); S.pages.forEach(p => [...p.media, ...(p.sesler || [])].forEach(m => v.add(m.id))); S.items.forEach(i => [i.img, i.ses].forEach(x => x && v.add(x))); [...resimler.keys()].filter(k => !v.has(k)).forEach(k => { URL.revokeObjectURL(resimler.get(k)); resimler.delete(k); idbIs('img', 'readwrite', s => s.delete(k)).catch(() => {}); }); };
  return {
    yeniId,
    /* kaydedilmeden önce dinlemek için; blob verilmezse bırakır */
    gecici(id, blob) { if (blob) resimler.set(id, URL.createObjectURL(blob)); else if (resimler.has(id)) { URL.revokeObjectURL(resimler.get(id)); resimler.delete(id); } },
    /* yedek: fotoğrafı veri adresi olarak ver, aynı kimlikle geri koy */
    async resimOku(id) { const u = resimler.get(id); if (!u) return null; const b = await (await fetch(u)).blob(); return new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); },
    async resimGeri(id, blob) { if (S.mod === 'cihaz') await idbIs('img', 'readwrite', s => s.put(blob, id)); resimler.set(id, URL.createObjectURL(blob)); },
    async ac(degisti, uyari) {
      dinle = degisti; uyar = uyari;
      if (DEMO) { ornekYukle(); S.kurulabilir = true; dinle(); return; }
      if (!window.claude?.use) {
        try { idb = await idbAc(); for (const t of TURLER) (await idbIs(t, 'readonly', s => s.getAll())).forEach(d => S[t].set(d.id, d)); (await idbIs('img', 'readonly', s => s.getAllKeys())).length; S.mod = 'cihaz'; }
        catch { S.hata = 'Bu tarayıcı kayıt tutmuyor.'; }
        if (idb) { const ks = await idbIs('img', 'readonly', s => s.getAllKeys()), vs = await idbIs('img', 'readonly', s => s.getAll()); ks.forEach((k, i) => resimler.set(k, URL.createObjectURL(vs[i]))); }
        S.kurulabilir = !!idb; if (!S.people.size) ornekYukle(); else if (idb) { sahipsiz(); navigator.storage?.persist?.().catch(() => {}); } dinle(); return;
      }
      const gec = setTimeout(() => { if (S.mod === 'acilis') { ornekYukle(); S.hata = 'Kayıtlı defterlerine şu an ulaşılamıyor. Bağlantı gelince kendiliğinden açılacak.'; dinle(); } }, 10000);
      const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
      uid = await u?.id?.(); db = d;
      claude.use('assets').then(a => { assets = a; });
      if (!db || !uid) { clearTimeout(gec); ornekYukle(); S.hata = 'Kayıt için Claude hesabınla giriş yapman gerekiyor. Örnek aileyi gezebilirsin.'; dinle(); return; }
      const gelen = {}, hazir = new Set();
      TURLER.forEach(t => col(t).limit(1000).onSnapshot(sn => {
        if (sn.metadata.fromCache && sn.empty) return;
        gelen[t] = sn.docs.map(x => structuredClone(x.data()));
        if (!sn.metadata.fromCache) hazir.add(t);
        if (hazir.size < TURLER.length) return;
        clearTimeout(gec); S.hata = ''; S.kurulabilir = true;
        if (S.mod === 'bulut') { S[t] = new Map(gelen[t].map(x => [x.id, bekleyen.has(t + '/' + x.id) ? (S[t].get(x.id) || x) : x])); dinle(); return; }
        if (gelen.people.length) { bosalt(); TURLER.forEach(k => S[k] = new Map(gelen[k].map(x => [x.id, x]))); S.mod = 'bulut'; }
        else if (S.mod !== 'ornek') ornekYukle();
        dinle();
      }, () => { clearTimeout(gec); if (S.mod === 'acilis') ornekYukle(); S.hata = 'Kayıt alanıyla bağlantı koptu. Sayfayı yeniden aç.'; dinle(); }));
    },
    kur() { bosalt(); S.mod = db ? 'bulut' : 'cihaz'; },
    ornegeDon: ornekYukle,
    /* ham: başka cihazdan gelen kaydın kendi saatini korur */
    koy(t, d, ham) { if (!ham && (t === 'items' || t === 'boards')) d = { ...d, guncel: Date.now() }; S[t].set(d.id, d); return S.mod === 'ornek' ? Promise.resolve(true) : yaz(t, d.id); },
    sil(t, id) { S[t].delete(id); return S.mod === 'ornek' ? Promise.resolve(true) : yaz(t, id); },
    async resimKoy(blob) {
      const id = 'y:' + yeniId();
      if (S.mod === 'bulut') {
        assets ??= await claude.use('assets');
        if (!assets) throw new Error('Bu hesapla fotoğraf yüklenemiyor.');
        try { const a = await assets.upload(blob); return 'a:' + a.id; } catch (h) { throw new Error(hataSoz(h)); }
      }
      if (S.mod === 'cihaz') try { await idbIs('img', 'readwrite', s => s.put(blob, id)); } catch (h) { throw new Error(hataSoz(h)); }
      resimler.set(id, URL.createObjectURL(blob)); return id;
    },
    url(id) {
      if (!id) return '';
      if (id.startsWith('r:')) { const r = RESIM[id.slice(2)]; return r ? 'data:image/svg+xml,' + encodeURIComponent(r[1]) : ''; }
      if (id.startsWith('a:')) return '/_blob/' + encodeURIComponent(id.slice(2));
      return resimler.get(id) || '';
    }
  };
})();
