// Dünya ölçeğinde ayrıntı dokusu. Pist, işaret ve mevcut zemin desenleri temel katmanda kalır.
export default function kaplamaKur(O) {
  const { THREE, dokuYap } = O;
  const desenler = new Map();
  const ayarlar = {
    cim: [7.8, 0.68, 0.062],
    toprak: [7.2, 0.64, 0.075],
    asfalt: [4.4, 0.46, 0.045],
    tahta: [5.6, 0.48, 0.08],
    kar: [6.4, 0.28, 0.09],
    buz: [9.5, 0.22, 0.045],
    kum: [6.8, 0.47, 0.1],
    salon: [6.2, 0.39, 0.08],
    kaya: [5.4, 0.53, 0.078],
    tas: [4.9, 0.52, 0.12]
  };

  function desen(tur) {
    if (desenler.has(tur)) return desenler.get(tur);
    const doku = dokuYap(256, 256, (c, w, h) => {
      let tohum = 6737;
      const rast = () => ((tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0) / 4294967296);
      const grid = Float32Array.from({ length: 64 * 64 }, rast);
      function gurultu(x, y, n) {
        x *= n; y *= n;
        const ix = Math.floor(x), iy = Math.floor(y);
        const dx = x - ix, dy = y - iy;
        const a = dx * dx * (3 - 2 * dx), b = dy * dy * (3 - 2 * dy);
        const v = (u, v) => grid[((iy + v) % n) * 64 + (ix + u) % n];
        return (v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b;
      }
      const img = c.createImageData(w, h);
      for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
        const x = px / w, y = py / h;
        const temel = 0.48 * gurultu(x, y, 4) + 0.26 * gurultu(x, y, 11) + 0.18 * gurultu(x, y, 24) + 0.08 * gurultu(x, y, 59);
        let tahil = (rast() - 0.5) * (tur === "kar" || tur === "buz" ? 17 : 30);
        if (tur === "tahta") tahil += 11 * Math.sin(x * 18 * Math.PI * 2 + gurultu(x, y, 6) * 8);
        if (tur === "kum") tahil += 13 * Math.sin(y * 10 * Math.PI * 2 + gurultu(x, y, 5) * 7);
        const deger = 129 + (temel - 0.5) * 127 + tahil;
        const i = (py * w + px) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = deger;
        img.data[i + 3] = 255;
      }
      c.putImageData(img, 0, 0);
      if (tur === "cim" || tur === "toprak" || tur === "asfalt" || tur === "kaya") {
        const cim = tur === "cim";
        for (let i = 0; i < (cim ? 4400 : 2200); i++) {
          const x = rast() * w, y = rast() * h, boy = 1 + rast() ** 2 * (cim ? 5 : 3);
          const en = cim ? 0.8 + rast() * 0.7 : boy * 0.76;
          const aci = cim ? rast() * 2 - 1 : rast() * Math.PI;
          for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
            if (x + ox < -7 || x + ox > w + 7 || y + oy < -7 || y + oy > h + 7) continue;
            c.fillStyle = "rgba(30,30,30,.21)";
            c.beginPath(); c.ellipse(x + ox + 0.6, y + oy + 0.8, en, boy, aci, 0, Math.PI * 2); c.fill();
            c.fillStyle = i % 3 ? "rgba(218,218,218,.32)" : "rgba(68,68,68,.35)";
            c.beginPath(); c.ellipse(x + ox, y + oy, en, boy, aci, 0, Math.PI * 2); c.fill();
          }
        }
      }
    });
    doku.colorSpace = THREE.NoColorSpace;
    O.kaliteDokuKaydet?.(doku);
    desenler.set(tur, doku);
    return doku;
  }

  const kaplanan = new WeakMap();
  function uygula(m, tur, eksen = "xz") {
    if (!m?.isMeshStandardMaterial || !ayarlar[tur]) return;
    const onceki = kaplanan.get(m);
    if (onceki?.tur === tur && onceki.eksen === eksen) return;
    const taban = onceki?.taban || m.onBeforeCompile;
    const program = onceki?.program ?? (m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? "" : m.customProgramCacheKey());
    const [boy, etki, kabarti] = ayarlar[tur];
    const doku = desen(tur);
    kaplanan.set(m, { tur, eksen, taban, program });
    m.customProgramCacheKey = () => program + "|yuzey:" + tur + ":" + eksen;
    const mimari = eksen === "mimari";
    m.onBeforeCompile = function (shader, renderer) {
      taban.call(this, shader, renderer);
      shader.uniforms.grafikDuzeyi = O.grafikDuzeyi;
      shader.uniforms.yuzeyDetay = { value: doku };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec2 yuzeyKonumu;")
        .replace("#include <project_vertex>", `#include <project_vertex>
          ${mimari ? `vec3 yu=(modelMatrix * vec4(transformed, 1.0)).xyz;
            vec3 no=abs(mat3(modelMatrix)*objectNormal);
            vec2 koordinat=no.y>max(no.z,no.x) ? yu.xz : no.x>no.z ? yu.zy : yu.xy;
            yuzeyKonumu=koordinat / ${boy.toFixed(2)};` :
            `yuzeyKonumu = (modelMatrix * vec4(transformed,1.0)).${eksen} / ${boy.toFixed(2)};`}`);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 yuzeyKonumu;\nuniform sampler2D yuzeyDetay; uniform float grafikDuzeyi;")
        .replace("#include <map_fragment>", `#include <map_fragment>
          float detay = texture2D(yuzeyDetay, yuzeyKonumu).r - 0.5;
          float alan = 0.0;
          if (grafikDuzeyi < 1.5) alan = texture2D(yuzeyDetay, yuzeyKonumu * 0.21).r - 0.5;
          if (grafikDuzeyi < 0.5) {
            vec2 inceUV = mat2(3.1, -2.3, 2.3, 3.1) * yuzeyKonumu;
            float ince = texture2D(yuzeyDetay, inceUV).r - 0.5;
            detay += ince * 0.38 * (1.0 - smoothstep(3.0, 19.0, vViewPosition.z));
          }
          diffuseColor.rgb *= 1.0 + detay * ${etki.toFixed(2)} + alan * ${(etki * 0.73).toFixed(2)};`)
        .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          roughnessFactor = clamp(roughnessFactor - detay * 0.29 - alan * 0.18, 0.06, 1.0);`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
          if (grafikDuzeyi < 1.5) {
          vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition);
          vec3 rx = cross(dy, normal), ry = cross(normal, dx);
          float det = dot(dx, rx);
          vec3 gr = (dFdx(detay) * rx + dFdy(detay) * ry) * sign(det);
          normal = normalize(max(abs(det), 0.000001) * normal + gr * ${kabarti.toFixed(3)});
          }`);
    };
    m.needsUpdate = true;
  }

  // Oyunların düz taban plakaları: küçük hedefler, çizgiler ve su bu taramanın dışında.
  const zeminTurleri = {
    cim: "balon cim dusman gokart isik kaleci kule park tirmanis tren ucurtma vurus ziplama",
    toprak: "kepce kovboy okcu saklambac tank",
    asfalt: "gazete itfaiye taksi",
    tahta: "boks dans davul duvar ip kirma",
    kar: "kayak",
    buz: "hokey",
    kum: "denizalti",
    salon: "bowling hafiza kungfu pence sumo",
    kaya: "ay"
  };
  const turBul = oyun => { const temel = oyun.id.replace(/2$/, ""); return Object.keys(zeminTurleri).find(k => zeminTurleri[k].split(" ").includes(temel)) || "cim"; };
  // Oyunun ortak zemin dokusu türü (gercekZeminDoku): çim varsayılan, iç mekân parke / beton.
  const TABAN = { tahta: "parke", salon: "beton", buz: "beton", toprak: "toprak", asfalt: "asfalt", kar: "kar", kum: "kum", kaya: "ay" };
  const tabanTur = oyun => TABAN[turBul(oyun)] || null;
  function etkinZeminler(sahne, oyun, ortak, yol) {
    const temel = oyun.id.replace(/2$/, ""), tur = turBul(oyun);
    uygula(ortak.material, tur);
    if (yol) uygula(yol.material, "salon");
    if (["sorf", "tekne", "uzay"].includes(temel)) return;
    sahne.traverseVisible(o => {
      const g = o.geometry, m = o.material;
      if (o === ortak || o === yol || !o.isMesh || !m?.isMeshStandardMaterial || m.transparent || kaplanan.has(m)) return;
      if (Math.abs(o.rotation.x + Math.PI / 2) > 0.02 || g?.type !== "PlaneGeometry") return;
      const { width, height } = g.parameters;
      if (Math.min(width, height) < 6 || width * height < 140 || m.roughness < 0.21) return;
      if (m.bumpMap === m.map && m.bumpMap) m.bumpScale = Math.min(m.bumpScale, 0.025);
      uygula(m, tur);
    });
  }

  return { uygula, etkinZeminler, tabanTur };
}
