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
  function isikli(m, K) {
    const v = K.mal.get(m); if (v) return v; if (!m.isMeshStandardMaterial) return m;
    const q = m.clone(), e = m.onBeforeCompile; q.userData = m.userData; q.name = m.name; q.customProgramCacheKey = () => m.customProgramCacheKey() + "|pisik";
    if (m.userData.pbr) q.defines = { ...q.defines, TOKSVIG_YOK: "" };
    q.onBeforeCompile = function (s, r) {
      e.call(this, s, r); ortakUniform(s); s.uniforms.uIsH = K.h; s.uniforms.uIsY = K.y; s.uniforms.uIsK = K.k;
      s.vertexShader = cevir(s.vertexShader, ["#include <common>", "#include <common>\nattribute vec4 aIs; attribute vec4 aId; attribute vec2 aIu; centroid varying vec4 vIs; centroid varying vec3 vId; centroid varying vec2 vIu;"], ["#include <begin_vertex>", "#include <begin_vertex>\n vIs = aIs; vId = aId.xyz; vIu = aIu;"], ["#include <shadowmap_pars_vertex>", ""], ["#include <shadowmap_vertex>", ""]);
      const C = THREE.ShaderChunk, isik = C.lights_fragment_begin.replace(/#if \( NUM_(POINT|SPOT|DIR|RECT_AREA)_LIGHTS > 0 \)/g, "#if ( 0 > 1 )");
      s.fragmentShader = cevir(s.fragmentShader, ["#include <common>", "#include <common>\ncentroid varying vec4 vIs; centroid varying vec3 vId; centroid varying vec2 vIu; uniform sampler2D uIsH; uniform sampler2D uIsY; uniform vec4 uIsK;"], ["#include <shadowmap_pars_fragment>", ""], ["#include <lights_fragment_begin>", isik], ["#include <lights_fragment_end>", "#include <lights_fragment_end>\n        { vec3 _tv = vec3( .22 + 1.6 * dot( _ie, vec3( .0677, .2277, .0230 ) ) ); reflectedLight.indirectSpecular = min( reflectedLight.indirectSpecular, _tv ); reflectedLight.directSpecular = min( reflectedLight.directSpecular, _tv ); }"],      // piksel altı metal (çivi başı, tel) lambayı ayna gibi yansıtıp parıldamasın: parlama üst sınırı oradaki ışığa bağlı
      ["#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n        #if defined( USE_NORMALMAP_TANGENTSPACE ) && ! defined( TOKSVIG_YOK )\n          { float _nl = clamp( length( texture2D( normalMap, vNormalMapUv ).xyz * 2. - 1. ), .4, 1. ); roughnessFactor = pow( min( 1., pow( roughnessFactor, 4. ) + 1.6 * ( 1. - _nl ) / _nl ), .25 ); }\n        #endif"],      // uzakta ortalanan kabartı pürüze döner (Toksvig)
      ["#include <opaque_fragment>", "#include <opaque_fragment>\n gl_FragColor.a = .3;"],      // ortam gölgelemesi zaten pişmiş: ekran gölgelemesi burada zayıf
      ["#include <lights_fragment_maps>", `
        vec3 _ie, _id; if ( vIs.w > .5 ) { _ie = texture2D( uIsH, vIu ).rgb; _id = texture2D( uIsY, vIu ).rgb * 2. - 1.; } else { _ie = vIs.rgb; _id = vId; }
        _ie = exp2( ( clamp( _ie, 0., 1. ) - 1. ) * uIsK.y ) * uIsK.x; vec3 _iL = inverseTransformDirection( nonPerturbedNormal, viewMatrix ) + _id * uIsK.z;
        _ie *= PI * clamp( dot( inverseTransformDirection( normal, viewMatrix ), _iL ), .05, 4. );
        irradiance += _ie;
        { PhysicalMaterial _im = material; _im.roughness = max( material.roughness, .44 ); vec3 _il = normalize( ( viewMatrix * vec4( _iL, 0. ) ).xyz ); reflectedLight.directSpecular += _ie * .6 * smoothstep( .02, .3, dot( geometryNormal, _il ) ) * min( BRDF_GGX( _il, geometryViewDir, geometryNormal, _im ), vec3( 3. ) ); }
        #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
          float _io = clamp( sqrt( dot( _ie, vec3( .2126, .7152, .0722 ) ) / uIsK.w ), .10, 1.5 );
          radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * _io;
          #ifdef USE_CLEARCOAT
            clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * _io;
          #endif
        #endif`]);
    }; K.mal.set(m, q); return q;
  }
  function aoYok(m) { if (m.userData.aoYok) return; m.userData.aoYok = true; const e = m.onBeforeCompile, k = m.customProgramCacheKey(); m.customProgramCacheKey = () => k + "|aoYok"; m.onBeforeCompile = function (s, r) { e.call(this, s, r); s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "#include <opaque_fragment>\n gl_FragColor.a = 0.;"); }; m.needsUpdate = true; }
  const veri = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + " yok"); return r.arrayBuffer(); });
  function harita(ad) { let t = haritalar.get(ad); if (!t) { t = new THREE.Texture(); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.flipY = false; V.akis.bagla(t, () => fetch("assets/oda/" + ad + ".webp").then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" })), ad); haritalar.set(ad, t); } return t; }
  async function giy(son, ad) {
    const b = await veri("assets/oda/" + ad + ".bin"), dv = new DataView(b); if (dv.getUint32(0, true) !== 0x3141444f) throw new Error("oda kaydı bozuk: " + ad);
    const hn = dv.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, hn))); let o = 8 + hn;
    const K = { h: { value: harita(ad + "-h") }, y: { value: harita(ad + "-y") }, k: { value: new THREE.Vector4(H.M, H.R, H.D, H.ort * Math.PI) }, mal: new Map() }, L = son.children.filter(m => m.isMesh);
    if (L.length !== H.L.length || L.some((m, i) => m.geometry.attributes.position.count !== H.L[i].n)) { const k = L.findIndex((m, i) => m.geometry.attributes.position.count !== H.L[i]?.n); console.warn("QA oda " + ad + " ışık kaydı eski: yeniden pişir", L.length, H.L.length, k, L[k]?.material.name, L[k]?.geometry.attributes.position.count, H.L[k]?.n); return; }
    L.forEach((m, i) => { const { n, h } = H.L[i], A = new Uint8Array(n * 4), D = new Int8Array(n * 4), U = new Uint16Array(n * 2), g = m.geometry; let v = 0;
      const kose = bit => { for (; v < bit; v++) { A[v * 4] = dv.getUint8(o++); A[v * 4 + 1] = dv.getUint8(o++); A[v * 4 + 2] = dv.getUint8(o++); D[v * 4] = dv.getInt8(o++); D[v * 4 + 1] = dv.getInt8(o++); D[v * 4 + 2] = dv.getInt8(o++); } };
      for (const [bas, say] of h) { kose(bas); for (; v < bas + say; v++) { A[v * 4 + 3] = 255; U[v * 2] = dv.getUint16(o, true); U[v * 2 + 1] = dv.getUint16(o + 2, true); o += 4; } } kose(n);
      if (!m.material.isMeshStandardMaterial) { if (m.material.isMeshBasicMaterial && !m.material.transparent) aoYok(m.material); return; } g.setAttribute("aIs", new THREE.BufferAttribute(A, 4, true)); g.setAttribute("aId", new THREE.BufferAttribute(D, 4, true)); g.setAttribute("aIu", new THREE.BufferAttribute(U, 2, true)); m.material = isikli(m.material, K); m.receiveShadow = false; m.castShadow = false; });
    son.userData.pisik = true;
  }
  // ISIK: [{ tur: "nokta" | "spot" | "alan", y: [x,y,z], h: [x,y,z] hedef, r: [k,y,m], I, boy: ışığın gerçek yarıçapı / kenarı, aci, yum }]
  function pisir(kaynak, ad, isik = [], kutu = null) {
    const g = new THREE.Group(); g.name = "oda:" + ad; const p = V.pisir(kaynak, { golge: false, hazir: s => { s.children.forEach((m, i) => { m.name = "oda" + i; m.matrixAutoUpdate = false; }); V.izle(giy(s, ad).catch(e => console.warn("QA oda ışığı yok (" + ad + "): canlı ışık kullanılıyor", e.message)), "oda ışığı"); } });
    g.add(p); kayit.set(ad, { grup: p, isik, kutu }); return g;
  }
  // Yansıma kutusu: ortam yansıması odanın gerçek duvarlarına göre kayar (sonsuz uzak gök yerine). kutu: [x0,y0,z0,x1,y1,z1], merkez: ortam fotoğrafının çekildiği yer
  function kutu(k, merkez) { if (!k) { ORTAK.uOdaA.value.w = 0; return; } ORTAK.uOdaA.value.set(k[0], k[1], k[2], 1); ORTAK.uOdaB.value.set(k[3], k[4], k[5]); ORTAK.uOdaM.value.set(...merkez); }
  return { pisir, kutu, kayit };
}
