// PİŞMİŞ IŞIK (O.oda): durağan iç mekânların ışığı önceden gerçek ışın izlemeyle hesaplanır (scripts/varlik/oda-dok.js → oda-isik.py, Blender Cycles).
// Büyük düz yüzeyler (duvar, zemin, tavan) ışık haritasından, eşyalar köşe başına kayıtlı ışıktan beslenir. İkisinde de ışığın geldiği yön saklanır:
// tuğla, ahşap, deri kabartısı ışıkta görünür. Pişmiş yüzey canlı ışık ve gölge hesabı yapmaz; hem gerçek (seken ışık, yumuşak gölge) hem de ucuzdur.
// Yeni oda: O.oda.pisir(grup, "ad", ISIK) ile kurulur, betik bir kez çalıştırılır (assets/oda/<ad>.bin, -h.webp, -y.webp). Kurulum her seferinde AYNI
// sırayla aynı ağı vermeli (Math.random kullanma). Oda değişince yeniden pişirilir; kayıt tutmazsa oda canlı ışıkla çizilir.
import { ORTAK, ortakUniform } from "./golge-sis.js";
export default function odaKur(O, V) {
  const { THREE } = O, kayit = new Map(), haritalar = new Map();
  const cevir = (s, ...L) => { for (const [a, b] of L) s = s.replace(a, b); return s; };
  // centroid: çoklu örneklemede ince üçgenin dışına taşan ara değer üstel kodda patlar (kenarlarda beyaz noktalar), örneğin içinde kalsın
  // Işık birimi: ISIK satırlarında three.js ile aynı (kandela benzeri: uzaklık d'de aydınlanma = I / d²). Pişen değer: beyaz yüzeyin parlaklığı.
  // canli: pişmiş ışığın üstüne oyuncunun feneri gibi gerçek ışıklar (spot + nokta, gölgeli) da eklenir. Işık takımı: ISIK satırındaki grup (1, 2): her takım ayrı pişer, gücü oyunda değişir (elektrik gelince yanan lambalar).
  const takim = i => i ? "2" : "";
  function isikli(m, K) {
    const v = K.mal.get(m); if (v) return v; if (!m.isMeshStandardMaterial) return m;
    const q = m.clone(), e = m.onBeforeCompile, N = K.h.length, C = THREE.ShaderChunk, can = K.canli; q.userData = m.userData; q.name = m.name; q.customProgramCacheKey = () => m.customProgramCacheKey() + "|pisik" + (can ? "C" : "") + N;
    if (m.userData.pbr) q.defines = { ...q.defines, TOKSVIG_YOK: "" }; if (m.emissiveIntensity && (m.emissive.r + m.emissive.g + m.emissive.b) > 0) K.isiyan.push({ m: q, k: m.emissiveIntensity, g: m.userData.isiGrup || 1 });
    const D = [...Array(N).keys()], bil = D.map(i => `centroid varying vec4 vIs${takim(i)}; centroid varying vec3 vId${takim(i)};`).join(" ") + " centroid varying vec2 vIu;";
    q.onBeforeCompile = function (s, r) {
      e.call(this, s, r); ortakUniform(s); for (const i of D) { const t = takim(i); s.uniforms["uIsH" + t] = K.h[i]; s.uniforms["uIsY" + t] = K.y[i]; s.uniforms["uIsK" + t] = K.k[i]; s.uniforms["uIsG" + t] = K.g[i]; }
      s.vertexShader = cevir(s.vertexShader, ["#include <common>", "#include <common>\nattribute vec2 aIu; " + D.map(i => `attribute vec4 aIs${takim(i)}; attribute vec4 aId${takim(i)};`).join(" ") + " " + bil], ["#include <begin_vertex>", "#include <begin_vertex>\n vIu = aIu;" + D.map(i => ` vIs${takim(i)} = aIs${takim(i)}; vId${takim(i)} = aId${takim(i)}.xyz;`).join("")]);
      if (!can) s.vertexShader = cevir(s.vertexShader, ["#include <shadowmap_pars_vertex>", ""], ["#include <shadowmap_vertex>", ""]);
      let isik = C.lights_fragment_begin.replace(can ? /#if \( NUM_(DIR|RECT_AREA|HEMI)_LIGHTS > 0 \)/g : /#if \( NUM_(POINT|SPOT|DIR|RECT_AREA)_LIGHTS > 0 \)/g, "#if ( 0 > 1 )"); if (can) isik = isik.replace("getAmbientLightIrradiance( ambientLightColor )", "vec3( 0. )");
      const parlama = can ? "#include <lights_fragment_end>\n        { vec3 _tv = vec3( .03 + 1.6 * dot( _ie, vec3( .0677, .2277, .0230 ) ) ); reflectedLight.indirectSpecular = min( reflectedLight.indirectSpecular, _tv ); reflectedLight.directSpecular = min( reflectedLight.directSpecular, _tv ) + _isC; }"
        : "#include <lights_fragment_end>\n        { vec3 _tv = vec3( .22 + 1.6 * dot( _ie, vec3( .0677, .2277, .0230 ) ) ); reflectedLight.indirectSpecular = min( reflectedLight.indirectSpecular, _tv ); reflectedLight.directSpecular = min( reflectedLight.directSpecular, _tv ); }";      // piksel altı metal (çivi başı, tel) lambayı ayna gibi yansıtıp parıldamasın: parlama üst sınırı oradaki ışığa bağlı
      s.fragmentShader = cevir(s.fragmentShader, ["#include <common>", "#include <common>\n" + bil + D.map(i => { const t = takim(i); return ` uniform sampler2D uIsH${t}; uniform sampler2D uIsY${t}; uniform vec4 uIsK${t}; uniform vec3 uIsG${t};`; }).join("")], ["#include <lights_fragment_begin>", isik], ["#include <lights_fragment_end>", parlama],
      ["#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n        #if defined( USE_NORMALMAP_TANGENTSPACE ) && ! defined( TOKSVIG_YOK )\n          { float _nl = clamp( length( texture2D( normalMap, vNormalMapUv ).xyz * 2. - 1. ), .4, 1. ); roughnessFactor = pow( min( 1., pow( roughnessFactor, 4. ) + 1.6 * ( 1. - _nl ) / _nl ), .25 ); }\n        #endif"],      // uzakta ortalanan kabartı pürüze döner (Toksvig)
      ["#include <opaque_fragment>", "#include <opaque_fragment>" + (m.transparent ? "" : "\n gl_FragColor.a = " + (can ? ".85" : ".3") + ";")],      // ortam gölgelemesi zaten pişmiş: ekran gölgelemesi burada zayıf
      ["#include <lights_fragment_maps>", `
        ${can ? "vec3 _isC = min( reflectedLight.directSpecular, vec3( 5. ) ); reflectedLight.directSpecular = vec3( 0. );" : ""}
        vec3 _ie = vec3( 0. ); PhysicalMaterial _im = material; _im.roughness = max( material.roughness, .44 ); vec3 _inW = inverseTransformDirection( normal, viewMatrix ), _igW = inverseTransformDirection( nonPerturbedNormal, viewMatrix );
        ${D.map(i => { const t = takim(i); return `{ vec3 _e, _d; if ( vIs${t}.w > .5 ) { _e = texture2D( uIsH${t}, vIu ).rgb; _d = texture2D( uIsY${t}, vIu ).rgb * 2. - 1.; } else { _e = vIs${t}.rgb; _d = vId${t}; }
          _e = exp2( ( clamp( _e, 0., 1. ) - 1. ) * uIsK${t}.y ) * uIsK${t}.x * uIsG${t}; vec3 _iL = _igW + _d * uIsK${t}.z; _e *= PI * clamp( dot( _inW, _iL ), .05, 4. ); _ie += _e;
          vec3 _il = normalize( ( viewMatrix * vec4( _iL, 0. ) ).xyz ); reflectedLight.directSpecular += _e * .6 * smoothstep( .02, .3, dot( geometryNormal, _il ) ) * min( BRDF_GGX( _il, geometryViewDir, geometryNormal, _im ), vec3( 3. ) ); }`; }).join("\n        ")}
        irradiance += _ie;
        #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
          float _io = clamp( sqrt( dot( _ie, vec3( .2126, .7152, .0722 ) ) / uIsK.w ), ${can ? ".02" : ".10"}, 1.5 );
          radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * _io;
          #ifdef USE_CLEARCOAT
            clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * _io;
          #endif
        #endif`]);
      if (!can) s.fragmentShader = s.fragmentShader.replace("#include <shadowmap_pars_fragment>", "");
    }; K.mal.set(m, q); return q;
  }
  function aoYok(m) { if (m.userData.aoYok) return; m.userData.aoYok = true; const e = m.onBeforeCompile, k = m.customProgramCacheKey(); m.customProgramCacheKey = () => k + "|aoYok"; m.onBeforeCompile = function (s, r) { e.call(this, s, r); s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "#include <opaque_fragment>\n gl_FragColor.a = 0.;"); }; m.needsUpdate = true; }
  const veri = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + " yok"); return r.arrayBuffer(); });
  function harita(ad) { let t = haritalar.get(ad); if (!t) { t = new THREE.Texture(); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.flipY = false; V.akis.bagla(t, () => fetch("assets/oda/" + ad + ".webp").then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" })), ad); haritalar.set(ad, t); } return t; }
  async function kayitOku(ad) {
    const b = await veri("assets/oda/" + ad + ".bin"), dv = new DataView(b); if (dv.getUint32(0, true) !== 0x3141444f) throw new Error("oda kaydı bozuk: " + ad);
    const hn = dv.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, hn))); return { dv, H, o: 8 + hn };
  }
  async function giy(son, ad, { canli = false, takimSay = 1, isiyan = [], g }) {
    const R = await Promise.all([...Array(takimSay).keys()].map(i => kayitOku(ad + (i ? "-2" : "")))), K = { h: [], y: [], k: [], g, mal: new Map(), canli, isiyan }, L = son.children.filter(m => m.isMesh), F = new Map();
    R.forEach(({ dv, H, o }, i) => {
      const dosya = ad + (i ? "-2" : ""), t = takim(i); K.h.push({ value: harita(dosya + "-h") }); K.y.push({ value: harita(dosya + "-y") }); K.k.push({ value: new THREE.Vector4(H.M, H.R, H.D, H.ort * Math.PI) });
      if (L.length !== H.L.length || L.some((m, i) => m.geometry.attributes.position.count !== H.L[i].n)) { const k = L.findIndex((m, i) => m.geometry.attributes.position.count !== H.L[i]?.n); K.eski = true; console.warn("QA oda " + dosya + " ışık kaydı eski: yeniden pişir", L.length, H.L.length, k, L[k]?.material.name, L[k]?.geometry.attributes.position.count, H.L[k]?.n); return; }
      L.forEach((m, i) => { const { n, h } = H.L[i], A = new Uint8Array(n * 4), D = new Int8Array(n * 4), U = new Uint16Array(n * 2), g = m.geometry; let v = 0;
        const kose = bit => { for (; v < bit; v++) { A[v * 4] = dv.getUint8(o++); A[v * 4 + 1] = dv.getUint8(o++); A[v * 4 + 2] = dv.getUint8(o++); D[v * 4] = dv.getInt8(o++); D[v * 4 + 1] = dv.getInt8(o++); D[v * 4 + 2] = dv.getInt8(o++); } };
        for (const [bas, say] of h) { kose(bas); for (; v < bas + say; v++) { A[v * 4 + 3] = 255; U[v * 2] = dv.getUint16(o, true); U[v * 2 + 1] = dv.getUint16(o + 2, true); o += 4; } } kose(n);
        if (!m.material.isMeshStandardMaterial) { if (m.material.isMeshBasicMaterial && !m.material.transparent) aoYok(m.material); return; } g.setAttribute("aIs" + t, new THREE.BufferAttribute(A, 4, true)); g.setAttribute("aId" + t, new THREE.BufferAttribute(D, 4, true)); if (!t) g.setAttribute("aIu", new THREE.BufferAttribute(U, 2, true)); F.set(m, 1); });
    });
    if (K.eski) return; for (const m of F.keys()) { m.material = isikli(m.material, K); if (!canli) m.receiveShadow = m.castShadow = false; } son.userData.pisik = true;
    const k = kayit.get(ad); if (k?.son) guc(ad, k.son);      // güç, malzemeler yüklenmeden önce verilmişse şimdi uygulanır
  }
  // ISIK: [{ tur: "nokta" | "spot" | "alan", y: [x,y,z], h: [x,y,z] hedef, r: [k,y,m], I, boy: ışığın gerçek yarıçapı / kenarı, aci, yum }]
  // ek: { canli, bol } (bol: V.pisir bölgesi). Işıklarda grup: 2 varsa ikinci takım da pişer (assets/oda/<ad>-2.*). guc(ad, [k1, k2]): takımların o anki gücü (sayı ya da [k, y, m]); ışıyan malzemeler (userData.isiGrup) de birlikte söner
  function pisir(kaynak, ad, isik = [], kutu = null, { canli = false, bol } = {}) {
    const g = new THREE.Group(), takimSay = isik.some(i => i.grup === 2) ? 2 : 1, G = [...Array(takimSay)].map(() => ({ value: new THREE.Vector3(1, 1, 1) })), isiyan = []; g.name = "oda:" + ad;
    const p = V.pisir(kaynak, { golge: canli, bol, hazir: s => { s.children.forEach((m, i) => { m.name = "oda" + i; m.matrixAutoUpdate = false; if (m.material.isMeshBasicMaterial && m.material.userData.isiGrup) isiyan.push({ m: m.material, c: m.material.color.clone(), g: m.material.userData.isiGrup }); }); V.izle(giy(s, ad, { canli, takimSay, isiyan, g: G }).catch(e => console.warn("QA oda ışığı yok (" + ad + "): canlı ışık kullanılıyor", e.message)), "oda ışığı"); } });
    g.add(p); kayit.set(ad, { grup: p, isik, kutu, G, isiyan, takimSay }); return g;
  }
  function guc(ad, L) { const k = kayit.get(ad); if (!k) return; k.son = L; L.forEach((v, i) => { if (!k.G[i]) return; Array.isArray(v) ? k.G[i].value.set(...v) : k.G[i].value.setScalar(v); }); for (const q of k.isiyan) { const v = L[q.g - 1] ?? 1, t = Array.isArray(v) ? Math.max(...v) : v; if (q.c) q.m.color.copy(q.c).multiplyScalar(t); else q.m.emissiveIntensity = q.k * t; } }
  // Yansıma kutusu: ortam yansıması odanın gerçek duvarlarına göre kayar (sonsuz uzak gök yerine). kutu: [x0,y0,z0,x1,y1,z1], merkez: ortam fotoğrafının çekildiği yer
  function kutu(k, merkez) { if (!k) { ORTAK.uOdaA.value.w = 0; return; } ORTAK.uOdaA.value.set(k[0], k[1], k[2], 1); ORTAK.uOdaB.value.set(k[3], k[4], k[5]); ORTAK.uOdaM.value.set(...merkez); }
  return { pisir, guc, kutu, kayit };
}
