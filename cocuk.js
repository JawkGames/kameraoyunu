// Interactive Game — çocuk karakter iskeleti (çizgi film tarzı, tatlı, gerçek çocuklar; oyuncak değil)
// Her çocuk karakterler/ klasöründe bir dosyadır (tanım). Bu dosya ortak gövdeyi, yüzü ve iskeleti kurar;
// tanım renkleri, kıyafet türünü, yüz tipini (çekik / badem / yuvarlak), saçını (sac) ve ek süslerini (ekle) verir.
// İskelet oyunlardaki eski Ponçik / Zıpır ile aynıdır (aynı eklem yerleri), böylece tüm oyunlar ve pozlar aynen çalışır.
// Önü -z yönüdür. Ölçüler oyun birimiyle: boy ≈ 2.05, kalça yüksekliği KALCA_Y (0.84).

// Kafa + tombul çocuk yanağı/çenesi tek yüzey: üst kafa kubbesi (saç/şapka uyumu korunur) ile dolgun elma yanakların yumuşak birleşimi.
export function kafaVerisi(nu = 56, nv = 40) {
  const H = [0.3, 0.305, 0.285], C = [0, -0.102, -0.052], J = [0.252, 0.206, 0.236], k = 0.046;
  const uzak = (dx, dy, dz) => {
    const rh = 1 / Math.sqrt((dx / H[0]) ** 2 + (dy / H[1]) ** 2 + (dz / H[2]) ** 2);
    const d = [dx, dy, dz]; let A = 0, B = 0, Cc = -1;
    for (let i = 0; i < 3; i++) { A += (d[i] / J[i]) ** 2; B -= 2 * d[i] * C[i] / J[i] ** 2; Cc += (C[i] / J[i]) ** 2; }
    const rj = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * Cc))) / (2 * A);
    const h = Math.max(k - Math.abs(rh - rj), 0) / k;
    return Math.max(rh, rj) + h * h * k / 4;
  };
  const n = 2 + (nv - 1) * nu, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = [];
  const koy = (i, dx, dy, dz) => { const r = uzak(dx, dy, dz); pos[i * 3] = dx * r; pos[i * 3 + 1] = dy * r; pos[i * 3 + 2] = dz * r; };
  koy(0, 0, 1, 0); koy(n - 1, 0, -1, 0);
  const v = (r, u) => 1 + (r - 1) * nu + ((u % nu) + nu) % nu;
  for (let r = 1; r < nv; r++) { const t = r / nv * Math.PI; for (let u = 0; u < nu; u++) { const f = u / nu * Math.PI * 2; koy(v(r, u), Math.sin(t) * Math.sin(f), Math.cos(t), Math.sin(t) * Math.cos(f)); } }
  for (let u = 0; u < nu; u++) {
    idx.push(0, v(1, u), v(1, u + 1));
    for (let r = 1; r < nv - 1; r++) idx.push(v(r, u), v(r + 1, u), v(r + 1, u + 1), v(r, u), v(r + 1, u + 1), v(r, u + 1));
    idx.push(v(nv - 1, u), n - 1, v(nv - 1, u + 1));
  }
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    for (const q of [a, b, c]) { nor[q] += nx; nor[q + 1] += ny; nor[q + 2] += nz; }
  }
  for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
  return { pos, nor, idx: new Uint16Array(idx) };
}

// Kapak görselindeki 12 çocuğa özgü yüz ve etnik hat profilleri (bebeksi alt-orta yüz yerleşimi + yumuşak tatlı kaşlar)
const YUZ_PROFIL = {
  poncik: { tip: "yuvarlak", gx: 0.080, gy: 0.072, egim: 0.04, gozX: 0.113, gozY: -0.016, agizEn: 0.076, agizAcik: 0.064, gulusEgim: 0.001, burunEn: 0.95, burunBoy: 0.94, kasKavis: 0.016, kasEgim: -0.012, yanak: 0.65, kirpik: 3, pufKol: true },
  zipir:  { tip: "yuvarlak", gx: 0.080, gy: 0.070, egim: 0.02, gozX: 0.113, gozY: -0.017, agizEn: 0.080, agizAcik: 0.063, gulusEgim: -0.004, burunEn: 1.06, burunBoy: 1.02, kasKavis: 0.015, kasEgim: -0.015, yanak: 0.54, kirpik: 0 },
  elif:   { tip: "badem",    gx: 0.078, gy: 0.065, egim: 0.07, gozX: 0.113, gozY: -0.016, agizEn: 0.073, agizAcik: 0.044, gulusEgim: 0.003, burunEn: 0.96, burunBoy: 0.95, kasKavis: 0.016, kasEgim: -0.010, yanak: 0.58, kirpik: 3, pufKol: true },
  can:    { tip: "cekik",    gx: 0.077, gy: 0.058, egim: 0.10, gozX: 0.113, gozY: -0.015, agizEn: 0.078, agizAcik: 0.049, gulusEgim: -0.007, burunEn: 0.96, burunBoy: 0.94, kasKavis: 0.014, kasEgim: -0.006, yanak: 0.50, kirpik: 0 },
  defne:  { tip: "yuvarlak", gx: 0.081, gy: 0.072, egim: 0.06, gozX: 0.114, gozY: -0.016, agizEn: 0.078, agizAcik: 0.067, gulusEgim: -0.002, burunEn: 1.20, burunBoy: 1.02, kasKavis: 0.016, kasEgim: -0.010, yanak: 0.60, kirpik: 3, pufKol: true },
  mert:   { tip: "yuvarlak", gx: 0.074, gy: 0.066, egim: 0.02, gozX: 0.109, gozY: -0.014, agizEn: 0.069, agizAcik: 0.033, gulusEgim: 0.001, burunEn: 0.95, burunBoy: 0.95, kasKavis: 0.015, kasEgim: -0.012, yanak: 0.55, kirpik: 0 },
  zeynep: { tip: "badem",    gx: 0.078, gy: 0.061, egim: 0.09, gozX: 0.113, gozY: -0.016, agizEn: 0.072, agizAcik: 0.048, gulusEgim: 0.005, burunEn: 0.95, burunBoy: 0.94, kasKavis: 0.016, kasEgim: -0.008, yanak: 0.58, kirpik: 3 },
  emir:   { tip: "yuvarlak", gx: 0.078, gy: 0.068, egim: 0.03, gozX: 0.112, gozY: -0.017, agizEn: 0.076, agizAcik: 0.057, gulusEgim: 0.006, burunEn: 1.02, burunBoy: 0.98, kasKavis: 0.015, kasEgim: -0.014, yanak: 0.60, kirpik: 0 },
  ada:    { tip: "yuvarlak", gx: 0.080, gy: 0.072, egim: 0.04, gozX: 0.113, gozY: -0.016, agizEn: 0.069, agizAcik: 0.041, gulusEgim: 0, burunEn: 0.90, burunBoy: 0.90, kasKavis: 0.016, kasEgim: -0.012, yanak: 0.66, kirpik: 3, pufKol: true },
  kerem:  { tip: "badem",    gx: 0.077, gy: 0.062, egim: 0.07, gozX: 0.113, gozY: -0.016, agizEn: 0.079, agizAcik: 0.055, gulusEgim: -0.005, burunEn: 1.15, burunBoy: 1.00, kasKavis: 0.014, kasEgim: -0.008, yanak: 0.48, kirpik: 0 },
  lina:   { tip: "cekik",    gx: 0.078, gy: 0.049, egim: 0.15, gozX: 0.114, gozY: -0.015, agizEn: 0.066, agizAcik: 0.038, gulusEgim: 0, burunEn: 0.86, burunBoy: 0.86, kasKavis: 0.011, kasEgim: -0.014, yanak: 0.74, kirpik: 2, aegyo: true },
  ali:    { tip: "yuvarlak", gx: 0.079, gy: 0.069, egim: 0.04, gozX: 0.113, gozY: -0.016, agizEn: 0.075, agizAcik: 0.055, gulusEgim: 0.002, burunEn: 1.00, burunBoy: 0.96, kasKavis: 0.015, kasEgim: -0.012, yanak: 0.58, kirpik: 0 }
};

export default function cocukKit(T) {
  const { THREE, p, birlestir, kure, sil, koni, kapsul, simit, yKutu, PI } = T;
  const M = { ten: T.mTen, dokuma: T.mDokuma, kumas: T.mKumas, goz: T.mGoz, plastik: T.mPlastik, metal: T.mMetal, parlak: T.mParlak || T.mGoz };
  const gc = {};
  const yarimKure = (seg = 22) => gc["y" + seg] || (gc["y" + seg] = new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.5)), 0, PI * 2, 0, PI / 2));
  const nokta = (x, y) => Math.exp(-x * x - y * y);
  const yanakPayi = (x, y) => nokta((x - 0.168) / 0.078, (y + 0.082) / 0.055);

  // Ön yüz yüzeyi z(x, y): ağız, burun, çil ve kaşları yüzeye milimetrik oturtmak için
  function onZ(x, y) {
    const H = [0.3, 0.305, 0.285], C = [0, -0.102, -0.052], J = [0.252, 0.206, 0.236];
    const th = Math.max(0, 1 - (x / H[0]) ** 2 - (y / H[1]) ** 2);
    const zh = -H[2] * Math.sqrt(th);
    const tj = 1 - ((x - C[0]) / J[0]) ** 2 - ((y - C[1]) / J[1]) ** 2;
    const zj = tj > 0 ? C[2] - J[2] * Math.sqrt(tj) : 0;
    const z0 = Math.min(zh, zj);
    const ax = Math.abs(x);
    return z0 - 0.014 * yanakPayi(ax, y) - 0.018 * nokta(ax / 0.036, (y + 0.052) / 0.034);
  }

  const kafaGeo = () => gc.kafa || (gc.kafa = (() => {
    const v = kafaVerisi(64, 48), g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(v.pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(v.nor, 3));
    g.setIndex(new THREE.BufferAttribute(v.idx, 1));
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = Math.abs(pos.getX(i)), y = pos.getY(i), z = pos.getZ(i);
      if (z > -0.08) continue;
      const burun = nokta(x / 0.036, (y + 0.052) / 0.034);
      const cenecik = nokta(x / 0.075, (y + 0.225) / 0.045);
      pos.setZ(i, z - 0.014 * yanakPayi(x, y) - 0.018 * burun - 0.008 * cenecik - 0.008 * nokta(x / 0.03, y / 0.068));
    }
    g.computeVertexNormals();
    return g;
  })());

  // Yüz hattını izleyen, uçları incelen kaş ve kirpik çizgileri
  function yay(noktalar, kalinlik, incelt = 0.82) {
    const yol = new THREE.CatmullRomCurve3(noktalar.map(a => new THREE.Vector3(...a)));
    const geo = new THREE.TubeGeometry(yol, 16, kalinlik, 7);
    const pos = geo.attributes.position, merkez = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const t = Math.floor(i / 8) / 16;
      yol.getPointAt(t, merkez);
      v.fromBufferAttribute(pos, i).lerp(merkez, incelt * Math.pow(2 * t - 1, 4));
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    return geo;
  }
  const lathe = (noktalar, seg = 28) => new THREE.LatheGeometry(noktalar.map(a => new THREE.Vector2(a[0], a[1])), seg);
  const tutam = lathe([[0, -0.5], [0.67, -0.45], [0.93, -0.27], [1, -0.08], [0.8, 0.19], [0.42, 0.39], [0, 0.5]], 12);

  // Küçük yüz ayrıntılarında ortamın sert yansıması göz bebeğini örtmesin.
  const gozMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.33, envMapIntensity: 0.32 });
  // U yatay, V yukarıdan aşağıya. Önden (-Z) görünen kıvrımlı yüzey.
  function yuzey(nx, ny, ornek) {
    const xyz = [], indis = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      xyz.push(...ornek(i / nx, j / ny));
      if (i && j) {
        const d = j * (nx + 1) + i, a = d - nx - 2;
        indis.push(a, a + 1, d, a, d, d - 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
    g.setIndex(indis);
    g.computeVertexNormals();
    return g;
  }

  function gozKirp(K, t) {
    if (!K.gozler) return;
    const faz = (t + K.kirpFaz) % K.kirpSure;
    const aciklik = Math.min(1, 0.075 + Math.abs(faz - 0.098) * 10.2);
    for (const goz of K.gozler) goz.scale.y = aciklik;
  }

  function iskelet(tip) {
    const kok = new THREE.Group(), kalca = new THREE.Group(), govde = new THREE.Group(), bas = new THREE.Group();
    kalca.position.y = T.KALCA_Y; bas.position.y = 0.88; kok.add(kalca); kalca.add(govde); govde.add(bas);
    const K = { tip, kok, kalca, govde, bas, anahtar: null, orguler: [], kep: null, cocuk: null };
    for (const s of [-1, 1]) {
      const omuz = new THREE.Group(); omuz.position.set(s * 0.315, 0.47, 0); govde.add(omuz);
      const dirsek = new THREE.Group(); dirsek.position.set(0, -0.3, 0); omuz.add(dirsek);
      const ust = new THREE.Group(); ust.position.set(s * 0.14, 0, 0); kalca.add(ust);
      const diz = new THREE.Group(); diz.position.set(0, -0.4, 0); ust.add(diz);
      if (s < 0) Object.assign(K, { solOmuz: omuz, solDirsek: dirsek, solKalca: ust, solDiz: diz });
      else Object.assign(K, { sagOmuz: omuz, sagDirsek: dirsek, sagKalca: ust, sagDiz: diz });
    }
    return K;
  }

  function soy(K) {
    const sil_ = [];
    K.kok.traverse(o => { if (o.userData && o.userData.cocuk) sil_.push(o); });
    for (const o of sil_) { o.removeFromParent(); if (o.geometry && o.geometry.dispose && !o.userData.paylasilanGeo) o.geometry.dispose(); }
    K.orguler.length = 0; K.kep = null; K.anahtar = null; K.gozler = null;
    K.bas.position.y = 0.88;
  }

  function giydir(K, tanim) {
    soy(K); K.eller=[];
    if (tanim.ozelGiydir) {
      K.cocuk = tanim; K.cinsiyet = tanim.cinsiyet; K.ad = tanim.ad;
      tanim.ozelGiydir({ THREE, K });
      return K;
    }
    const R = Object.assign({}, VARSAYILAN, tanim.renk || {});
    const kiz = tanim.cinsiyet === "kiz";
    const YP = Object.assign({}, YUZ_PROFIL[tanim.id] || YUZ_PROFIL.poncik, tanim.yuz || {});
    K.cocuk = tanim; K.cinsiyet = tanim.cinsiyet; K.ad = tanim.ad;
    const ag = (parcalar, ebeveyn, m = M.dokuma) => {
      if (!parcalar.length) return null;
      const a = new THREE.Mesh(birlestir(parcalar, m === M.dokuma), m); a.castShadow = true; a.userData.cocuk = true; ebeveyn.add(a); return a;
    };
    const grup = (ebeveyn, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.cocuk = true; ebeveyn.add(g); return g; };
    const B = { tutam, p, kure, sil, koni, kapsul, simit, yKutu, yarimKure, lathe, yay, onZ, PI, M, R, K, ag, grup, kiz,
      bas: K.bas, govde: K.govde, kalca: K.kalca,
      orguEkle: g => { K.orguler.push(g); return g; },
      kepEkle: m => { if (m) (K.kep || (K.kep = [])).push(m); return m; } };
    const ust = tanim.ust || "tisort", alt = tanim.alt || (kiz ? "etek" : "pantolon");
    const elbise = ust === "elbise", uzunKol = ust === "uzunKol" || ust === "kazak" || ust === "kapusonlu";
    const etekli = elbise || alt === "etek", sortlu = alt === "sort", pantolon = alt === "pantolon" || alt === "tayt";
    const altRenk = elbise ? R.ust : R.alt;

    // ---------- GÖVDE (omuz topu ayrımı olmadan kollarla kesintisiz birleşir) ----------
    const g = [
      p(simit(0.082, 0.022, PI * 2, 20), R.yaka, 0, 0.552, 0, PI / 2, 0, 0)
    ];
    if (ust === "kapusonlu") g.push(p(simit(0.132, 0.052, PI * 2, 20), R.ust2, 0, 0.532, 0.04, PI / 2 + 0.35, 0, 0, 1, 1.15, 1));
    if (!etekli) g.push(p(kure(20), altRenk, 0, 0.07, 0, 0, 0, 0, 0.25, 0.16, 0.19), p(simit(0.215, 0.022, PI * 2, 24), R.kemer, 0, 0.15, 0, PI / 2, 0, 0, 1, 0.85, 1));
    else {
      g.push(p(kure(20), altRenk, 0, 0.1, 0, 0, 0, 0, 0.245, 0.14, 0.18));
      const etek = lathe([[0.365, -0.2], [0.352, -0.15], [0.312, -0.05], [0.266, 0.05], [0.236, 0.14]], 60);
      const ep = etek.attributes.position;
      for (let i = 0; i < ep.count; i++) {
        const a = Math.atan2(ep.getX(i), ep.getZ(i)), y = ep.getY(i);
        const kat = 1 + 0.037 * (0.14 - y) / 0.34 * Math.cos(10 * a);
        ep.setXYZ(i, ep.getX(i) * kat, y, ep.getZ(i) * kat);
      }
      etek.computeVertexNormals();
      g.push(p(etek, altRenk, 0, 0.0, 0));
      if (R.etekSus) g.push(p(simit(0.36, 0.018, PI * 2, 30), R.etekSus, 0, -0.19, 0, PI / 2, 0, 0));
      if (!elbise) g.push(p(simit(0.24, 0.02, PI * 2, 24), R.kemer, 0, 0.14, 0, PI / 2, 0, 0, 1, 0.8, 1));
    }
    // Tek kumaş yüzeyi, omuzlara doğru genişlerken göğüs derinliğini korur.
    const govdeProfil = lathe([[0.19,0.09],[0.228,0.14],[0.245,0.22],[0.257,0.32],
      [0.262,0.39],[0.282,0.43],[0.302,0.47],[0.276,0.508],[0.198,0.54],[0.082,0.562],[0,0.562]], 36);
    const gp = govdeProfil.attributes.position;
    for (let i = 0; i < gp.count; i++) {
      const y = gp.getY(i);
      gp.setZ(i, gp.getZ(i) * (0.72 - 0.16 * nokta((y - 0.47) / 0.066, 0)));
    }
    govdeProfil.computeVertexNormals();
    g.push(p(govdeProfil, R.ust));
    ag(g, K.govde);
    ag([p(sil(14), R.ten, 0, 0.6, 0, 0, 0, 0, 0.072, 0.13, 0.07)], K.govde, M.ten);

    // ---------- KAFA, KULAK, 3B BURUN ve YANAK ALLIĞI ----------
    const kafa = p(kafaGeo().clone(), R.ten); kafa.ao = 0;
    const yz = [kafa];
    // Sevimli yuvarlak çocuk kulakları
    for (const s of [-1, 1]) yz.push(
      p(kure(16), R.ten, s * 0.296, -0.024, -0.006, 0, -s * 0.26, -s * 0.08, 0.055, 0.076, 0.044),
      p(kure(12), R.tenGolge, s * 0.310, -0.024, -0.026, 0, -s * 0.2, 0, 0.026, 0.044, 0.020)
    );
    // Burun ucu ve kanatları yüzün parçası. Her çocuğun kendi profili korunur.
    const bp = kafa.geo.attributes.position;
    for (let i = 0; i < bp.count; i++) {
      if (bp.getZ(i) > -0.2) continue;
      const x = Math.abs(bp.getX(i)) / YP.burunEn, y = bp.getY(i) + 0.068;
      const uc = nokta(x / 0.033, y / 0.025);
      const kanat = nokta((x - 0.023) / 0.017, (y + 0.007) / 0.013);
      bp.setZ(i, bp.getZ(i) - YP.burunBoy * (0.033 * uc + 0.01 * kanat));
    }
    kafa.geo.computeVertexNormals();
    // Çekik gözlü karakterde (Minnoş) tatlı alt göz kapağı dolgunluğu (aegyo-sal)
    if (YP.aegyo) {
      for (const s of [-1, 1]) {
        const az = onZ(s * YP.gozX, YP.gozY - 0.046);
        yz.push(p(kapsul(0.0085, 0.068), R.ten, s * YP.gozX, YP.gozY - 0.046, az - 0.003, 0, -s * 0.26, PI / 2 + s * YP.egim * 0.85));
      }
    }

    const yuzMesh = ag(yz, K.bas, M.ten);
    const yuz = yuzMesh.geometry.attributes;
    const ten = new THREE.Color(R.ten), allik = new THREE.Color(R.yanak), boya = new THREE.Color();
    const sicak = new THREE.Color(R.tenGolge);
    for (let i = 0; i < yuz.position.count; i++) {
      const x = Math.abs(yuz.position.getX(i)), y = yuz.position.getY(i), z = yuz.position.getZ(i);
      if (z > -0.08) continue;
      const yanak = yanakPayi(x, y);
      const gozAlti = nokta((x - YP.gozX) / 0.078, (y - YP.gozY) / 0.062);
      const burunUcu = nokta(x / (0.039 * YP.burunEn), (y + 0.071) / 0.024);
      boya.copy(ten)
        .lerp(allik, yanak * YP.yanak * 1.07 + burunUcu * 0.43)
        .lerp(sicak, 0.34 * gozAlti + 0.22 * burunUcu);
      const golge = nokta(x / 0.031, (y + 0.087) / 0.011);
      boya.multiplyScalar(1 - 0.1 * gozAlti - 0.36 * golge - 0.09 * nokta(x / 0.22, (y - 0.15) / 0.06));
      yuz.color.setXYZ(i, boya.r, boya.g, boya.b);
    }

    // Yüzü takip eden gülüş. Dişlerin ve dilin kenarları ağız köşelerine doğru incelir.
    const en = YP.agizEn * 1.07, acik = YP.agizAcik;
    const ustY = u => -0.121 + 0.013 * u * u + YP.gulusEgim * u;
    const boy = u => acik * Math.pow(Math.max(0, 1 - u * u), 0.69);
    function katman(genislik, derinlik, oran) {
      return yuzey(28, 5, (t, v) => {
        const u = (2 * t - 1) * genislik, x = en * u;
        const y = ustY(u) - boy(u) * oran(2 * t - 1, v);
        return [x, y, onZ(x, y) - derinlik - 0.002 * (1 - u * u)];
      });
    }
    const dudak = new THREE.Color(R.ten).lerp(new THREE.Color(R.dudak), 0.52).getHex();
    const cizgi = alt => Array.from({ length: 17 }, (_, i) => {
      const u = i / 8 - 1, x = en * u, y = ustY(u) - (alt ? boy(u) : 0);
      return [x, y, onZ(x, y) - 0.008];
    });
    ag([
      p(katman(1, 0.009, (_, v) => v), R.agizIc),
      p(katman(0.76, 0.012, (u, v) => 1 - (1 - v) * 0.31 * (1 - u ** 4)), 0xff7887),
      p(katman(0.87, 0.013, (u, v) => v * 0.315 * (1 - u ** 6)), 0xfffaf2),
      p(yay(cizgi(false), 0.004, 0.65), R.agizIc),
      p(yay(cizgi(true), 0.005, 0.72), dudak)
    ], K.bas, M.ten);

    // ---------- İFADELİ BÜYÜK / BADEM / ÇEKİK GÖZLER ve KAŞLAR ----------
    K.gozler = [];
    const ritim = Array.from(tanim.id).reduce((n, c) => n + c.charCodeAt(0), 0);
    K.kirpSure = 3.3 + (ritim % 13) * 0.1;
    K.kirpFaz = 0.45 + (ritim % 12) * 0.22;
    const kas = [];
    const cekik = YP.tip === "cekik", badem = YP.tip === "badem";
    for (const s of [-1, 1]) {
      const x = s * YP.gozX, y = YP.gozY;
      const gz = onZ(x, y) - 0.001;
      const pivot = grup(K.bas, x, y, gz);
      K.gozler.push(pivot);
      pivot.rotation.y = -s * 0.36;
      pivot.rotation.z = s * YP.egim;      // s * (+egim): her iki gözün dış kuyruğu şakağa doğru yukarı kalkar (çekik/badem göz)

      const gx = YP.gx, gy = YP.gy;
      const irisC = new THREE.Color(R.goz);
      const ix = -s * 0.006;
      const irX = gx * 0.592, irY = gy * (cekik ? 0.78 : 0.724);
      // Bombeli iris, tek yüzey üzerinde koyu çevre ve altta ışığı yakalayan lifler.
      const iris = yuzey(36, 8, (t, r) => {
        const a = t * 2 * PI;
        return [ix + irX * r * Math.cos(a), irY * r * Math.sin(a), -0.036 + 0.016 * r * r];
      });
      const lens = [
        p(iris, R.goz),
        p(kure(26), 0xfffbf7, 0, 0, 0, 0, 0, 0, gx, gy, 0.025),
        p(kure(18), 0x110e1b, ix, 0.002, -0.032, 0, 0, 0, irX * 0.62, irY * 0.65, 0.008),
        p(kure(12), 0xffffff, ix + irX * 0.32, irY * 0.37, -0.039, 0, 0, 0, irX * 0.224, irY * 0.224, 0.004),
        p(kure(8), 0xfff8ea, ix - irX * 0.39, -irY * 0.34, -0.038, 0, 0, 0, irX * 0.105, irY * 0.105, 0.003)
      ];

      // Üst kirpik / eyeliner yayı (çekik gözde dış kuyruk zarifçe yukarı uzar)
      const disKuyrukY = cekik ? gy * 0.36 : badem ? gy * 0.20 : gy * 0.10;
      const disKuyrukX = cekik ? gx * 1.12 : gx * 1.04;
      lens.push(p(yay([
        [-s * gx * 0.94, -gy * 0.10, -0.010],
        [-s * gx * 0.42, gy * 0.78, -0.016],
        [s * gx * 0.28, gy * 0.88, -0.015],
        [s * disKuyrukX, disKuyrukY, -0.008]
      ], cekik ? 0.0082 : (kiz ? 0.0078 : 0.0062), 0.72), R.kirpik));

      // Dış kirpik uçları (kızlarda ve Minnoş'ta)
      for (let t = 0; t < YP.kirpik; t++) {
        const oran = t / Math.max(1, YP.kirpik - 1);
        const kx = s * gx * (0.76 + 0.22 * oran);
        const ky = gy * (0.64 - 0.34 * oran) + (cekik ? 0.010 : 0);
        lens.push(p(kapsul(0.0032, 0.019), R.kirpik, kx, ky, -0.012, 0, 0, -s * (0.72 + 0.26 * oran)));
      }
      const irisAg = ag(lens, pivot, gozMat).geometry.attributes;
      const isik = new THREE.Color(0xffbe65);
      for (let i = 0; i < iris.attributes.position.count; i++) {
        const u = (irisAg.position.getX(i) - ix) / irX, v = irisAg.position.getY(i) / irY;
        const r = Math.hypot(u, v), a = Math.atan2(v, u);
        const alt = Math.max(0, -v), lif = 0.12 * Math.cos(16 * a) + 0.08 * Math.sin(11 * a);
        boya.copy(irisC).multiplyScalar(0.83 - v * 0.54 + lif)
          .lerp(isik, alt * (irisC.b < 0.05 && irisC.g < 0.1 ? 0.42 : 0.08))
          .multiplyScalar(r > 0.96 ? 0.15 : 1);
        irisAg.color.setXYZ(i, boya.r, boya.g, boya.b);
      }

      // Üst göz kapağı kıvrımı (gözü yüzeye doğal gömer)
      ag([p(yay([
        [-s * gx * 0.92, gy * 0.12, -0.004],
        [-s * gx * 0.36, gy * 0.96, -0.010],
        [s * gx * 0.34, gy * 1.02, -0.009],
        [s * gx * 0.98, gy * 0.28, -0.003]
      ], cekik ? 0.0065 : 0.0080, 0.75), R.tenGolge)], pivot, M.ten);

      // İfadeli sevimli kaşlar (asla kızgın V-çatık değil; yumuşak ve neşeli kavis)
      const kh = y + gy + (cekik ? 0.038 : 0.032);
      const ke = YP.kasEgim, kv = YP.kasKavis;
      const p0 = [s * (YP.gozX - gx * 0.76), kh - 0.003];
      const p1 = [s * (YP.gozX - gx * 0.16), kh + kv];
      const p2 = [s * (YP.gozX + gx * 0.40), kh + kv * 0.78 + ke * 0.35];
      const p3 = [s * (YP.gozX + gx * 0.90), kh - 0.012 + ke * 0.65];
      kas.push(p(yay(
        [p0, p1, p2, p3].map(([bx, by]) => [bx, by, onZ(bx, by) - 0.007]),
        kiz ? (cekik ? 0.0082 : 0.0095) : 0.0125,
        0.78
      ), R.kas));
    }
    ag(kas, K.bas, M.kumas);

    // Çiller (yanaklarda ve burun kemeri üstünde sevimli serpinti)
    if (tanim.cil) {
      const c = [];
      for (const s of [-1, 1]) {
        for (const [fx, fy, fr] of [[0.135, -0.058, 0.0075], [0.165, -0.072, 0.007], [0.118, -0.080, 0.0065], [0.180, -0.052, 0.0065], [0.055, -0.045, 0.0055]]) {
          c.push(p(kure(6), R.cil, s * fx, fy, onZ(s * fx, fy) - 0.003, 0, 0, 0, fr));
        }
      }
      c.push(p(kure(6), R.cil, 0.012, -0.038, onZ(0.012, -0.038) - 0.004, 0, 0, 0, 0.0055));
      ag(c, K.bas, M.ten);
    }

    // ---------- KOLLAR (oyuncak top-eklem görüntüsü olmadan doğal karpuz kol ya da akıcı tişört/kazak kolu) ----------
    for (const s of [-1, 1]) {
      const omuz = s < 0 ? K.solOmuz : K.sagOmuz, dirsek = s < 0 ? K.solDirsek : K.sagDirsek;
      const kol = [];
      if (tanim.kolsuz) {
        ag([p(kure(16), R.ten, -s * 0.012, -0.025, 0, 0, 0, 0, 0.088, 0.092, 0.088)], omuz, M.ten);
      } else if (uzunKol) {
        kol.push(
          p(lathe([[0,-0.34],[0.061,-0.32],[0.074,-0.26],[0.079,-0.14],[0.092,-0.04],[0.084,0.018],[0.062,0.053],[0.036,0.068],[0,0.073]],18), R.ust, -s * 0.016, 0, 0, 0, 0, s * 0.055)
        );
        ag(kol, omuz);
      } else if (YP.pufKol) {
        // Kız elbiseleri ve tişörtlerinde kapaktaki gibi tatlı kabarık karpuz kol + manşet şeridi
        kol.push(
          p(kure(18), R.ust, -s * 0.010, -0.055, 0, 0, 0, s * 0.12, 0.102, 0.105, 0.100),
          p(simit(0.068, 0.014, PI * 2, 18), R.yaka, 0, -0.138, 0, PI / 2, 0, 0)
        );
        ag(kol, omuz);
      } else {
        // Erkek tişörtlerinde omuzdan akıcı inen doğal kısa kol
        kol.push(
          p(lathe([[0,-0.155],[0.073,-0.15],[0.085,-0.13],[0.094,-0.04],[0.085,0.014],[0.064,0.051],[0.035,0.064],[0,0.069]],18), R.ust, -s * 0.016, 0, 0, 0, 0, s * 0.10),
          p(simit(0.071, 0.012, PI * 2, 16), R.yaka, 0, -0.145, 0, PI / 2, 0, 0)
        );
        ag(kol, omuz);
      }
      if (!uzunKol) ag([p(kapsul(0.059, 0.20), R.ten, 0, -0.17, 0)], omuz, M.ten);
      const on = [];
      if (uzunKol) on.push(p(kapsul(0.060, 0.135), R.ust, 0, -0.08, 0), p(simit(0.054, 0.016, PI * 2, 16), R.ust2, 0, -0.17, 0, PI / 2, 0, 0));
      ag(on, dirsek);
      const el = [
        p(kure(14), R.ten, 0, -0.248, -0.004, 0, 0, 0, 0.046, 0.068, 0.064),
        p(kapsul(0.017, 0.035), R.ten, -s * 0.03, -0.235, -0.046, 0.5, 0, s * 0.55)
      ];
      if (!uzunKol) el.push(p(kapsul(0.056, 0.15), R.ten, 0, -0.09, 0));
      else el.push(p(kapsul(0.045, 0.06), R.ten, 0, -0.18, 0));
      for (let f = 0; f < 4; f++) { const u = f - 1.5; el.push(p(kapsul(0.016, 0.04 - Math.abs(u) * 0.005), R.ten, -s * 0.004, -0.31 + Math.abs(u) * 0.005, u * 0.027, u * 0.07, 0, 0)); }
      ag(el, dirsek, M.ten);
      const kapali=dirsek.children.at(-1);
      const acik=el.slice(0,-4);
      for(let f=0;f<4;f++){
        const u=f-1.5;
        acik.push(p(kapsul(0.017,0.069-Math.abs(u)*0.009),R.ten,u*0.041,-0.324+Math.abs(u)*0.007,0,0.32,0,u*0.21));
      }
      ag(acik,dirsek,M.ten);
      const parmak=dirsek.children.at(-1); parmak.visible=false;
      K.eller.push({kapali,parmak});
    }

    // ---------- BACAKLAR ve SPOR AYAKKABILAR ----------
    for (const s of [-1, 1]) {
      const ust_ = s < 0 ? K.solKalca : K.sagKalca, diz = s < 0 ? K.solDiz : K.sagDiz;
      const ub = [], ubTen = [];
      if (pantolon) ub.push(p(kapsul(0.088, 0.3), altRenk, 0, -0.2, 0));
      else if (sortlu) { ub.push(p(kapsul(0.095, 0.105), altRenk, 0, -0.08, 0)); ubTen.push(p(kapsul(0.08, 0.26), R.ten, 0, -0.22, 0)); }
      else ubTen.push(p(kapsul(0.082, 0.3), alt === "tayt" ? R.alt : (R.tayt || R.ten), 0, -0.2, 0));
      ag(ub, ust_); ag(ubTen, ust_, R.tayt && !pantolon && !sortlu ? M.dokuma : M.ten);
      const ab = [], abTen = [];
      if (pantolon) ab.push(p(kapsul(0.075, 0.24), altRenk, 0, -0.14, 0), p(simit(0.074, 0.016, PI * 2, 16), R.ust2 === R.alt ? R.kemer : altRenk, 0, -0.27, 0, PI / 2, 0, 0));
      else if (R.tayt) ab.push(p(kapsul(0.066, 0.24), R.tayt, 0, -0.16, 0));
      else abTen.push(p(kapsul(0.07, 0.24), R.ten, 0, -0.16, 0));
      ab.push(p(sil(14), R.corap, 0, -0.3, 0, 0, 0, 0, 0.068, 0.07, 0.068));
      ag(ab, diz); ag(abTen, diz, M.ten);
      const ay = [
        p(yKutu(0.154, 0.096, 0.262, 0.046), R.ayakkabi, 0, -0.37, -0.04),
        p(kure(14), R.ayakkabi, 0, -0.373, -0.155, 0, 0, 0, 0.078, 0.051, 0.072),
        p(yKutu(0.166, 0.036, 0.292, 0.016), R.taban, 0, -0.417, -0.05),
        p(kure(12), R.taban, 0, -0.402, -0.179, 0, 0, 0, 0.083, 0.028, 0.062),
        p(simit(0.066, 0.014, PI * 2, 16), R.taban, 0, -0.33, 0.02, PI / 2, 0, 0, 1, 1.12, 1),
        p(yKutu(0.134, 0.029, 0.03, 0.009), R.yaka, 0, -0.364, 0.086)
      ];
      for (let i = 0; i < 3; i++) for (const yan of [-1, 1]) {
        ay.push(p(kapsul(0.0055, 0.073), R.bagcik, 0, -0.312 - i * 0.004, -0.064 - i * 0.029, 0, yan * 0.31, PI / 2));
        ay.push(p(kure(8), R.taban, yan * 0.041, -0.32 - i * 0.004, -0.064 - i * 0.029, 0, 0, 0, 0.008));
      }
      ag(ay, diz, M.dokuma);
    }

    // ---------- SAÇ ve SÜSLER ----------
    if (tanim.sac) tanim.sac(B); else varsayilanSac(B);
    if (tanim.ekle) tanim.ekle(B);
    return K;
  }

  function varsayilanSac(B) {
    const { p, kure, R } = B;
    const s = [p(kure(24), R.sac, 0, 0.07, 0.035, 0, 0, 0, 0.312, 0.29, 0.3)];
    for (let i = -3; i <= 3; i++) s.push(p(kure(10), i % 2 ? R.sacAcik : R.sac, i * 0.06, 0.2 - Math.abs(i) * 0.012, -0.235 + Math.abs(i) * 0.02, 0.5, 0, i * 0.2, 0.055, 0.07, 0.05));
    B.ag(s, B.bas);
  }

  const cocukYap = tanim => { const K = iskelet(tanim.cinsiyet); giydir(K, tanim); return K; };
  return { gozKirp, iskelet, giydir, cocukYap, soy };
}

export const VARSAYILAN = {
  ten: 0xf6cfae, tenGolge: 0xe6ad8a, yanak: 0xff9e9e, dudak: 0xc2453f, agizIc: 0x6e1a2a,
  goz: 0x5a3a22, kirpik: 0x241614, kas: 0x4a2e1e, cil: 0xc98761,
  sac: 0x4a2c1a, sacAcik: 0x6b4429, sacKoyu: 0x331d10,
  ust: 0x3aa0ff, ust2: 0xffffff, yaka: 0x2a80d8, alt: 0x3c5a99, kemer: 0x2b3f6e,
  corap: 0xffffff, ayakkabi: 0xff4d4d, taban: 0xffffff, bagcik: 0xffffff, etekSus: 0
};
