// VARLIK KÜTÜPHANESİ (O.V): taranmış gerçek modeller (assets/model/*.glb) ve yüzeyler (assets/doku/*.webp).
//   V.pbr("asfalt", {...})  → gerçek ölçekli malzeme (hemen döner, dokusu gelince dolar)
//   V.kopya("fici", {...})  → modelin kopyası (Group; hemen döner, model gelince içi dolar)
//   V.sacilim("cam1", n)    → çok sayıda aynı nesne (tek çizim çağrısı, uzaklığa göre sade sürüm)
//   V.bekle()               → istenen her şey inince çözülür (oyun başlamadan beklenir)
// Yeni varlık: scripts/varlik/ altındaki tabloya satır ekle, betiği çalıştır.
import { GLTFLoader } from "./lib3/GLTFLoader.js";
import { MeshoptDecoder } from "./lib3/meshopt_decoder.module.js";
import { clone as iskeletKopya } from "./lib3/SkeletonUtils.js";
import { DOKU } from "./varlik-doku.js";
import { MODEL as MODEL0 } from "./varlik-model.js";
import { AGAC } from "./varlik-agac.js";
import { ortakUniform, ORTAK } from "./golge-sis.js";
import { dokuAkisKur, webpBoyut } from "./doku-akis.js";

const MODEL = { ...MODEL0, ...AGAC };      // ağaçlar da aynı kütüphaneden
const GURULTU = `
  float _h2( vec2 p ){ p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
  float _gur( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( _h2( i ), _h2( i + vec2( 1., 0. ) ), f.x ), mix( _h2( i + vec2( 0., 1. ) ), _h2( i + vec2( 1., 1. ) ), f.x ), f.y ); }
  float _gur3( vec2 p ){ return _gur( p ) * .55 + _gur( p * 2.13 + 7.1 ) * .3 + _gur( p * 4.7 + 3.7 ) * .15; }`;

export function varlikKur({ THREE, cizer, kok = "assets/" }) {
  const iste = new Set(); let toplam = 0, biten = 0; const dinleyen = new Set();
  const haber = () => { for (const f of dinleyen) f(biten, toplam); };
  function izle(soz, ad) { toplam++; iste.add(soz); haber(); soz.catch(e => console.warn("varlık yüklenemedi: " + ad, e)).finally(() => { iste.delete(soz); biten++; if (!iste.size) toplam = biten = 0; haber(); }); return soz; }
  async function bekle() { while (iste.size) await Promise.allSettled([...iste]); }
  const anEn = cizer.capabilities.getMaxAnisotropy(); let aniso = Math.min(8, anEn);      // eğik zeminde doku netliği: kademeye göre 8 / 4 / 2

  // ---- Dokular (doku-akis.js: ilk çizildiğinde iner, ekran kartına geçince ana bellekten kalkar) ----
  const akis = dokuAkisKur({ THREE, izle }), resimler = new Map();      // yol → Texture
  const bitmapOlur = typeof createImageBitmap === "function" && !/^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  // Sıkıştırılmış resim baytları → resim; en büyük kenar grafik kademesine göre sınırlanır
  async function resimAc(blob, en, cevir) {
    if (bitmapOlur) { const a = { imageOrientation: cevir ? "flipY" : "none", premultiplyAlpha: "none", colorSpaceConversion: "none" }, o = webpBoyut(new Uint8Array(await blob.slice(0, 32).arrayBuffer())); if (o && Math.max(...o) > en) { const k = en / Math.max(...o); a.resizeWidth = Math.max(4, Math.round(o[0] * k)); a.resizeHeight = Math.max(4, Math.round(o[1] * k)); a.resizeQuality = "medium"; } return createImageBitmap(blob, a); }
    return new Promise((ok, hata) => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); hata(new Error("resim açılamadı")); }; i.src = u; });
  }
  const indir = async yol => { const r = await fetch(kok + yol); if (!r.ok) throw new Error(yol + " " + r.status); return r.blob(); };
  function doku(yol, { srgb = false, tx = 1, ty = 1, sar = true } = {}) {
    const ad = yol + (srgb ? "|s" : "") + (sar ? "" : "|k"); let t = resimler.get(ad);
    if (!t) { t = new THREE.Texture(); t.name = yol; t.flipY = !bitmapOlur; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso; t.wrapS = t.wrapT = sar ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; akis.bagla(t, async en => resimAc(await indir(yol), en, true), yol); resimler.set(ad, t); }
    if (tx === 1 && ty === 1) return t; const q = t.clone(); q.repeat.set(tx, ty); return q;
  }
  // Doku setinin bağımsız haritaları (renk, normal, ORM)
  const set = (ad, tx, ty) => ({ map: doku(`doku/${ad}-r.webp`, { srgb: true, tx, ty }), normalMap: doku(`doku/${ad}-n.webp`, { tx, ty }), orm: doku(`doku/${ad}-a.webp`, { tx, ty }), e: DOKU[ad].e ? doku(`doku/${ad}-e.webp`, { srgb: true, tx, ty }) : null });

  // ---- Malzeme ----
  // esle: "uv" (geometrinin kendi UV'si, tekrar ile), "zemin" (dünya xz), "uc" (üç eksen, nesne uzayı), "ucDunya" (üç eksen, dünya uzayı)
  // karistir: tekrar izini bozan ikinci örnekleme + geniş ton dalgası; islak: 0..1 su birikintisi; ikinci: { ad, m, maske: "gurultu"|"ust"|"koseR", oran } ikinci yüzey (maske "kod": kod GLSL ifadesi, on bildirimleri, uniform ekleri)
  function pbr(ad, a = {}) {
    const D = DOKU[ad]; if (!D) throw new Error("doku yok: " + ad);
    const { esle = "uv", tekrar, m = D.m[0], renk = 0xffffff, puruz = 1, metal = 1, normal = 1, ortam = 1, ao = 1, fizik, karistir = false, islak = 0, ikinci, isima = 1, koyu = 1, ...ek } = a;
    const [tx, ty] = tekrar || [1, 1], s = set(ad, tx, ty);
    const mat = new (fizik ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ color: renk, map: s.map, normalMap: s.normalMap, roughnessMap: s.orm, metalnessMap: s.orm, aoMap: s.orm, aoMapIntensity: ao, roughness: puruz, metalness: metal, envMapIntensity: ortam, ...(s.e ? { emissiveMap: s.e, emissive: 0xffffff, emissiveIntensity: isima } : {}), ...fizik, ...ek });
    mat.name = "pbr:" + ad; mat.normalScale.set(normal, normal); mat.userData.pbr = ad; mat.userData.ortam = ortam; if (esle === "zemin" || esle === "ucDunya") mat.userData.sira = ikinci ? 2 : 1;      // zemin / duvar en son çizilir (index.html çizim sırası)
    if (esle === "uv" && !karistir && !islak && !ikinci) return mat;
    const kay = { value: new THREE.Vector2() }, isl = { value: islak }; mat.userData.kay = kay.value; mat.userData.islak = isl;
    const i2 = ikinci ? set(ikinci.ad) : null, m2 = ikinci ? ikinci.m || DOKU[ikinci.ad].m[0] : 1, uc = esle === "uc" || esle === "ucDunya", dunya = esle !== "uc" && esle !== "uv";
    const oran = { value: ikinci?.oran ?? .5 }; mat.userData.oran = oran;      // maske "yol": oran = yolun yarı eni (metre)
    mat.customProgramCacheKey = () => ["pbr", esle, m.toFixed(3), karistir ? 1 : 0, islak ? 1 : 0, ikinci ? ikinci.maske + m2.toFixed(3) + (ikinci.keskin || "") + (ikinci.kod || "") + (ikinci.on || "") + (ikinci.renk || "") + (ikinci.duz ? "duz" : "") : "", koyu].join("|");
    mat.onBeforeCompile = sh => {
      ortakUniform(sh); sh.uniforms.uKay = kay; sh.uniforms.uIslak = isl; sh.uniforms.uOran = oran;
      if (ikinci?.uniform) Object.assign(sh.uniforms, ikinci.uniform); if (i2) { sh.uniforms.uR2 = { value: i2.map }; sh.uniforms.uN2 = { value: i2.normalMap }; sh.uniforms.uA2 = { value: i2.orm }; }
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vUcP; varying vec3 vUcN; varying vec3 vUcW; varying vec3 vUcX; varying vec3 vUcY; varying vec3 vUcZ;")
        .replace("#include <project_vertex>", `#include <project_vertex>
          vec4 _l = vec4( transformed, 1. ); vec3 _n = objectNormal; mat3 _mm = mat3( modelMatrix );
          #ifdef USE_INSTANCING
            _l = instanceMatrix * _l; _n = mat3( instanceMatrix ) * _n;
          #endif
          vUcW = ( modelMatrix * _l ).xyz;
          ${dunya ? "vUcP = vUcW; vUcN = normalize( _mm * _n ); vUcX = viewMatrix[ 0 ].xyz; vUcY = viewMatrix[ 1 ].xyz; vUcZ = viewMatrix[ 2 ].xyz;" :
            `vec3 _o = vec3( length( _mm[ 0 ] ), length( _mm[ 1 ] ), length( _mm[ 2 ] ) );
             #ifdef USE_INSTANCING
               mat3 _im = mat3( instanceMatrix ); vec3 _io = vec3( length( _im[ 0 ] ), length( _im[ 1 ] ), length( _im[ 2 ] ) ); vUcP = transformed * _io * _o; vUcN = objectNormal; mat3 _q = mat3( viewMatrix ) * _mm * _im;
             #else
               vUcP = transformed * _o; vUcN = objectNormal; mat3 _q = mat3( viewMatrix ) * _mm;
             #endif
             vUcX = normalize( _q[ 0 ] ); vUcY = normalize( _q[ 1 ] ); vUcZ = normalize( _q[ 2 ] );`}`);
      let f = sh.fragmentShader.replace("#include <common>", `#include <common>
        varying vec3 vUcP; varying vec3 vUcN; varying vec3 vUcW; varying vec3 vUcX; varying vec3 vUcY; varying vec3 vUcZ; uniform vec2 uKay; uniform float uIslak; uniform float uOran;
        ${i2 ? "uniform sampler2D uR2; uniform sampler2D uN2; uniform sampler2D uA2;" : ""}
        ${GURULTU} ${ikinci?.on || ""}
        struct Yuzey { vec3 r; vec3 n; vec3 a; };
        #define BOS Yuzey( vec3( 0. ), vec3( 0., 0., 1. ), vec3( 0. ) )
        // Payı sıfır olan örnek hiç okunmaz (üç eksenin ikisi, karışımın öteki ucu, görünmeyen ikinci yüzey): görüntü aynı, doku okuma 18'den ~5'e iner. Koordinatlar dallanmadan önce hesaplanır (mip düzeyi doğru kalsın).
        // tek düzlemde örnekle; karistir: ikinci ölçek ve açıyla karışım (tekrar izi kaybolur)
        Yuzey _ornek( sampler2D tr, sampler2D tn, sampler2D ta, vec2 u, float ks ){
          Yuzey y = BOS;
          ${karistir ? `vec2 v = mat2( .788, .616, - .616, .788 ) * u * .73 + vec2( 3.7, 1.9 ); float k = ks > 0. ? smoothstep( .38, .62, _gur3( u * .33 ) ) : 0.;
          if ( k < .996 ) { y.r = texture2D( tr, u ).rgb; y.n = texture2D( tn, u ).xyz * 2. - 1.; y.a = texture2D( ta, u ).rgb; }
          if ( k > .004 ) { vec3 n2 = texture2D( tn, v ).xyz * 2. - 1.; n2.xy = mat2( .788, - .616, .616, .788 ) * n2.xy; y.r = mix( y.r, texture2D( tr, v ).rgb, k ); y.n = mix( y.n, n2, k ); y.a = mix( y.a, texture2D( ta, v ).rgb, k ); }`
          : "y.r = texture2D( tr, u ).rgb; y.n = texture2D( tn, u ).xyz * 2. - 1.; y.a = texture2D( ta, u ).rgb;"}
          return y; }
        Yuzey _yuz; vec3 _yN; float _su = 0.;
        vec3 _donN( vec3 n, vec3 t, vec3 b, vec3 g ){ return normalize( t * n.x + b * n.y + g * n.z ); }`);
      const duzlem = (r, n, a, b, ks, duz) => uc && !duz ? `{ vec3 w = pow( abs( vUcN ), vec3( 5. ) ); w = max( w / ( w.x + w.y + w.z ) - .02, 0. ); w /= w.x + w.y + w.z; vec3 p = vUcP / ${b.toFixed(4)}; vec3 sg = sign( vUcN );
          Yuzey A = BOS, B = BOS, Cc = BOS; vec2 _ua = vec2( p.z * sg.x, p.y ), _ub = vec2( p.x, - p.z * sg.y ), _uc = vec2( - p.x * sg.z, p.y );
          if ( w.x > 0. ) A = _ornek( ${r}, ${n}, ${a}, _ua, 0. ); if ( w.y > 0. ) B = _ornek( ${r}, ${n}, ${a}, _ub, 0. ); if ( w.z > 0. ) Cc = _ornek( ${r}, ${n}, ${a}, _uc, 0. );
          _y.r = A.r * w.x + B.r * w.y + Cc.r * w.z; _y.a = A.a * w.x + B.a * w.y + Cc.a * w.z;
          vec3 nn = normalize( vUcN ); vec3 nx = vec3( 0., A.n.y, A.n.x * sg.x ) * w.x, ny = vec3( B.n.x, 0., - B.n.y * sg.y ) * w.y, nz = vec3( - Cc.n.x * sg.z, Cc.n.y, 0. ) * w.z;
          vec3 o = nn * ( A.n.z * w.x + B.n.z * w.y + Cc.n.z * w.z ) + ( nx + ny + nz ) * NS; _y.n = normalize( vUcX * o.x + vUcY * o.y + vUcZ * o.z ); }`
        : esle === "zemin" || duz ? `{ _y = _ornek( ${r}, ${n}, ${a}, ( vUcW.xz + uKay ) * vec2( 1., - 1. ) / ${b.toFixed(4)}, ${ks} ); vec3 o = _y.n; o.xy *= NS; vec3 g = normalize( vNormal ); vec3 t = normalize( viewMatrix[ 0 ].xyz - g * dot( viewMatrix[ 0 ].xyz, g ) ); _y.n = _donN( o, t, cross( g, t ), g ); }`
        : `{ _y = _ornek( ${r}, ${n}, ${a}, vMapUv${b === 1 ? "" : " * " + (m / b).toFixed(4)}, ${ks} ); vec3 o = _y.n; o.xy *= NS; vec3 dp1 = dFdx( - vViewPosition ), dp2 = dFdy( - vViewPosition ); vec2 d1 = dFdx( vMapUv ), d2 = dFdy( vMapUv ); vec3 g = normalize( vNormal ), q0 = cross( dp2, g ), q1 = cross( g, dp1 ), T = q0 * d1.x + q1 * d2.x, Bb = q0 * d1.y + q1 * d2.y; float im = inversesqrt( max( max( dot( T, T ), dot( Bb, Bb ) ), 1e-12 ) ); _y.n = _donN( o, T * im, Bb * im, g ); }`;
      const NS = "float( " + normal.toFixed(3) + " )", kod = (r, n, a, b, ks, duz) => duzlem(r, n, a, b, ks, duz).replaceAll("NS", NS);      // ikinci.duz: ikinci katman üstten tek düzlemle döşenir (düz zeminlerde üç kat ucuz)
      // İkinci yüzeyin payı (k) hangi örneklere bağlı: hiçbirine → önce k, sonra yalnız gerekenler okunur; yalnız ikinciye → ikinci, k, gerekirse ilk
      const KM = !ikinci ? "" : ikinci.maske === "ust" ? `k = smoothstep( 1. - uOran - .18, 1. - uOran + .18, normalize( vUcN ).y + ( _yuz.a.r - .7 ) * .5 + ( _gur3( vUcW.xz * .9 ) - .5 ) * .35 );`
        : ikinci.maske === "yol" ? "k = 1. - smoothstep( uOran - .5, uOran + .5, abs( vUcW.x ) + ( _gur3( ( vUcW.xz + uKay ) * .8 ) - .5 ) * 1.7 + ( _yuz.r.g - _y.r.g ) * 1.2 );"
        : ikinci.maske === "kod" ? `k = clamp( ${ikinci.kod}, 0., 1. );`
        : ikinci.maske === "kose" ? "k = smoothstep( .35, .65, vColor.r + ( _gur3( vUcW.xz * 1.7 ) - .5 ) * .5 );"
        : `k = smoothstep( .5 - ${(ikinci.keskin ?? .12).toFixed(3)}, .5 + ${(ikinci.keskin ?? .12).toFixed(3)}, _gur3( ( vUcW.xz + uKay ) * ${(ikinci.sik ?? .35).toFixed(3)} ) + ( uOran - .5 ) + ( _y.r.g - _yuz.r.g ) * .4 );`;
      const ILK = kod("map", "normalMap", "roughnessMap", esle === "uv" ? 1 : m, "1."), IKI = i2 ? kod("uR2", "uN2", "uA2", m2, "1.", ikinci.duz) + (ikinci.renk ? ` _y.r *= vec3( ${ikinci.renk.map(x => x.toFixed(3)).join()} );` : "") : "", KAR = "_yuz.r = mix( _yuz.r, _y.r, k ); _yuz.a = mix( _yuz.a, _y.a, k ); _yuz.n = normalize( mix( _yuz.n, _y.n, k ) );";
      const b1 = /_yuz/.test(KM), b2 = /_y\./.test(KM), HAM = "{ Yuzey _y; " + ILK + " _yuz = _y; }", ILKK = "if ( k < .996 ) " + HAM + " else { _yuz = BOS; _yuz.n = normalize( vNormal ); }";
      f = f.replace("#include <map_fragment>", `
        ${!i2 ? HAM : b1 && b2 ? `${HAM} { float k; Yuzey _y; ${IKI} ${KM} ${KAR} }` : b1 ? `${HAM} { float k; ${KM} if ( k > .004 ) { Yuzey _y; ${IKI} ${KAR} } }`
          : b2 ? `{ float k; Yuzey _y; ${IKI} ${KM} ${ILKK} ${KAR} }` : `{ float k; ${KM} ${ILKK} if ( k > .004 ) { Yuzey _y; ${IKI} ${KAR} } }`}
        ${karistir ? "{ float g = _gur3( ( vUcW.xz + uKay ) * .045 ); _yuz.r *= .74 + g * .52; _yuz.r *= mix( vec3( 1.04, 1., .95 ), vec3( .96, 1., 1.03 ), _gur( ( vUcW.xz + uKay ) * .021 + 9. ) ); }" : ""}
        ${islak ? `if ( uIslak > 0. ) { float g = _gur3( ( vUcW.xz + uKay ) * .28 ) + ( 1. - _yuz.a.r ) * .25 - dot( _yuz.r, vec3( .33 ) ) * .12; _su = smoothstep( .97 - uIslak * .86, 1.10 - uIslak * .86, g ); float nem = clamp( uIslak * 1.3, 0., 1. ); _yuz.r *= mix( 1., .58, max( nem * .8, _su ) ); _yuz.a.g = mix( mix( _yuz.a.g, _yuz.a.g * .55, nem ), .04, _su ); _yuz.n = normalize( mix( _yuz.n, normalize( vNormal ), _su * .97 ) ); }` : ""}
        diffuseColor.rgb *= _yuz.r${koyu !== 1 ? " * float( " + koyu.toFixed(3) + " )" : ""};`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = roughness * _yuz.a.g;")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor = metalness * _yuz.a.b;")
        .replace("#include <normal_fragment_maps>", "normal = _yuz.n * ( gl_FrontFacing || ! bool( " + (ek.side === THREE.DoubleSide ? "true" : "false") + " ) ? 1. : - 1. );")
        .replace("#include <aomap_fragment>", `float ambientOcclusion = ( _yuz.a.r - 1. ) * aoMapIntensity + 1.; reflectedLight.indirectDiffuse *= ambientOcclusion;
          #if defined( USE_ENVMAP ) && defined( STANDARD )
            reflectedLight.indirectSpecular *= computeSpecularOcclusion( saturate( dot( geometryNormal, geometryViewDir ) ), ambientOcclusion, material.roughness );
          #endif`);
      sh.fragmentShader = f;
    };
    return mat;
  }

  // Malzemeye GLSL ekle. ad: önbellek anahtarı; vb / va: köşe bildirimi / project_vertex sonrası; fb: parça bildirimleri; su: V.pbr yüzeyi (_yuz) ıslaklıktan önce; boya: diffuseColor hazırken (her malzemede çalışır); nor: normalden sonra; son: ışıktan sonra; bas: begin_vertex sonrası (transformed)
  function ekKod(m, ad, { vb = "", va = "", fb = "", su = "", nor = "", son = "", boya = "", bas = "", u = {} }) {
    const e = m.onBeforeCompile, k = m.customProgramCacheKey(); m.customProgramCacheKey = () => k + "|" + ad; m.onBeforeCompile = function (s, r) {
      e.call(this, s, r); ortakUniform(s); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + vb).replace("#include <project_vertex>", "#include <project_vertex>\n" + va);
      let f = s.fragmentShader.replace("#include <common>", "#include <common>\n/*" + ad + "*/"); if (su) f = f.includes("if ( uIslak > 0. ) {") ? f.replace("if ( uIslak > 0. ) {", su + "\n if ( uIslak > 0. ) {") : f.replace("diffuseColor.rgb *= _yuz.r", su + "\n diffuseColor.rgb *= _yuz.r");
      if (boya) f = f.replace("#include <color_fragment>", "#include <color_fragment>\n" + boya); if (bas) s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n" + bas);
      if (nor) f = f.replace("#include <lights_physical_fragment>", nor + "\n#include <lights_physical_fragment>"); if (son) f = f.replace("vec3 totalDiffuse =", son + "\nvec3 totalDiffuse ="); s.fragmentShader = f.replace("void main() {", fb + "\nvoid main() {");
    }; return m;
  }
  // Yakından bakılan modele ince yüzey ayrıntısı: üç eksenli ikinci doku (çizik, toz, pürüz) modelin kendi dokusunu çarpar, normalini kırar. m: doku ölçüsü (m), guc: ton, normal: kabartı
  const ORT = { deri: [.083, .027, .005], kumDeniz: [.149, .118, .079], resifZemin: [.34, .215, .113], resifKaya: [.355, .306, .217], resifTas: [.427, .301, .183], yesilMetal: [.05, .074, .034], kaucuk: [.0145, .015, .019], cakil: [.323, .172, .085], pasliMetal: [.106, .072, .053], betonKirli: [.632, .498, .356], kayaGri: [.399, .338, .271], camur: [.091, .072, .047], toprak: [.147, .105, .059], boyaSoyuk: [.306, .15, .11], keten: [.284, .411, .613], pist: [.055, .045, .036], asfalt: [.105, .103, .091], cim: [.313, .231, .102], cakilGri: [.406, .387, .331], beton: [.208, .196, .176], betonZemin: [.191, .161, .107], oluklu: [.403, .452, .427], kepenk: [.216, .231, .24], kalas: [.081, .058, .044], hali: [.036, .029, .019], ahsapAcik: [.331, .219, .126], ahsapParke: [.253, .1, .028] };      // dokuların ortalama rengi (doğrusal)
  const notr = (ad, hedef) => new THREE.Color().setRGB(...hedef.map((x, i) => x / ORT[ad][i]));      // dokunun ortalaması hedef renge gelecek çarpan: V.pbr(ad, { renk: V.notr(ad, [r, g, b]) })
  function detay(m0, ad, { m = .6, guc = .6, normal = .7, puruz = .4 } = {}) {
    const s = set(ad, 1, 1), q = m0.clone(), e = m0.onBeforeCompile, k = m0.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? e.toString().length : m0.customProgramCacheKey(), l = (ORT[ad][0] + ORT[ad][1] + ORT[ad][2]) / 3;
    q.customProgramCacheKey = () => [k, "detay", ad, m, guc, normal, puruz].join("|"); q.onBeforeCompile = function (h, r) {
      e.call(this, h, r); ortakUniform(h); h.uniforms.uDr = { value: s.map }; h.uniforms.uDn = { value: s.normalMap };
      h.vertexShader = h.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vDp; varying vec3 vDq; varying vec3 vDx; varying vec3 vDy; varying vec3 vDz;").replace("#include <project_vertex>", `#include <project_vertex>
        { mat3 _m = mat3( modelMatrix ); vDq = normal; vDp = position;
        #ifdef USE_INSTANCING
          _m = _m * mat3( instanceMatrix );
        #endif
        vDp *= vec3( length( _m[ 0 ] ), length( _m[ 1 ] ), length( _m[ 2 ] ) ); mat3 _v = mat3( viewMatrix ) * _m; vDx = normalize( _v[ 0 ] ); vDy = normalize( _v[ 1 ] ); vDz = normalize( _v[ 2 ] ); }`);
      h.fragmentShader = h.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vDp; varying vec3 vDq; varying vec3 vDx; varying vec3 vDy; varying vec3 vDz; uniform sampler2D uDr; uniform sampler2D uDn; vec3 _dtN; float _dtL;")
        .replace("#include <map_fragment>", `#include <map_fragment>
          { vec3 w = pow( abs( vDq ), vec3( 5. ) ); w /= w.x + w.y + w.z + 1e-5; vec3 p = vDp / ${m.toFixed(4)}; float l = dot( texture2D( uDr, p.zy ).rgb * w.x + texture2D( uDr, p.xz ).rgb * w.y + texture2D( uDr, p.xy ).rgb * w.z, vec3( .3333 ) ) * ${(1 / l).toFixed(3)}; _dtL = l;
          vec2 a = texture2D( uDn, p.zy ).xy * 2. - 1., b = texture2D( uDn, p.xz ).xy * 2. - 1., c = texture2D( uDn, p.xy ).xy * 2. - 1.; vec3 o = vec3( 0., a.y, a.x ) * w.x + vec3( b.x, 0., b.y ) * w.y + vec3( c.x, c.y, 0. ) * w.z; _dtN = ( vDx * o.x + vDy * o.y + vDz * o.z ) * float( ${normal.toFixed(3)} ); diffuseColor.rgb *= mix( 1., clamp( l, .25, 2. ), float( ${guc.toFixed(3)} ) ); }`)
        .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n roughnessFactor = clamp( roughnessFactor * mix( 1., 1.6 - .6 * _dtL, float( ${puruz.toFixed(3)} ) ), .05, 1. );`)
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n normal = normalize( normal + _dtN );");
    }; return q;
  }

  // ---- Modeller ----
  const yuk = new GLTFLoader(); yuk.setMeshoptDecoder(MeshoptDecoder); const modeller = new Map(), SARMA = { 33071: THREE.ClampToEdgeWrapping, 33648: THREE.MirroredRepeatWrapping };
  yuk.register(p => ({ name: "EXT_texture_webp", async loadTexture(i) {      // GLB içindeki resim açılmadan bekler, doku çizilince açılır
    const j = p.json, d = j.textures[i], r = j.images[d.extensions?.EXT_texture_webp?.source ?? d.source], q = j.samplers?.[d.sampler] || {}; if (r.bufferView === undefined) return null; const blob = new Blob([await p.getDependency("bufferView", r.bufferView)], { type: r.mimeType }), t = new THREE.Texture();
    t.name = d.name || r.name || ""; t.flipY = false; t.wrapS = SARMA[q.wrapS] || THREE.RepeatWrapping; t.wrapT = SARMA[q.wrapT] || THREE.RepeatWrapping; akis.bagla(t, en => resimAc(blob, en, false), t.name); p.associations.set(t, { textures: i }); return t;
  } }));
  // Gerçek cam (transmission) three.js'te bütün sahneyi bir kez daha çizdirir (aynalı oyunda üç kez): modellerdeki küçük camlar yarı saydam + parlak yansımalı cama çevrilir
  function camSade(m) {
    const c = m.color, a = .2126 * c.r + .7152 * c.g + .0722 * c.b; m.opacity = m.map ? .5 : m.transparent && m.opacity < 1 ? m.opacity * .55 : .14 + .62 * (1 - Math.min(1, a / .6)); m.transmission = 0; m.transparent = true; m.depthWrite = false; m.forceSinglePass = true;
    ekKod(m, "camSade", { son: "{ vec3 _yz = reflectedLight.directSpecular + reflectedLight.indirectSpecular; diffuseColor.a = min( 1., diffuseColor.a + max( _yz.r, max( _yz.g, _yz.b ) ) * .8 ); }" });
  }
  function model(ad) {      // → Promise<{ sahne, anim, mesh: Map(ad → Mesh) }>
    let k = modeller.get(ad); if (k) return k.soz;
    const D = MODEL[ad]; if (!D) return Promise.reject(new Error("model yok: " + ad));
    k = {}; modeller.set(ad, k);
    k.soz = izle(yuk.loadAsync(kok + "model/" + ad + ".glb").then(j => {
      const kokS = j.scene; kokS.name = ad; let iskelet = false;
      kokS.traverse(n => {
        if (!n.isMesh) return; n.castShadow = n.receiveShadow = true; if (n.isSkinnedMesh) { iskelet = true; n.frustumCulled = false; }
        if (n.material.name?.[0] === "@") { n.material = Api.ortakMalz(n.material.name) || n.material; return; }      // ağaç gibi: malzeme ortak kütüphaneden (bitki.js)
        for (const m of [].concat(n.material)) { if (m.userData.hazir) continue; m.userData.hazir = true; m.userData.model = ad; if (m.transmission > 0) camSade(m); if (m.transparent) m.forceSinglePass = true;      /* çift yüzlü saydam malzeme her karede iki kez, programı yeniden seçilerek çizilmesin */ if (m.userData.ortam === undefined) m.userData.ortam = m.envMapIntensity = D.ortam ?? 1;
          for (const h of ["map", "normalMap", "roughnessMap", "emissiveMap", "metalnessMap", "aoMap"]) if (m[h]) { m[h].anisotropy = aniso; }
          if (m.alphaTest > 0 || m.transparent && D.kesik) { m.transparent = false; m.alphaTest = D.kesik || .4; m.alphaToCoverage = true; m.side = THREE.DoubleSide; }
          if (D.puruz) m.roughness *= D.puruz; if (D.renk) m.color.multiply(new THREE.Color(D.renk)); if (D.ayar) D.ayar(m, THREE);
        }
      });
      k.veri = { sahne: kokS, anim: j.animations, iskelet, D }; return k.veri;
    }), ad); return k.soz;
  }
  const modelVar = ad => modeller.get(ad)?.veri || null;
  // Sanal model: oyunda kurulan sahne (donmuş insan gibi) kütüphaneye yazılır; V.sacilim / V.kopya hazır model gibi kullanır. Uzak kademeler "_L1", "_L2" adlı ağlardır.
  function sanal(ad, soz, D = {}) { if (modeller.has(ad)) return modeller.get(ad).soz; const k = {}; MODEL[ad] = D; modeller.set(ad, k); k.soz = izle(Promise.resolve(soz).then(sahne => { sahne.name = ad; return k.veri = { sahne, anim: [], iskelet: false, D }; }), ad); return k.soz; }
  // Çok parçalı modelden tek parça (L0 ağları; mil kökte)
  const tekler = new Map(); function tekParca(v, ad, kat = 0) { const k = v.sahne.name + ":" + ad + ":" + kat; if (!tekler.has(k)) { const g = new THREE.Group(); let L = kat ? parcalar(v, kat, ad) : []; if (!L.length) L = parcalar(v, 0, ad); for (const p of L) { const m = new THREE.Mesh(p.geo, p.mat); m.castShadow = m.receiveShadow = true; g.add(m); } tekler.set(k, g); } return tekler.get(k).clone(); }
  const gizliVeri = (g, k, v) => Object.defineProperty(g.userData, k, { value: v, enumerable: false, configurable: true });      // Object3D.clone() userData'yı JSON'dan geçirir: model orada olmasın
  // Uzak kademe ağları tekil kopyada çizilmez
  // Kopya: grup hemen döner. ayar: olcek, x/y/z, ry, golge, malz(m) → malzemeyi değiştir (klon), hazir(grup, veri)
  function kopya(ad, a = {}) {
    const g = new THREE.Group(); g.name = "v:" + ad; g.position.set(a.x || 0, a.y || 0, a.z || 0); g.rotation.y = a.ry || 0; if (a.olcek) g.scale.setScalar(a.olcek);
    const doldur = v => {
      const s = v.iskelet ? iskeletKopya(v.sahne) : a.tek ? tekParca(v, a.tek, a.kat) : v.sahne.clone(); const klon = new Map();
      const kt = a.kat && !a.tek ? "_L" + a.kat : ""; let uzakVar = false; if (kt) s.traverse(n => { if (n.name.endsWith(kt)) uzakVar = true; });      // kat: uzakta duran durağan süs için sade sürüm
      s.traverse(n => { if (!n.isMesh) return; const l = (n.name.match(/_L\d$/) || n.parent?.name.match(/_L\d$/) || [""])[0]; if (l !== (uzakVar ? kt : "")) { n.visible = false; return; } if (a.golge === false) n.castShadow = false; if (a.malz) { const d = m => { let q = klon.get(m); if (!q) { q = a.malz(m, n) || m; klon.set(m, q); } return q; }; n.material = Array.isArray(n.material) ? n.material.map(d) : d(n.material); } });
      g.add(s); gizliVeri(g, "model", s); gizliVeri(g, "anim", v.anim); g.userData.hazir = true; a.hazir?.(g, v);
    };
    const v = modelVar(ad); if (v) doldur(v); else gizliVeri(g, "soz", model(ad).then(doldur).catch(e => console.warn(e.message || e))); return g;
  }
  // Animasyon oynatıcı: oy("run") yumuşak geçişle başlatır
  function oynatici(g) {
    let mx = null, ac = {}, son = null; const D = { hiz: 1 };
    const kur = () => { if (mx || !g.userData.hazir) return !!mx; mx = new THREE.AnimationMixer(g.userData.model); for (const c of g.userData.anim) ac[c.name] = mx.clipAction(c); return true; };
    return { D, oy(ad, { gecis = .25, bir = false, hiz = 1 } = {}) { if (!kur()) return; const a = ac[ad]; if (!a || son === ad && !bir) { if (a) a.timeScale = hiz; return; } a.reset(); a.timeScale = hiz; a.setLoop(bir ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = bir; a.fadeIn(gecis).play(); if (son && ac[son] && son !== ad) ac[son].fadeOut(gecis); son = ad; }, guncelle(dt) { if (kur()) mx.update(dt * D.hiz); }, get mx() { return mx; }, get son() { return son; } };
  }
  // Sıkıştırılmış (tamsayı, normalize) konum / normal / teğet → ondalık: dönüşüm işlenince değerler kırpılmasın
  function acik(geo) { const g = geo.clone(); for (const h of ["position", "normal", "tangent"]) { const a = g.attributes[h]; if (!a || a.array instanceof Float32Array && !a.isInterleavedBufferAttribute) continue; const b = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) b[i * a.itemSize + j] = j ? j === 1 ? a.getY(i) : j === 2 ? a.getZ(i) : a.getW(i) : a.getX(i); g.setAttribute(h, new THREE.BufferAttribute(b, a.itemSize)); } return g; }
  // Modelin tek parça geometri + malzeme listesi (örneklemeli çizim için), dönüşümler geometriye işlenir
  function parcalar(v, kat, parca) {
    v.sahne.updateMatrixWorld(true); const L = []; v.sahne.traverse(n => { if (!n.isMesh) return; const ust = n.parent && n.parent !== v.sahne && n.parent.name !== v.sahne.name ? n.parent.name : n.name; if (parca && ust.replace(/_L\d$/, "").replace(/_\d+$/, "") !== parca) return; const mt = n.name.match(/_L(\d)$/) || n.parent?.name?.match(/_L(\d)$/); const l = mt ? +mt[1] : 0; if (kat !== undefined && l !== kat) return; const g = acik(n.geometry), o = parca && v.D.parca?.[parca]; g.applyMatrix4(n.matrixWorld); if (o) g.translate(-o.m[0], -o.m[1], -o.m[2]); L.push({ geo: g, mat: n.material, kat: l, ad: ust.replace(/_L\d$/, "").replace(/_\d+$/, "") }); }); return L;
  }
  // Parça listesi [{ geo, m4?, bas?, say?, teker? }] → tek geometri. teker: dönen tekerleğin mili [y, z] (gölgelendirici aTek niteliğiyle döndürür)
  function birlestir(L, tekerli = false) {
    const say = p => Math.min(p.say ?? Infinity, (p.geo.index ? p.geo.index.count : p.geo.attributes.position.count) - (p.bas || 0)); let nv = 0, ni = 0; for (const p of L) { nv += p.geo.attributes.position.count; ni += say(p); }
    const ad = ["position", "normal", "uv", "uv1", "color", "tangent"].filter(a => L.every(p => p.geo.attributes[a])), g = new THREE.BufferGeometry(), D = {}, v = new THREE.Vector3(), nm = new THREE.Matrix3(), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
    for (const a of ad) D[a] = { n: L[0].geo.attributes[a].itemSize, d: new Float32Array(nv * L[0].geo.attributes[a].itemSize) }; const T = tekerli ? new Float32Array(nv * 3) : null; let o = 0, k = 0;
    for (const p of L) { const c = p.geo.attributes.position.count, ters = p.m4 && p.m4.determinant() < 0; if (p.m4) nm.getNormalMatrix(p.m4);
      for (const a of ad) { const q = p.geo.attributes[a], { n, d } = D[a]; if (!p.m4 && q.array instanceof Float32Array && !q.isInterleavedBufferAttribute) { d.set(q.array.subarray(0, c * n), o * n); continue; }
        for (let i = 0; i < c; i++) { const b = (o + i) * n; if (a === "position" || a === "normal" || a === "tangent") { v.set(q.getX(i), q.getY(i), q.getZ(i)); if (p.m4) a === "position" ? v.applyMatrix4(p.m4) : a === "normal" ? v.applyMatrix3(nm).normalize() : v.transformDirection(p.m4); d[b] = v.x; d[b + 1] = v.y; d[b + 2] = v.z; if (n > 3) d[b + 3] = q.getW(i); } else { d[b] = q.getX(i); if (n > 1) d[b + 1] = q.getY(i); if (n > 2) d[b + 2] = q.getZ(i); if (n > 3) d[b + 3] = q.getW(i); } } }
      if (T && p.teker) for (let i = 0; i < c; i++) { T[(o + i) * 3] = p.teker[0]; T[(o + i) * 3 + 1] = p.teker[1]; T[(o + i) * 3 + 2] = 1; }
      const ix = p.geo.index, b0 = p.bas || 0, s = say(p); for (let i = 0; i < s; i += 3) { const x = ix ? ix.getX(b0 + i) : b0 + i, y = ix ? ix.getX(b0 + i + 1) : b0 + i + 1, z = ix ? ix.getX(b0 + i + 2) : b0 + i + 2; I[k++] = o + x; I[k++] = o + (ters ? z : y); I[k++] = o + (ters ? y : z); } o += c; }
    for (const a of ad) g.setAttribute(a, new THREE.BufferAttribute(D[a].d, D[a].n)); if (T) g.setAttribute("aTek", new THREE.BufferAttribute(T, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
  }
  // DURAĞAN SAHNE PİŞİRME: gruptaki bütün kopyalar inince ağlar malzemeye göre tek ağa birleşir (çizim çağrısı = malzeme sayısı). Dönen grup hemen eklenebilir, inince dolar.
  // Kameranın önünde duran büyük nesne (kabin, gidon, kendi aracı) opakların en başında çizilir: arkasında kalan zemin hiç hesaplanmaz. Aracın küçük parçaları (cıvata, kol, ayna)
  // gölgeye ayrı ayrı çizilmez: gövdenin gölgesi yeter, gölge geçişlerinin çağrı sayısı yarıya iner
  const onCiz = g => {
    const y = () => {
      const L = []; g.updateMatrixWorld(true); g.traverse(n => {
        if (!n.isMesh) return; if (!n.renderOrder && ![].concat(n.material).some(m => m.transparent)) n.renderOrder = -1;
        if (n.isSkinnedMesh || n.isInstancedMesh || !n.castShadow || !n.visible) return; if (!n.geometry.boundingSphere) n.geometry.computeBoundingSphere(); L.push([n, n.geometry.boundingSphere.radius * n.matrixWorld.getMaxScaleOnAxis()]);
      });
      if (L.length > 3) { const m = Math.max(...L.map(q => q[1])); for (const [n, r] of L) if (r < m * .2) n.castShadow = false; }
    };
    y(); bekle().then(y).catch(() => {}); return g;
  };
  function pisir(kaynak, { golge = true, hazir, bol } = {}) {      // bol(ağ) → bölge anahtarı: aynı malzemeli ağlar bölge bölge birleşir (görünmeyen bölge çizilmez, ağın userData.bolge alanı)
    const son = new THREE.Group(); son.name = "pisik"; const bek = []; kaynak.traverse(n => { if (n.userData.soz) bek.push(n.userData.soz); });
    const yap = () => {
      kaynak.position.set(0, 0, 0); kaynak.updateMatrixWorld(true); const K = new Map(); const gez = n => { if (!n.visible) return; if (n.isMesh && !n.isSkinnedMesh && !n.isInstancedMesh) { const M = [].concat(n.material), gr = Array.isArray(n.material) ? n.geometry.groups : [{ start: 0, count: Infinity, materialIndex: 0 }]; for (const q of gr) { const m = M[q.materialIndex]; if (!m) continue; const gol = golge && n.castShadow, by = bol ? bol(n) : "", k = by + "|" + m.id + "|" + gol + n.receiveShadow + "|" + ["uv", "uv1", "color", "tangent"].filter(a => n.geometry.attributes[a]).join(); let e = K.get(k); if (!e) K.set(k, e = { m, gol, al: n.receiveShadow, L: [], by }); e.L.push({ geo: n.geometry, m4: n.matrixWorld.clone(), bas: q.start, say: q.count }); } } for (const c of n.children) gez(c); }; gez(kaynak);
      for (const e of K.values()) { const m = new THREE.Mesh(birlestir(e.L), e.m); m.castShadow = e.gol; m.receiveShadow = e.al; m.matrixAutoUpdate = false; if (bol) m.userData.bolge = e.by; son.add(m); } son.userData.hazir = true; hazir?.(son);
    };
    if (bek.length) gizliVeri(son, "soz", izle(Promise.allSettled(bek).then(yap), "pişirme")); else yap(); return son;
  }
  let UZ = 1, KUCUK = .003; const kaliteDinle = new Set();      // UZ: grafik kademesine göre uzak sürüme geçiş mesafesi çarpanı
  function kalite(k) { UZ = [1, .75, .5][k] ?? 1; KUCUK = [.003, .0055, .009][k] ?? .012; aniso = Math.min([8, 4, 2][k] ?? 2, anEn); akis.enBuyuk([4096, 1024, 512][k] ?? 512); for (const s of SAC) s.kirlet(); for (const f of kaliteDinle) f(k); }
  const SAC = new Set();      // sahnedeki bütün saçılımlar: V.guncelle(kamera) görünenlerin uzak kademesini seçer (her kamera çiziminden önce)
  function guncelle(kamera) { akis.guncelle(); kamera.updateMatrixWorld(); for (const s of SAC) { let g = s.g, v = true; while (g) { if (!g.visible) { v = false; break; } if (!g.parent) { v = g.isScene; break; } g = g.parent; } if (v) s.guncelle(kamera); } }
  // Çok sayıda aynı nesne: s.koy(i, x, y, z, ry, olcek) ; uzaklığa göre kademe. uzak: [L0→L1, L1→L2, gizle]. Aynı malzemeli parçalar birleşir (çizim çağrısı = kademe × malzeme).
  // s.bagla(i, nesne): örnek i, sahnedeki bir Object3D'yi izler (hareketli araçlar); s.boya(i, renk): malz ile userData.boyali işaretlenen malzemenin örnek rengi; teker: t0-t3 parçaları gölgelendiricide döner (uTek açısı)
  const onbel = new Map();      // birleşik geometriler paylaşılır
  function sacilim(ad, n, { uzak = [22, 60, 400], golge = true, golgeKat = 2, golgeAl = true, malz, teker, golgesiz } = {}) {
    const prc = ad.includes(":") ? ad.split(":")[1] : null; if (prc) ad = ad.split(":")[0]; const g = new THREE.Group(); g.name = "s:" + ad + (prc || ""); const V = Array.from({ length: n }, () => ({ x: 0, y: -999, z: 0, ry: 0, o: 0, rx: 0, rz: 0, n: null, renk: null })), SR = V.slice(); let srT = 0, kat = null, kirli = true, bagli = false, yar = 1, boyY = 1;
    const _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _k = new THREE.Vector3(), _r = new THREE.Color();
    const doldur = v => {
      const ank = ad + "|" + (prc || "") + "|" + (teker ? 1 : 0); let G = onbel.get(ank);
      if (!G) { const L = parcalar(v, undefined, prc); if (!L.length) { console.warn("parça yok", ad, prc); return; } G = []; const enb = Math.max(...L.map(p => p.kat)); for (let k = 0; k <= enb; k++) { const K = new Map(); for (const p of L) { if (p.kat !== k) continue; const a = p.mat.id + "|" + ["uv", "color"].filter(q => p.geo.attributes[q]).join(); (K.get(a) || K.set(a, []).get(a)).push(p); if (teker && /^t[0-3]$/.test(p.ad)) p.teker = [v.D.parca[p.ad].m[1], v.D.parca[p.ad].m[2]]; } G.push([...K.values()].map(q => ({ mat: q[0].mat, geo: q.length === 1 && !teker ? q[0].geo : birlestir(q, !!teker) }))); } onbel.set(ank, G); }
      const mk = new Map(); kat = G.map((L, k) => ({ ag: L.map(p => { let m = mk.get(p.mat); if (!m) { m = malz ? malz(p.mat) || p.mat : p.mat; if (teker) m = tekerli(m, teker); mk.set(p.mat, m); } const i = new THREE.InstancedMesh(p.geo, m, n); i.count = 0; i.frustumCulled = false; i.castShadow = golge && k < golgeKat && !golgesiz?.test(p.mat.name); i.receiveShadow = golgeAl; i.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (m.userData.boyali) { i.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); i.instanceColor.setUsage(THREE.DynamicDrawUsage); } g.add(i); return i; }), n: 0 }));
      { const b = new THREE.Box3(); for (const p of G[0]) { p.geo.computeBoundingBox(); b.union(p.geo.boundingBox); } yar = Math.hypot(Math.max(-b.min.x, b.max.x), Math.max(-b.min.z, b.max.z)); boyY = b.max.y - Math.min(0, b.min.y); }
      kirli = true; g.userData.hazir = true;
    };
    const v = modelVar(ad); if (v) doldur(v); else model(ad).then(doldur).catch(e => console.warn(e.message || e));
    const gorunur = o => { while (o) { if (!o.visible) return false; if (o.isScene) return true; o = o.parent; } return false; };
    const S = {
      g, V, koy(i, x, y, z, ry = 0, o = 1, rx = 0, rz = 0) { const q = V[i]; q.x = x; q.y = y; q.z = z; q.ry = ry; q.o = o; q.rx = rx; q.rz = rz; q.mt = null; kirli = true; }, sil(i) { V[i].o = 0; V[i].n = null; kirli = true; }, boya(i, renk) { V[i].renk = renk; kirli = true; }, bagla(i, nesne, o = 1) { V[i].n = nesne; V[i].o = o; bagli = kirli = true; },
      kaydir(dz) { if (dz) { for (const q of V) { q.z += dz; if (q.mt) q.mt[14] = q.z; } kirli = true; } }, kirlet() { kirli = true; },
      // Yalnız görüş dilimindeki (ya da gölgesi oraya düşen) örnekler yazılır; uzaklığa göre kademe seçilir
      guncelle(kamera) {
        if (!kat) return; g.updateWorldMatrix(true, false); const ge = g.matrixWorld.elements, oz = ge[14], ox = ge[12], ke = kamera.matrixWorld.elements; _k.setFromMatrixPosition(kamera.matrixWorld);
        const sk = g.userData.sk || (g.userData.sk = { x: 1e9, z: 0, a: 0, b: 0, c: 0 }), rx = _k.x - ox, rz = _k.z - oz, fx0 = -ke[8], fy = -ke[9], fz0 = -ke[10]; if (!kirli && !bagli && Math.hypot(rx - sk.x, rz - sk.z) < .6 && fx0 * sk.a + fy * sk.b + fz0 * sk.c > .9993) return; sk.x = rx; sk.z = rz; sk.a = fx0; sk.b = fy; sk.c = fz0; kirli = false; for (const k of kat) k.n = 0; if (srT++ % 8 === 1) SR.sort((a, b) => a.d - b.d); if (bagli)      // yakından uzağa yazılır: arkadaki örneğin kapanan pikselleri boşuna boyanmaz
           _t.copy(g.matrixWorld).invert();
        // Görüş dilimi (yatay): kamera dik bakıyorsa eleme yapılmaz
        const fl = Math.hypot(fx0, fz0), ele = kamera.isPerspectiveCamera && fl > .74, fx = fx0 / (fl || 1), fz = fz0 / (fl || 1), ta = ele ? Math.tan(kamera.fov * Math.PI / 360) * kamera.aspect * 1.12 / fl + .06 : 0, sek = Math.sqrt(1 + ta * ta), gy = ORTAK.uSisGun.value, gk = golge && gy ? Math.min(6, 1 / Math.max(.12, gy.y)) : 0, gx = gy ? -gy.x * gk : 0, gz = gy ? -gy.z * gk : 0;
        const enBu = Math.max(yar, boyY * .5) / KUCUK; const gor = (x, z, R) => {      // enBu: ekranda birkaç piksele inen örnek hiç çizilmez
           const ile = x * fx + z * fz; return ile > -R && Math.abs(x * fz - z * fx) < Math.max(0, ile) * ta + R * sek; };
        for (const q of SR) { q.d = 1e9; if (!q.o) continue; let d, x, z; if (q.n) { if (!gorunur(q.n)) continue; q.n.updateWorldMatrix(true, false); _m.copy(q.n.matrixWorld); const e = _m.elements; x = e[12] - _k.x; z = e[14] - _k.z; } else { x = q.x + ox - _k.x; z = q.z + oz - _k.z; } q.d = d = Math.hypot(x, z); if (d > uzak[2] || d > enBu * (q.n ? 1.6 : 1) * q.o) continue; const kn = Math.min(kat.length - 1, d < uzak[0] * UZ ? 0 : d < uzak[1] * UZ ? 1 : d < uzak[1] * UZ * 2.3 ? 2 : 3);      // 3: çok uzak kademe (uzak-kademe.mjs eklediyse)
          
          if (ele && d > 3) { const ol = q.n ? Math.hypot(_m.elements[0], _m.elements[1], _m.elements[2]) * q.o : q.o, R = yar * ol + 1.5; if (!gor(x, z, R)) { if (!gk || kn >= golgeKat) continue; const h = boyY * ol; if (!gor(x + gx * h, z + gz * h, R) && !gor(x + gx * h * .5, z + gz * h * .5, R)) continue; } }
          if (q.n) { _m.premultiply(_t); if (q.o !== 1) _m.scale(_s.setScalar(q.o)); } else if (!q.mt) q.mt = new Float32Array(_m.compose(_p.set(q.x, q.y, q.z), _q.setFromEuler(_e.set(q.rx, q.ry, q.rz)), _s.setScalar(q.o)).elements);
          const k = kat[kn]; for (const a of k.ag) { a.instanceMatrix.array.set(q.n ? _m.elements : q.mt, k.n * 16); if (a.instanceColor) a.setColorAt(k.n, _r.set(q.renk ?? 0xffffff)); } k.n++; }
        for (const k of kat) for (const a of k.ag) { a.count = k.n; a.visible = k.n > 0; if (k.n) { a.instanceMatrix.needsUpdate = true; if (a.instanceColor) a.instanceColor.needsUpdate = true; } }
      }
    }; SAC.add(S); return S;
  }
  // Tekerlek dönüşü gölgelendiricide: aTek (mil y, mil z, 1) niteliği olan köşeler uTek açısıyla x ekseninde döner
  function tekerli(m, u) { const q = m.clone(), e = m.onBeforeCompile; q.userData = m.userData; q.customProgramCacheKey = () => m.customProgramCacheKey() + "|teker"; q.onBeforeCompile = function (s, r) { e.call(this, s, r); ortakUniform(s); s.uniforms.uTek = u; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aTek; uniform float uTek; vec2 _tk( vec2 p ){ float a = uTek * aTek.z, c = cos( a ), n = sin( a ); return vec2( p.x * c - p.y * n, p.x * n + p.y * c ); }").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n objectNormal.yz = _tk( objectNormal.yz );").replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.yz = _tk( transformed.yz - aTek.xy ) + aTek.xy;"); }; return q; }
  // Kapanan oyunun nesneleri (kökler) ekran kartından silinir; yeniden çizilirse kendiliğinden geri yüklenir
  function bosalt(kokler) { const M = new Set(); for (const k of kokler) k.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.isInstancedMesh) n.dispose(); n.skeleton?.dispose?.(); if (n.material) for (const m of [].concat(n.material)) M.add(m); }); for (const m of M) m.dispose(); }
  const Api = { onCiz, ek: ekKod, acik, akis, izle, ortakMalz: () => null, detay, notr, ORT, birlestir, pisir, izlenen(S) { SAC.add(S); return S; }, pbr, set, doku, model, modelVar, sanal, kopya, oynatici, parcalar, sacilim, guncelle, kalite, kaliteDinle(f) { kaliteDinle.add(f); }, bekle, bosalt, dinle(f) { dinleyen.add(f); return () => dinleyen.delete(f); }, get kalan() { return iste.size; }, get ilerleme() { return toplam ? biten / toplam : 1; }, DOKU, MODEL, GURULTU, ORTAK, ortakUniform, iskeletKopya, get aniso() { return aniso; } };
  return Api;
}
