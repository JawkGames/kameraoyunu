// BİTKİ ÖRTÜSÜ ve ARAZİ (O.B): ağaç / çalı malzemeleri (rüzgâr, yapraktan geçen ışık), sonsuz çim alanı, gürültülü arazi yüzeyi.
import { ortakUniform } from "./golge-sis.js";
import { AGAC } from "./varlik-agac.js";

export function bitkiKur(O) {
  const { THREE, V } = O;
  // ---- Ortak gürültü tablosu: aynı arazi yüksekliği hem JS'te (nesne yerleştirme) hem gölgelendiricide (çim) hesaplanır ----
  const N = 64, tablo = new Float32Array(N * N); { let s = 20261; for (let i = 0; i < N * N; i++) tablo[i] = (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
  const tDoku = new THREE.DataTexture(tablo, N, N, THREE.RedFormat, THREE.FloatType); tDoku.needsUpdate = true;
  const yum = t => t * t * (3 - 2 * t), md = i => ((i % N) + N) % N;
  function gur(x, y) { const ix = Math.floor(x), iy = Math.floor(y), a = yum(x - ix), b = yum(y - iy), k = md(iy) * N, l = md(iy + 1) * N, i = md(ix), j = md(ix + 1); return (tablo[k + i] * (1 - a) + tablo[k + j] * a) * (1 - b) + (tablo[l + i] * (1 - a) + tablo[l + j] * a) * b; }
  function gurP(x, y, py) { const ix = Math.floor(x), iy = Math.floor(y), a = yum(x - ix), b = yum(y - iy), m = ((iy % py) + py) % py, k = md(m) * N, l = md((m + 1) % py) * N, i = md(ix), j = md(ix + 1); return (tablo[k + i] * (1 - a) + tablo[k + j] * a) * (1 - b) + (tablo[l + i] * (1 - a) + tablo[l + j] * a) * b; }      // y yönünde py hücrede bir tekrar eder
  const GLSL_GUR = `uniform highp sampler2D uTab; float gT( vec2 p ){ vec2 i = floor( p ), f = p - i; f = f * f * ( 3. - 2. * f ); ivec2 a = ivec2( mod( i, 64. ) ), b = ivec2( mod( i + 1., 64. ) );
    return mix( mix( texelFetch( uTab, a, 0 ).r, texelFetch( uTab, ivec2( b.x, a.y ), 0 ).r, f.x ), mix( texelFetch( uTab, ivec2( a.x, b.y ), 0 ).r, texelFetch( uTab, b, 0 ).r, f.x ), f.y ); }
    float gTp( vec2 p, float py ){ vec2 i = floor( p ), f = p - i; f = f * f * ( 3. - 2. * f ); float m = mod( i.y, py ); ivec2 a = ivec2( int( mod( i.x, 64. ) ), int( mod( m, 64. ) ) ), b = ivec2( int( mod( i.x + 1., 64. ) ), int( mod( mod( m + 1., py ), 64. ) ) );
    return mix( mix( texelFetch( uTab, a, 0 ).r, texelFetch( uTab, ivec2( b.x, a.y ), 0 ).r, f.x ), mix( texelFetch( uTab, ivec2( a.x, b.y ), 0 ).r, texelFetch( uTab, b, 0 ).r, f.x ), f.y ); }`;
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // ---- Yaprak malzemesi: kart normalleri yuvarlak (arka yüz çevrilmez), rüzgâr, güneşe karşı bakınca parlayan yaprak ----
  const RUZGAR = `float _rz = uSaat; vec3 _rk = ( modelMatrix * _im4 * vec4( 0., 0., 0., 1. ) ).xyz; float _rf = _rz * 1.3 + _rk.x * .21 + _rk.z * .17; float _es = color.b;`;
  function yaprakIsle(m, { ruzgar = 1, gec = .55, kar = 0, kart = true, oz = 1, resim: rs = null } = {}) {      // resim: uzak kademenin kabartı dokusu (agac-resim.py)
    m.customProgramCacheKey = () => "yaprak" + ruzgar + "|" + gec + "|" + kar + kart + oz + !!rs;
    m.onBeforeCompile = s => {
      ortakUniform(s); if (rs) s.uniforms.tNr = { value: rs };
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uSaat; varying vec3 vDuN;" + (rs ? " varying vec2 vYk;" : ""))
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          #ifdef USE_INSTANCING
            mat4 _im4 = instanceMatrix;
          #else
            mat4 _im4 = mat4( 1. );
          #endif
          ${rs ? `// Uzak resim: üç açıdan (0, 60, 120°) kameraya en dönük olanı seçilir ve tam kameraya çevrilir; öbür ikisi yok olur (çapraz düzlem görünmez)
          { mat4 _mw = modelMatrix * _im4; mat3 _m3 = mat3( _mw ); vec2 _d = normalize( cameraPosition.xz - _mw[ 3 ].xz + 1e-4 ), _e = position.xz / max( length( position.xz ), 1e-5 ); float _u = abs( _e.y ) < .3 ? sign( _e.x ) : - sign( _e.y ); vec2 _w = normalize( ( _m3 * vec3( _e.x * _u, 0., _e.y * _u ) ).xz ), _w1 = vec2( .5 * _w.x - .866 * _w.y, .866 * _w.x + .5 * _w.y ), _w2 = vec2( .5 * _w.x + .866 * _w.y, - .866 * _w.x + .5 * _w.y );
            float _c = abs( _d.x * _w.y - _d.y * _w.x ), _cb = max( abs( _d.x * _w1.y - _d.y * _w1.x ), abs( _d.x * _w2.y - _d.y * _w2.x ) ); vec2 _r = vec2( _d.y, - _d.x ); float _s = dot( _w, _r ) < 0. ? - _u : _u; vec3 _l = transpose( _m3 ) * vec3( _r.x, 0., _r.y ) / max( dot( _m3[ 0 ], _m3[ 0 ] ), 1e-6 ) * length( _m3[ 0 ] );
            transformed.xz = _l.xz * ( _s * length( position.xz ) ); vYk = vec2( _s, uv.y ); if ( _c < _cb - 1e-4 ) transformed = vec3( 0. ); }` : ""}
          ${ruzgar ? `{ ${RUZGAR} transformed.x += ( sin( _rf ) * .6 + sin( _rf * 2.7 + position.y ) * .25 ) * _es * ${(.09 * ruzgar).toFixed(3)} * min( position.y * .22, 1.6 ); transformed.y += sin( _rf * 3.9 + position.x * 2.1 + position.z * 1.7 ) * _es * ${(.028 * ruzgar).toFixed(3)}; transformed.z += cos( _rf * 1.7 + position.y * .7 ) * _es * ${(.05 * ruzgar).toFixed(3)} * min( position.y * .22, 1.6 ); }` : ""}
          vDuN = normalize( mat3( modelMatrix ) * mat3( _im4 ) * objectNormal );`)
        .replace("#include <color_vertex>", "#include <color_vertex>\n #ifdef USE_COLOR\n vColor = vec3( color.r );\n #endif");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vDuN;")
        .replace("#include <map_fragment>", `#include <map_fragment>
          // Uzakta küçülen dokuda yaprak seyrelmesin: alfa keskinliği ekran ölçeğine göre
          #ifdef USE_MAP
            { vec2 _tb = vec2( textureSize( map, 0 ) ); vec2 _d = fwidth( vMapUv * _tb ); float _mp = .5 * log2( max( max( _d.x, _d.y ), 1. ) ); diffuseColor.a = clamp( ( diffuseColor.a * ( 1. + _mp * .42 ) - .42 ) / max( fwidth( diffuseColor.a ), .12 ) + .5, 0., 1. ); }
          #endif
          ${kar ? `diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .86, .90, .96 ), smoothstep( .25, .8, vDuN.y ) * ${kar.toFixed(2)} );` : ""}`)
        .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
          { vec3 _L = directionalLights[ 0 ].direction, _V = normalize( vViewPosition ); float _g = pow( saturate( dot( - _V, _L ) ), 3. ) * .9 + .22 * saturate( .5 - .5 * dot( normal, _L ) ); reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 1.05, 1.15, .55 ) * directionalLights[ 0 ].color * _g * ${(gec * .32).toFixed(3)} * vColor.r; }
          #endif
          ${oz < 1 ? `reflectedLight.directDiffuse *= ${oz.toFixed(2)}; reflectedLight.indirectDiffuse *= ${(.4 + .6 * oz).toFixed(2)};` : ""}`);
      if (kart) s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", rs
        ? "float faceDirection = 1.; vec3 _V0 = normalize( vViewPosition ), _yu = ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz, _sg = normalize( cross( _yu, _V0 ) ); vec3 _nr = texture2D( tNr, vMapUv ).xyz * 2. - 1.; _nr.x *= dFdx( vMapUv.x ) < 0. ? - 1. : 1.; vec3 normal = normalize( _V0 * ( _nr.z + .30 ) + _sg * ( _nr.x * .85 + vYk.x * .30 ) + _yu * ( _nr.y * .85 + .10 + .25 * vYk.y ) ); vec3 nonPerturbedNormal = normal;"
        : "float faceDirection = 1.; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;");
      if (rs) s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vYk; uniform sampler2D tNr;");
    };
    return m;
  }
  const mal = new Map(), al = (k, f) => mal.get(k) || (mal.set(k, f()), mal.get(k));
  const kabuk = tur => al("k:" + tur, () => { const m = V.pbr(tur === "mese" ? "kabukMese" : "kabuk", { tekrar: [2, 1], vertexColors: true, renk: tur === "mese" ? 0xb8b0a4 : 0xc2a896, puruz: 1 }); const e = m.onBeforeCompile; m.customProgramCacheKey = () => "kabukAgac"; m.onBeforeCompile = function (s, r) { e.call(this, s, r); s.vertexShader = s.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\n #ifdef USE_COLOR\n vColor = vec3( color.r );\n #endif"); }; return m; });
  const yaprak = (tur, a = {}) => al("y:" + tur + JSON.stringify(a), () => { const t = V.doku(`doku/yaprak-${tur}.webp`, { srgb: true, sar: false }); return yaprakIsle(new THREE.MeshStandardMaterial({ name: "yaprak:" + tur, map: t, alphaTest: .32, alphaToCoverage: true, side: THREE.DoubleSide, vertexColors: true, roughness: .78, metalness: 0, color: a.renk || 0xffffff }), a); });
  const resim = (ad, a = {}) => al("r:" + ad + JSON.stringify(a), () => { const t = V.doku(`doku/resim-${ad}.webp`, { srgb: true, sar: false }); return yaprakIsle(new THREE.MeshStandardMaterial({ name: "resim:" + ad, map: t, alphaTest: .32, alphaToCoverage: true, side: THREE.DoubleSide, vertexColors: true, roughness: .9, metalness: 0, color: a.renk || 0xffffff }), { ...a, ruzgar: .5, oz: .92, resim: V.doku(`doku/resim-${ad}-n.webp`, { sar: false }) }); });      // oz: resimde yaprakların birbirine düşürdüğü gölge yok, ışık o kadar kısılır
  V.ortakMalz = ad => { const [t, d] = ad.slice(1).split(":"); return t === "kabuk" ? kabuk(d) : t === "yaprak" ? yaprak(d) : t === "resim" ? resim(d) : null; };
  // Çok sayıda ağaç: ad "cam1"; yaprak: başka doku (ladinKar), resimAd: uzak kademe resmi
  function agaclar(ad, n, { yaprakTur, resimAd, renk, kar = 0, ...a } = {}) {
    const mz = (yaprakTur || renk || kar) ? m => /^kabuk|pbr:kabuk/.test(m.name) ? m : m.name.startsWith("yaprak:") ? yaprak(yaprakTur || m.name.slice(7), { renk, kar }) : m.name.startsWith("resim:") ? resim(resimAd || m.name.slice(6), { renk, kar: resimAd ? 0 : kar }) : m : undefined;
    return V.sacilim(ad, n, { uzak: [18, 46, 400], ...a, malz: mz });
  }

  // ---- Sonsuz çim: örnekler kameranın çevresindeki S x S karede sarılır (işlemci işi yok). yuk / maske: GLSL ifadeleri (p: dünya xz + kaydırma) ----
  function otGeo(tel = 9, sivri = 1, yay = 1) {      // yay: öbeğin yayılması (kısa çimde geniş, seyrek otta dar)
    const P = [], K = [], I = [], r = (() => { let s = 77; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; })();
    for (let i = 0; i < tel; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * .11 * yay, x = Math.cos(a) * d, z = Math.sin(a) * d, b = r() * 6.283, h = .55 + r() * .6, eg = .18 + r() * .42, w = (.007 + r() * .006) * sivri, bx = Math.cos(b), bz = Math.sin(b), of = P.length / 3;
      for (const [t, k] of [[0, 1], [.5, .82], [1, 0]]) for (const s of t === 1 ? [0] : [-1, 1]) { P.push(x + bx * eg * t * t * h - bz * w * s * k, h * t * (1 - eg * .28 * t), z + bz * eg * t * t * h + bx * w * s * k); K.push(t, r() * .3 + i / tel * .7, 0); }
      I.push(of, of + 1, of + 2, of + 2, of + 1, of + 3, of + 2, of + 3, of + 4);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aK", new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
  }
  function cimAlani({ n = 7000, S = 36, boy = .26, yuk = "0.", maske = "1.", renk = [[.055, .085, .022], [.20, .27, .075]], kuru = [.34, .29, .13], kuruPay = .25, ek = "", uniform = {}, tel = 9, sivri = 1, yay = 1, y0 = 0, sabit } = {}) {      // sabit: [[x, y, z, ölçek], ...] yerinde duran öbekler (yamaç kenarı); yoksa kameranın çevresine sarılır
    if (sabit) n = sabit.length; const g = new THREE.InstancedBufferGeometry(), t = otGeo(tel, sivri, yay); g.index = t.index; g.setAttribute("position", t.attributes.position); g.setAttribute("aK", t.attributes.aK); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(t.attributes.position.count * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    const r = (() => { let s = 991; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; })(), Y = new Float32Array(n * 4); const kr = Math.ceil(Math.sqrt(n)); for (let i = 0; i < n; i++) { Y[i * 4] = ((i % kr) + r()) / kr * S; Y[i * 4 + 1] = (Math.floor(i / kr) + r()) / kr * S; Y[i * 4 + 2] = r() * 6.283; Y[i * 4 + 3] = .55 + r() * .75; } for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); for (let q = 0; q < 4; q++) { const x = Y[i * 4 + q]; Y[i * 4 + q] = Y[j * 4 + q]; Y[j * 4 + q] = x; } }
    if (sabit) { const H = new Float32Array(n); sabit.forEach((q, i) => { Y[i * 4] = q[0]; Y[i * 4 + 1] = q[2]; Y[i * 4 + 2] = r() * 6.283; Y[i * 4 + 3] = q[3]; H[i] = q[1]; }); g.setAttribute("aH", new THREE.InstancedBufferAttribute(H, 1)); }
    g.setAttribute("aY", new THREE.InstancedBufferAttribute(Y, 4)); g.instanceCount = n;
    const u = { uKay: { value: new THREE.Vector2() }, uKam: { value: new THREE.Vector3() }, uTab: { value: tDoku }, ...uniform }, m = new THREE.MeshStandardMaterial({ roughness: .82, metalness: 0, side: THREE.DoubleSide, vertexColors: false });
    m.customProgramCacheKey = () => (sabit ? "sabit" : "") + "cim" + S + yuk + maske + ek + JSON.stringify([renk, kuru, kuruPay, boy]);
    m.onBeforeCompile = s => {
      ortakUniform(s); Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec4 aY; ${sabit ? "attribute float aH;" : ""} attribute vec3 aK; uniform vec2 uKay; uniform vec3 uKam; uniform float uSaat; varying vec4 vC; ${GLSL_GUR} ${ek}
        float _yuk( vec2 p ){ return ${yuk}; } float _maske( vec2 p ){ return ${maske}; }`)
        .replace("#include <beginnormal_vertex>", "vec3 objectNormal = vec3( 0., 1., 0. );")
        .replace("#include <begin_vertex>", `${sabit ? "vec2 _w = aY.xy, p = _w; float _ds = length( _w - uKam.xz ), _o = aY.w;" : `vec2 _k = mod( aY.xy - uKam.xz - uKay + ${(S / 2).toFixed(1)}, ${S.toFixed(1)} ) - ${(S / 2).toFixed(1)}; vec2 _w = _k + uKam.xz, p = _w + uKay; float _ds = length( _k );
          float _o = aY.w * _maske( p ) * smoothstep( ${(S * .5).toFixed(1)}, ${(S * .34).toFixed(1)}, _ds );`} float c = cos( aY.z ), sn = sin( aY.z ); vec3 q = position; q.xz = mat2( c, sn, - sn, c ) * q.xz; q.xz *= mix( .7, 1.2, aK.y ); float t = aK.x;
          float rz = sin( uSaat * 1.6 + p.x * .32 + p.y * .21 ) * .5 + sin( uSaat * 3.1 + p.x * .9 - p.y * .7 ) * .22; q.x += rz * t * t * .16; q.z += rz * t * t * .07;
          vec3 transformed = q * ${boy.toFixed(3)} * _o; transformed += vec3( _w.x, ${sabit ? "aH" : `_yuk( p ) + ${y0.toFixed(3)}`}, _w.y ); if ( _o < .12 ) transformed = vec3( 0., - 99., 0. );
          vC = vec4( t, gT( p * .23 ), aK.y, clamp( _ds * .06, 0., 1. ) ); objectNormal = normalize( vec3( q.x * .55, 1., q.z * .55 ) ); transformedNormal = normalMatrix * objectNormal; vNormal = normalize( transformedNormal );`)
        .replace("#include <defaultnormal_vertex>", "vec3 transformedNormal = normalMatrix * objectNormal;");
      const v = a => `vec3( ${a.map(x => x.toFixed(4)).join()} )`;
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vC;")
        .replace("#include <map_fragment>", `{ vec3 a = mix( ${v(renk[0])}, ${v(renk[1])}, vC.x * vC.x * .85 + vC.x * .15 ); float k = smoothstep( ${(1 - kuruPay).toFixed(2)} - .22, ${(1 - kuruPay).toFixed(2)} + .16, vC.y + ( vC.z - .5 ) * .5 ); a = mix( a, ${v(kuru)} * ( .3 + .7 * vC.x ), k ); a *= .8 + vC.z * .45; diffuseColor.rgb *= a; }`)
        .replace("#include <normal_fragment_begin>", "float faceDirection = 1.; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;")
        .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
          { vec3 _L = directionalLights[ 0 ].direction, _V = normalize( vViewPosition ); reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 1.05, 1.15, .5 ) * directionalLights[ 0 ].color * pow( saturate( dot( - _V, _L ) ), 3. ) * .28 * vC.x; }
          reflectedLight.indirectDiffuse *= .35 + .65 * vC.x; reflectedLight.directDiffuse *= .45 + .55 * vC.x;
          #endif`);
    };
    const a = new THREE.Mesh(g, m); a.frustumCulled = false; a.receiveShadow = true; a.castShadow = false; a.name = "cim"; a.userData.u = u;
    a.onBeforeRender = (_r, _s, kam) => { u.uKam.value.setFromMatrixPosition(kam.matrixWorld); };
    V.kaliteDinle(k => { g.instanceCount = Math.round(n * [1, .6, .3][k]); }); return a;
  }

  // ---- Arazi yüzeyi: yuk(x, z) JS fonksiyonu; kareler merkeze yakın sık, kenarda seyrek ----
  function yuzeyGeo(xs, zs, yuk, ek) {
    const nx = xs.length, nz = zs.length, P = new Float32Array(nx * nz * 3), Nn = new Float32Array(nx * nz * 3), U = new Float32Array(nx * nz * 2), I = [], C = ek ? new Float32Array(nx * nz * 3) : null, e = .12;
    for (let j = 0, o = 0; j < nz; j++) for (let i = 0; i < nx; i++, o++) { const x = xs[i], z = zs[j], y = yuk(x, z); P[o * 3] = x; P[o * 3 + 1] = y; P[o * 3 + 2] = z; const dx = (yuk(x + e, z) - yuk(x - e, z)) / (2 * e), dz = (yuk(x, z + e) - yuk(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz); Nn[o * 3] = -dx / l; Nn[o * 3 + 1] = 1 / l; Nn[o * 3 + 2] = -dz / l; U[o * 2] = x; U[o * 2 + 1] = -z; if (C) { const c = ek(x, z, y, 1 / l); C[o * 3] = c[0]; C[o * 3 + 1] = c[1]; C[o * 3 + 2] = c[2]; } if (i && j) { const a = o - nx - 1; I.push(a, o - 1, a + 1, a + 1, o - 1, o); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(Nn, 3)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); if (C) g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setIndex(nx * nz > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
  }
  // Devrik ağaç gövdesi (x ekseni boyunca): eğri, yumrulu, uçları kırık. uv: u çevre, v boy (kabuk dokusu boyuna uzanır)
  function govdeGeo({ boy = 7.4, r = .4, r2 = r * .72, egri = .12, tohum = 1, hal = 72, cev = 22, dal = 3, yumru = .10, kirik = .35, karo = 1.1 } = {}) {
    const P = [], U = [], I = [], C = [], R = rasgele(tohum * 7919 + 3), of = R() * 50, dalD = Array.from({ length: dal }, () => ({ t: .12 + R() * .76, a: -.4 + R() * (Math.PI + .8), r: .05 + R() * .05, l: .25 + R() * .5, e: (R() - .5) * .8 }));
    const nokta = (t, a) => { const rr = (r + (r2 - r) * t) * (1 + (gur(t * boy * 1.6 + of, a * 1.6 + of) - .5) * yumru * 3 + (gur(t * boy * .5 + of, a * .8) - .5) * yumru * 2.4 + .02 * Math.sin(a * 7 + gur(t * 5, a) * 4)); return rr; };
    const cy = t => Math.sin(t * Math.PI) * egri * boy * .25 + (gur(t * 3 + of, 3) - .5) * .1, cz = t => (gur(t * 2.2 + of, 9) - .5) * egri * boy * .5;
    for (let i = 0; i <= hal; i++) { let t = i / hal; for (let j = 0; j <= cev; j++) { const a = j / cev * Math.PI * 2, u = t < .5 ? t : 1 - t, uc = kirik * (gur(a * 2.3 + (t < .5 ? 0 : 20), of) * .8 + gur(a * 6, of + 3) * .5) / boy, tt = t < .5 ? Math.max(t, 0) + uc * Math.max(0, 1 - t * 16) : t - uc * Math.max(0, 1 - (1 - t) * 16), q = nokta(tt, a % (Math.PI * 2)); P.push((tt - .5) * boy, cy(tt) + Math.sin(a) * q, cz(tt) + Math.cos(a) * q); U.push(j / cev * Math.round(r * 6.283 / karo + .5), tt * boy / karo); C.push(1, 1, 1); } }
    for (let i = 0; i < hal; i++) for (let j = 0; j < cev; j++) { const a = i * (cev + 1) + j, b = a + cev + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    for (const s of [0, 1]) { const o = P.length / 3, h = s ? hal * (cev + 1) : 0; P.push((s ? 1 : -1) * (boy * .5 - kirik * .85), cy(s), cz(s)); U.push(.5, s ? boy / karo : 0); C.push(.62, .5, .36); for (let j = 0; j <= cev; j++) { P.push(P[(h + j) * 3], P[(h + j) * 3 + 1], P[(h + j) * 3 + 2]); U.push(j / cev, (s ? boy / karo : 0) + .3); C.push(1.35, 1.12, .82); } for (let j = 1; j <= cev; j++) s ? I.push(o, o + j + 1, o + j) : I.push(o, o + j, o + j + 1); }
    for (const d of dalD) { const o = P.length / 3, n = 7, q = nokta(d.t, d.a), x0 = (d.t - .5) * boy, m = 5; for (let i = 0; i <= m; i++) { const t = i / m, l = q * .7 + d.l * t, w = d.r * (1.6 - t * .9) * (i === m ? .55 : 1); for (let j = 0; j <= n; j++) { const b = j / n * Math.PI * 2; P.push(x0 + d.e * l * .6 + Math.cos(b) * w, cy(d.t) + Math.sin(d.a) * l + Math.cos(d.a) * Math.sin(b) * w, cz(d.t) + Math.cos(d.a) * l - Math.sin(d.a) * Math.sin(b) * w); U.push(j / n * .5, t * d.l / karo); C.push(1, 1, 1); } } for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = o + i * (n + 1) + j, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const Nn = g.attributes.normal; for (let i = 0; i <= hal; i++) { const a = i * (cev + 1), b = a + cev, x = Nn.getX(a) + Nn.getX(b), y = Nn.getY(a) + Nn.getY(b), z = Nn.getZ(a) + Nn.getZ(b), l = Math.hypot(x, y, z) || 1; Nn.setXYZ(a, x / l, y / l, z / l); Nn.setXYZ(b, x / l, y / l, z / l); } return g;
  }
  const aralik = (a, b, n, us = 1) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1; return (a + b) / 2 + (b - a) / 2 * Math.sign(t) * Math.pow(Math.abs(t), us); });
  const rasgele = tohum => { let s = tohum >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
  return { gur, gurP, smooth, GLSL_GUR, govdeGeo, tDoku, kabuk, yaprak, resim, yaprakIsle, agaclar, cimAlani, yuzeyGeo, aralik, rasgele, AGAC, N };
}
