import { dekorRast, dekorMalzeme, sirtlar } from "./manzara-dekoru.js";
export default function saklambac(O) {
  const { THREE, R, PI, p, yKutu, sil, kure, koni, simit, birlestir, mPlastik, mBoya, mCam, mParlak, mCelik, sinirla } = O;
  const SINIR = 64;
  const ayarlar = new URLSearchParams(location.search);
  const sureAyari = (ad, varsayilan) => sinirla(Math.round(Number(ayarlar.get(ad))) || varsayilan, 5, 600);
  const SAKLANMA = sureAyari("saklanma", 60), ARAMA = sureAyari("arama", 120);
  const adlar = O.oyuncuAdlari;
  const T = y => O.t(y);      // ekrandaki yazılar oyunun diline çevrilir
  const oyuncular = [0, 1].map(i => ({ durus: i === 0 ? O.D : O.yeniDurus() }));
  const engeller = [];      // çarpışma kutuları { x, z, w, d, y0, h, dolap?, kapi?, giris?, ustZemin? }
  const kapilar = [];       // yaklaşınca açılan menteşeli ev / konteyner kapıları { kapi, x, z, y, acikAci, acikYari }
  const merdivenler = [];   // tırmanılabilir merdivenler { x, z, h, inX, inZ }
  const kameralar = [0, 1].map(() => ({ poz: new THREE.Vector3(), bak: new THREE.Vector3() }));
  const kuslar = [];        // gökyüzünde daire çizen kuşlar { pivot, kus, kanatS, kanatR, hiz, faz }
  const kelebekler = [];    // meydan ve çiçekler çevresinde uçuşan renkli kelebekler
  const calilar = [];       // çalı konumları (içine girince yaprak hışırtısı çalar)
  const yapilar = { ev: [], konteyner: [], arac: [], kule: [], cadir: [] };      // detay katmanı için yapı parametreleri
  let grup, saklanan, evre, sure, skor, degirmen = null, suYuzey = null, sandal = null, cToggle = false;
  // İpucu sistemi: arayana sıcak-soğuk ve arama süresinin 2/3 ve 1/3'ünde saklananın "hapşu"su (yön oku)
  let ipucuOku = null, ipucuT = 0, ipucuSira = 0, sicaklik = "", sonKapi = new Set(), sonDolap = new Set();
  const YAT_DON = PI / 2, YAT_HIS = 0.08;      // tam yatış = 90° dönüş; geri dikleşirken bu kadar titreme yok sayılır
  const SICAKLIK = [[6, "🔥", "Çok sıcak!"], [12, "♨️", "Sıcak"], [22, "🌤", "Ilık"], [Infinity, "❄️", "Soğuk"]];

  const kutu = (l, renk, x, y, z, w, h, d, r = 0.06) => l.push(p(yKutu(w, h, d, Math.min(r, w * 0.4, h * 0.4, d * 0.4)), renk, x, y, z));
  const ekleEngel = (x, z, w, d, h, y0 = 0, ekstra = {}) => {
    const e = { x, z, w, d, y0, h, ...ekstra };
    engeller.push(e);
    return e;
  };

  // ---------------- YAPI & NESNE KURUCULARI ----------------
  // 1) İçi açılan, içi mobilyalı, dış merdivenli ve çatı terasında saklanma yerleri olan 3D köy evi!
  function evKur(B, x, z, w, d, h, duvarRenk, catiRenk) {
    yapilar.ev.push([x, z, w, d, h, duvarRenk, catiRenk]);
    const T = 0.28, kapiEn = 2.0, onSolW = (w - kapiEn) / 2, girisZ = z + d / 2;
    // Nemli köy evi tabanında koyu taş eteği ve yapraklı sarmaşık.
    const y0 = z+d*.5;
    for(const s of [-1,1]){
      for(let i=0;i<9;i++){
        const x0=x+s*(kapiEn*.52+.18+i*(w-kapiEn)*.052);
        kutu(B.plastik,[0x6d7063,0x76786b,0x858374,0x736d5d][i%4],x0,.22+i%2*.11,y0-.023,.28,.29,.17,.035);
      }
      const yR=dekorRast(Math.floor(9817+x*487+z*14+s*59));
      for(let i=0;i<16;i++){
        const xx=x+s*(w*.45-.20+yR()*.35)+(yR()-.5)*.16, yy=.23+i*.145;
        B.doga.push(p(new THREE.SphereGeometry(1,7,5),[0x414c2f,0x596044,0x66744a][i%3],
          xx,yy,y0+.070,(yR()-.5)*.7,0,(yR()-.5)*1.3,.074+yR()*.092,.10+yR()*.084,.031));
      }
    }
    // Zemin ahşap döşeme + iç halı
    kutu(B.plastik, 0xb88a58, x, 0.06, z, w - 0.1, 0.12, d - 0.1, 0.02);
    kutu(B.plastik, catiRenk, x, 0.13, z - 0.3, w * 0.48, 0.03, d * 0.44, 0.01);
    // 4 duvar (ön duvarda kapı boşluğu) — çarpışma ayrı ayrı ince duvar olarak eklenir, oyuncu içeri girebilir!
    kutu(B.plastik, duvarRenk, x, h / 2, z - d / 2 + T / 2, w, h, T);
    ekleEngel(x, z - d / 2 + T / 2, w, T, h);
    for (const s of [-1, 1]) {
      kutu(B.plastik, duvarRenk, x + s * (w / 2 - T / 2), h / 2, z, T, h, d);
      ekleEngel(x + s * (w / 2 - T / 2), z, T, d, h);
      // Yan duvar pencereleri (çerçeve + cam)
      kutu(B.plastik, 0x5c4332, x + s * (w / 2 + 0.03), 1.85, z, 0.12, 1.15, 1.5, 0.03);
      kutu(B.cam, 0x8be2ff, x + s * (w / 2 + 0.065), 1.85, z, 0.08, 0.96, 1.32, 0.02);
      // Ön duvarın sol ve sağ parçaları
      const ox = x + s * (kapiEn / 2 + onSolW / 2);
      kutu(B.plastik, duvarRenk, ox, h / 2, girisZ - T / 2, onSolW, h, T);
      ekleEngel(ox, girisZ - T / 2, onSolW, T, h);
      kutu(B.plastik, 0x5c4332, ox, 1.85, girisZ + 0.04, Math.min(1.25, onSolW - 0.35), 1.05, 0.12, 0.03);
      kutu(B.cam, 0x8be2ff, ox, 1.85, girisZ + 0.075, Math.min(1.06, onSolW - 0.5), 0.86, 0.08, 0.02);
      // pencere kayıtları (artı şeklinde) + altında çiçek kutusu
      const pw = Math.min(1.06, onSolW - 0.5);
      kutu(B.plastik, 0xfff6e6, ox, 1.85, girisZ + 0.11, 0.06, 0.86, 0.04, 0.01); kutu(B.plastik, 0xfff6e6, ox, 1.85, girisZ + 0.11, pw, 0.06, 0.04, 0.01);
      kutu(B.plastik, 0x8a5a2a, ox, 1.22, girisZ + 0.24, pw + 0.2, 0.22, 0.3, 0.04);
      for (let i = 0; i < 5; i++) { const fx = ox - pw / 2 + 0.1 + i * (pw - 0.2) / 4; B.plastik.push(p(kure(12), [R.kirmizi, R.sari, R.pembe, R.mor, R.turuncu][(i + Math.round(x)) % 5], fx, 1.42, girisZ + 0.26, 0, 0, 0, 0.085)); B.plastik.push(p(kure(10), 0x4f9a3a, fx + 0.06, 1.36, girisZ + 0.3, 0, 0, 0, 0.07, 0.05, 0.07)); }
      // yan pencere kayıtları
      kutu(B.plastik, 0xfff6e6, x + s * (w / 2 + 0.1), 1.85, z, 0.04, 0.96, 0.06, 0.01); kutu(B.plastik, 0xfff6e6, x + s * (w / 2 + 0.1), 1.85, z, 0.04, 0.06, 1.32, 0.01);
    }
    // süpürgelik (duvar dibi koyu şerit) + kapı önü taş basamak + paspas
    kutu(B.plastik, 0x6e5a4a, x, 0.12, z - d / 2 - 0.02, w + 0.04, 0.24, 0.06, 0.02);
    for (const s of [-1, 1]) kutu(B.plastik, 0x6e5a4a, x + s * (w / 2 + 0.02), 0.12, z, 0.06, 0.24, d + 0.04, 0.02);
    kutu(B.plastik, 0xb9bfcc, x, 0.08, girisZ + 0.55, kapiEn + 0.6, 0.16, 0.7, 0.04); kutu(B.plastik, 0xc0392b, x, 0.17, girisZ + 0.5, kapiEn * 0.6, 0.02, 0.5, 0.01);
    // Kapı üstü lento + sundurma + sıcak kapı feneri
    kutu(B.plastik, duvarRenk, x, h - 0.38, girisZ - T / 2, kapiEn + 0.1, 0.76, T);
    kutu(B.boya, catiRenk, x, h - 0.65, girisZ + 0.45, kapiEn + 0.8, 0.16, 0.9, 0.04);
    B.parlak.push(p(kure(14), 0xffe485, x + kapiEn / 2 + 0.28, 2.35, girisZ + 0.16, 0, 0, 0, 0.13));

    // Menteşeli açılır ev kapısı (yaklaşınca otomatik açılır, içeri serbestçe girilir!)
    const kapiG = new THREE.Group();
    const kp = [];
    kutu(kp, 0x7c4f2b, kapiEn / 2, 1.32, 0, kapiEn - 0.06, 2.64, 0.12, 0.03);
    kutu(kp, 0x5c381c, kapiEn / 2, 0.65, 0.05, kapiEn * 0.72, 0.95, 0.06, 0.02);
    kutu(kp, 0x8be2ff, kapiEn / 2, 1.9, 0.04, kapiEn * 0.58, 0.72, 0.06, 0.02);
    kp.push(p(kure(14), R.sari, kapiEn - 0.24, 1.25, 0.11, 0, 0, 0, 0.08));
    const km = new THREE.Mesh(birlestir(kp), mPlastik); km.castShadow = true;
    kapiG.add(km); kapiG.position.set(x - kapiEn / 2, 0, girisZ - 0.08); grup.add(kapiG);
    kapilar.push({ kapi: kapiG, x, z: girisZ, y: 0, acikAci: -1.65 });

    // Evin İÇİ: saklanma eşyaları (paravan/kitaplık, ahşap masa, köşe sandığı, tavan lambası)
    // İç bölme paravanı (arkasına saklan!)
    kutu(B.plastik, 0x8f5f3a, x - w * 0.14, 1.1, z - 0.2, 0.22, 2.2, 2.1, 0.04);
    ekleEngel(x - w * 0.14, z - 0.2, 0.24, 2.1, 2.2);
    // Sağda masa + üstünde çaydanlık/vazo (eğilince arkasına gizlenebilirsin)
    kutu(B.plastik, 0xa87442, x + w * 0.24, 0.92, z - d * 0.18, 1.6, 0.14, 1.1, 0.03);
    for (const sx of [-0.65, 0.65]) for (const sz of [-0.4, 0.4]) kutu(B.plastik, 0x6e4426, x + w * 0.24 + sx, 0.44, z - d * 0.18 + sz, 0.12, 0.88, 0.12, 0.02);
    ekleEngel(x + w * 0.24, z - d * 0.18, 1.6, 1.1, 0.98);
    // Sol arka köşede büyük sandık
    kutu(B.plastik, 0x6b482c, x - w * 0.32, 0.58, z - d * 0.3, 1.25, 1.16, 1.0, 0.05);
    kutu(B.boya, R.sari, x - w * 0.32, 0.6, z - d * 0.3 + 0.51, 0.24, 0.2, 0.06, 0.02);
    ekleEngel(x - w * 0.32, z - d * 0.3, 1.25, 1.0, 1.16);
    // Tavan lambası
    B.parlak.push(p(kure(14), 0xfff3b8, x, h - 0.26, z, 0, 0, 0, 0.18));

    // ÇATI TERASI (üstüne çıkılabilen zemin + eğilerek saklanılacak parapet duvarlar, baca ve çatı sandıkları!)
    kutu(B.boya, catiRenk, x, h + 0.08, z, w + 0.42, 0.22, d + 0.42, 0.06);
    ekleEngel(x, z, w + 0.3, d + 0.3, h + 0.18, h - 0.15, { ustZemin: true });
    // Çatı parapet korkulukları (eğilince arkasına tamamen gizlenilir; merdiven ağzında boşluk var)
    const pH = 1.02, py = h + 0.18;
    kutu(B.plastik, duvarRenk, x, py + pH / 2, z - d / 2, w + 0.2, pH, 0.26);
    ekleEngel(x, z - d / 2, w + 0.2, 0.26, py + pH, py);
    kutu(B.plastik, duvarRenk, x - w / 2, py + pH / 2, z, 0.26, pH, d + 0.2);
    ekleEngel(x - w / 2, z, 0.26, d + 0.2, py + pH, py);
    kutu(B.plastik, duvarRenk, x, py + pH / 2, z + d / 2, w + 0.2, pH, 0.26);
    ekleEngel(x, z + d / 2, w + 0.2, 0.26, py + pH, py);
    // parapet üst taşı (açık renk kapak şeridi)
    kutu(B.plastik, 0xf3ead8, x, py + pH + 0.05, z - d / 2, w + 0.32, 0.1, 0.36, 0.03); kutu(B.plastik, 0xf3ead8, x - w / 2, py + pH + 0.05, z, 0.36, 0.1, d + 0.32, 0.03); kutu(B.plastik, 0xf3ead8, x, py + pH + 0.05, z + d / 2, w + 0.32, 0.1, 0.36, 0.03);
    // Çatı üstü baca + çatı sandığı + saksılı çalı (çatıdaki saklanma noktaları!)
    kutu(B.plastik, 0x8f4d3a, x - w * 0.28, py + 0.95, z - d * 0.25, 1.1, 1.9, 1.1, 0.05);
    kutu(B.plastik, 0x5c362c, x - w * 0.28, py + 1.92, z - d * 0.25, 1.28, 0.18, 1.28, 0.04);
    ekleEngel(x - w * 0.28, z - d * 0.25, 1.1, 1.1, py + 1.9, py);
    kutu(B.plastik, 0xb87e42, x + w * 0.16, py + 0.65, z - d * 0.22, 1.35, 1.3, 1.15, 0.05);
    ekleEngel(x + w * 0.16, z - d * 0.22, 1.35, 1.15, py + 1.3, py);

    // Sağ yan duvarda çatıya çıkan ahşap merdiven
    const mx = x + w / 2 + 0.22, mz = z + 0.3;
    for (const sz of [-0.45, 0.45]) kutu(B.plastik, 0x5c3e26, mx, (h + 0.3) / 2, mz + sz, 0.12, h + 0.3, 0.12, 0.02);
    for (let y = 0.35; y < h + 0.2; y += 0.34) kutu(B.plastik, 0xd4ad76, mx, y, mz, 0.12, 0.09, 0.96, 0.02);
    merdivenler.push({ x: mx + 0.35, z: mz, h: py, inX: x + w / 2 - 0.75, inZ: mz });
  }

  // 2) İçi açılan oluklu kargo konteyneri (kapısı açılır, içine girilir + yan merdivenle üstüne çıkılır, üstünde sandıklar var!)
  function konteynerKur(B, x, z, w, d, h, renk) {
    yapilar.konteyner.push([x, z, w, d, h, renk]);
    const T = 0.22, girisZ = z + d / 2;
    kutu(B.boya, renk, x, h / 2, z - d / 2 + T / 2, w, h, T);
    ekleEngel(x, z - d / 2 + T / 2, w, T, h);
    for (const s of [-1, 1]) {
      kutu(B.boya, renk, x + s * (w / 2 - T / 2), h / 2, z, T, h, d);
      ekleEngel(x + s * (w / 2 - T / 2), z, T, d, h);
      for (let dz = -d / 2 + 0.35; dz < d / 2 - 0.2; dz += 0.62) kutu(B.boya, renk, x + s * (w / 2 + 0.04), h / 2, z + dz, 0.12, h * 0.92, 0.14, 0.03);
    }
    // köşe dökümleri (8 köşe) + ön yüzde sarı-siyah uyarı şeridi
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const yy of [0.12, h - 0.12]) kutu(B.celik, 0, x + sx * (w / 2 - 0.08), yy, z + sz * (d / 2 - 0.08), 0.26, 0.24, 0.26, 0.03);
    for (let i = 0; i < 6; i++) kutu(B.boya, i % 2 ? 0x222222 : R.sari, x - w * 0.42 + i * w * 0.168, 0.28, girisZ + 0.1, w * 0.16, 0.14, 0.04, 0.01);
    // Tavan + üstte saklanılacak 2 ahşap kasa ve varil
    kutu(B.boya, renk, x, h - 0.1, z, w + 0.08, 0.2, d + 0.08, 0.04);
    ekleEngel(x, z, w, d, h, h - 0.2, { ustZemin: true });
    kutu(B.plastik, 0xb87e42, x - w * 0.2, h + 0.65, z - d * 0.18, 1.4, 1.3, 1.3, 0.05);
    ekleEngel(x - w * 0.2, z - d * 0.18, 1.4, 1.3, h + 1.3, h);
    B.boya.push(p(sil(22), R.sari, x + w * 0.24, h + 0.62, z - d * 0.2, 0, 0, 0, 0.5, 1.24, 0.5));
    ekleEngel(x + w * 0.24, z - d * 0.2, 1.0, 1.0, h + 1.24, h);
    // Konteyner içi zemin + arka köşede saklanma sandığı
    kutu(B.plastik, 0x5c4a38, x, 0.06, z, w - 0.3, 0.12, d - 0.3, 0.02);
    kutu(B.plastik, 0x9c6e3c, x + w * 0.18, 0.62, z - d * 0.28, 1.35, 1.24, 1.15, 0.04);
    ekleEngel(x + w * 0.18, z - d * 0.28, 1.35, 1.15, 1.24);
    // Çift kanat açılır konteyner kapısı (sol kapı açılır, sağ sabit veya tek büyük açılır)
    const kapiG = new THREE.Group();
    const kp = [];
    kutu(kp, renk, w * 0.45, h / 2, 0, w * 0.9, h - 0.14, 0.14, 0.04);
    kutu(kp, 0xdce4f0, w * 0.8, h * 0.5, 0.1, 0.12, h * 0.72, 0.08, 0.02);
    for (const xx of [0.25, 0.6]) { kutu(kp, 0xaab3bf, w * xx, h * 0.5, 0.12, 0.07, h * 0.86, 0.06, 0.02); kutu(kp, 0x3a3a44, w * xx, h * 0.5, 0.17, 0.16, 0.1, 0.06, 0.02); }      // kilit kolları + kollar
    for (let yy = 0.45; yy < h - 0.2; yy += 0.42) kutu(kp, renk, w * 0.45, yy, 0.09, w * 0.86, 0.08, 0.04, 0.02);      // oluklu kapı yüzeyi
    const km = new THREE.Mesh(birlestir(kp), mBoya); km.castShadow = true;
    kapiG.add(km); kapiG.position.set(x - w * 0.45, 0, girisZ); grup.add(kapiG);
    kapilar.push({ kapi: kapiG, x, z: girisZ, y: 0, acikAci: -1.75, metal: true });
    // Sağ yanda üste çıkan metal merdiven
    const mx = x + w / 2 + 0.18, mz = z;
    for (const sz of [-0.42, 0.42]) kutu(B.celik, 0, mx, h / 2, mz + sz, 0.1, h, 0.1, 0.02);
    for (let y = 0.35; y < h; y += 0.34) kutu(B.celik, 0, mx, y, mz, 0.1, 0.08, 0.88, 0.02);
    merdivenler.push({ x: mx + 0.35, z: mz, h, inX: x + w / 2 - 0.7, inZ: mz });
  }

  // 3) Klasik içine girilen saklanma dolabı / kırmızı telefon kulübesi (saklanan içine girince tamamen gizlenir!)
  function dolapKur(B, x, z, renk, kulubeTipi = false) {
    const w = 2.1, d = 2.0, h = 2.7, girisZ = z + d / 2;
    const e = ekleEngel(x, z, w, d, h, 0, { dolap: true, giris: girisZ });
    kutu(B.boya, renk, x, h * 0.5, z - d / 2 + 0.08, w, h, 0.16);
    for (const s of [-1, 1]) kutu(B.boya, renk, x + s * (w / 2 - 0.08), h * 0.5, z, 0.16, h, d);
    kutu(B.boya, renk, x, h - 0.08, z, w + 0.16, 0.18, d + 0.16, 0.06);
    if (kulubeTipi) {
      kutu(B.boya, renk, x, h + 0.14, z, w * 0.86, 0.24, d * 0.86, 0.08);
      B.parlak.push(p(kure(14), 0xddba82, x, h + 0.3, z, 0, 0, 0, 0.14));
      const tos = 0x473f3a, pano = 0x6a6760;
      // Mat, kapalı panolar kulübenin saklanma özelliğini olduğu gibi tutar.
      for (const y of [1.42,1.82,2.22]) {
        kutu(B.plastik,tos,x,y,z-d/2-.016,1.59,.042,.04,.005);
        for (const s of [-1,1]) kutu(B.plastik,tos,x+s*w/2,y,z,.04,.044,1.32,.006);
      }
      for (const a of [-.63,0,.63]) {
        kutu(B.plastik,pano,x+a,1.83,z-d/2-.008,.031,1.12,.035,.006);
        for (const s of [-1,1]) kutu(B.plastik,pano,x+s*w/2,1.82,z+a,.04,1.08,.033,.006);
      }
    }
    e.kapi = new THREE.Group();
    const kap = [];
    kutu(kap, renk, w / 2, h / 2, 0, w, h - 0.06, 0.12, 0.04);
    kutu(kap, kulubeTipi ? 0x9de6ff : 0x5c3e26, w / 2, h * 0.56, 0.04, w * 0.62, h * 0.52, 0.06, 0.02);
    kap.push(p(kure(14), R.sari, w * 0.86, h * 0.48, 0.12, 0, 0, 0, 0.09));
    const km = new THREE.Mesh(birlestir(kap), mBoya); km.castShadow = true;
    e.kapi.add(km); e.kapi.position.set(x - w / 2, 0, girisZ); grup.add(e.kapi);
  }

  // 4) Detaylı oyuncak kamyon & araba (kamyonun üstüne merdivenle çıkılır, kasada saklanacak sandıklar var!)
  function aracKur(B, tur, x, z, renk) {
    yapilar.arac.push([tur, x, z, renk]);
    const kamyon = tur === "kamyon";
    const w = kamyon ? 4.0 : 2.8, d = kamyon ? 8.2 : 5.2, h = kamyon ? 2.6 : 1.3;
    ekleEngel(x, z, w, d, h);
    kutu(B.boya, renk, x, h / 2 + 0.18, z, w, h - 0.36, d, 0.14);
    const kabinH = kamyon ? 1.45 : 0.92;
    kutu(B.boya, kamyon ? 0x3b6e8c : renk, x, h + kabinH / 2, z - d * 0.28, w * 0.9, kabinH, d * 0.38, 0.14);
    kutu(B.cam, 0x8be2ff, x, h + kabinH * 0.52, z - d * 0.47, w * 0.78, kabinH * 0.62, 0.1, 0.03);
    kutu(B.celik, 0, x, 0.55, z - d * 0.51, w + 0.1, 0.26, 0.22, 0.05);
    for (const s of [-1, 1]) {
      B.parlak.push(p(kure(14), 0xfff5b8, x + s * w * 0.34, 0.95, z - d * 0.51, 0, 0, 0, 0.22));
      for (const t of [-1, 1]) {
        B.plastik.push(p(sil(24), 0x24222c, x + s * (w / 2 + 0.02), 0.52, z + t * d * 0.32, 0, 0, PI / 2, 0.52, 0.34, 0.52));
        B.celik.push(p(sil(20), 0, x + s * (w / 2 + 0.1), 0.52, z + t * d * 0.32, 0, 0, PI / 2, 0.28, 0.24, 0.28));
      }
    }
    if (kamyon) {
      // Kasa yan korkulukları + kasada saklanılacak 2 ahşap sandık + arka merdiven!
      for (const s of [-1, 1]) {
        kutu(B.plastik, 0x7a4e2a, x + s * (w / 2 - 0.12), h + 0.48, z + d * 0.14, 0.18, 0.92, d * 0.54, 0.04);
        ekleEngel(x + s * (w / 2 - 0.12), z + d * 0.14, 0.2, d * 0.54, h + 0.94, h);
      }
      kutu(B.plastik, 0xb87e42, x - 0.7, h + 0.6, z + 0.8, 1.3, 1.2, 1.3, 0.05);
      ekleEngel(x - 0.7, z + 0.8, 1.3, 1.3, h + 1.2, h);
      const mz = z + d / 2 + 0.18;
      for (const sx of [-0.45, 0.45]) kutu(B.celik, 0, x + sx, h / 2, mz, 0.1, h, 0.1, 0.02);
      for (let y = 0.35; y < h; y += 0.34) kutu(B.celik, 0, x, y, mz, 0.96, 0.08, 0.1, 0.02);
      merdivenler.push({ x, z: mz + 0.35, h, inX: x, inZ: z + d / 2 - 0.8 });
    }
  }

  // 5) Ahşap gözetleme kulesi / ağaç ev (merdivenle çıkılır, üstünde korkuluk + sandık + çatı!)
  function kuleKur(B, x, z, h = 3.2) {
    yapilar.kule.push([x, z, h]);
    const w = 4.4, d = 4.4;
    for (const sx of [-1.85, 1.85]) for (const sz of [-1.85, 1.85]) {
      B.plastik.push(p(sil(18), 0x7c4e28, x + sx, (h + 2.4) / 2, z + sz, 0, 0, 0, 0.18, h + 2.4, 0.18));
      ekleEngel(x + sx, z + sz, 0.45, 0.45, h);
    }
    // Platform döşemesi
    kutu(B.plastik, 0xb8844c, x, h - 0.1, z, w, 0.22, d, 0.05);
    ekleEngel(x, z, w, d, h, h - 0.25, { ustZemin: true });
    // Korkuluklar (3 kenarda, eğilince tamamen gizlenilir) + üstte 1 sandık + piramit çatı
    const pH = 1.05;
    kutu(B.plastik, 0x8a562a, x, h + pH / 2, z - d / 2 + 0.12, w, pH, 0.22, 0.04);
    ekleEngel(x, z - d / 2 + 0.12, w, 0.22, h + pH, h);
    for (const s of [-1, 1]) {
      kutu(B.plastik, 0x8a562a, x + s * (w / 2 - 0.12), h + pH / 2, z, 0.22, pH, d, 0.04);
      ekleEngel(x + s * (w / 2 - 0.12), z, 0.22, d, h + pH, h);
    }
    kutu(B.plastik, 0xc98f4d, x - 0.9, h + 0.62, z - 0.8, 1.25, 1.24, 1.2, 0.05);
    ekleEngel(x - 0.9, z - 0.8, 1.25, 1.2, h + 1.24, h);
    B.boya.push(p(koni(4), R.kirmizi, x, h + 3.25, z, 0, PI / 4, 0, 3.6, 1.8, 3.6));
    // Ön merdiven
    const mz = z + d / 2 + 0.18;
    for (const sx of [-0.45, 0.45]) kutu(B.plastik, 0x5c3e26, x + sx, h / 2, mz, 0.12, h, 0.12, 0.02);
    for (let y = 0.35; y < h; y += 0.34) kutu(B.plastik, 0xd4ad76, x, y, mz, 0.96, 0.09, 0.12, 0.02);
    merdivenler.push({ x, z: mz + 0.35, h, inX: x, inZ: z + d / 2 - 0.85 });
  }

  // 6) İçi açık kamp çadırı (içine yürüyüp eğilerek saklan!)
  function cadirKur(B, x, z, renk) {
    yapilar.cadir.push([x, z, renk]);
    const w = 3.4, d = 3.6, h = 2.4;
    kutu(B.plastik, 0xdcc59b, x, 0.05, z, w - 0.2, 0.1, d - 0.2, 0.02);
    for (const s of [-1, 1]) {
      B.plastik.push(p(yKutu(0.18, 2.75, d, 0.04), renk, x + s * 0.92, 1.2, z, 0, 0, s * 0.62));
      ekleEngel(x + s * 1.45, z, 0.35, d, h);
    }
    kutu(B.plastik, renk, x, 1.15, z - d / 2 + 0.1, w * 0.85, 2.3, 0.18, 0.04);
    ekleEngel(x, z - d / 2 + 0.1, w * 0.85, 0.2, h);
  }

  // 7) Dere yatağı + park arazi + çok detaylı çevre (köprü, su, çeşme, pazar, orman, çalılar, lambalar, tepeler, bulutlar)
  function arazi(x, z) {
    return -4.6 * sinirla((12 - Math.abs(z - 22)) / 7, 0, 1);
  }

  function parkKur(B) {
    const geo = new THREE.PlaneGeometry(340, 340, 160, 160);
    geo.rotateX(-PI / 2);
    const konum = geo.attributes.position, renkler = [], renk = new THREE.Color();
    const yesil = new THREE.Color(0x667352), soluk = new THREE.Color(0x8c8965);
    for (let i = 0; i < konum.count; i++) {
      const x = konum.getX(i), z = konum.getZ(i), y = arazi(x, z);
      konum.setY(i, y);
      const meydan = Math.hypot(x, z + 10) < 12;
      const yol = Math.abs(x) < 3.6 || Math.abs(z + 10) < 3.0 || Math.abs(z - 42) < 2.6;
      const dalga = .5 + .5 * Math.cos(x*.09 + Math.sin(z*.047)*2.1) * Math.sin(z*.15+x*.028);
      if (y < -1.2 || meydan || yol) renk.set(y < -3.1 ? 0x786952 : y < -1.2 ? 0x8f795e : meydan ? 0xb5a88e : 0xa59474);
      else renk.copy(yesil).lerp(soluk,dalga);
      renk.multiplyScalar(.89 + .15 * Math.cos(x*.26 + Math.sin(z*.32)));
      renk.toArray(renkler, renkler.length);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(renkler, 3));
    geo.computeVertexNormals();
    const yer = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }));
    O.cevre.kaplama.uygula(yer.material, "cim");
    yer.receiveShadow = true; grup.add(yer);

    // Dere yatağında parlayan saydam su şeridi (sığ dere — içinden/altından geçilebilir!)
    suYuzey = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 10.5),
      new THREE.MeshPhysicalMaterial({
        color:0x456565, roughness:.32, metalness:.13, transparent:true, opacity:.79,
        clearcoat:.4, clearcoatRoughness:.46, bumpScale:.072,
        bumpMap: O.dokuYap(256,256,(c,w,h)=>{
          const r=dekorRast(8165);
          c.fillStyle="#818181"; c.fillRect(0,0,w,h);
          for (let i=0;i<189;i++) {
            const x=r()*w,y=r()*h,b=3+r()*30;
            c.strokeStyle=i%2?"rgba(193,193,193,.21)":"rgba(37,37,37,.22)";
            c.lineWidth=.5+r()*1.2; c.beginPath(); c.moveTo(x,y);
            c.bezierCurveTo(x+b*.4,y+2,x+b*.7,y-2,x+b,y+.2); c.stroke();
          }
        },5,1)
      })
    );
    suYuzey.rotation.x = -PI / 2; suYuzey.position.set(0, -4.18, 22); grup.add(suYuzey);

    // Dere kıyısında sazlıklar, kayalar ve köprü altı gizli sandıklar
    for (let x = -54; x <= 54; x += 9) {
      if (Math.abs(x) < 5) continue;
      const dz = x % 2 ? 15.5 : 28.5;
      B.plastik.push(p(O.cevre.tasGeo, 0x8b929e, x, arazi(x, dz) + 0.35, dz, 0, 0, 0, 0.9, 0.55, 0.75));
      for (let k = -1; k <= 1; k++) B.plastik.push(p(sil(10), 0x4b8f42, x + k * 0.25, arazi(x, dz) + 0.85, dz + 0.5, 0, 0, k * 0.15, 0.05, 1.4, 0.05));
    }
    // Köprü altı gizli saklanma sandıkları
    for (const [sx, sz] of [[-2.1, 18.5], [2.1, 25.5]]) {
      const sy = arazi(sx, sz);
      kutu(B.plastik, 0x9c6b3b, sx, sy + 0.65, sz, 1.4, 1.3, 1.4, 0.06);
      ekleEngel(sx, sz, 1.4, 1.4, sy + 1.3, sy);
    }

    // Ahşap köprü (kalaslı, taş ayaklı, halatlı korkuluklu, fenerli)
    for (let z = 10; z <= 34; z += 0.5) kutu(B.plastik, z % 2 ? 0x9e7450 : 0xb58a5e, 0, -0.18, z, 6.2, 0.36, 0.48, 0.03);
    for (const x of [-3.05, 3.05]) {
      kutu(B.plastik, 0x6e4e34, x, 1.12, 22, 0.16, 0.16, 24.4, 0.03);
      kutu(B.plastik, 0x8a6544, x, 0.62, 22, 0.1, 0.1, 24, 0.02);
      for (let z = 10; z <= 34; z += 3) {
        const dip = arazi(x, z);
        kutu(B.plastik, 0x73695e, x, (1.2 + dip) / 2, z, 0.28, 1.25 - dip, 0.28, 0.04);
        if (z === 10 || z === 22 || z === 34) {
          kutu(B.celik, 0, x, 1.55, z, 0.14, 0.55, 0.14, 0.02);
          B.parlak.push(p(kure(14), 0xffe485, x, 1.85, z, 0, 0, 0, 0.18));
        }
      }
    }

    // Meydan ortası süs çeşmesi (eğilip arkasına saklanılabilir!)
    B.plastik.push(
      p(sil(20), 0xc4cad6, 0, 0.42, -10, 0, 0, 0, 2.35, 0.84, 2.35),
      p(simit(2.25, 0.16, PI * 2, 22), 0xd8dde8, 0, 0.84, -10, PI / 2, 0, 0),
      p(sil(24), 0xb0b8c8, 0, 1.35, -10, 0, 0, 0, 0.45, 1.9, 0.45),
      p(sil(24), 0xd8dde8, 0, 2.15, -10, 0, 0, 0, 1.05, 0.22, 1.05)
    );
    B.cam.push(p(sil(18), 0x52d4ff, 0, 0.72, -10, 0, 0, 0, 2.05, 0.12, 2.05));
    ekleEngel(0, -10, 4.4, 4.4, 0.9);

    // Sokak lambaları & park bankları (meydan ve yollar boyunca)
    for (const [lx, lz] of [[-6, -4], [6, -4], [-6, -16], [6, -16], [-18, -10], [18, -10], [-7, 42], [7, 42]]) {
      B.celik.push(p(sil(14), 0, lx, 2.3, lz, 0, 0, 0, 0.09, 4.6, 0.09), p(sil(18), 0, lx, 0.22, lz, 0, 0, 0, 0.24, 0.44, 0.24));
      B.parlak.push(p(kure(18), 0xfff0a8, lx, 4.72, lz, 0, 0, 0, 0.26));
    }

    // Siper/sandık yardımcısı
    const siper = (x, z, w, d, h, renk) => { kutu(B.plastik, renk, x, h / 2, z, w, h, d, 0.06); ekleEngel(x, z, w, d, h); };

    // Batı Yük İstifi: ahşap sandıklar + üst üste istifler + renkli variller
    for (let i = 0; i < 12; i++) {
      const x = -52 + (i % 4) * 5.2, z = -38 + Math.floor(i / 4) * 7.2, h = 1.65 + (i % 3) * 0.6;
      ekleEngel(x, z, 3.4, 2.7, h);      // ortak ahşap sandık istifi (nesne.js)
      for (const dx of [-0.85, 0.85]) for (const dz of [-0.66, 0.66]) O.N.sandikL(B.plastik, x + dx, 0, z + dz, 1.3, (i + dx + dz) * 0.07);
      if (h > 2.2) O.N.sandikL(B.plastik, x - 0.3, 1.3, z, Math.min(1.3, h - 1.3), 0.25, 0x7a5d3e);
      if (i % 2 === 0) O.N.varilL(B.plastik, x + 2.2, 0, z, [0x7a2b22, 0x2f4f7a, 0x3d5a35][i % 3], 1.3);
    }

    // Doğu Renkli Pazar Meydanı: çizgili tenteli tezgâhlar, meyve-sebze kasaları (arkasına eğilerek saklan!)
    for (let i = 0; i < 6; i++) {
      const x = 28 + (i % 3) * 9.2, z = -18 - Math.floor(i / 3) * 13;
      siper(x, z, 5.0, 2.0, 1.25, 0xa87648);
      for (const dx of [-2.35, 2.35]) kutu(B.plastik, 0x5c422c, x + dx, 2.15, z, 0.15, 2.4, 0.15, 0.02);
      for (let j = 0; j < 7; j++) kutu(B.boya, j % 2 ? 0xfff2d2 : [R.kirmizi, R.turkuaz, R.mavi][i % 3], x + (j - 3) * 0.78, 3.35, z, 0.79, 0.18, 3.6, 0.04);
      for (let j = 0; j < 6; j++) B.boya.push(p(kure(18), [R.kirmizi, R.turuncu, R.yesil, R.sari][(i + j) % 4], x - 1.7 + j * 0.68, 1.48, z, 0, 0, 0, 0.3));
    }

    // Ormanlık alan: katmanlı gür ağaçlar + çamlar + EĞİLEREK SAKLANILABİLEN YOĞUN ÇALI ÖBEKLERİ + çiçekler!
    for (let i = 0; i < 44; i++) {
      const a = i * 2.39996, r = 38 + (i % 5) * 4.2, x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (Math.abs(z - 22) < 13 || (x < -28 && z < -16) || (x > 20 && z < -10)) continue;
      const camMi = i % 3 === 0;
      ekleEngel(x, z, camMi ? 0.75 : 0.85, camMi ? 0.75 : 0.85, camMi ? 2.4 : 3);
      O.cevre.agacL(B.doga, x, z, camMi ? 1.63 : 1.55, camMi ? "cam" : "yaprak");
    }
    // Eğilip içine/arkasına saklanabileceğin 28 adet büyük çalı öbeği (çarpışmasız — içine girip eğilebilirsin!)
    for (let i = 0; i < 28; i++) {
      const a = i * 2.15 + 0.4, r = 11 + (i % 6) * 8.2, bx = Math.sin(a) * r, bz = Math.cos(a) * r;
      if (Math.abs(bz - 22) < 12 || Math.abs(bx) < 4.5) continue;
      calilar.push([bx, bz]);
      O.cevre.caliL(B.doga, bx - 0.54, bz, 2.05);
      O.cevre.caliL(B.doga, bx + 0.57, bz - 0.24, 1.84);
    }

    // Güney piknik alanı: piknik masaları + kamp çadırları
    for (const x of [-20, -12, 12, 20]) {
      const z = 46;
      siper(x, z, 3.4, 1.3, 1.05, 0x9c6a42);
      for (const dz of [-1.25, 1.25]) kutu(B.plastik, 0xb07c4e, x, 0.52, z + dz, 3.6, 0.18, 0.55, 0.03);
    }
    cadirKur(B, -28, 46, 0x6b6a3e);
    cadirKur(B, 28, 46, 0x2f5d7a);
    cadirKur(B, -24, -44, 0x8a4a2a);      // kamp çadırları: haki, lacivert, kiremit

    // Park çevresi taş duvar, köşe kuleleri ve vadinin sırtları.
    for (const a of [0,PI/2,PI,-PI/2]) sirtlar(THREE,grup,[
      { z:-146,en:310,tepe:36,renk:0x8d9e96,faz:a*.42,aci:a },
      { z:-94,en:191,tepe:23,renk:0x697e6c,faz:1.2+a*.58,aci:a }
    ], 1774+Math.round(a*58));
    const duvar = [];
    for (const s of [-1, 1]) {
      kutu(duvar, 0x8a857b, 0, 1.1, s * 66, 134, 2.2, 0.85, 0.08);      // taş park duvarı
      kutu(duvar, 0xa39d90, 0, 2.3, s * 66, 134, 0.25, 1.05, 0.05);
      kutu(duvar, 0x8a857b, s * 66, 1.1, 0, 0.85, 2.2, 134, 0.08);
      kutu(duvar, 0xa39d90, s * 66, 2.3, 0, 1.05, 0.25, 134, 0.05);
    }
    for (const sx of [-66, 66]) for (const sz of [-66, 66]) {
      B.plastik.push(p(sil(24), 0x8a857b, sx, 3.4, sz, 0, 0, 0, 2.4, 6.8, 2.4));
      B.boya.push(p(koni(24), 0x4a4f55, sx, 8.2, sz, 0, 0, 0, 3.0, 3.2, 3.0));      // arduvaz çatı
    }
    const tasDuvar = new THREE.Mesh(birlestir(duvar,true),dekorMalzeme(O,"tas",.05));
    tasDuvar.receiveShadow = true; grup.add(tasDuvar);
    // Dönen uzak yel değirmeni
    const dx = -76, dz = -44;
    B.plastik.push(p(sil(22), 0xfff0d2, dx, 5.5, dz, 0, 0, 0, 2.4, 11, 2.4));
    B.boya.push(p(koni(22), 0x5a3a2e, dx, 12.6, dz, 0, 0, 0, 2.8, 3.4, 2.8));
    degirmen = new THREE.Mesh(birlestir([
      p(kure(18), 0x855226, 0, 0, 0, 0, 0, 0, 0.6),
      ...[0, 1, 2, 3].map(i => p(yKutu(0.95, 5.8, 0.16, 0.04), R.beyaz, Math.sin(i * PI / 2) * 2.9, Math.cos(i * PI / 2) * 2.9, 0, 0, 0, -i * PI / 2))
    ]), mPlastik);
    degirmen.position.set(dx + 2.5, 9.6, dz + 0.5); degirmen.rotation.y = PI / 2; grup.add(degirmen);


  }

  const kutuGc = {};      // ince süs parçaları için hafif (yuvarlatmasız) kutu geometrisi önbelleği
  const kutuG = (w, h, d) => { const a = w.toFixed(3) + "|" + h.toFixed(3) + "|" + d.toFixed(3); return kutuGc[a] || (kutuGc[a] = new THREE.BoxGeometry(w, h, d)); };
  const kutuH = (l, renk, x, y, z, w, h, d) => l.push(p(kutuG(w, h, d), renk, x, y, z));
  // ---------------- GERÇEKÇİ DETAY KATMANI (evler, konteynerler, araçlar, kuleler, çadırlar ve çevre için ek ayrıntı) ----------------
  const rnd = (() => { let t = 20261210; return () => ((t = (t * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const koyult = (renk, k) => new THREE.Color(renk).multiplyScalar(k).getHex();
  const YESIL = [0x536645, 0x667b4e, 0x718054, 0x4f6347, 0x859064];
  const CICEK = [R.kirmizi, R.sari, R.pembe, R.mor, R.turuncu, R.beyaz];

  function evDetay(B, [x, z, w, d, h, duvarRenk, catiRenk]) {
    const kapiEn = 2.0, onSolW = (w - kapiEn) / 2, girisZ = z + d / 2, koyu = koyult(duvarRenk, 0.84), tas = 0xd8cdb8, krem = 0xf3ead8, cokme = 0x9a9486;
    // köşe taşları (dönüşümlü uzun/kısa) + duvar kaplama çizgileri + taş kaide
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let j = 0, y = 0.3; y < h - 0.2; j++, y += 0.62) kutuH(B.plastik, tas, x + sx * (w / 2), y, z + sz * (d / 2), j % 2 ? 0.54 : 0.38, 0.28, j % 2 ? 0.38 : 0.54, 0.03);
    for (let y = 0.7; y < h - 0.35; y += 0.42) {
      kutuH(B.plastik, koyu, x, y, z - d / 2 - 0.012, w - 0.5, 0.035, 0.03, 0.01);
      if (y < 1.2 || y > 2.5) for (const s of [-1, 1]) {
        kutuH(B.plastik, koyu, x + s * (w / 2 + 0.012), y, z, 0.03, 0.035, d - 0.5, 0.01);
        kutuH(B.plastik, koyu, x + s * (kapiEn / 2 + onSolW / 2), y, girisZ + 0.012, onSolW - 0.4, 0.035, 0.03, 0.01);
      }
    }
    kutuH(B.plastik, cokme, x, 0.22, z - d / 2 - 0.03, w + 0.1, 0.44, 0.1, 0.02);
    for (const s of [-1, 1]) {
      kutuH(B.plastik, cokme, x + s * (w / 2 + 0.03), 0.22, z, 0.1, 0.44, d + 0.1, 0.02);
      kutuH(B.plastik, cokme, x + s * (kapiEn / 2 + onSolW / 2), 0.22, girisZ + 0.03, onSolW + 0.1, 0.44, 0.1, 0.02);
      // pencere lentoları, kepenkler (panjur çıtalı), yan pencere denizliği + içeride perdeler ve korniş
      const ox = x + s * (kapiEn / 2 + onSolW / 2), pw = Math.min(1.06, onSolW - 0.5);
      kutuH(B.plastik, krem, ox, 2.46, girisZ + 0.1, pw + 0.4, 0.1, 0.14, 0.02);
      for (const t of [-1, 1]) {
        kutuH(B.boya, catiRenk, ox + t * (pw / 2 + 0.2), 1.85, girisZ + 0.1, 0.2, 1.15, 0.05, 0.02);
        for (let k = 0; k < 5; k++) kutuH(B.boya, koyult(catiRenk, 0.8), ox + t * (pw / 2 + 0.2), 1.45 + k * 0.2, girisZ + 0.135, 0.17, 0.03, 0.03, 0.01);
        kutuH(B.plastik, [R.pembe, 0xffd9a0, R.turkuaz, R.mor][(s > 0 ? 2 : 0) + (t > 0 ? 1 : 0)], x + s * (w / 2 - 0.36), 1.95, z + t * 0.6, 0.05, 1.55, 0.32, 0.02);
      }
      kutuH(B.plastik, krem, x + s * (w / 2 + 0.1), 2.5, z, 0.14, 0.1, 1.8, 0.02);
      kutuH(B.plastik, krem, x + s * (w / 2 + 0.1), 1.22, z, 0.2, 0.07, 1.8, 0.02);
      kutuH(B.celik, 0, x + s * (w / 2 - 0.33), 2.66, z, 0.04, 0.04, 1.8, 0.01);
      // kapı kasası + yağmur olukları + saksılı çiçekler
      kutuH(B.plastik, krem, x + s * (kapiEn / 2 + 0.08), 1.32, girisZ + 0.04, 0.16, 2.64, 0.36, 0.03);
      B.celik.push(p(sil(8), 0, x + s * (w / 2 + 0.2), h / 2 - 0.1, z - d / 2 + 0.2, 0, 0, 0, 0.05, h - 0.25, 0.05), p(kure(8), 0, x + s * (w / 2 + 0.2), 0.2, z - d / 2 + 0.2, 0, 0, 0, 0.08));
      kutuH(B.plastik, krem, x + s * (w / 2 + 0.05), h - 0.22, z, 0.12, 0.14, d + 0.1, 0.02);
      const px = x + s * 1.75, pz = girisZ + 0.5;
      B.plastik.push(p(sil(12), 0xb85c38, px, 0.3, pz, 0, 0, 0, 0.24, 0.5, 0.24), p(simit(0.24, 0.04, PI * 2, 12), 0xc96b45, px, 0.55, pz, PI / 2, 0, 0), p(kure(12), YESIL[(s + 3) % 5], px, 0.75, pz, 0, 0, 0, 0.34, 0.3, 0.34));
      for (let k = 0; k < 4; k++) B.plastik.push(p(kure(8), CICEK[(k + (s > 0 ? 2 : 0)) % 6], px + Math.sin(k * 1.7) * 0.22, 0.88 + (k % 2) * 0.08, pz + Math.cos(k * 1.7) * 0.22, 0, 0, 0, 0.09));
    }
    kutuH(B.plastik, krem, x, h - 0.22, girisZ + 0.05, w + 0.1, 0.14, 0.12, 0.02);
    kutuH(B.plastik, krem, x, h - 0.22, z - d / 2 - 0.05, w + 0.1, 0.14, 0.12, 0.02);
    // ev numarası plakası
    kutuH(B.plastik, 0x2b2b30, x - 1.3, 2.05, girisZ + 0.07, 0.32, 0.24, 0.04, 0.01);
    kutuH(B.plastik, R.beyaz, x - 1.36, 2.05, girisZ + 0.1, 0.05, 0.14, 0.02, 0.005);
    kutuH(B.plastik, R.beyaz, x - 1.23, 2.05, girisZ + 0.1, 0.05, 0.14, 0.02, 0.005);
    // arka duvarda sarmaşık
    for (let k = 0; k < 16; k++) B.plastik.push(p(kure(6), YESIL[k % 5], x - w * 0.34 + rnd() * 1.4, 0.5 + rnd() * 2.2, z - d / 2 - 0.05, 0, 0, 0, 0.13 + rnd() * 0.1, 0.12, 0.08));
    // çatı terası: tahta çıtalar, uydu çanağı + anten, baca çömlekleri
    const py = h + 0.19;
    for (let k = -3; k <= 3; k++) kutuH(B.plastik, koyult(catiRenk, 0.78), x + k * (w / 8), py + 0.005, z, 0.03, 0.012, d - 0.4, 0.004);
    B.celik.push(
      p(sil(8), 0, x + w * 0.3, py + 0.8, z + d * 0.18, 0, 0, 0, 0.03, 1.6, 0.03),
      p(kure(14), 0, x + w * 0.3, py + 1.6, z + d * 0.18, -0.5, 0, 0, 0.36, 0.36, 0.1),
      p(sil(6), 0, x + w * 0.3, py + 1.0, z + d * 0.18, 0, 0, 0.9, 0.012, 0.7, 0.012)
    );
    B.plastik.push(p(sil(10), 0x8a4a38, x - w * 0.28 - 0.25, py + 2.18, z - d * 0.25, 0, 0, 0, 0.14, 0.34, 0.14), p(sil(10), 0x8a4a38, x - w * 0.28 + 0.25, py + 2.18, z - d * 0.25, 0, 0, 0, 0.14, 0.34, 0.14));
    // iç mekân: tablolar, duvar saati, zemin kalas çizgileri, masa üstü çaydanlık-fincan-vazo
    const iz = z - d / 2 + 0.3;
    kutuH(B.plastik, 0x5c4332, x - 1.5, 2.0, iz, 1.0, 0.76, 0.06, 0.02); kutuH(B.plastik, 0x8bd0ff, x - 1.5, 2.0, iz + 0.035, 0.84, 0.6, 0.02, 0.01);
    B.plastik.push(p(kure(10), R.sari, x - 1.3, 2.1, iz + 0.05, 0, 0, 0, 0.09, 0.09, 0.02), p(kure(10), 0x6fbf55, x - 1.55, 1.8, iz + 0.05, 0, 0, 0, 0.32, 0.16, 0.02));
    kutuH(B.plastik, 0x5c4332, x + 1.4, 2.0, iz, 0.8, 0.9, 0.06, 0.02); kutuH(B.plastik, 0xffe0b0, x + 1.4, 2.0, iz + 0.035, 0.66, 0.76, 0.02, 0.01);
    B.plastik.push(p(kure(10), R.kirmizi, x + 1.4, 2.0, iz + 0.05, 0, 0, 0, 0.18, 0.18, 0.02));
    B.plastik.push(p(sil(18), 0x5c4332, x + 0.3, 2.55, iz, PI / 2, 0, 0, 0.32, 0.06, 0.32), p(sil(18), R.beyaz, x + 0.3, 2.55, iz + 0.035, PI / 2, 0, 0, 0.27, 0.02, 0.27));
    kutuH(B.plastik, 0x222222, x + 0.3, 2.6, iz + 0.055, 0.025, 0.15, 0.015, 0.005); kutuH(B.plastik, 0x222222, x + 0.37, 2.55, iz + 0.055, 0.12, 0.025, 0.015, 0.005);
    for (let k = -6; k <= 6; k++) kutuH(B.plastik, 0x94683c, x + k * (w - 0.5) / 12, 0.122, z, 0.025, 0.012, d - 0.4, 0.004);
    const tx = x + w * 0.24, tz = z - d * 0.18;
    B.plastik.push(
      p(kure(12), R.beyaz, tx - 0.35, 1.13, tz, 0, 0, 0, 0.15, 0.12, 0.15), p(kure(8), R.beyaz, tx - 0.35, 1.26, tz, 0, 0, 0, 0.05),
      p(koni(8), R.beyaz, tx - 0.17, 1.16, tz, 0, 0, -1.2, 0.04, 0.14, 0.04),
      p(sil(10), R.turkuaz, tx + 0.15, 1.04, tz + 0.25, 0, 0, 0, 0.06, 0.1, 0.06), p(sil(10), R.turkuaz, tx + 0.3, 1.04, tz - 0.1, 0, 0, 0, 0.06, 0.1, 0.06),
      p(sil(10), 0x4a79c9, tx + 0.55, 1.16, tz, 0, 0, 0, 0.1, 0.34, 0.1)
    );
    for (let k = 0; k < 4; k++) B.plastik.push(p(kure(8), CICEK[k], tx + 0.55 + Math.sin(k * 1.6) * 0.07, 1.4 + (k % 2) * 0.05, tz + Math.cos(k * 1.6) * 0.07, 0, 0, 0, 0.07));
  }

  function konteynerDetay(B, [x, z, w, d, h, renk]) {
    const koyu = koyult(renk, 0.72);
    for (let xx = -w / 2 + 0.3; xx < w / 2 - 0.2; xx += 0.34) kutuH(B.boya, renk, x + xx, h / 2, z - d / 2 - 0.05, 0.14, h - 0.5, 0.1, 0.03);
    for (const s of [-1, 1]) {
      kutuH(B.boya, koyu, x + s * (w / 2 + 0.06), h - 0.3, z, 0.1, 0.12, d - 0.5, 0.02);
      kutuH(B.boya, koyu, x + s * (w / 2 + 0.06), 0.4, z, 0.1, 0.12, d - 0.5, 0.02);
      for (let k = 0; k < 8; k++) kutuH(B.plastik, R.beyaz, x + s * (w / 2 + 0.125), h * 0.66, z - 1.1 + k * 0.3, 0.02, 0.2 + (k % 3) * 0.05, 0.12, 0.005);
      kutuH(B.plastik, R.kirmizi, x + s * (w / 2 + 0.125), h * 0.66, z + 1.55, 0.02, 0.32, 0.32, 0.01);
      kutuH(B.plastik, 0x1a1a20, x + s * (w / 2 + 0.125), h * 0.36, z - d * 0.3, 0.02, 0.2, 0.7, 0.01);
      for (let k = 0; k < 4; k++) kutuH(B.plastik, 0x3a3a44, x + s * (w / 2 + 0.135), h * 0.32 + k * 0.05, z - d * 0.3, 0.015, 0.012, 0.64, 0.004);
      for (const t of [-1, 1]) kutuH(B.plastik, 0x15151a, x + s * (w / 2 + 0.125), 0.2, z + t * 1.2, 0.02, 0.14, 0.5, 0.01);
      for (let k = 0; k < 6; k++) kutuH(B.plastik, 0x9a5230, x + s * (w / 2 + 0.125), 0.5 + rnd() * (h - 1), z - d / 2 + 0.6 + rnd() * (d - 1.2), 0.012, 0.1 + rnd() * 0.4, 0.15 + rnd() * 0.35, 0.004);
    }
    // yan tarafta paleti, oluklu kutular ve bant — içinde saklanılabilir yığın
    const bx = x - w / 2 - 1.3, bz = z + d * 0.28;
    for (let k = -2; k <= 2; k++) kutuH(B.plastik, 0xb8844c, bx + k * 0.24, 0.16, bz, 0.18, 0.03, 1.2, 0.005);
    for (let k = -1; k <= 1; k++) kutuH(B.plastik, 0x7a4e2a, bx + k * 0.5, 0.07, bz, 0.12, 0.13, 1.2, 0.02);
    kutuH(B.plastik, 0xc9a46c, bx - 0.12, 0.62, bz, 0.95, 0.85, 0.95, 0.03);
    kutuH(B.plastik, 0xe8d9a8, bx - 0.12, 1.05, bz, 0.12, 0.02, 0.95, 0.004);
    kutuH(B.plastik, 0xd4b27a, bx + 0.28, 1.28, bz - 0.1, 0.55, 0.45, 0.55, 0.03);
    kutuH(B.plastik, R.kirmizi, bx - 0.12, 0.62, bz + 0.48, 0.3, 0.2, 0.02, 0.005);
    ekleEngel(bx, bz, 1.25, 1.25, 1.5);
  }

  function aracDetay(B, [tur, x, z, renk]) {
    const kamyon = tur === "kamyon", w = kamyon ? 4.0 : 2.8, d = kamyon ? 8.2 : 5.2, h = kamyon ? 2.6 : 1.3, kabinH = kamyon ? 1.45 : 0.92, fz = z - d * 0.51, bz = z + d / 2;
    kutuH(B.plastik, 0x1a1a20, x, 0.98, fz - 0.02, w * 0.36, 0.4, 0.08, 0.02);
    for (let k = 0; k < 4; k++) kutuH(B.celik, 0, x, 0.84 + k * 0.1, fz - 0.07, w * 0.33, 0.035, 0.03, 0.01);
    kutuH(B.plastik, R.beyaz, x, 0.5, fz - 0.14, 0.7, 0.22, 0.04, 0.01); kutuH(B.plastik, 0x2c3e8a, x - 0.31, 0.5, fz - 0.165, 0.07, 0.22, 0.015, 0.003);
    for (let k = 0; k < 5; k++) kutuH(B.plastik, 0x222222, x - 0.2 + k * 0.1, 0.5, fz - 0.165, 0.045, 0.12, 0.012, 0.003);
    for (const s of [-1, 1]) {
      const mx = x + s * (w * 0.45 + 0.2), my = h + kabinH * 0.62, mz = z - d * 0.42;
      kutuH(B.celik, 0, mx - s * 0.12, my, mz, 0.24, 0.04, 0.04, 0.01);
      kutuH(B.boya, 0x1a1a20, mx + s * 0.05, my, mz, 0.1, 0.34, 0.2, 0.03); kutuH(B.cam, 0x9de6ff, mx + s * 0.11, my, mz, 0.02, 0.28, 0.15, 0.005);
      for (const dz of [0.09, -0.1]) kutuH(B.plastik, 0x15151a, x + s * (w * 0.45 + 0.01), h + kabinH * 0.45, z - d * 0.28 + d * dz, 0.02, kabinH * 0.8, 0.03, 0.005);
      kutuH(B.celik, 0, x + s * (w * 0.45 + 0.03), h + kabinH * 0.4, z - d * 0.28 + d * 0.06, 0.04, 0.04, 0.2, 0.01);
      for (const t of [-1, 1]) {
        const wx = x + s * (w / 2 + 0.2), wz = z + t * d * 0.32;
        for (let k = 0; k < 6; k++) B.celik.push(p(kure(6), 0, wx, 0.52 + Math.sin(k * 1.047) * 0.17, wz + Math.cos(k * 1.047) * 0.17, 0, 0, 0, 0.032));
        B.plastik.push(p(simit(0.56, 0.07, PI, 18), 0x1a1a20, x + s * (w / 2), 0.52, wz, 0, PI / 2, 0));
      }
      B.parlak.push(p(kutuG(0.34, 0.2, 0.06, 0.02), 0xff3040, x + s * w * 0.36, 0.95, bz + 0.03));
    }
    if (kamyon) {
      B.celik.push(p(sil(10), 0, x + w * 0.4, h + 1.3, z - d * 0.1, 0, 0, 0, 0.09, 1.6, 0.09), p(sil(10), 0, x + w * 0.4, h + 2.12, z - d * 0.1, 0, 0, 0, 0.12, 0.08, 0.12));
      B.parlak.push(p(kure(10), 0xffb020, x, h + kabinH + 0.14, z - d * 0.28, 0, 0, 0, 0.16, 0.12, 0.16));
    } else {
      kutuH(B.celik, 0, x, 0.5, bz + 0.05, w + 0.1, 0.22, 0.2, 0.05);
      B.celik.push(p(sil(10), 0, x + w * 0.28, 0.38, bz + 0.2, PI / 2, 0, 0, 0.07, 0.3, 0.07));
      kutuH(B.boya, koyult(renk, 0.78), x, h + 0.01, z - d * 0.1, w * 0.5, 0.025, d * 0.28, 0.01);
    }
  }

  function kuleDetay(B, [x, z, h]) {
    const len = Math.hypot(3.7, h - 0.5), ang = Math.atan2(3.7, h - 0.5);
    for (const sg of [-1, 1]) {
      B.plastik.push(
        p(kutuG(0.1, len, 0.1, 0.02), 0x6e4426, x, h / 2, z - 1.85, 0, 0, sg * ang),
        p(kutuG(0.1, len, 0.1, 0.02), 0x6e4426, x - 1.85, h / 2, z, sg * ang, 0, 0),
        p(kutuG(0.1, len, 0.1, 0.02), 0x6e4426, x + 1.85, h / 2, z, sg * ang, 0, 0)
      );
    }
    kutuH(B.plastik, 0x6e4426, x, h * 0.5, z - 1.85, 3.7, 0.12, 0.12, 0.02);
    for (const s of [-1, 1]) kutuH(B.plastik, 0x6e4426, x + s * 1.85, h * 0.5, z, 0.12, 0.12, 3.7, 0.02);
    B.plastik.push(p(sil(6), 0x5c3e26, x, h + 4.6, z, 0, 0, 0, 0.045, 1.8, 0.045));
    kutuH(B.boya, R.sari, x + 0.5, h + 5.2, z, 0.95, 0.55, 0.03, 0.02); kutuH(B.boya, R.kirmizi, x + 0.5, h + 5.2, z, 0.95, 0.12, 0.04, 0.01);
    for (const s of [-1, 1]) {
      B.parlak.push(p(kure(12), 0xffe485, x + s * 1.9, h + 1.6, z + 1.9, 0, 0, 0, 0.16));
      B.celik.push(p(sil(6), 0, x + s * 1.9, h + 1.95, z + 1.9, 0, 0, 0, 0.012, 0.7, 0.012));
    }
    const hx = x + 2.1, hz = z + 2.2 + 1.5;
    B.plastik.push(p(sil(14), 0xd9bf6a, hx, 0.45, hz, 0, 0, PI / 2, 0.45, 0.9, 0.45), p(simit(0.45, 0.02, PI * 2, 14), 0xa08040, hx - 0.25, 0.45, hz, 0, PI / 2, 0), p(simit(0.45, 0.02, PI * 2, 14), 0xa08040, hx + 0.25, 0.45, hz, 0, PI / 2, 0));
    ekleEngel(hx, hz, 1.0, 1.0, 0.9);
  }

  function cadirDetay(B, [x, z, renk]) {
    const d = 3.6;
    for (const s of [-1, 1]) {
      B.plastik.push(p(sil(8), 0x8a5a2a, x + s * 0.03, 1.3, z + d / 2 + 0.05, 0, 0, 0, 0.035, 2.6, 0.035));
      for (const t of [-1, 1]) B.plastik.push(p(sil(6), 0xb08a58, x + s * 2.35, 0.14, z + t * 2.0, 0, 0, s * 0.5, 0.03, 0.42, 0.03));
    }
    kutuH(B.plastik, 0xd24a4a, x - 0.4, 0.2, z, 0.7, 0.22, 1.9, 0.1); kutuH(B.plastik, 0xfff0d2, x - 0.4, 0.35, z - 0.75, 0.55, 0.12, 0.3, 0.05);
    B.plastik.push(p(sil(10), 0x3b404d, x + 0.7, 0.14, z - 0.6, 0, 0, 0, 0.1, 0.2, 0.1)); B.parlak.push(p(kure(10), 0xffd58a, x + 0.7, 0.34, z - 0.6, 0, 0, 0, 0.13));
    const cx = x, cz = z + d / 2 + 2.3;
    for (let k = 0; k < 9; k++) B.plastik.push(p(O.cevre.tasGeo, k % 2 ? 0x8b929e : 0x6f7682, cx + Math.sin(k * 0.7854 * 1.1) * 0.62, 0.1, cz + Math.cos(k * 0.7854 * 1.1) * 0.62, 0, 0, 0, 0.16, 0.12, 0.16));
    for (let k = 0; k < 3; k++) B.plastik.push(p(sil(8), 0x6b4428, cx, 0.2, cz, 0, k * 1.05, PI / 2, 0.09, 0.95, 0.09));
    B.parlak.push(p(koni(6), 0xff8a2a, cx, 0.5, cz, 0, 0, 0, 0.24, 0.62, 0.24), p(koni(6), 0xffd23f, cx + 0.05, 0.45, cz, 0, 0, 0, 0.14, 0.42, 0.14));
    for (const s of [-1, 1]) B.plastik.push(p(sil(10), 0x9a6a3a, cx + s * 1.2, 0.2, cz + 0.4, PI / 2, 0, 0, 0.17, 0.9, 0.17));
  }

  function masaDetay(B, x, z) {
    for (let k = -3; k <= 3; k++) kutuH(B.plastik, k % 2 ? R.beyaz : R.kirmizi, x + k * 0.485, 1.065, z, 0.485, 0.02, 1.34, 0.003);
    kutuH(B.plastik, 0x9c6a3c, x - 0.9, 1.27, z - 0.1, 0.55, 0.34, 0.4, 0.04); B.plastik.push(p(simit(0.2, 0.025, PI, 10), 0x7a4e2a, x - 0.9, 1.42, z - 0.1, 0, 0, 0));
    for (let k = 0; k < 3; k++) B.plastik.push(p(sil(14), R.beyaz, x + 0.1 + k * 0.5, 1.09, z + 0.2 - (k % 2) * 0.35, 0, 0, 0, 0.17, 0.025, 0.17), p(kure(8), [R.kirmizi, R.yesil, R.sari][k], x + 0.1 + k * 0.5, 1.17, z + 0.2 - (k % 2) * 0.35, 0, 0, 0, 0.09));
    B.plastik.push(p(sil(10), 0x3b9650, x + 1.1, 1.27, z - 0.1, 0, 0, 0, 0.07, 0.4, 0.07), p(sil(8), 0x2b2b30, x + 1.1, 1.5, z - 0.1, 0, 0, 0, 0.03, 0.08, 0.03));
  }

  function ortamDetay(B) {
    const yolMu = (x, z) => Math.abs(x) < 4.2 || Math.abs(z + 10) < 3.4 || Math.abs(z - 42) < 3.0 || Math.abs(z - 22) < 14 || Math.hypot(x, z + 10) < 13;
    // çim tutamları + yabani çiçekler
    for (let i = 0; i < 760; i++) {
      const x = (rnd() - 0.5) * 124, z = (rnd() - 0.5) * 124;
      if (yolMu(x, z)) continue;
      const s = 0.8 + rnd() * 0.9;
      for (let k = 0; k < 4; k++) B.kaba.push(p(koni(3), YESIL[(i + k) % 5], x + (k - 1.5) * 0.06 * s, 0.2 * s, z + (k % 2) * 0.07 * s, 0, k * 1.3, (k - 1.5) * 0.22, 0.05 * s, 0.4 * s + (k % 2) * 0.12, 0.05 * s));
      if (i % 5 === 0) B.kaba.push(p(sil(5), 0x4f9a3f, x, 0.2, z, 0, 0, 0, 0.012, 0.4, 0.012), p(kure(8), CICEK[i % 6], x, 0.44, z, 0, 0, 0, 0.08, 0.05, 0.08), p(kure(6), R.sari, x, 0.46, z, 0, 0, 0, 0.03));
    }
    // meydan kaldırım taşları (halka halka) + çeşme çevresi çiçek tarhı + çeşme fıskiyesi + bank kenarı
    for (let k = 0; k < 8; k++) {
      const r = 3.6 + k * 1.1, n = Math.floor(PI * 2 * r / 1.1);
      for (let j = 0; j < n; j++) {
        const a = (j + (k % 2) * 0.5) / n * PI * 2, c = [0xc9bfa8, 0xd9cfb6, 0xb8ae98, 0xe0d6bf][(j + k) % 4];
        B.kaba.push(p(kutuG(1.02, 0.06, 1.02, 0.03), c, Math.sin(a) * r, 0.03, -10 + Math.cos(a) * r, 0, a, 0));
      }
    }
    B.plastik.push(p(simit(2.85, 0.22, PI * 2, 32), 0x3f7f35, 0, 0.2, -10, PI / 2, 0, 0));
    for (let k = 0; k < 44; k++) { const a = k / 44 * PI * 2; B.plastik.push(p(kure(8), CICEK[k % 6], Math.sin(a) * (2.85 + Math.sin(k * 3) * 0.12), 0.44 + (k % 3) * 0.04, -10 + Math.cos(a) * (2.85 + Math.sin(k * 3) * 0.12), 0, 0, 0, 0.11)); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; B.plastik.push(p(kure(8), 0xd8dde8, Math.sin(a) * 2.25, 1.02, -10 + Math.cos(a) * 2.25, 0, 0, 0, 0.12)); }
    B.cam.push(p(kure(10), 0x9fe6ff, 0, 2.6, -10, 0, 0, 0, 0.2, 0.34, 0.2));
    for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; B.cam.push(p(kure(8), 0x9fe6ff, Math.sin(a) * 0.55, 2.35 - (k % 2) * 0.1, -10 + Math.cos(a) * 0.55, 0, 0, 0, 0.07, 0.12, 0.07), p(kure(8), 0x9fe6ff, Math.sin(a) * 0.95, 0.95, -10 + Math.cos(a) * 0.95, 0, 0, 0, 0.06, 0.1, 0.06)); }
    for (const [bxm, bzm] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const bx = bxm * 4.38, bz = -10 + bzm * 4.38 + (bzm > 0 ? 0 : 0), a = Math.atan2(-bx, -(bz + 10));
      const c = Math.cos(a), sn = Math.sin(a), pt = (lx, ly, lz) => [bx + lx * c + lz * sn, ly, bz - lx * sn + lz * c];
      B.plastik.push(
        p(kutuG(1.8, 0.08, 0.5, 0.02), 0xb87e42, ...pt(0, 0.52, 0), 0, a, 0),
        p(kutuG(1.8, 0.4, 0.07, 0.02), 0xa06a38, ...pt(0, 0.8, -0.24), 0, a, 0),
        p(kutuG(0.1, 0.5, 0.45, 0.02), 0x3b404d, ...pt(-0.78, 0.25, 0), 0, a, 0),
        p(kutuG(0.1, 0.5, 0.45, 0.02), 0x3b404d, ...pt(0.78, 0.25, 0), 0, a, 0)
      );
      ekleEngel(bx, bz, 1.5, 1.5, 0.55);
    }
    // sokak lambası başlıkları ve kaideleri
    for (const [lx, lz] of [[-6, -4], [6, -4], [-6, -16], [6, -16], [-18, -10], [18, -10], [-7, 42], [7, 42]]) {
      B.celik.push(p(koni(10), 0, lx, 5.05, lz, 0, 0, 0, 0.38, 0.32, 0.38), p(simit(0.26, 0.05, PI * 2, 12), 0, lx, 0.52, lz, PI / 2, 0, 0), p(simit(0.2, 0.04, PI * 2, 12), 0, lx, 4.35, lz, PI / 2, 0, 0));
      for (const s of [-1, 1]) B.celik.push(p(kutuG(0.04, 0.5, 0.04, 0.01), 0, lx + s * 0.22, 4.72, lz), p(kutuG(0.04, 0.5, 0.04, 0.01), 0, lx, 4.72, lz + s * 0.22));
    }
    // köprü korkuluk dikmeleri
    for (const sx of [-3.05, 3.05]) for (let k = 0; k < 16; k++) kutuH(B.plastik, 0x6e4e34, sx, 0.87, 10.75 + k * 1.5, 0.07, 0.5, 0.07, 0.015);
    // dere: nilüfer yaprakları + çiçek, kamışlar, kayalar, ördekler
    for (let i = 0; i < 24; i++) {
      const x = (rnd() - 0.5) * 110, z = 22 + (rnd() - 0.5) * 8.4;
      if (Math.abs(x) < 4.6) continue;
      B.plastik.push(p(sil(10), 0x637a51, x, -4.15, z, 0, 0, 0, 0.45, 0.03, 0.45));
      if (i % 3 === 0) B.plastik.push(p(kure(8), R.pembe, x, -4.08, z, 0, 0, 0, 0.1, 0.07, 0.1));
    }
    for (let i = 0; i < 40; i++) {
      const x = (rnd() - 0.5) * 118, bank = i % 2 ? 1 : -1, z = 22 + bank * (5.1 + rnd() * 1.2), y = arazi(x, z);
      if (Math.abs(x) < 4.6) continue;
      B.plastik.push(p(sil(6), 0x6d7850, x, y + 0.9, z, 0, 0, (rnd() - 0.5) * 0.2, 0.025, 1.8, 0.025), p(sil(8), 0x6b4428, x, y + 1.7, z, 0, 0, 0, 0.07, 0.32, 0.07));
    }
    for (let i = 0; i < 6; i++) { const x = -45 + i * 18 + (i % 2) * 4; if (Math.abs(x) < 6) continue; B.plastik.push(p(O.cevre.tasGeo, 0x8b929e, x, -4.35, 20 + (i % 3) * 2, 0, 0, 0, 0.6, 0.4, 0.5)); }
    for (const [dx, dz, ya] of [[-14, 21, 0.4], [-11, 23.2, 0.2], [18, 22.5, 2.6], [32, 20.5, 1.2]]) {
      B.plastik.push(p(kure(10), R.beyaz, dx, -4.1, dz, 0, ya, 0, 0.32, 0.22, 0.46), p(kure(10), R.beyaz, dx + Math.sin(ya) * 0.34, -3.88, dz + Math.cos(ya) * 0.34, 0, 0, 0, 0.17), p(koni(6), R.turuncu, dx + Math.sin(ya) * 0.54, -3.88, dz + Math.cos(ya) * 0.54, PI / 2, ya, 0, 0.06, 0.16, 0.05), p(kure(6), 0x2b2b30, dx + Math.sin(ya) * 0.42, -3.84, dz + Math.cos(ya) * 0.42 + 0.0, 0, 0, 0, 0.03));
    }
    // ağaçlar: kök kabarıklıkları, kabuk çizgileri, dökülmüş yapraklar, ek yaprak kümeleri, meyveler, mantarlar
    for (let i = 0; i < 44; i++) {
      const a = i * 2.39996, r = 38 + (i % 5) * 4.2, x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (Math.abs(z - 22) < 13 || (x < -28 && z < -16) || (x > 20 && z < -10)) continue;
      for (let k = 0; k < 9; k++) B.kaba.push(p(kure(6), [0xa88a55, 0x9b7444, 0x778554, 0x9c6945][k % 4], x + Math.cos(k * 2.2) * (1 + rnd() * 1.6), 0.03, z + Math.sin(k * 2.2) * (1 + rnd() * 1.6), 0, rnd() * 3, 0, 0.14, 0.02, 0.1));
      if (i % 5 === 0) B.plastik.push(p(sil(8), 0xf3ead8, x + 1.3, 0.14, z + 0.9, 0, 0, 0, 0.05, 0.28, 0.05), p(kure(10), R.kirmizi, x + 1.3, 0.3, z + 0.9, 0, 0, 0, 0.15, 0.09, 0.15), p(kure(5), R.beyaz, x + 1.3, 0.38, z + 0.95, 0, 0, 0, 0.03));
    }
    // güneş ve kuşlar
    B.parlak.push(p(kure(20), 0xfff1b0, -62, 78, 112, 0, 0, 0, 5.5));
    for (let i = 0; i < 7; i++) {
      const pivot = new THREE.Group(), kus = new THREE.Group();
      pivot.position.y = 18 + (i % 3) * 4.5; kus.position.x = 30 + i * 7; kus.rotation.y = PI; pivot.rotation.y = i * 0.9; pivot.add(kus);
      kus.add(new THREE.Mesh(birlestir([p(kure(8), 0x2b2b33, 0, 0, 0, 0, 0, 0, 0.14, 0.11, 0.4), p(kure(6), 0x2b2b33, 0, 0.02, 0.38, 0, 0, 0, 0.09), p(koni(4), R.turuncu, 0, 0.02, 0.5, PI / 2, 0, 0, 0.03, 0.1, 0.03)]), mPlastik));
      const kanat = sg => { const m = new THREE.Mesh(birlestir([p(kutuG(0.8, 0.025, 0.26, 0.01), 0x3a3a46, sg * 0.4, 0, 0)]), mPlastik); kus.add(m); return m; };
      grup.add(pivot); kuslar.push({ pivot, kanatS: kanat(-1), kanatR: kanat(1), hiz: 0.07 + (i % 3) * 0.02, faz: i * 1.3 });
    }
    // EK ÇEVRE DETAYLARI: ahşap yön tabelaları, köy duyuru panosu, kırmızı posta kutuları, renkli kuş evleri,
    // dere kıyısında sallanan ahşap sandal + kürekler, sekme taşları, odun yığını + baltalı kütük, uçan kelebekler
    for (const [tx, tz, ry] of [[-5.2, -3.5, 0.3], [5.4, 35.5, -0.4]]) {
      B.plastik.push(p(sil(8), 0x6e4a2e, tx, 1.35, tz, 0, 0, 0, 0.09, 2.7, 0.09));
      kutuH(B.plastik, 0xd4a46a, tx + 0.35, 2.35, tz, 1.25, 0.3, 0.08);
      kutuH(B.plastik, 0xc49055, tx - 0.32, 1.95, tz + 0.05, 1.15, 0.3, 0.08);
      B.boya.push(p(koni(4), R.kirmizi, tx + 1.02, 2.35, tz, 0, 0, -PI / 2, 0.18, 0.22, 0.08));
      B.boya.push(p(koni(4), R.mavi, tx - 0.94, 1.95, tz + 0.05, 0, 0, PI / 2, 0.18, 0.22, 0.08));
      ekleEngel(tx, tz, 0.5, 0.5, 2.6);
    }
    // Meydan kenarı çatılı ahşap köy duyuru panosu (renkli ilan notlarıyla)
    const px = 6.2, pz = -15.5;
    for (const sx of [-0.95, 0.95]) B.plastik.push(p(sil(8), 0x6e4a2e, px + sx, 1.25, pz, 0, 0, 0, 0.09, 2.5, 0.09));
    kutuH(B.plastik, 0xb8844c, px, 1.65, pz, 2.1, 1.25, 0.12);
    kutuH(B.boya, R.kirmizi, px, 2.48, pz, 2.4, 0.26, 0.65);
    for (let k = 0; k < 5; k++) kutuH(B.plastik, [0xfff8dc, 0xffe4e1, 0xe0f7ff, 0xfff0b0, 0xe8ffd8][k], px - 0.68 + k * 0.34, 1.68 + (k % 2 ? 0.18 : -0.14), pz + 0.075, 0.26, 0.34, 0.02);
    ekleEngel(px, pz, 2.2, 0.5, 2.4);
    // Ev önlerinde kırmızı posta kutuları ve ahşap çöp sepetleri
    for (const [ex, ez, ew, ed] of yapilar.ev) {
      const mx = ex + ew / 2 + 0.85, mz = ez + ed / 2 + 0.55;
      B.plastik.push(p(sil(6), 0x5c3e26, mx, 0.55, mz, 0, 0, 0, 0.06, 1.1, 0.06));
      kutuH(B.boya, R.kirmizi, mx, 1.18, mz, 0.42, 0.34, 0.56);
      kutuH(B.boya, R.sari, mx + 0.22, 1.25, mz, 0.04, 0.22, 0.08);
    }
    // Ağaçlarda renkli ahşap kuş evleri
    for (const [kx, kz, rnk] of [[-22, 32, R.sari], [22, 32, R.pembe], [-26, -34, R.turkuaz], [26, -6, R.turuncu]]) {
      kutuH(B.boya, rnk, kx, 2.6, kz, 0.44, 0.48, 0.42);
      B.boya.push(p(koni(4), R.kirmizi, kx, 3.02, kz, 0, PI / 4, 0, 0.42, 0.34, 0.42));
      B.plastik.push(p(kure(8), 0x1a1a20, kx, 2.62, kz + 0.21, 0, 0, 0, 0.08));
    }
    // Dere kıyısında hafifçe sallanan ahşap sandal + iki kürek + dere sekme taşları
    sandal = new THREE.Mesh(birlestir([
      p(yKutu(1.65, 0.48, 3.6, 0.22), 0x9c683b, 0, 0.16, 0),
      p(yKutu(1.3, 0.2, 3.0, 0.12), 0x734a26, 0, 0.28, 0),
      p(yKutu(1.45, 0.08, 0.38, 0.03), 0xb8844c, 0, 0.38, 0),
      p(sil(6), 0xd4a46a, -0.62, 0.46, 0.3, 0.15, 0, 0.2, 0.04, 2.3, 0.04),
      p(sil(6), 0xd4a46a, 0.62, 0.46, -0.2, -0.15, 0, -0.2, 0.04, 2.3, 0.04)
    ]), mPlastik);
    sandal.position.set(11.5, -4.16, 20.8); sandal.rotation.y = 0.55; sandal.castShadow = true; grup.add(sandal);
    for (const sx of [-24, 24]) for (let k = -3; k <= 3; k++) {
      B.plastik.push(p(sil(10), k % 2 ? 0x9aa0ab : 0x838a96, sx + Math.sin(k) * 0.45, -4.16, 22 + k * 1.45, 0, 0, 0, 0.62, 0.22, 0.52));
    }
    // Kamp alanı yanında kesilmiş odun yığını ve baltalı kütük
    const ox = -23.5, oz = 48.5;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) {
      B.plastik.push(p(sil(10), 0x8a562a, ox + (k + r * 0.5) * 0.32, 0.14 + r * 0.26, oz, PI / 2, 0, 0, 0.15, 1.05, 0.15));
    }
    B.plastik.push(p(sil(12), 0x6e4422, ox - 1.1, 0.32, oz + 0.3, 0, 0, 0, 0.34, 0.64, 0.34));
    B.plastik.push(p(sil(6), 0xb8844c, ox - 1.05, 0.78, oz + 0.3, 0, 0, -0.55, 0.04, 0.65, 0.04));
    B.celik.push(p(yKutu(0.24, 0.18, 0.05, 0.01), 0, ox - 1.16, 0.66, oz + 0.3, 0, 0, -0.55));
    // Meydan ve çiçekler çevresinde uçuşan renkli kelebekler
    for (let i = 0; i < 8; i++) {
      const kb = new THREE.Group(), rnk = CICEK[i % 6];
      const kw = sg => { const m = new THREE.Mesh(birlestir([p(kure(6), rnk, sg * 0.11, 0, 0, 0, 0, 0, 0.12, 0.02, 0.09)]), mParlak); kb.add(m); return m; };
      grup.add(kb);
      kelebekler.push({ g: kb, ks: kw(-1), kr: kw(1), cx: (i % 2 ? -1 : 1) * (3 + (i % 4) * 3.5), cz: i < 4 ? -10 : 44, r: 1.8 + (i % 3) * 1.1, hiz: 0.7 + (i % 3) * 0.25, faz: i * 1.1 });
    }
  }

  function detayKatmani(B) {
    yapilar.ev.forEach(a => evDetay(B, a));
    yapilar.konteyner.forEach(a => konteynerDetay(B, a));
    yapilar.arac.forEach(a => aracDetay(B, a));
    yapilar.kule.forEach(a => kuleDetay(B, a));
    yapilar.cadir.forEach(a => cadirDetay(B, a));
    for (const x of [-20, -12, 12, 20]) masaDetay(B, x, 46);
    ortamDetay(B);
  }

  function icinde(e, x, z, pay = 0) {
    return Math.abs(x - e.x) < e.w / 2 + pay && Math.abs(z - e.z) < e.d / 2 + pay;
  }
  function yatayEngel(x, z, y, boy, pay = 0.35) {
    return engeller.some(e => !e.ustZemin && y < e.h - 0.08 && y + boy > e.y0 + 0.08 && icinde(e, x, z, pay));
  }

  function turBaslat() {
    evre = "saklan"; sure = SAKLANMA; cToggle = false; ipucuSira = 0; ipucuT = 0; if (ipucuOku) ipucuOku.visible = false;
    sonKapi.clear(); sonDolap.clear();
    O.cal("saklambacBasla", 0.78);
    oyuncular.forEach((s, i) => Object.assign(s, {
      x: i === saklanan ? 0 : -4, y: 0, z: i === saklanan ? 3 : -4,
      yon: 0, yuruyor: 0, adim: 0, adimT: 0, merdT: 0, egim: 0, egik: false, sonEgik: false, caliIci: false, dikY: null, once: null, tirman: false, iceri: null, merdiven: null
    }));
    for (const e of engeller) if (e.kapi) e.kapi.rotation.y = 0;
    for (const kp of kapilar) kp.kapi.rotation.y = 0;
  }

  function bitir(kazanan) {
    skor[kazanan]++;
    oyuncular.forEach(s => { s.yuruyor = 0; });
    evre = "sonuc"; sure = 3; if (ipucuOku) ipucuOku.visible = false;
    O.cal(kazanan === saklanan ? "kazan" : "bulundu", 0.9); O.parAt(oyuncular[saklanan].x, oyuncular[saklanan].y + 1.5 + grup.position.y, oyuncular[saklanan].z, 24, 0xffd23f, 6, 0.12);
    O.durumYaz(adlar[kazanan] + " " + T(kazanan === saklanan ? "saklanmayı başardı!" : "buldu!"));
  }

  function hareket(s, i, dt) {
    const t = O.tus;
    const ileri = !!(t.ArrowUp || t.w), geri = !!(t.ArrowDown || t.s);
    const gaz = ileri || geri ? Number(ileri) - Number(geri) : O.kameraKontrol() ? sinirla((s.adim - 0.04) / 1.07, 0, 1) : 0;      // v5.154: tepki 1.5 kat, en yüksek hız aynı. normal yürüyüş yavaş, hızlı koşu hızlı
    const yonTus = Number(!!(t.ArrowRight || t.d)) - Number(!!(t.ArrowLeft || t.a));
    // v5.171: kamerada dönüş yatış açısı kadar: ne kadar yatarsan o kadar döner, yatık bekleyince dönmeye devam etmez.
    // Geri dikleşince dönmez (referans izler, YAT_HIS kadar titreme yok sayılır); tekrar yatınca yine döner. Tam yatış = YAT_DON.
    const don = yonTus;
    if (!yonTus && O.kameraKontrol()) {
      const e = s.egim; let r = s.yatRef || 0;
      if (e * r < 0) r = 0;      // öbür yana geçti: sıfırdan say
      if (Math.abs(e) > Math.abs(r)) { s.yon -= (e - r) * YAT_DON; r = e; }
      else if (Math.abs(e) < Math.abs(r) - YAT_HIS) r = e + Math.sign(r) * YAT_HIS;
      s.yatRef = r;
    } else s.yatRef = 0;
    // Eğilme: klavyede Shift/Control basılı ya da C toggle; kamerada çömelme (poz() içinde s.egik güncellenir)
    if (!O.kameraKontrol()) s.egik = !!(t.Shift || t.Control || cToggle);
    if (s.egik !== s.sonEgik) { s.sonEgik = s.egik; O.cal("egilme", 0.55, s.egik ? 0.9 : 1.15); }
    s.yon -= don * 1.75 * dt;
    s.yuruyor = gaz;
    const fx = Math.sin(s.yon), fz = Math.cos(s.yon);
    const boy = s.egik ? 1.05 : 1.7;

    // Klasik dolap / telefon kulübesi etkileşimi
    const dolap = engeller.find(e => e.dolap && Math.abs(s.x - e.x) < e.w / 2 && Math.abs(s.z - e.giris) < 1.6);
    if (dolap && s.y < 0.25) {
      if (i !== saklanan && oyuncular[saklanan].iceri === dolap && gaz > 0.15 && fz < -0.35) {
        dolap.kapi.rotation.y = 1.5; O.cal("kapiAc", 0.75, 1.1);
        bitir(i); return;
      }
      if (i === saklanan && gaz > 0.15 && fz < -0.35 && !s.iceri && !(t.Enter || t.e || s.tirman)) {
        s.iceri = dolap; s.x = dolap.x; s.z = dolap.z; O.cal("kapiKapa", 0.7, 1.05); return;
      }
    }
    if (s.iceri) {
      if (gaz > 0.15 && fz > 0.45) { s.z = s.iceri.giris + 0.55; s.iceri = null; O.cal("kapiAc", 0.65, 1.1); }
      return;
    }

    // Merdiven tırmanma (ev çatısı, konteyner üstü, gözetleme kulesi, kamyon kasası)
    const merd = merdivenler.find(m => Math.hypot(s.x - m.x, s.z - m.z) < 1.45 && s.y < m.h - 0.3);
    if (merd && gaz > 0.15 && (t.Enter || t.e || s.tirman) && !s.merdiven) { s.merdiven = merd; s.merdT = 0; O.cal("merdiven", 0.6, 1.0); }
    if (s.merdiven) {
      const m = s.merdiven;
      s.x = m.x; s.z = m.z; s.y = Math.min(m.h, s.y + dt * 3.0);
      s.merdT -= dt;
      if (s.merdT <= 0) { s.merdT = 0.23; O.cal("merdiven", 0.55, 0.92 + (s.y / Math.max(1, m.h)) * 0.26); }
      if (s.y >= m.h - 0.01) { s.x = m.inX; s.z = m.inZ; s.y = m.h; s.merdiven = null; O.cal("adimTahta", 0.55, 1.05); }
      return;
    }

    const hiz = s.egik ? 4.0 : 6.2;
    const x = sinirla(s.x + fx * gaz * dt * hiz, -SINIR, SINIR);
    const z = sinirla(s.z + fz * gaz * dt * hiz, -SINIR, SINIR);
    if (!yatayEngel(x, s.z, s.y, boy, 0.35)) s.x = x;
    if (!yatayEngel(s.x, z, s.y, boy, 0.35)) s.z = z;

    // Yerçekimi ve üst zeminlere (çatı, konteyner, kamyon, kule, köprü) basma
    let taban = arazi(s.x, s.z);
    const koprude = Math.abs(s.x) <= 3.1 && Math.abs(s.z - 22) <= 12.2 && s.y >= -0.4;
    if (koprude) taban = Math.max(taban, 0);
    let ustte = false;
    for (const e of engeller) {
      if (icinde(e, s.x, s.z, 0.05) && s.y >= e.h - 0.25) { taban = Math.max(taban, e.h); ustte = true; }
    }
    s.y = Math.max(taban, s.y - dt * 7.5);

    // Zemin tipine göre ritmik yürüme adım sesleri (dere suyu / ahşap köprü-ev / çim-toprak)
    if (Math.abs(gaz) > 0.18 && Math.abs(s.y - taban) < 0.2) {
      s.adimT -= dt;
      if (s.adimT <= 0) {
        s.adimT = s.egik ? 0.44 : 0.3;
        const suda = s.y < -3.65 && Math.abs(s.z - 22) < 5.5;
        const evIci = yapilar.ev.some(([ex, ez, ew, ed]) => Math.abs(s.x - ex) < ew / 2 && Math.abs(s.z - ez) < ed / 2);
        const sesAd = suda ? "adimSu" : (koprude || ustte || evIci) ? "adimTahta" : "adimCim";
        const siddet = s.egik ? 0.28 : (suda ? 0.52 : 0.44);
        O.cal(sesAd, siddet, 0.92 + Math.random() * 0.16);
      }
    } else s.adimT = Math.min(s.adimT || 0, 0.1);

    // Çalı içine girince doğal yaprak hışırtısı sesi
    const calida = s.y < 0.4 && calilar.some(([cx, cz]) => Math.hypot(s.x - cx, s.z - cz) < 1.35);
    if (calida && !s.caliIci) O.cal("caliHisirti", 0.6, 0.95 + Math.random() * 0.15);
    s.caliIci = calida;
  }

  function sahne(dt = 0, hud = true) {
    const zm = O.zaman();
    if (degirmen) degirmen.rotation.z -= dt * 0.75;
    if (suYuzey) suYuzey.position.y = -4.18 + Math.sin(zm * 2.2) * 0.04;
    if (sandal) { sandal.position.y = -4.14 + Math.sin(zm * 1.9) * 0.05; sandal.rotation.z = Math.sin(zm * 1.4) * 0.05; }
    for (const k of kuslar) { k.pivot.rotation.y += dt * k.hiz; const f = Math.sin(zm * 9 + k.faz) * 0.65; k.kanatS.rotation.z = -f; k.kanatR.rotation.z = f; }
    for (const kb of kelebekler) {
      const a = zm * kb.hiz + kb.faz, f = Math.sin(zm * 18 + kb.faz) * 0.85;
      kb.g.position.set(kb.cx + Math.cos(a) * kb.r, 1.35 + Math.sin(zm * 2.4 + kb.faz) * 0.45, kb.cz + Math.sin(a) * kb.r);
      kb.g.rotation.y = -a; kb.ks.rotation.z = f; kb.kr.rotation.z = -f;
    }

    O.oyuncular().forEach((k, i) => {
      const s = oyuncular[i], c = kameralar[i];
      k.kok.position.set(s.x, s.y, s.z); k.kok.rotation.y = s.yon + PI;
      k.kok.visible = !s.iceri || evre === "sonuc";
      O.durusSifir(s.durus);
      const adim = Math.sin(zm * 12) * (s.yuruyor || 0) * (s.egik ? 0.38 : 0.65);
      if (s.egik && !s.merdiven) {
        // Çömelmiş / eğilmiş saklanma pozu (süre bitince de arayan ararken aynen korunur!)
        s.durus.kalcaY = -0.46;
        s.durus.lUst = 1.15 + adim; s.durus.rUst = 1.15 - adim;
        s.durus.lAlt = -1.65; s.durus.rAlt = -1.65;
        s.durus.govdeX = -0.35; s.durus.basX = 0.28;
        s.durus.lKolX = 0.45 - adim * 0.5; s.durus.rKolX = 0.45 + adim * 0.5;
        s.durus.lDirX = 0.75; s.durus.rDirX = 0.75;
      } else {
        s.durus.lUst = adim; s.durus.rUst = -adim;
        s.durus.lAlt = Math.max(0, -adim); s.durus.rAlt = Math.max(0, adim);
        s.durus.lKolX = -adim * 0.8; s.durus.rKolX = adim * 0.8;
      }
      if (s.merdiven) {
        s.durus.lKolX = -1.6 + adim; s.durus.rKolX = -1.6 - adim;
      }
      O.durusUygula(k, s.durus);
      const fx = Math.sin(s.yon), fz = Math.cos(s.yon);
      const kamY=s.egik?1.02:1.62, adimSars=(s.yuruyor||0)*Math.sin(zm*11)*.016;
      c.poz.set(s.x,s.y+kamY+adimSars,s.z);
      if (s.y < -1 && Math.abs(c.poz.x) < 3.4 && Math.abs(c.poz.z - 22) < 12.5) c.poz.y = Math.min(-0.65, c.poz.y);
      c.bak.set(s.x+fx*5,c.poz.y-(s.egik?.29:.17),s.z+fz*5);
    });
    const etkin = evre === "ara" ? 1 - saklanan : saklanan;
    O.hPoz.copy(kameralar[etkin].poz); O.hBak.copy(kameralar[etkin].bak);
    O.hPoz.y += grup.position.y; O.hBak.y += grup.position.y;
    O.solYaz(adlar[0] + "  " + skor[0]);
    O.sagYaz(adlar[1] + "  " + skor[1]);
    if (hud && evre !== "sonuc") {
      const saniye = Math.ceil(sure);
      const egikYazi = oyuncular[etkin].egik ? " · " + T("Eğik") : "";
      if (ipucuT <= 0) O.durumYaz(adlar[etkin] + " · " + T(evre === "saklan" ? "Saklan" : "Ara") + " " + Math.floor(saniye / 60) + ":" + String(saniye % 60).padStart(2, "0") + egikYazi + (evre === "ara" && sicaklik ? " · " + sicaklik : "") + (evre === "saklan" ? " · " + adlar[1 - etkin] + " " + T("ekrana bakmasın") : ""));
    }
  }

  return {
    id: "saklambac", ad: "Saklambaç", ikiKisi: true, elSerbest: true, ayakGerek: true,
    fpsOyuncu: () => evre === "ara" ? 1 - saklanan : saklanan,
    fpsPoz: i => ({egil: oyuncular[i]?.egik ? 1 : 0}),
    ipucu: "Yerinde yürü, yana eğilerek dön, çömelerek saklan! Merdivene yürürken elini kaldır. Arayan sıcak-soğuk ipucuyla arar, saklanan arada hapşırır! Klavye: ↑/↓ yürü, ←/→ dön, Shift/C eğil, Enter tırman.",
    kur() {
      grup = new THREE.Group(); grup.visible = false; O.sahne.add(grup);
      grup.position.y = 5;
      const B = { doga: [], plastik: [], boya: [], cam: [], parlak: [], celik: [], kaba: [] };
      parkKur(B);

      // 4 adet İçi Açılan + Çatı Teraslı Renkli Köy Evi (meydan çevresinde)
      evKur(B, -16, -24, 6.6, 5.6, 3.4, 0xc7bb9e, 0x81473a);
      evKur(B, 16, -24, 6.6, 5.6, 3.4, 0xb2bbb5, 0x535e66);
      evKur(B, -15, 5, 6.2, 5.2, 3.3, 0xb7a489, 0x8f5e43);
      evKur(B, 15, 5, 6.2, 5.2, 3.3, 0xc3b4a6, 0x627764);

      // 4 adet İçi Açılan + Üstüne Çıkılabilen Oluklu Kargo Konteyneri
      konteynerKur(B, -30, -6, 4.4, 6.8, 3.2, 0x54736b);
      konteynerKur(B, 30, 4, 4.4, 6.8, 3.2, 0x526d81);
      konteynerKur(B, -19, 39, 4.4, 6.4, 3.1, 0x906145);
      konteynerKur(B, 19, 39, 4.4, 6.4, 3.1, 0x5a6160);

      // 2 adet Ahşap Gözetleme Kulesi / Ağaç Ev (merdivenle çıkılır, üstte korkuluk & sandık!)
      kuleKur(B, -34, 38, 3.2);
      kuleKur(B, 34, 38, 3.2);

      // Detaylı Oyuncak Kamyonlar ve Arabalar
      aracKur(B, "kamyon", -28, -22, R.sari);
      aracKur(B, "kamyon", 26, -38, R.yesil);
      aracKur(B, "araba", -9, -15, R.kirmizi);
      aracKur(B, "araba", 11, -13, R.mavi);
      aracKur(B, "araba", 0, 38, R.turuncu);

      // Klasik içine girilen gizli dolaplar ve kırmızı telefon kulübeleri
      dolapKur(B, -8, 6, 0x854c40, true);
      dolapKur(B, 8, 6, 0x854c40, true);
      dolapKur(B, -12, 41, 0x8f5e38, false);
      dolapKur(B, 12, 41, 0x5c7d96, false);
      dolapKur(B, -24, -13, 0x854c40, true);
      dolapKur(B, 22, -11, 0x698761, false);

      detayKatmani(B);

      // hapşu yön oku: arayanın başının üstünde, saklananın yönünü gösterir
      ipucuOku = new THREE.Group(); const okG = new THREE.Group(); ipucuOku.add(okG);
      // v5.171: kepçedeki gibi yatay düz ok (➡): turuncu gövde + ortasında beyaz çizgi, ucu parlak sarı üçgen; +z yönünü gösterir
      const okSek = new THREE.Shape(); okSek.moveTo(-0.62, 0); okSek.lineTo(0.62, 0); okSek.lineTo(0, 0.82); okSek.closePath();
      const okUc = new THREE.ExtrudeGeometry(okSek, { depth: 0.16, bevelEnabled: false }); okUc.translate(0, 0, -0.08);
      okG.add(new THREE.Mesh(birlestir([p(okUc, 0xffe14d, 0, 0, 0.32, PI / 2, 0, 0), p(yKutu(0.36, 0.15, 1.3, 0.04), 0xff8a2a, 0, 0, -0.33), p(yKutu(0.14, 0.03, 1.15, 0.01), R.beyaz, 0, 0.085, -0.33)]), mParlak));
      ipucuOku.visible = false; grup.add(ipucuOku);
      const ekleGrup = (liste, mat, golge = true) => {
        if (!liste.length) return;
        const m = new THREE.Mesh(birlestir(liste), mat);
        m.castShadow = golge; m.receiveShadow = true; grup.add(m);
      };
      ekleGrup(B.doga, O.cevre.dogal);
      ekleGrup(B.plastik, mPlastik, true);
      ekleGrup(B.boya, mBoya, true);
      ekleGrup(B.cam, mCam, false);
      ekleGrup(B.celik, mCelik, true);
      ekleGrup(B.parlak, mParlak, false);
      ekleGrup(B.kaba, mPlastik, false);
    },
    ac() {
      grup.visible = true; O.zeminGoster(false); O.fov(66);
      O.oyuncular().forEach(k => O.karakterTak(k, grup, 0, 0, 0, 1, 0));
      skor = [0, 0]; saklanan = 1; turBaslat(); sahne(0);
    },
    kapat() { grup.visible = false; O.zeminGoster(true); },
    bekle(dt) { sahne(dt || 0, false); },      // ölçüm / geri sayım yazısını ezme
    tus(k) { if (k === "c" || k === "C") cToggle = !cToggle; },
    guncelle(dt) {
      const once = sure; sure -= dt;
      if (evre !== "sonuc" && Math.ceil(sure) !== Math.ceil(once) && sure > 0 && sure <= 5) O.cal("geriSayim", 0.6);      // son 5 saniye tik tak
      if (evre === "saklan") {
        hareket(oyuncular[saklanan], saklanan, dt);
        if (sure <= 0) {
          // Süre bitti: saklanan oyuncunun egik durumu AYNEN korunur! Arayan ayakta başlar.
          evre = "ara"; sure = ARAMA; sicaklik = ""; O.cal("aramaBasla", 0.85);
          oyuncular[saklanan].yuruyor = 0;
          oyuncular[1 - saklanan].egik = false;
          cToggle = false;
        }
      } else if (evre === "ara") {
        const arayan = 1 - saklanan, a = oyuncular[arayan], b = oyuncular[saklanan];
        hareket(a, arayan, dt);
        const mesafe = Math.hypot(a.x - b.x, a.z - b.z, a.y - b.y);
        if (evre === "ara" && !b.iceri && mesafe < 1.65 &&
          !engeller.some(e => !e.ustZemin && e.h > Math.min(a.y, b.y) + 0.4 && Math.min(a.y, b.y) + 1.2 > e.y0 && icinde(e, (a.x + b.x) / 2, (a.z + b.z) / 2))) {
          bitir(arayan);
        }
        if (evre === "ara" && sure <= 0) bitir(saklanan);
        // Sıcak-soğuk: arayan saklanana yaklaştıkça ısınır; saklanan eğikse (çömelmişse) bir derece daha soğuk görünür
        if (evre === "ara") {
          const kat = SICAKLIK.findIndex(([m]) => mesafe < m), sk = SICAKLIK[Math.min(SICAKLIK.length - 1, kat + (b.egik || b.iceri ? 1 : 0))], yazi = sk[1] + " " + T(sk[2]);
          if (yazi !== sicaklik && sicaklik) O.cal("sicakPing", 0.48, kat < 2 ? 1.25 : 0.78); sicaklik = yazi;
          // Hapşu ipucu: arama süresinin 2/3'ü ve 1/3'ü kalınca saklanan hapşırır, arayanın başında yön oku belirir
          const esik = (O.Z().kolay?[0.8,0.6,0.4,0.2]:O.Z().zor?[0.26]:[2/3,1/3]).map(x=>x*ARAMA)[ipucuSira];
          if (esik !== undefined && sure <= esik) { ipucuSira++; ipucuT = 4; O.cal("ipucuBoing", 0.9); O.durumYaz("🤧 " + adlar[saklanan] + " " + T("hapşırdı! Oka bak"), true); }
          if (ipucuT > 0) {
            ipucuT -= dt; ipucuOku.visible = ipucuT > 0;
            ipucuOku.position.set(a.x, a.y + 2.55, a.z); ipucuOku.rotation.set(0, Math.atan2(b.x - a.x, b.z - a.z), 0);
            ipucuOku.children[0].position.y = Math.sin(O.zaman() * 8) * 0.08;
          }
        }
      } else if (sure <= 0) {
        saklanan = 1 - saklanan; turBaslat();
      }
      // Dolap kapıları ve içi açılan ev/konteyner kapıları yaklaşınca yumuşakça açılır + açılma/kapanma sesleri çalar
      const etkin = evre === "ara" ? oyuncular[1 - saklanan] : oyuncular[saklanan];
      for (const e of engeller) if (e.kapi && evre !== "sonuc") {
        const acik = !etkin.iceri && Math.abs(etkin.x - e.x) < e.w / 2 && Math.abs(etkin.z - e.giris) < 2.5;
        if (acik && !sonDolap.has(e)) { sonDolap.add(e); O.cal("kapiAc", 0.58, 1.15); }
        else if (!acik && sonDolap.has(e)) { sonDolap.delete(e); O.cal("kapiKapa", 0.48, 1.1); }
        e.kapi.rotation.y += ((acik ? 1.5 : 0) - e.kapi.rotation.y) * Math.min(1, dt * 9);
      }
      for (const kp of kapilar) {
        const acik = Math.hypot(etkin.x - kp.x, etkin.z - kp.z) < 3.1 && Math.abs(etkin.y - kp.y) < 1.2;
        if (acik && !sonKapi.has(kp)) { sonKapi.add(kp); O.cal(kp.metal ? "konteynerAc" : "kapiAc", 0.68, 0.96 + Math.random() * 0.08); }
        else if (!acik && sonKapi.has(kp)) { sonKapi.delete(kp); O.cal(kp.metal ? "konteynerKapa" : "kapiKapa", 0.55, 0.96 + Math.random() * 0.08); }
        kp.kapi.rotation.y += ((acik ? kp.acikAci : 0) - kp.kapi.rotation.y) * Math.min(1, dt * 8);
      }
      sahne(dt); return 0;
    },
    poz(_, dt) {
      O.ikiP().forEach((h, i) => {
        // Arama aşamasında saklanan oyuncunun pozisyonu ve eğik durumu dondurulur (değişmez!)
        if (evre === "ara" && i === saklanan) return;
        const s = oyuncular[i];
        if (!h.var || h.kalcaG < 0.4) { s.once = null; s.adD = null; s.adim = s.egim = 0; s.tirman = false; return; }
        const boy = Math.max(0.05, h.tgovde || 0.25);
        const egim = (h.ox - h.kalcaX) * h.oran / boy * O.has();
        s.egim = Math.sign(egim) * sinirla((Math.abs(egim) - 0.15) * 3.6, 0, 1);
        s.adim = O.adimHiz(s.adD || (s.adD = {}), h, dt || 0.033);      // ortak yürüme: ayak kaldır-indir
        s.tirman = [h.sol, h.sag].some(el => el.g > 0.4 && el.y < h.oy - boy * 0.2);
        // Çömelme / eğilme algılama: omuz yüksekliği referans dik duruşun altına inerse veya dizler kalçaya çok yaklaşırsa
        if (s.dikY === null || h.oy < s.dikY) s.dikY = s.dikY === null ? h.oy : s.dikY + (h.oy - s.dikY) * 0.12;
        const dizY = [h.dizSol, h.dizSag].filter(a => a.g > 0.4).map(a => (a.y - h.kalcaY) / boy);
        const dizYakin = dizY.length > 0 && dizY.reduce((a, b) => a + b, 0) / dizY.length < 0.44;
        s.egik = (h.oy - s.dikY) > boy * 0.32 || dizYakin;
      });
    },
    onizle() {
      this.ac();
      oyuncular[0].x = 3; oyuncular[0].z = 9;
      sahne(0);
    }
  };
}
