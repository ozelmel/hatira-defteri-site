/* Yaş grupları, renkler, resimler, sorular, özel günler ve örnek aile.
   Yaş aralığını değiştirmek için yalnızca GRUPLAR'daki min/max yeterli. */
const GRUPLAR = [
  { id: 'kucuk', ad: '8-11 yaş', min: 0, max: 11, kilit: 'resim', donem: 'mevsim',
    ozet: 'Büyük düğmeler, tek soru, çıkartmalar',
    renkler: ['#1d1d1d', '#e63229', '#ff9d00', '#2f9e44', '#1c6fe0', '#a33fc4', '#ff6fa8', '#7a4a21'], kalinlik: [6, 16, 34] },
  { id: 'orta', ad: '12-14 yaş', min: 12, max: 14, kilit: 'pin', donem: 'ay', etiket: true, kagit: true,
    ozet: 'Kâğıt desenleri, etiketler, ay ay anılar',
    renkler: ['#241a3a', '#e8443a', '#ff8a5c', '#f7b733', '#3aa76d', '#1fa3b8', '#2f5fd0', '#8a4fd3', '#ec5f9d', '#8d8d99'], kalinlik: [3, 8, 18, 36] },
  { id: 'genc', ad: '15-18 yaş', min: 15, max: 18, kilit: 'pin', donem: 'ay', etiket: true, kagit: true, arama: true, odak: true, kapsul: true,
    ozet: 'Arama, odak modu, zaman kapsülü',
    renkler: ['#2a0c17', '#8f1d3f', '#d1495b', '#edae49', '#66a182', '#2e4057', '#00798c', '#8d96a3', '#c98bb9', '#ffffff'], kalinlik: [2, 5, 12, 28] },
  { id: 'yetiskin', ad: 'Yetişkin', min: 19, max: 199, kilit: 'pin', donem: 'ay', etiket: true, kagit: true, arama: true, odak: true, kapsul: true,
    ozet: 'Aile ayarları, soru gönderme, sade defter',
    renkler: ['#16343a', '#a63d2f', '#d98324', '#4f7f52', '#2d6a8a', '#6b4a7d', '#7d7468', '#ffffff'], kalinlik: [2, 5, 12, 28] }
];
const grupBul = yas => GRUPLAR.find(g => yas <= g.max) || GRUPLAR[3];
const grupId = id => GRUPLAR.find(g => g.id === id);

const KISI_RENK = [['#e23b2e', 'kırmızı'], ['#1c6fe0', 'mavi'], ['#f2a900', 'sarı'], ['#2f9e44', 'yeşil'], ['#c2379b', 'mor pembe'], ['#ef6c1a', 'turuncu'], ['#0f8f9c', 'turkuaz'], ['#5b3fb0', 'mor']];
const POSTIT = ['#ffe36b', '#ffb3c7', '#a9e3ff', '#bff0a8', '#ffc98a', '#fffdf5'];

/* ---- çizimler ---- */
const svg = (w, h, ic) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${ic}</svg>`;
const cam = (x, y, s, c) => `<path fill="${c}" d="M${x} ${y - 60 * s}l${26 * s} ${40 * s}h${-12 * s}l${22 * s} ${36 * s}h${-72 * s}l${22 * s} ${-36 * s}h${-12 * s}z"/><path fill="#6b4226" d="M${x - 5 * s} ${y + 16 * s}h${10 * s}v${14 * s}h${-10 * s}z"/>`;
const kisi = (x, y, s, ust, sac, alt = '#33415c') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 34v26M9 34v26" stroke="${alt}" stroke-width="11" stroke-linecap="round"/><path d="M-18 4q18-12 36 0l4 34h-44z" fill="${ust}"/><path d="M-17 8l-12 22M17 8l12 22" stroke="${ust}" stroke-width="9" stroke-linecap="round"/><circle cy="-13" r="15" fill="#f3c9a5"/><path d="M-16-12q-2-19 16-19t16 19q-8-10-16-9t-16 9z" fill="${sac}"/><path d="M-5-8q5 5 10 0" stroke="#9c4a35" stroke-width="2" fill="none"/></g>`;
const kar = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 73) % 400}" cy="${(i * 47) % 280}" r="${1.6 + i % 3}" fill="#fff" opacity=".9"/>`).join('');

const RESIM = {
  orman: ['Orman yürüyüşü', svg(400, 300, `<rect width="400" height="300" fill="#ffd9a0"/><circle cx="310" cy="70" r="34" fill="#fff1c9"/><path d="M0 170q90-60 190-20t210-30v180H0z" fill="#d98a3d"/><path d="M0 210q120-50 400 0v90H0z" fill="#a3552b"/>${cam(50, 200, 1.7, '#2f6b46')}${cam(110, 190, 1.2, '#3f8257')}${cam(350, 200, 1.8, '#2a5f3e')}${cam(292, 186, 1.1, '#3f8257')}<path d="M170 300q-10-50 30-95 26 40 60 95z" fill="#e8c08a"/>${kisi(170, 205, 1.05, '#1c6fe0', '#3b2417')}${kisi(208, 208, .98, '#e23b2e', '#6b3a1e')}${kisi(243, 224, .72, '#f2a900', '#2b1a12')}`)],
  deniz: ['Vapurla gezi', svg(400, 300, `<rect width="400" height="300" fill="#9fdcf0"/><circle cx="330" cy="58" r="28" fill="#fff3b8"/><path d="M0 150h400v-22l-40-8-20-26-14 24-60 8-22-20-12 14-70 6-26-24-20 26-60 6-56 2z" fill="#6f8fa8"/><path d="M92 122V72l10-20 10 20v50z" fill="#c8b6a0"/><path d="M88 72h28l-14-26z" fill="#7a5a48"/><rect y="148" width="400" height="152" fill="#1f7fa6"/><path d="M96 206h226l-24 40H124z" fill="#f7f3ea"/><path d="M96 206h226l-6 11H103z" fill="#d23a2e"/><rect x="134" y="172" width="150" height="34" fill="#fffdf6"/><path d="M146 182h14v12h-14zm26 0h14v12h-14zm26 0h14v12h-14zm26 0h14v12h-14zm26 0h14v12h-14z" fill="#2a5b78"/><path d="M196 134h28v38h-28z" fill="#e8b321"/><path d="M196 134h28v10h-28z" fill="#222"/><path d="M0 262q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v38H0z" fill="#176788"/><path d="M52 96q9-9 17 0 8-9 17 0M268 84q8-8 15 0 7-8 15 0M320 116q7-7 13 0 6-7 13 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`)],
  kar: ['Kardan adam', svg(400, 300, `<rect width="400" height="300" fill="#4f7fb8"/>${cam(60, 200, 2, '#24523f')}${cam(345, 205, 2.2, '#1f4a38')}<path d="M0 220q200-50 400 0v80H0z" fill="#f4f9ff"/><circle cx="200" cy="222" r="52" fill="#fff"/><circle cx="200" cy="146" r="37" fill="#fff"/><path d="M164 168q36 22 72 0l3 15q-38 21-78 0z" fill="#e23b2e"/><path d="M218 178l16 42-16 4-10-42z" fill="#c42d22"/><circle cx="188" cy="138" r="4.5"/><circle cx="212" cy="138" r="4.5"/><path d="M200 146l32 8-32 5z" fill="#ff8a1f"/><path d="M166 116h68v-8h-16V70h-36v38h-16z" fill="#2b2b3a"/><path d="M152 210l-46-30M248 210l44-34" stroke="#6b4226" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="208" r="4"/><circle cx="200" cy="228" r="4"/>${kar}`)],
  yilbasi: ['Yılbaşı gecesi', svg(400, 300, `<rect width="400" height="300" fill="#7d1f2c"/><rect y="246" width="400" height="54" fill="#54131d"/><path d="M200 34l58 74h-28l46 62h-34l50 68H108l50-68h-34l46-62h-28z" fill="#2f7a4b"/><rect x="186" y="238" width="28" height="26" fill="#6b4226"/><path d="M200 12l7 15 17 2-12 11 3 17-15-8-15 8 3-17-12-11 17-2z" fill="#ffd23f"/><path d="M162 118q38 22 78 0M142 180q58 30 118 0" stroke="#ffd23f" stroke-width="5" fill="none"/><g><circle cx="176" cy="146" r="8" fill="#ff6f61"/><circle cx="224" cy="150" r="8" fill="#7ec8f2"/><circle cx="160" cy="216" r="9" fill="#ffd23f"/><circle cx="204" cy="210" r="9" fill="#ff6f61"/><circle cx="246" cy="218" r="9" fill="#fff"/></g><rect x="70" y="228" width="58" height="44" fill="#f4e3c1"/><path d="M94 228h10v44H94z" fill="#e23b2e"/><rect x="280" y="218" width="50" height="54" fill="#4f7fb8"/><path d="M280 240h50v9h-50z" fill="#fff"/>`)],
  bayram: ['Bayram şekeri', svg(400, 300, `<rect width="400" height="300" fill="#f28b66"/><path d="M0 214h400v86H0z" fill="#fff0dc"/><path d="M0 214h400v12H0z" fill="#d1495b"/><path d="M96 176h208q-10 74-74 80h-60q-64-6-74-80z" fill="#3a86a8"/><path d="M112 196h176" stroke="#fff" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>${[[140, 158, '#e23b2e', -18], [196, 146, '#ffd23f', 8], [252, 158, '#7ac36a', 22], [168, 128, '#c2379b', 14], [226, 122, '#fff', -14]].map(([x, y, c, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-22 0l-20-13v26zM22 0l20-13v26z" fill="${c}" stroke="#7b2f22" stroke-width="2"/><ellipse rx="25" ry="17" fill="${c}" stroke="#7b2f22" stroke-width="2"/></g>`).join('')}<path d="M330 40a34 34 0 1 0 24 58 42 42 0 1 1-24-58z" fill="#fff0dc"/>`)],
  sofra: ['Pazar kahvaltısı', svg(400, 300, `<rect width="400" height="300" fill="#3f8f8a"/><circle cx="200" cy="158" r="130" fill="#f6e7c8"/><circle cx="200" cy="158" r="130" fill="none" stroke="#d1495b" stroke-width="10" stroke-dasharray="20 14"/><circle cx="150" cy="118" r="38" fill="#fff"/><circle cx="142" cy="118" r="12" fill="#ffb300"/><circle cx="163" cy="126" r="11" fill="#ffb300"/><circle cx="252" cy="116" r="32" fill="#fff"/><g fill="#e23b2e"><circle cx="243" cy="108" r="9"/><circle cx="262" cy="112" r="9"/><circle cx="251" cy="127" r="9"/></g><circle cx="256" cy="204" r="34" fill="none" stroke="#b8722c" stroke-width="19"/><path d="M144 178h44l-7 28 9 30h-48l9-30z" fill="#b4381f"/><path d="M144 178h44l-3 12h-38z" fill="#fff" opacity=".6"/><ellipse cx="166" cy="240" rx="33" ry="7" fill="#fff"/>`)],
  pasta: ['Doğum günü pastası', svg(400, 300, `<rect width="400" height="300" fill="#5b3fb0"/><path d="M0 236h400v64H0z" fill="#432a8c"/><g fill="#ffd23f"><circle cx="52" cy="60" r="7"/><circle cx="346" cy="48" r="9"/><circle cx="306" cy="120" r="5"/><circle cx="96" cy="130" r="6"/></g><path d="M104 170h192v84H104z" fill="#ff9ec4"/><path d="M104 170q16 34 32 6 16 32 32 0 16 34 32 0 16 32 32 0 16 34 32 0 16 28 32-6v-14H104z" fill="#fff6e6"/><g fill="#3fc1c9"><path d="M146 108h12v48h-12zM194 100h12v56h-12zM242 108h12v48h-12z"/></g><g fill="#ff9d00"><path d="M152 78q12 14 0 26-12-12 0-26zM200 70q12 14 0 26-12-12 0-26zM248 78q12 14 0 26-12-12 0-26z"/></g><path d="M84 254h232v12H84z" fill="#fffdf7"/>`)],
  kedi: ['Bizim kedi', svg(400, 300, `<rect width="400" height="300" fill="#ffd23f"/><rect y="230" width="400" height="70" fill="#e07a4b"/><path d="M296 232q70-20 46-84" stroke="#e58a3c" stroke-width="24" fill="none" stroke-linecap="round"/><ellipse cx="220" cy="196" rx="92" ry="62" fill="#f29b4b"/><path d="M118 92l-8-52 44 26h32l42-26-6 54z" fill="#f29b4b"/><ellipse cx="168" cy="122" rx="62" ry="52" fill="#f29b4b"/><path d="M160 72v24M144 76l4 20M178 76l-4 20M250 142l-6 34M280 154l-10 30" stroke="#c9692a" stroke-width="7" stroke-linecap="round"/><circle cx="146" cy="118" r="7"/><circle cx="192" cy="118" r="7"/><path d="M169 131l-7-7h14zM169 131q-9 15-20 5M169 131q9 15 20 5" stroke="#5b2a12" stroke-width="3"/><path d="M128 134l-40-6M128 142l-38 8M212 134l40-6M212 142l38 8" stroke="#fff" stroke-width="3"/><ellipse cx="160" cy="250" rx="24" ry="13" fill="#fbc98f"/><ellipse cx="216" cy="254" rx="24" ry="13" fill="#fbc98f"/>`)],
  resimevi: ['Elif\'in çizimi', svg(400, 300, `<rect width="400" height="300" fill="#fffef8"/><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"><path d="M12 246q90-14 190-4t188-6" stroke="#2f9e44"/><path d="M20 262q80-12 170-3t190-5M34 278q90-9 160 0t170-6" stroke="#58b868"/><path d="M96 242l4-92 98 3-3 88" stroke="#e63229"/><path d="M82 154l66-62 70 64z" stroke="#7a4a21"/><path d="M134 240l2-46 27 1v45" stroke="#1c6fe0"/><path d="M174 176l16 1-1 17-16-1z" stroke="#1c6fe0" stroke-width="5"/><circle cx="332" cy="56" r="28" stroke="#ff9d00"/><path d="M332 14v-8M288 54h-10M302 24l-9-9M362 86l9 10M376 54h12M300 86l-9 10M332 98v12" stroke="#ff9d00"/><path d="M270 236v-34M270 204l-15 16M270 204l15 14M270 236l-10 16M270 236l11 15" stroke="#1d1d1d"/><circle cx="270" cy="188" r="14" stroke="#1d1d1d"/><path d="M318 234v-28M318 210l-14 12M318 210l13 11M318 234l-8 16M318 234l9 15" stroke="#a33fc4"/><circle cx="318" cy="194" r="12" stroke="#a33fc4"/><path d="M30 74q8-22 28-14 14-18 30 0 22-2 18 18-36 6-76-4z" stroke="#1c6fe0"/></g>`)]
};
/* çizim masasında küçüklere boyama sahneleri; çizgiler boyanın üstünde kalır */
const agac = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0v120M22 0v120M-22 120h44"/><path d="M-22 4c-90 14-130-70-74-118-20-80 70-120 108-76 60-30 130 26 98 90 44 60-14 122-88 104"/></g>`;
const gunesCiz = (x, y) => `<circle cx="${x}" cy="${y}" r="70"/>${[...Array(8)].map((_, i) => `<path d="M${x} ${y - 96}v-44" transform="rotate(${i * 45} ${x} ${y})"/>`).join('')}`;
const SAHNE = {
  orman: ['Orman', `${gunesCiz(1360, 190)}<path d="M0 860q400-130 800-20t800-30"/>${agac(240, 720, 1.7)}${agac(620, 730, 1.1)}<path d="M860 1030l240-330 240 330zM1100 700v330M1100 760l-90 270"/><path d="M420 1200q60-160 20-330M640 1200q-40-140-60-336"/><path d="M700 1100q-40-50 10-70 50 0 40 50 40-20 60 20-40 40-110 0z"/>`],
  deniz: ['Deniz', `${gunesCiz(230, 200)}<path d="M440 800h720l-130 190H570z"/><path d="M790 800V240M790 260l280 470H790M760 330L510 730h250"/><path d="M0 990q100-60 200 0t200 0M1040 990q90-50 180 0t190 0 190 0M0 1110q100-60 200 0t200 0 200 0 200 0 200 0 200 0 200 0 200 0"/><path d="M1200 300q50-60 100 0 50-60 100 0M1060 180q36-44 72 0 36-44 72 0"/><path d="M1250 870c60-60 140-60 190 0-50 60-130 60-190 0zM1440 870l70-46v92z"/><circle cx="1300" cy="858" r="5"/>`],
  piknik: ['Piknik', `${gunesCiz(1370, 190)}${agac(270, 660, 1.9)}<path d="M0 840q300-60 520-20M1200 800q200-20 400 30"/><path d="M560 850h760l170 280H390z"/><path d="M750 850l-60 280M940 850v280M1130 850l60 280M480 985h924"/><path d="M620 700h270l-30 190H650zM620 700q135-190 270 0M640 760h232"/><circle cx="1040" cy="870" r="56"/><path d="M1040 814q0-40 30-52M1190 820h110l-18 100h-74zM1300 840q60 0 44 40-10 20-52 20"/>`],
  ev: ['Evimiz', `${gunesCiz(1370, 200)}<path d="M120 260q-10-90 80-80 50-80 130-20 100-10 90 80-10 60-90 50H180q-60 0-60-30z"/><path d="M480 560h620v470H480zM420 570l370-310 370 310zM960 400V270h90v205"/><path d="M710 1030V780h160v250M560 640h110v120H560zM615 640v120M560 700h110M920 640h110v120H920zM975 640v120M920 700h110"/><circle cx="840" cy="910" r="8"/><path d="M0 1030h1600M250 1030V900M250 960q-50-10-60-50 50 0 60 50M1330 1030V880M1330 960q50-10 60-50-50 0-60 50"/><circle cx="250" cy="850" r="30"/><circle cx="1330" cy="830" r="30"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="250" cy="796" r="22" transform="rotate(${a} 250 850)"/><circle cx="1330" cy="776" r="22" transform="rotate(${a} 1330 830)"/>`).join('')}`]
};
const KART = ['orman', 'deniz', 'kar', 'yilbasi', 'bayram', 'sofra', 'pasta', 'kedi'];

const CIKARTMA = {
  yildiz: ['Yıldız', '<path d="M50 8l13 27 29 4-21 21 5 30-26-14-26 14 5-30L8 39l29-4z" fill="#ffc21a"/>'],
  kalp: ['Kalp', '<path d="M50 88C10 58 8 40 12 28c7-19 30-18 38 0 8-18 31-19 38 0 4 12 2 30-38 60z" fill="#e63950"/>'],
  gunes: ['Güneş', '<g stroke="#ff9d00" stroke-width="8" stroke-linecap="round"><path d="M50 6v10M50 84v10M6 50h10M84 50h10M19 19l7 7M74 74l7 7M81 19l-7 7M26 74l-7 7"/></g><circle cx="50" cy="50" r="25" fill="#ffd23f"/><path d="M41 47v2M59 47v2M40 57q10 9 20 0" stroke="#8a4b00" stroke-width="4" fill="none" stroke-linecap="round"/>'],
  cicek: ['Çiçek', '<g fill="#ff7fb0"><circle cx="50" cy="24" r="17"/><circle cx="75" cy="42" r="17"/><circle cx="66" cy="71" r="17"/><circle cx="34" cy="71" r="17"/><circle cx="25" cy="42" r="17"/></g><circle cx="50" cy="51" r="14" fill="#ffd23f"/>'],
  roket: ['Roket', '<path d="M50 6q24 22 18 60H32Q26 28 50 6z" fill="#eef3fb"/><path d="M50 6q10 9 15 20H35Q40 15 50 6z" fill="#e63229"/><path d="M32 48L16 72l17-5zM68 48l16 24-17-5z" fill="#e63229"/><circle cx="50" cy="41" r="9" fill="#1c6fe0"/><path d="M40 68h20l-10 26z" fill="#ff9d00"/>'],
  pasta: ['Pasta', '<path d="M14 54h72v32H14z" fill="#ff9ec4"/><path d="M14 54q9 18 18 4 9 16 18 0 9 16 18 0 9 14 18-4v-8H14z" fill="#fff6e6"/><path d="M47 24h7v24h-7z" fill="#1c6fe0"/><path d="M50 6q8 9 0 17-8-8 0-17z" fill="#ff9d00"/>'],
  top: ['Top', '<circle cx="50" cy="50" r="40" fill="#fff"/><circle cx="50" cy="50" r="39" fill="none" stroke="#222" stroke-width="3"/><path d="M50 32l18 13-7 21H39l-7-21z" fill="#222"/><path d="M50 32V12M68 45l19-7M61 66l12 16M39 66L27 82M32 45l-19-7" stroke="#222" stroke-width="4"/>'],
  karTanesi: ['Kar tanesi', '<g stroke="#5cb8ea" stroke-width="7" stroke-linecap="round" fill="none"><path d="M50 8v84M14 29l72 42M86 29L14 71M39 16l11 11 11-11M39 84l11-11 11 11M14 43l15-4-3-15M86 57l-15 4 3 15M14 57l15 4-3 15M86 43l-15-4 3-15"/></g>'],
  ucurtma: ['Uçurtma', '<path d="M56 6l28 34-32 30-24-36z" fill="#2f9e44"/><path d="M56 6l-4 64M28 34l56 6" stroke="#fff" stroke-width="3"/><path d="M52 70q-22 4-14 14t-16 10" stroke="#e63229" stroke-width="4" fill="none"/>'],
  nota: ['Müzik', '<path d="M38 20l42-10v54" fill="none" stroke="#5b3fb0" stroke-width="8"/><path d="M38 20v56" stroke="#5b3fb0" stroke-width="8"/><ellipse cx="27" cy="78" rx="15" ry="11" fill="#5b3fb0"/><ellipse cx="69" cy="66" rx="15" ry="11" fill="#5b3fb0"/>']
};
const HAVA = {
  gunes: ['Harika', CIKARTMA.gunes[1]],
  bulut: ['İyi', '<circle cx="66" cy="34" r="19" fill="#ffc21a"/><path d="M26 78q-18-2-15-19t20-13q6-20 26-15t18 22q17 0 16 14T74 78z" fill="#fff" stroke="#7d93ad" stroke-width="4"/>'],
  sis: ['Sıradan', '<g stroke="#8d9db0" stroke-width="9" stroke-linecap="round"><path d="M16 32h56M28 50h58M14 68h50"/></g>'],
  yagmur: ['Üzgün', '<path d="M26 58q-18-2-15-19t20-13q6-20 26-15t18 22q17 0 16 14T74 58z" fill="#9db4cc"/><path d="M30 70l-5 16M50 70l-5 16M70 70l-5 16" stroke="#1c6fe0" stroke-width="7" stroke-linecap="round"/>'],
  firtina: ['Kızgın', '<path d="M26 56q-18-2-15-19t20-13q6-20 26-15t18 22q17 0 16 14T74 56z" fill="#5d667a"/><path d="M54 54L36 76h13l-6 20 23-27H52z" fill="#ffc21a"/>']
};

/* ---- günlük sorular ---- */
const SORULAR = {
  kucuk: ['Bugün seni en çok ne güldürdü?', 'Bugün kiminle oynadın? Resmini çiz.', 'Bugün yediğin en güzel şey neydi?', 'Okulda yeni ne öğrendin?', 'Bugün gördüğün bir hayvanı çiz.', 'Yarın ne yapmak istersin?', 'Bugün birine nasıl yardım ettin?', 'Bugünün rengi ne olsun? Neden?'],
  orta: ['Bugün kimseye söylemediğin ama aklından geçen şey neydi?', 'Bugünün en iyi üç anını sırala.', 'Bugün hangi şarkı sana uydu?', 'Bir arkadaşınla ilgili hatırlamak istediğin bir an yaz.', 'Bugün zor gelen neydi, nasıl geçti?', 'Bir yıl sonra bugünü hatırlatacak tek ayrıntı ne?'],
  genc: ['Bugünden beş yıl sonraya tek bir cümle bıraksan ne yazardın?', 'Fikrini değiştiren son şey neydi?', 'Bugün kendin gibi hissettiğin an hangisiydi?', 'Şu sıralar en çok neye zaman ayırıyorsun, değiyor mu?', 'Bugünden bir sesi, bir kokuyu ve bir yüzü anlat.', 'Teşekkür etmediğin biri var mı?'],
  yetiskin: ['Çocuğunun bugün söylediği hangi cümleyi unutmak istemezsin?', 'Sen onun yaşındayken bugünü nasıl geçirirdin?', 'Bugün evde en güzel an hangisiydi?', 'Ailece tekrar yapmak istediğin şey ne?']
};

/* ---- özel günler ----
   Resmî ve dini gün tarihleri 2027 Diyanet takvimi, okul tarihleri MEB 2026-2027 takvimidir.
   Her yıl yenisi eklenmeli. once: kaç gün önce önerilmeye başlar. */
const OZEL = [
  { id: 'yilbasi26', ad: 'Yılbaşı', bas: '2026-12-31', bit: '2027-01-06', once: 14, resim: 'yilbasi', pano: '2026\'ya veda', yil: 2026,
    soz: 'Son bir yılda neler yaptınız? Herkes yılın bir anını assın.', sorular: ['Yılın en komik anı', 'Birlikte gittiğimiz en güzel yer', 'Bu yıl öğrendiğim şey', 'Yeni yıldan dileğim'] },
  { id: 'mirac27', ad: 'Miraç Kandili', bas: '2027-01-04', once: 1, dini: 1, resim: 'bayram', pano: 'Kandil akşamı', soz: 'Bu akşam birlikte ne yaptınız?', sorular: ['Kimi aradık?', 'Bu akşam ettiğim dilek'] },
  { id: 'donem27', ad: 'Birinci dönemin sonu', bas: '2027-01-22', bit: '2027-01-24', once: 5, resim: 'sofra', pano: 'Birinci dönem bitti', soz: 'Dönemin en unutulmaz günü hangisiydi?', sorular: ['Okuldaki en iyi gün', 'Beni en çok zorlayan', 'Teşekkür etmek istediğim biri'] },
  { id: 'berat27', ad: 'Berat Kandili', bas: '2027-01-22', once: 1, dini: 1, resim: 'bayram', pano: 'Kandil akşamı', soz: 'Bu akşam birlikte ne yaptınız?', sorular: ['Kimi aradık?', 'Bu akşam ettiğim dilek'] },
  { id: 'yariyil27', ad: 'Yarıyıl tatili', bas: '2027-01-25', bit: '2027-02-07', once: 1, resim: 'kar', pano: 'Yarıyıl tatili', soz: 'Tatilin her gününden küçük bir şey asın.', sorular: ['Tatilde yaptığım en güzel şey', 'Bu tatilde izlediğimiz film', 'Evde geçen tembel bir gün'] },
  { id: 'ramazan27', ad: 'Ramazan', bas: '2027-02-08', bit: '2027-03-08', once: 3, dini: 1, resim: 'sofra', pano: 'Ramazan sofraları', soz: 'İftar sofralarından, sahur uykularından bir an saklayın.', sorular: ['Bugün soframızda kim vardı?', 'En sevdiğim iftar yemeği', 'Sahurda olan komik şey'] },
  { id: 'rbayram27', ad: 'Ramazan Bayramı', bas: '2027-03-09', bit: '2027-03-11', once: 4, dini: 1, resim: 'bayram', pano: 'Ramazan Bayramı', soz: 'Kimleri ziyaret ettiniz, kim ne anlattı?', sorular: ['Ziyaret ettiğimiz ev', 'Büyüklerden duyduğum bir hikâye', 'Bayram kıyafetim', 'En güzel şeker'] },
  { id: 'nisan27', ad: '23 Nisan', bas: '2027-04-23', once: 5, resim: 'orman', pano: '23 Nisan', soz: 'Bugün söz çocuklarda. Panoyu ilk onlar başlatsın.', sorular: ['Okuldaki gösteri', 'Bir günlüğüne büyük olsam'] },
  { id: 'anne27', ad: 'Anneler Günü', bas: '2027-05-09', once: 6, resim: 'orman', pano: 'Anneme', soz: 'Annenle bir anını kartpostala yaz.', sorular: ['Annemle en sevdiğim an', 'Annemin bana öğrettiği şey'] },
  { id: 'kbayram27', ad: 'Kurban Bayramı', bas: '2027-05-16', bit: '2027-05-19', once: 5, dini: 1, resim: 'bayram', pano: 'Kurban Bayramı', soz: 'Bir araya gelen herkesten birer iz bırakın.', sorular: ['Kimlerle bir aradaydık?', 'Büyüklerden duyduğum bir hikâye', 'Yoldan bir an'] },
  { id: 'baba27', ad: 'Babalar Günü', bas: '2027-06-20', once: 6, resim: 'deniz', pano: 'Babama', soz: 'Babanla bir anını kartpostala yaz.', sorular: ['Babamla en sevdiğim an', 'Babamın bana öğrettiği şey'] },
  { id: 'yaz27', ad: 'Okulun son günü', bas: '2027-06-25', bit: '2027-07-04', once: 7, resim: 'deniz', pano: 'Bu yaz', soz: 'Yaz için bir liste yapın, yaptıkça panoya asın.', sorular: ['Bu yaz yapmak istediğim', 'Okul yılından saklayacağım an'] },
  { id: 'ekim27', ad: 'Cumhuriyet Bayramı', bas: '2027-10-29', once: 4, resim: 'orman', pano: '29 Ekim', soz: 'Kutlamalardan bir kare asın.', sorular: ['Bugün neredeydik?', 'Cumhuriyet bana ne anlatıyor?'] }
];

/* ---- örnek aile (kaydedilmez) ---- */
/* Tablo bittikten sonra da sabit günler ve ailenin kendi günleri her yıl üretilir. */
function ozelUret(kisiler, aileGun = []) {
  const l = [], y0 = yilNo(), g = (y, ag) => `${y}-${ag === '02-29' && y % 4 ? '02-28' : ag}`;
  for (const y of [y0 - 1, y0, y0 + 1]) {
    if (y > 2026) l.push({ id: 'yilbasi' + y % 100, ad: 'Yılbaşı', bas: y + '-12-31', bit: (y + 1) + '-01-06', once: 14, resim: 'yilbasi', pano: y + ' yılına veda', yil: y, soz: OZEL[0].soz, sorular: OZEL[0].sorular });
    if (y > 2027) for (const k of ['nisan27', 'ekim27']) { const o = OZEL.find(x => x.id === k); l.push({ ...o, id: k.slice(0, -2) + y % 100, bas: y + o.bas.slice(4) }); }
    kisiler.filter(p => p.dt).forEach(p => l.push({ id: `dg-${p.id}-${y}`, ad: `${p.ad}: doğum günü`, bas: g(y, p.dt.slice(5)), once: 7, resim: 'pasta', pano: `İyi ki doğdun ${p.ad}`, soz: 'Herkes bir dilek ya da birlikte yaşadığınız bir anı assın.', sorular: [`${p.ad} ile en sevdiğim an`, 'Yeni yaşı için dileğim', 'Bizi birlikte en çok güldüren şey'] }));
    aileGun.forEach(a => l.push({ id: `ag-${a.id}-${y}`, ad: a.ad, bas: g(y, a.ag), once: 7, resim: 'sofra', pano: a.ad, soz: 'Bu gün sizin gününüz. Herkes kendi hatırladığını assın.', sorular: ['O günden aklımda kalan', 'Bugün nasıl kutladık?'] }));
  }
  return [...OZEL, ...l];
}
function ornekAile() {
  const g = n => gunEkle(bugun(), -n), pz = gunEkle(bugun(), -(((new Date().getDay() + 6) % 7) + 1));
  const people = [
    { id: 'anne', ad: 'Zeynep', rol: 'ebeveyn', dogum: 0, renk: '#c2379b', sira: 1 },
    { id: 'baba', ad: 'Murat', rol: 'ebeveyn', dogum: 0, renk: '#2f9e44', sira: 2, dt: '1984' + gunEkle(bugun(), 18).slice(4) },
    { id: 'defne', ad: 'Defne', rol: 'cocuk', dogum: yilNo() - 16, renk: '#e23b2e', sira: 3, ornekKilit: '1234' },
    { id: 'kerem', ad: 'Kerem', rol: 'cocuk', dogum: yilNo() - 13, renk: '#1c6fe0', sira: 4 },
    { id: 'elif', ad: 'Elif', rol: 'cocuk', dogum: yilNo() - 9, renk: '#f2a900', sira: 5 }
  ];
  const s = (id, who, date, title, text, x = {}) => ({ id, who, date, title, text, media: [], stickers: [], tags: [], shared: [], paper: 'cizgili', at: Date.parse(date), ...x });
  const pages = [
    s('e1', 'elif', pz, 'Ormanda bir sincap', 'Bugün ormana gittik. Bir sincap gördüm, ağaca çok hızlı çıktı! Babam çayı döktü, hepimiz güldük.', { mood: 'gunes', media: [{ id: 'r:resimevi', k: 'cizim' }], stickers: [{ s: 'yildiz', x: 88, y: 12 }] }),
    s('e2', 'elif', g(9), 'Kedimiz uyudu', 'Pamuk kitabımın üstünde uyudu. Ödevimi yapamadım. Öğretmene söyledim, o da güldü.', { mood: 'bulut', media: [{ id: 'r:kedi', k: 'foto' }] }),
    s('e3', 'elif', g(150), 'Vapura bindim', 'Martılara simit attım. Bir tanesi elimden aldı.', { mood: 'gunes', media: [{ id: 'r:deniz', k: 'foto' }], shared: ['anne'] }),
    s('e4', 'elif', g(364), 'İlk karnem', 'Karnemi alınca babam beni omzuna aldı. Tavana değdim!', { mood: 'gunes', media: [{ id: 'r:kedi', k: 'foto' }] }),
    s('k3', 'kerem', g(363), 'Yeni top', 'Topu ilk gün komşunun balkonuna attım. İkinci gün geri aldım.', { mood: 'gunes', tags: ['futbol'] }),
    s('d4', 'defne', g(364), 'Eski ben', 'Saçımı kendim kestim. Fotoğrafı saklayın, bir daha konuşmayalım.', { mood: 'bulut', tags: ['kış'], paper: 'duz' }),
    s('k1', 'kerem', g(1), 'Turnuva', 'Yarı finalde penaltılara kaldık. Dördüncüyü ben attım. Ayağım titriyordu ama girdi.\n\nEn iyi 3 an:\n1. O penaltı\n2. Servisteki şarkı\n3. Babamın aradığı ses', { mood: 'gunes', tags: ['futbol', 'okul'], paper: 'kareli' }),
    s('k2', 'kerem', g(38), 'İlk kar', 'Kardan adamın şapkası benimkiydi. Bir hafta sonra eridi, şapkayı çamurda bulduk.', { mood: 'bulut', tags: ['kardeşler'], media: [{ id: 'r:kar', k: 'foto' }] }),
    s('d1', 'defne', g(2), 'Pencere kenarı', 'Dershaneden çıkınca eve yürüdüm. Kulaklık yok, telefon yok. Fırının önünden geçerken dokuz yaşımdaki kış aklıma geldi.\n\nBazı kokular takvimden daha doğru.', { mood: 'sis', tags: ['yürüyüş', 'kış'], paper: 'duz' }),
    s('d2', 'defne', g(64), 'Kendime', 'Bunu açtığında sınav bitmiş olacak. Umarım hâlâ fotoğraf çekiyorsundur.', { tags: ['mektup'], paper: 'duz', kapsul: gunEkle(bugun(), 180) }),
    s('d3', 'defne', g(200), 'Son gün', 'Sahilde gün batana kadar oturduk. Kimse kalkmak istemedi.', { mood: 'gunes', tags: ['yaz'], media: [{ id: 'r:deniz', k: 'foto' }], paper: 'duz' }),
    s('a1', 'anne', pz, 'Beş kişi, tek termos', 'Kerem ile Elif yol boyunca tartışmadı. Bunu bir yere yazmam gerekiyordu.', { mood: 'gunes' })
  ];
  const boards = [
    { id: 'pazar', title: 'Pazar gezisi: orman yürüyüşü', kind: 'gun', date: pz, view: 'ip', sorular: ['Yolda gördüğüm en ilginç şey', 'Bir dahaki pazar nereye?', 'Bugünün en komik anı'], at: 2 },
    { id: 'kis', title: 'Kış başlıyor', kind: 'ay', date: g(38), view: 'raptiye', sorular: ['Kışın en sevdiğim yemek'], at: 1 },
    { id: 'gecen', title: 'Dedemde kahvaltı', kind: 'gun', date: g(364), view: 'ip', sorular: [], at: 0 }
  ];
  const i = (id, board, who, type, x, y, rot, d, k = 1) => ({ id, board, who, type, x, y, rot, s: k, z: x, likes: [], ...d });
  const items = [
    i('i1', 'pazar', 'baba', 'foto', 560, 170, -3, { img: 'r:orman', text: 'Tam ekip', likes: ['anne', 'elif'] }, 1.35),
    i('i2', 'pazar', 'elif', 'cizim', 945, 205, 4, { img: 'r:resimevi', text: 'Bizim ev ve biz' }, 1.1),
    i('i3', 'pazar', 'kerem', 'postit', 790, 440, -5, { text: 'Babam çayı döktü. Resmî kayıtlara geçsin.', color: '#a9e3ff', likes: ['defne'] }, 1.1),
    i('i4', 'pazar', 'anne', 'kart', 235, 195, 3, { img: 'r:sofra', text: 'Gelecek pazar yine gelelim. Poğaçalar benden!', kime: 'Hepimize' }, 1.15),
    i('i5', 'pazar', 'defne', 'postit', 330, 470, 4, { text: 'Telefonsuz üç saat. Fena değilmiş.', color: '#ffb3c7' }, 1.1),
    i('i6', 'pazar', 'elif', 'cikartma', 1050, 520, 8, { st: 'cicek' }, 1.3),
    i('i7', 'kis', 'kerem', 'foto', 400, 200, -4, { img: 'r:kar', text: 'Şapka benim' }, 1.3),
    i('i8', 'kis', 'anne', 'postit', 760, 260, 3, { text: 'Salep mevsimi açıldı!', color: '#ffc98a' }, 1.2),
    i('i9', 'gecen', 'baba', 'foto', 380, 220, -3, { img: 'r:sofra', text: 'Dedemin menemeni' }, 1.35),
    i('i10', 'gecen', 'elif', 'postit', 760, 250, 4, { text: 'Üç yumurta yedim!!', color: '#ffe36b' }, 1.2)
  ];
  const asks = [{ id: 'q1', from: 'anne', to: 'elif', text: 'Bugün okulda kiminle oturdun?', at: 1 }];
  return { people, pages, boards, items, asks, meta: [{ id: 'aile', dini: true }] };
}
