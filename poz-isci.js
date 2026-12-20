// Hareket algılama iş parçacığı (modül worker).
// Kamera karesini ana sayfadan alır, vücut noktalarını bulur, sadece gereken 13 noktayı geri yollar.
// Böylece algılama oyunun çizimini hiç bekletmez.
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
      let delege = "GPU";
      // Wasm yükleyicisini bir kez al; GPU olmazsa CPU ile ikinci kez kurabilmek için elde tutulur
      const fabrika = (await import(m.wasm + "/vision_wasm_module_internal.js")).default;
      const fs = { wasmBinaryPath: m.wasm + "/vision_wasm_module_internal.wasm" };
      const kur = (delege) => { self.ModuleFactory = fabrika; return v.PoseLandmarker.createFromOptions(fs, ayar(delege)); };
      try { alg = await kur("GPU"); }
      catch (h) { delege = "CPU"; alg = await kur("CPU"); }
      kurulum = { v, fabrika, fs, delege };
      self.postMessage({ tip: "hazir", delege });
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
  } else if (m.tip === "kare") {
    let veri = null, hata = null, el = null;
    if (m.kisi && m.kisi !== kisiSay) { kisiSay = m.kisi; try { await alg.setOptions({ numPoses: kisiSay }); } catch (h) {} }      // 1 kişilikte 2, 2 kişilikte 3 kişi aranır
    try { veri = paketle(alg.detectForVideo(m.bmp, m.zaman)); } catch (h) { hata = String((h && h.message) || h); }
    if (m.el && elAlg) { try { el = elPaketle(elAlg.detectForVideo(m.bmp, m.zaman)); } catch (h) {} }
    try { m.bmp.close(); } catch (h) {}
    const aktar = []; if (veri) aktar.push(veri.buffer); if (el) aktar.push(el.buffer);
    self.postMessage({ tip: "sonuc", veri, el, hata, zaman: m.zaman }, aktar);
  }
};
