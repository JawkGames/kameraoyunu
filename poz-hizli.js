// HIZLI ALGILAMA YOLU (WebGPU). Bugünkü yolun aynı vücut modelini (MediaPipe pose, 33 nokta) LiteRT.js ile doğrudan ekran kartında çalıştırır:
// kamera karesi işlemciye hiç inmez, oyuncunun çevresi bir hesap gölgelendiricisiyle kırpılıp modele verilir, geri yalnız noktalar okunur.
// Oyuncuyu ilk kez bulmak MediaPipe'ın işidir (poz-isci.js); sonra her karede kırpma alanı bir önceki karenin noktalarından çıkar.
// Hangi cihazda açılacağına index.html algDene karar verir: yalnız ölçülen süre bugünkü yoldan belirgin kısaysa.
//   const h = await hizliKur({ kutuphane, wasm, model }); h.bul(noktalar33[], en, boy); await h.coz(kare, en, boy) → [{ landmarks }] ya da null
const BOY = 256, GEN = 1.25;      // modelin giriş boyu • kırpma payı
const KIRP = `
struct A { mrk: vec2f, eks: vec2f, boy: vec2f, bos: vec2f };
@group(0) @binding(0) var kare: texture_2d<f32>;
@group(0) @binding(1) var ornek: sampler;
@group(0) @binding(2) var<uniform> a: A;
@group(0) @binding(3) var<storage, read_write> cik: array<f32>;
fn al(p: vec2f) -> vec3f {
  let q = (p / ${BOY}. - .5); let uv = (a.mrk + vec2f(q.x * a.eks.x - q.y * a.eks.y, q.x * a.eks.y + q.y * a.eks.x)) / a.boy;
  let ic = step(0., uv.x) * step(0., uv.y) * step(uv.x, 1.) * step(uv.y, 1.);
  return textureSampleLevel(kare, ornek, uv, 0.).rgb * ic;
}
@compute @workgroup_size(8, 8) fn ana(@builtin(global_invocation_id) g: vec3u) {
  let p = vec2f(g.xy) + .25; let r = (al(p) + al(p + vec2f(.5, 0.)) + al(p + vec2f(0., .5)) + al(p + .5)) * .25; let i = (g.y * ${BOY}u + g.x) * 3u;
  cik[i] = r.x; cik[i + 1u] = r.y; cik[i + 2u] = r.z;
}`;
// Görev dosyası (.task) sıkıştırılmamış bir zip'tir: içindeki nokta modeli olduğu yerden okunur
export function modelAyikla(ham, ad = "pose_landmarks_detector.tflite") {
  const d = new DataView(ham), yazi = new TextDecoder(); let s = ham.byteLength - 22; while (s >= 0 && d.getUint32(s, true) !== 0x06054b50) s--;      // zip'in sonundaki liste
  if (s >= 0) for (let i = d.getUint32(s + 16, true), k = d.getUint16(s + 10, true); k--;) {
    const an = d.getUint16(i + 28, true), yer = d.getUint32(i + 42, true), boy = d.getUint32(i + 24, true), sik = d.getUint16(i + 10, true);
    if (yazi.decode(new Uint8Array(ham, i + 46, an)) === ad) { if (sik) throw new Error("model sıkıştırılmış"); const bas = yer + 30 + d.getUint16(yer + 26, true) + d.getUint16(yer + 28, true); return new Uint8Array(ham.slice(bas, bas + boy)); }
    i += 46 + an + d.getUint16(i + 30, true) + d.getUint16(i + 32, true);
  }
  throw new Error("model bulunamadı");
}
const sig = x => 1 / (1 + Math.exp(-x));
// Kırpma alanı: 33. nokta kalça ortası, 34. nokta vücut çemberinin üstü → merkez, yarıçap ve gövdenin açısı
export function alanCikar(k, t) {
  const dx = t.x - k.x, dy = t.y - k.y, r = Math.hypot(dx, dy), aci = Math.PI / 2 - Math.atan2(-dy, dx);
  return { x: k.x, y: k.y, boy: r * 2 * GEN, aci: aci - 2 * Math.PI * Math.floor((aci + Math.PI) / (2 * Math.PI)) };
}
// MediaPipe'ın 33 noktasından ilk alan (piksel): çember üstü omuz ortası yönünde, bütün vücudu içine alacak uzaklıkta
export function ilkAlan(n, en, boy) {
  const p = i => ({ x: n[i].x * en, y: n[i].y * boy }), or = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const k = or(p(23), p(24)), o = or(p(11), p(12)), g = Math.hypot(o.x - k.x, o.y - k.y) || 1; let r = g * 1.9;
  for (let i = 0; i < 33; i++) if ((n[i].visibility ?? 1) > .5) { const q = p(i); r = Math.max(r, Math.hypot(q.x - k.x, q.y - k.y) * .98); }
  return alanCikar(k, { x: k.x + (o.x - k.x) / g * r, y: k.y + (o.y - k.y) / g * r });
}
export async function hizliKur({ kutuphane, wasm, model }) {
  if (!self.navigator?.gpu) throw new Error("WebGPU yok");
  const L = await import(kutuphane), eski = self.importScripts;
  self.importScripts = u => { const x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); if (x.status && x.status !== 200) throw new Error("LiteRT inmedi"); (0, eval)(x.responseText); };      // modül iş parçacığında importScripts çalışmaz: yükleyici aynı işi gören bununla alınır
  self.Module = { locateFile: f => wasm.replace(/\/?$/, "/") + f };
  try { await L.loadLiteRt(wasm); } finally { self.importScripts = eski; }
  const ham = await (await fetch(model)).arrayBuffer(), ag = await L.loadAndCompile(modelAyikla(ham), { accelerator: "webgpu" });
  const cihaz = L.getWebGpuDevice(); if (!cihaz) throw new Error("WebGPU aygıtı yok");
  const cb = ag.getOutputDetails(), say = d => [...d.shape].reduce((a, b) => a * b, 1), sira = n => cb.findIndex(d => say(d) === n), sNok = sira(195), sVar = sira(1), sIsi = sira(64 * 64 * 39);
  if (sNok < 0 || sVar < 0) throw new Error("model çıkışı beklenen gibi değil");
  const D = self.GPUBufferUsage, tampon = cihaz.createBuffer({ size: BOY * BOY * 3 * 4, usage: D.STORAGE | D.COPY_SRC | D.COPY_DST }), ayar = cihaz.createBuffer({ size: 32, usage: D.UNIFORM | D.COPY_DST });
  const boru = await cihaz.createComputePipelineAsync({ layout: "auto", compute: { module: cihaz.createShaderModule({ code: KIRP }), entryPoint: "ana" } }), ornek = cihaz.createSampler({ magFilter: "linear", minFilter: "linear" });
  const giris = new L.Tensor(tampon, [1, BOY, BOY, 3], "float32");
  let alanlar = [], koptu = false; cihaz.lost.then(() => { koptu = true; });
  // Isı haritası ince ayarı: nokta, haritada çevresindeki en güçlü yere doğru kaydırılır (uzuv uçlarında belirgin iyileşme)
  function incelt(q, i, h) {
    const cx = Math.floor(q.x / 4), cy = Math.floor(q.y / 4); if (cx < 0 || cy < 0 || cx > 63 || cy > 63) return; let t = 0, x = 0, y = 0, en = 0;
    for (let r = Math.max(0, cy - 3); r <= Math.min(63, cy + 3); r++) for (let c = Math.max(0, cx - 3); c <= Math.min(63, cx + 3); c++) { const g = sig(h[(r * 64 + c) * 39 + i]); t += g; x += c * g; y += r * g; en = Math.max(en, g); }
    if (en >= .5 && t > 0) { q.x = x / t * 4; q.y = y / t * 4; }
  }
  // Kare bir kez dokuya alınır (iki oyuncu aynı dokudan kırpılır). Kamera karesini doğrudan alamayan cihazda (ilk karede denetlenir) önce resme çevrilir.
  let doku = null, dogrudan = true, denendi = false;
  async function kareAl(kare) {
    const w = kare.displayWidth || kare.width, h = kare.displayHeight || kare.height, al = k => cihaz.queue.copyExternalImageToTexture({ source: k }, { texture: doku }, [w, h]);
    if (!doku || doku.width !== w || doku.height !== h) { doku?.destroy(); const T = self.GPUTextureUsage; doku = cihaz.createTexture({ size: [w, h], format: "rgba8unorm", usage: T.TEXTURE_BINDING | T.COPY_DST | T.RENDER_ATTACHMENT }); }
    if (dogrudan && !denendi) { denendi = true; cihaz.pushErrorScope("validation"); try { al(kare); } catch (e) { dogrudan = false; } if (await cihaz.popErrorScope()) dogrudan = false; if (dogrudan) return; }
    if (dogrudan) { al(kare); return; }
    const b = await createImageBitmap(kare); al(b); b.close();
  }
  async function kisi(A, en, boy) {
    const c = Math.cos(A.aci) * A.boy, s = Math.sin(A.aci) * A.boy;
    cihaz.queue.writeBuffer(ayar, 0, new Float32Array([A.x, A.y, c, s, en, boy, 0, 0]));
    const e = cihaz.createCommandEncoder(), g = e.beginComputePass(); g.setPipeline(boru);
    g.setBindGroup(0, cihaz.createBindGroup({ layout: boru.getBindGroupLayout(0), entries: [{ binding: 0, resource: doku.createView() }, { binding: 1, resource: ornek }, { binding: 2, resource: { buffer: ayar } }, { binding: 3, resource: { buffer: tampon } }] }));
    g.dispatchWorkgroups(BOY / 8, BOY / 8); g.end(); cihaz.queue.submit([e.finish()]);
    const cik = await ag.run(giris);
    try {
      const [n, v, h] = await Promise.all([cik[sNok].data(), cik[sVar].data(), sIsi >= 0 ? cik[sIsi].data() : null]);
      if (!(v[0] >= .5)) return null;
      const l = []; for (let i = 0; i < 35; i++) {
        const q = { x: n[i * 5], y: n[i * 5 + 1], z: n[i * 5 + 2] }; if (h) incelt(q, i, h);
        const u = q.x / BOY - .5, w = q.y / BOY - .5;
        l.push({ x: (A.x + u * c - w * s) / en, y: (A.y + u * s + w * c) / boy, z: q.z / BOY * A.boy / en, visibility: Math.min(sig(n[i * 5 + 3]), 1) });
      }
      return l;
    } finally { for (const t of cik) t.delete(); }
  }
  return {
    get koptu() { return koptu; }, get say() { return alanlar.length; },
    // MediaPipe'ın bulduğu kişiler: izlenen birine çok yakın olan yeniden eklenmez
    bul(kisiler, en, boy, kac) { for (const n of kisiler || []) { if (alanlar.length >= kac) break; const A = ilkAlan(n, en, boy); if (alanlar.every(b => Math.hypot(b.x - A.x, b.y - A.y) > Math.min(A.boy, b.boy) * .15)) alanlar.push(A); } },
    birak() { alanlar = []; },
    async coz(kare, en, boy, kac) {
      alanlar.length = Math.min(alanlar.length, kac); if (alanlar.length) await kareAl(kare); const l = [], yeni = [];
      for (const A of alanlar) {
        const n = await kisi(A, en, boy); if (!n) continue;
        const p = i => ({ x: n[i].x * en, y: n[i].y * boy }), B = alanCikar(p(33), p(34)); if (!(B.boy > 20) || yeni.some(b => Math.hypot(b.x - B.x, b.y - B.y) < Math.min(B.boy, b.boy) * .15)) continue;      // iki alan aynı kişiye kaydıysa biri bırakılır
        yeni.push(B); l.push(n.slice(0, 33));
      }
      alanlar = yeni; return l.length ? l : null;
    }
  };
}
