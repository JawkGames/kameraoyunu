// Hareket algılama iş parçacığı (modül worker).
// Vücut noktalarını bulur, sadece gereken 13 noktayı geri yollar; algılama oyunun çizimini hiç bekletmez.
// Kare iki yoldan gelir:  "akis" (doğrudan yol): kamera akışı bu iş parçacığına bağlanır, kare oyunun çizim sırasını hiç beklemez.
//                         (Chrome: sayfa akışı kurup yollar; Safari 18+: "akisIz" ile kamera izi yollanır, akış burada kurulur.)
//                         "kare" (eski yol): akış bağlanamayan cihazda ana sayfa kareyi kopyalayıp yollar.
let alg = null, elAlg = null, elKuruluyor = false, kurulum = null, kisiSay = 3;      // elAlg: el modeli (21 nokta), sadece isteyen oyunda kurulur
// burun, omuzlar, dirsekler, bilekler, kalçalar | dizler, ayak bilekleri
const NOKTA = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

// Düzen: [0..26] ilk 9 nokta (x, y, görünürlük) · [27..35] ilk 9 noktanın derinliği (z)
//        [36..47] dizler + ayak bilekleri (x, y, görünürlük) · [48..51] onların derinliği
// En çok 2 kişi: her kişi 52 sayı, art arda (ana oyuncuyu sayfa seçer, arkadaki kişiyi fark eder)
function paketle(sonuc) {
  const l = sonuc && sonuc.landmarks;
  if (!l || !l.length) return null;
  const v = new Float32Array(52 * l.length);
  l.forEach((n, k) => {
    const o = k * 52;
    for (let i = 0; i < 13; i++) {
      const q = n[NOKTA[i]], g = q.visibility === undefined ? 1 : q.visibility;
      if (i < 9) { v[o + i * 3] = q.x; v[o + i * 3 + 1] = q.y; v[o + i * 3 + 2] = g; v[o + 27 + i] = q.z || 0; }
      else { const j = i - 9; v[o + 36 + j * 3] = q.x; v[o + 37 + j * 3] = q.y; v[o + 38 + j * 3] = g; v[o + 48 + j] = q.z || 0; }
    }
  });
  return v;
}

// El paketi: en çok 2 el, her el 21 nokta (x, y) = 42 sayı, art arda
function elPaketle(sonuc) {
  const l = sonuc && sonuc.landmarks;
  if (!l || !l.length) return new Float32Array(0);
  const v = new Float32Array(42 * Math.min(2, l.length));
  for (let k = 0; k < Math.min(2, l.length); k++) for (let i = 0; i < 21; i++) { v[k * 42 + i * 2] = l[k][i].x; v[k * 42 + i * 2 + 1] = l[k][i].y; }
  return v;
}

// Zaman: iki iş parçacığının saati farklı başlar, bu yüzden bütün zamanlar "timeOrigin + now" (ms) olarak gider.
const simdi = () => performance.timeOrigin + performance.now();
let durum = { dur: true, el: false, kisi: 3, ara: 0 }, sonZaman = 0, elSira = 0, okur = null, okurIz = null, olcum = false;      // olcum: hız denemesi, noktalar yollanmaz

// Hızlı yol (poz-hizli.js, WebGPU): noktaları o bulur; MediaPipe yalnız kişiyi ilk kez bulmak ya da eksik ikinci oyuncuyu aramak için çalışır.
let hizli = null, aramaT = -1e9;
async function hizliBul(kare, t) {
  const en = kare.displayWidth || kare.width, boy = kare.displayHeight || kare.height; let l = null;
  try { if (hizli.koptu) throw new Error("ekran kartı bağlantısı koptu"); l = await hizli.coz(kare, en, boy, Math.min(2, kisiSay)); }
  catch (h) { hizli = null; self.postMessage({ tip: "hizliBitti", mesaj: String((h && h.message) || h) }); return { r: alg.detectForVideo(kare, t), h: false }; }
  if (l && (l.length >= Math.min(2, kisiSay) || t - aramaT < 700)) return { r: { landmarks: l }, h: true };
  aramaT = t; const r = alg.detectForVideo(kare, t); hizli.bul(r.landmarks, en, boy, Math.min(2, kisiSay));
  return { r: l && l.length >= (r.landmarks || []).length ? { landmarks: l } : r, h: false };
}
async function algila(kare, zaman, ek) {
  let veri = null, hata = null, el = null;
  if (durum.kisi && durum.kisi !== kisiSay) { kisiSay = durum.kisi; try { await alg.setOptions({ numPoses: kisiSay }); } catch (h) {} }
  const t0 = performance.now(), t = sonZaman = Math.max(sonZaman + 1, t0);      // modele giden zaman hep artmalı
  let hz = false;
  try { if (hizli) { const s = await hizliBul(kare, t); veri = paketle(s.r); hz = s.h; } else veri = paketle(alg.detectForVideo(kare, t)); } catch (h) { hata = String((h && h.message) || h); }
  const sure = performance.now() - t0;
  if (durum.el && elAlg && ++elSira % 2 === 0) { try { el = elPaketle(elAlg.detectForVideo(kare, t)); } catch (h) {} }
  try { kare.close(); } catch (h) {}
  const aktar = []; if (veri && !olcum) aktar.push(veri.buffer); if (el) aktar.push(el.buffer);
  self.postMessage({ tip: "sonuc", veri: olcum ? null : veri, el, hata, zaman, sure, kisi: kisiSay, hizli: hz, ...ek }, aktar);
}

// Doğrudan yol: her turda EN YENİ kare alınır (akış yalnız son kareyi tutar), bekleyen eski kare birikmez.
// ara (ms): iki algılama arası en az süre; 60 karelik kamerada güçlü cihaz her kareyi, ötekiler en taze ikinci kareyi işler (ekran kartı oyuna kalır).
// kam: kameranın gerçek kare aralığı (ms), isik: ortalama parlaklık (0..255); ikisi de gecikme payını ve kamera hızını ayarlamak için sayfaya gider.
let isikTuval = null, isikT = -1e9, isik = -1;
function isikOlc(k) {
  const t = performance.now(); if (t - isikT < 1500) return; isikT = t;
  try {
    const c = (isikTuval ||= new OffscreenCanvas(16, 12)).getContext("2d", { willReadFrequently: true }); c.drawImage(k, 0, 0, 16, 12);
    const d = c.getImageData(0, 0, 16, 12).data; let top = 0; for (let i = 0; i < d.length; i += 4) top += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; isik = top / (d.length / 4);
  } catch (h) { isikT = Infinity; }
}
async function akisOku(akis, iz = null) {
  const r = okur = akis.getReader(); okurIz = iz; let fark = Infinity, sonTs = 0, kam = 0, sonBas = -1e9;
  try {
    for (;;) {
      const { value: k, done } = await r.read();
      if (done || okur !== r) { if (k) k.close(); break; }
      const varis = simdi(), ts = k.timestamp / 1000;
      if (sonTs && ts > sonTs) { const a = ts - sonTs; kam = !kam || a < kam ? Math.max(a, 5) : kam + Math.min(a - kam, kam) * .04; } sonTs = ts;      // atlanan kareler aralığı büyütmesin: alttan izlenir
      if (durum.dur || !alg || varis - sonBas < durum.ara - 5) { k.close(); continue; }
      sonBas = varis;
      // Çekim anı: tarayıcı veriyorsa o; yoksa karenin kendi saatinden (varış titremesi ayıklanır, saat kayması yavaşça izlenir)
      let cekim = 0; try { const c = k.metadata && k.metadata().captureTime; if (c) { const a = performance.timeOrigin + c; if (varis - a >= 0 && varis - a < 250) cekim = a; } } catch (h) {}
      fark = Math.min(fark + .05, varis - ts); if (Math.abs(varis - ts - fark) > 400) fark = varis - ts;
      isikOlc(k);
      await algila(k, cekim || ts + fark, { kam, isik, varis, cekim: !!cekim, en: k.displayWidth, boy: k.displayHeight, don: k.rotation || 0, akis: true });
    }
  } catch (h) { self.postMessage({ tip: "akisBitti", mesaj: String((h && h.message) || h) }); }
}

self.onmessage = async (e) => {
  const m = e.data;
  if (m.tip === "kur") {
    try {
      const v = await import(m.kutuphane);
      const ayar = (delege) => ({
        baseOptions: { modelAssetPath: m.model, delegate: delege },
        runningMode: "VIDEO", numPoses: kisiSay,      // ilk değer 3; sonra sayfanın istediği sayı (kare mesajındaki kisi)
        minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5
      });
      const webgpu = m.delege === "WEBGPU"; let delege = webgpu ? "GPU" : m.delege || "GPU"; olcum = !!m.olcum;
      // Wasm yükleyicisini bir kez al; GPU olmazsa CPU ile ikinci kez kurabilmek için elde tutulur
      const fabrika = (await import(m.wasm + "/vision_wasm_module_internal.js")).default;
      const fs = { wasmBinaryPath: m.wasm + "/vision_wasm_module_internal.wasm" };
      const kur = (delege) => { self.ModuleFactory = fabrika; return v.PoseLandmarker.createFromOptions(fs, ayar(delege)); };
      try { alg = await kur(delege); }
      catch (h) { if (delege === "CPU") throw h; delege = "CPU"; alg = await kur("CPU"); }
      kurulum = { v, fabrika, fs, delege };
      if (webgpu) try { hizli = await (await import("./poz-hizli.js")).hizliKur({ ...m.hizli, model: m.model }); } catch (h) { console.warn("WebGPU algılama açılamadı:", (h && h.message) || h); }
      self.postMessage({ tip: "hazir", delege: hizli ? "WEBGPU" : delege });
    } catch (h) {
      self.postMessage({ tip: "hata", mesaj: String((h && h.message) || h) });
    }
  } else if (m.tip === "elKur") {      // el modeli: parmakla nişan alma gibi oyunlar ister; bir kez kurulur
    if (elAlg || elKuruluyor || !kurulum) return;
    elKuruluyor = true;
    const { v, fabrika, fs, delege } = kurulum;
    const ayar = d => ({ baseOptions: { modelAssetPath: m.model, delegate: d }, runningMode: "VIDEO", numHands: 2, minHandDetectionConfidence: 0.4, minHandPresenceConfidence: 0.4, minTrackingConfidence: 0.4 });
    try { self.ModuleFactory = fabrika; elAlg = await v.HandLandmarker.createFromOptions(fs, ayar(delege)); }
    catch (h) { try { self.ModuleFactory = fabrika; elAlg = await v.HandLandmarker.createFromOptions(fs, ayar("CPU")); } catch (h2) { self.postMessage({ tip: "elHata", mesaj: String((h2 && h2.message) || h2) }); } }
    elKuruluyor = false;
  } else if (m.tip === "durum") Object.assign(durum, m.durum);
  else if (m.tip === "olcum") olcum = m.ac;
  else if (m.tip === "akis") akisOku(m.akis);
  else if (m.tip === "akisIz") {
    try { akisOku(new self.MediaStreamTrackProcessor({ track: m.iz, maxBufferSize: 1 }).readable, m.iz); }
    catch (h) { try { m.iz.stop(); } catch (y) {} self.postMessage({ tip: "akisBitti", mesaj: String((h && h.message) || h) }); }
  } else if (m.tip === "akisBirak") { const r = okur, z = okurIz; okur = okurIz = null; if (r) r.cancel().catch(() => {}); if (z) z.stop(); }
  else if (m.tip === "kare") await algila(m.bmp, m.zaman, { varis: m.varis, cekim: m.cekim });
};
