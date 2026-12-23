// Ortak ışık altyapısı: güneş gölgesi üç kademe (yakın keskin, uzak yumuşak) ve gerçek hava perspektifi (yükseklik sisi + gökten renk).
// Three.js gölgelendirici parçaları açılışta bir kez değiştirilir; bütün malzemeler kendiliğinden bunları kullanır.
// Kendi onBeforeCompile'ını yazan malzeme en başta ortakUniform(shader) çağırmalı (yoksa sis göğün rengini alamaz).
export const ORTAK = {
  uSisGok: { value: null },        // bulanık gök (equirect, doğrusal): uzak nesne arkasındaki göğün rengine karışır
  uSisA: { value: null },          // x yoğunluk, y yükseklikle azalma, z taban yüksekliği, w gök rengi payı (0: düz sis rengi)
  uSisGun: { value: null },        // xyz güneş yönü, w güneşe bakarken parlama payı
  uSisRenk: { value: null },       // güneş saçılma rengi
  uPar: { value: null },           // duman / toz parçacıklarının aldığı ışık (güneş + ortam)
  uSaat: { value: 0 },             // genel zaman (rüzgâr, su)
  // Su altı kipi (su-alti.js): sis yerine renge göre değişen soğurma, derinlikle solan ışık, zeminde oynayan ışık ağı (kostik)
  uSu: { value: null },            // xyz: metre başına ışık kaybı (k, y, m), w: 1 açık
  uSuK: { value: null },           // xyz: derinlikle ışık azalması, w: su yüzünün yüksekliği (m)
  uSuR: { value: null },           // xyz: suyun kendi ışığı (yüzeye yakın), w: kostik gücü 0..1
  // Oda yansıma kutusu (oda.js): A min + w açık, B max, M ortam fotoğrafının çekildiği nokta
  uOdaA: { value: null }, uOdaB: { value: null }, uOdaM: { value: null },
  uSuG: { value: null }            // xy: suda kırılmış güneşin yatay kayması (m / m derinlik), z: 1 / kostik karosu (m), w: ortam ışığının ölçüldüğü derinlik
};
// Suyun bir yöndeki rengi: yukarı aydınlık, aşağı koyu, güneş yönünde saçılma parıltısı. h: bakan gözün yüksekliği
export const SU_GLSL = `
  vec3 suRenk( vec3 y, float h ){ float dk = max( uSuK.w - h, 0. ), de = max( dk - ( y.y > 0. ? 24. : 30. ) * y.y, 0. ); vec3 r = uSuR.rgb * exp( - uSuK.xyz * de ); float s = max( dot( y, uSisGun.xyz ), 0. ), s2 = s * s, s4 = s2 * s2;
    return r + uSisRenk * uSisGun.w * exp( - uSuK.xyz * dk ) * ( s4 * .22 + s4 * s4 * s4 * .5 ) * vec3( .55, .95, 1. ); }`;
export const ortakUniform = shader => { for (const k in ORTAK) shader.uniforms[k] = ORTAK[k]; };

export function golgeSisKur(THREE, sahne) {
  ORTAK.uSisA.value = new THREE.Vector4(0, .1, 0, 0);
  ORTAK.uSisGun.value = new THREE.Vector4(0, 1, 0, 0);
  ORTAK.uSisRenk.value = new THREE.Color(1, .9, .7); ORTAK.uPar.value = new THREE.Vector3(1, 1, 1);
  ORTAK.uSu.value = new THREE.Vector4(); ORTAK.uSuK.value = new THREE.Vector4(); ORTAK.uSuR.value = new THREE.Vector4(); ORTAK.uSuG.value = new THREE.Vector4(); ORTAK.uOdaA.value = new THREE.Vector4(); ORTAK.uOdaB.value = new THREE.Vector3(1, 1, 1); ORTAK.uOdaM.value = new THREE.Vector3();
  const bos = new THREE.DataTexture(new Uint8Array([128, 140, 150, 255]), 1, 1); bos.needsUpdate = true; ORTAK.uSisGok.value = bos;
  THREE.Material.prototype.onBeforeCompile = function (shader) { ortakUniform(shader); };

  const C = THREE.ShaderChunk;
  C.fog_pars_vertex = "#ifdef USE_FOG\n varying vec3 vSisYon;\n#endif";
  C.fog_vertex = "#ifdef USE_FOG\n vSisYon = mvPosition.xyz * mat3( viewMatrix );\n#endif";
  C.fog_pars_fragment = `#ifdef USE_FOG
    uniform vec3 fogColor; varying vec3 vSisYon;
    #ifdef FOG_EXP2
      uniform float fogDensity;
    #else
      uniform float fogNear; uniform float fogFar;
    #endif
    uniform sampler2D uSisGok; uniform vec4 uSisA; uniform vec4 uSisGun; uniform vec3 uSisRenk; uniform vec4 uSu; uniform vec4 uSuK; uniform vec4 uSuR; uniform vec4 uSuG;
    ${SU_GLSL}
    // Su altındaki güneş: derinlikle solar ve maviye döner, dalgaların odakladığı ışık ağı oynar (uSisGok yuvasında kostik dokusu durur)
    vec3 suGunes( vec3 p ){ float d = max( uSuK.w - p.y, 0. ); vec2 u = ( p.xz + uSuG.xy * d ) * uSuG.z; float b = clamp( d * .055 - .3, 0., 1.5 ), k = texture2D( uSisGok, u, b ).r * .58 + texture2D( uSisGok, mat2( .83, .56, - .56, .83 ) * u * 1.37 + .37, b ).r * .42; return exp( - uSuK.xyz * d ) * mix( 1., k, uSuR.w * smoothstep( 0., 2., d ) ); }
    vec4 sisHesapla( vec3 yol ) {
      float d = length( yol ); vec3 y = yol / max( d, 1e-4 );
      #ifdef FOG_EXP2
        float f1 = 1.0 - exp( - fogDensity * fogDensity * d * d );
      #else
        float f1 = smoothstep( fogNear, fogFar, d );
      #endif
      float t = uSisA.y * yol.y, h = exp( - uSisA.y * max( cameraPosition.y - uSisA.z, -4.0 ) );
      float o = uSisA.x * h * d * ( abs( t ) > 1e-3 ? ( 1.0 - exp( - t ) ) / t : 1.0 );
      float f = 1.0 - ( 1.0 - f1 ) * exp( - max( o, 0.0 ) );
      vec3 r = fogColor;
      if ( uSisA.w > 0.0 ) {
        float yy = max( y.y, 0.0 ) + 0.035; vec3 g = normalize( vec3( y.x, yy, y.z ) );
        vec2 uv = vec2( atan( g.z, g.x ) * 0.15915494 + 0.5, asin( clamp( g.y, -1.0, 1.0 ) ) * 0.31830989 + 0.5 );
        r = mix( r, texture2DLodEXT( uSisGok, uv, 4.0 ).rgb, uSisA.w );
      }
      float s = max( dot( y, uSisGun.xyz ), 0.0 ); s *= s; s *= s;
      r += uSisRenk * uSisGun.w * s * s;
      return vec4( r, clamp( f, 0.0, 1.0 ) );
    }
  #endif`;
  C.fog_fragment = `#ifdef USE_FOG
    if ( uSu.w > .5 ) { float _sd = length( vSisYon ); vec3 _sT = exp( - uSu.xyz * _sd ); gl_FragColor.rgb = gl_FragColor.rgb * _sT + suRenk( vSisYon / max( _sd, 1e-4 ), cameraPosition.y ) * ( 1. - _sT ); }
    else { vec4 _sis = sisHesapla( vSisYon ); gl_FragColor.rgb = mix( gl_FragColor.rgb, _sis.rgb, _sis.a ); }
  #endif`;

  // Ortam yansıması iç mekânda odanın duvarlarına göre kaydırılır (kutu izdüşümü)
  C.envmap_physical_pars_fragment = C.envmap_physical_pars_fragment.replace("#ifdef USE_ENVMAP", `#ifdef USE_ENVMAP
    uniform vec4 uOdaA; uniform vec3 uOdaB; uniform vec3 uOdaM;
    vec3 odaYon( vec3 r ){ if ( uOdaA.w < .5 ) return r; vec3 p = clamp( cameraPosition + ( vec4( - vViewPosition, 0. ) * viewMatrix ).xyz, uOdaA.xyz + .02, uOdaB - .02 ), d = r + step( abs( r ), vec3( 1e-4 ) ) * 1e-4, t = max( ( uOdaB - p ) / d, ( uOdaA.xyz - p ) / d ); return normalize( p + r * min( min( t.x, t.y ), t.z ) - uOdaM ); }`)
    .replace(/(reflectVec = inverseTransformDirection\( reflectVec, viewMatrix \);)/, "$1 reflectVec = odaYon( reflectVec );");
  if (!C.envmap_physical_pars_fragment.includes("= odaYon(")) console.warn("oda yansıma kutusu kurulamadı");

  // Gölge atan yönlü ışık birden çoksa hepsi AYNI güneşin kademeleridir: her piksel yalnız kendi mesafesinin kademesinden ışık alır.
  // Kademenin bittiği mesafe shadowRadius alanında taşınır (PCF yumuşak gölgede bu alan kullanılmaz).
  const eski = C.lights_fragment_begin, bas = eski.indexOf("#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )");
  const son = eski.indexOf("#pragma unroll_loop_end", bas), bit = eski.indexOf("#endif", son) + 6;
  C.lights_fragment_begin = eski.slice(0, bas) + `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
    DirectionalLight directionalLight;
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      DirectionalLightShadow directionalLightShadow;
    #endif
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
      float _kdZ = length( vViewPosition ), _kdOn = 0.0, _kdBit, _kdMas;
    #endif
    #ifdef USE_FOG
      vec3 _suG = uSu.w > .5 ? suGunes( cameraPosition + vSisYon ) : vec3( 1. );
    #endif
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
      directionalLight = directionalLights[ i ];
      getDirectionalLightInfo( directionalLight, directLight );
      #ifdef USE_FOG
        directLight.color *= _suG;
      #endif
      directLight.color *= smoothstep( -.02, .12, dot( nonPerturbedNormal, directLight.direction ) );      // güneşe sırtını dönen yüzde normal haritası gölge şeridi yapmasın
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
        directionalLightShadow = directionalLightShadows[ i ];
        #if NUM_DIR_LIGHT_SHADOWS > 1
          _kdBit = directionalLightShadow.shadowRadius;
          #if UNROLLED_LOOP_INDEX == NUM_DIR_LIGHT_SHADOWS - 1
            _kdMas = _kdOn > 0.0 ? smoothstep( _kdOn * 0.86, _kdOn, _kdZ ) : 1.0;
          #else
            _kdMas = ( _kdOn > 0.0 ? smoothstep( _kdOn * 0.86, _kdOn, _kdZ ) : 1.0 ) * ( 1.0 - smoothstep( _kdBit * 0.86, _kdBit, _kdZ ) );
          #endif
          _kdOn = _kdBit;
          if ( _kdMas > 0.001 ) {
            directLight.color *= _kdMas * ( ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, 1.0, vDirectionalShadowCoord[ i ] ) : 1.0 );
            RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
          }
        #else
          directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, 1.0, vDirectionalShadowCoord[ i ] ) : 1.0;
          RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
        #endif
      #else
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
      #endif
    }
    #pragma unroll_loop_end
  #endif` + eski.slice(bit);
  // Farların ışığı da suda yol aldıkça maviye döner; ortam ışığı derinlikle azalır
  { const a = "getSpotLightInfo( spotLight, geometryPosition, directLight );"; if (!C.lights_fragment_begin.includes(a)) console.warn("spot ışık kancası yok");
    C.lights_fragment_begin = C.lights_fragment_begin.replace(a, a + "\n #ifdef USE_FOG\n if ( uSu.w > .5 ) directLight.color *= exp( - uSu.xyz * length( spotLight.position - geometryPosition ) );\n #endif\n"); }
  C.lights_fragment_end += `
  #if defined( USE_FOG ) && defined( RE_IndirectDiffuse )
    if ( uSu.w > .5 ) { vec3 _sk = exp( - uSuK.xyz * clamp( uSuK.w - cameraPosition.y - vSisYon.y - uSuG.w, - 14., 40. ) ); reflectedLight.indirectDiffuse *= _sk; reflectedLight.indirectSpecular *= _sk; }
  #endif`;

  // ---- Güneş kademeleri ----
  const isiklar = [0, 1, 2].map(i => {
    const l = new THREE.DirectionalLight(0xffffff, 0); l.name = "gunes" + i; l.castShadow = true;
    l.shadow.camera.near = .5; l.shadow.normalBias = [.02, .05, .12][i]; l.shadow.radius = 1e4;
    sahne.add(l, l.target); return l;
  });
  const S = { yon: new THREE.Vector3(.3, .8, .2).normalize(), mesafe: [9, 30, 95], adet: 3, boy: 2048, golge: true, ust: 40 };
  // Uzak kademeler her karede yeniden çizilmez (2. kademe 2, 3. kademe 3 karede bir); arada gölge dokusu ve matrisi yerinde kalır. Kayan dünyada (kaydir) matris dünya adımı kadar taşınır.
  let kare = 0, zorla = true, sonKam = null; const SIK = [1, 2, 3], G = [0, 1, 2].map(() => ({ p: new THREE.Vector3(1e9, 0, 0), y: new THREE.Vector3(), f: 0 })), kM = new THREE.Matrix4();
  function kaydir(dz) { if (dz) for (let i = 1; i < S.adet; i++) if (!isiklar[i].shadow.autoUpdate) { isiklar[i].shadow.matrix.multiply(kM.makeTranslation(0, 0, -dz)); G[i].p.z += dz; } }
  const v = new THREE.Vector3(), ileri = new THREE.Vector3(), sag = new THREE.Vector3(), yukari = new THREE.Vector3(), m = new THREE.Vector3();
  // Kademeler her karede kameranın önündeki dilime oturur; dokunun piksel ızgarasına yapışır (gölge kenarı titremez).
  function yerlestir(kamera) {
    if (!S.golge || !S.adet) { for (const l of isiklar) l.shadow.autoUpdate = l.shadow.needsUpdate = false; isiklar[0].position.copy(kamera.position).addScaledVector(S.yon, 50); isiklar[0].target.position.copy(kamera.position); return; }
    kamera.getWorldDirection(ileri);
    sag.crossVectors(Math.abs(S.yon.y) > .98 ? v.set(0, 0, 1) : v.set(0, 1, 0), S.yon).normalize(); yukari.crossVectors(S.yon, sag);
    const t = Math.tan(kamera.fov * Math.PI / 360), k2 = t * t * (1 + kamera.aspect * kamera.aspect);
    let n = 0; kare++; const tek = kamera === sonKam && !zorla; sonKam = kamera; zorla = false;
    for (let i = 0; i < S.adet; i++) {
      const M = S.mesafe, f = S.adet === 3 ? M[i] : S.adet === 2 ? (i ? M[1] * 1.6 : M[0] * 1.35) : M[1], l = isiklar[i];
      // Dilimi içine alan en küçük küre
      let c = (f + n) * .5 * (1 + k2), r; if (c > f) { c = f; r = f * Math.sqrt(k2); } else r = Math.hypot(c - n, n * Math.sqrt(k2)); r = Math.max(r, Math.hypot(f - c, f * Math.sqrt(k2))); r = Math.ceil(r * 4) / 4;
      { const g = G[i], sh = l.shadow, bekle = i > 0 && tek && sh.map && g.f === f && (kare + i) % SIK[i] !== 0 && g.p.distanceToSquared(kamera.position) < r * r * .004 && g.y.dot(ileri) > .9985; sh.autoUpdate = false; if (bekle) { n = f * .86; continue; } sh.needsUpdate = true; g.p.copy(kamera.position); g.y.copy(ileri); g.f = f; }
      m.copy(kamera.position).addScaledVector(ileri, c);
      const px = 2 * r / l.shadow.mapSize.x, a = Math.round(m.dot(sag) / px) * px, b = Math.round(m.dot(yukari) / px) * px, d = m.dot(S.yon);
      m.set(0, 0, 0).addScaledVector(sag, a).addScaledVector(yukari, b).addScaledVector(S.yon, d);
      const L = r + S.ust; l.position.copy(m).addScaledVector(S.yon, L); l.target.position.copy(m);
      const q = l.shadow.camera; if (q.right !== r || q.far !== L + r + 6) { q.left = q.bottom = -r; q.right = q.top = r; q.far = L + r + 6; q.updateProjectionMatrix(); l.shadow.bias = -[.021, .06, .20][i] / q.far; }      // sapma dünya biriminde sabit kalsın (alçak güneşte derinlik aralığı uzar)
      l.shadow.radius = f; n = f * .86;
    }
  }
  function ayarla({ adet = S.adet, boy = S.boy } = {}) {
    S.adet = adet; S.boy = boy; zorla = true;
    isiklar.forEach((l, i) => {
      l.castShadow = adet > 0 && i < adet; l.visible = i < Math.max(1, adet);
      const b = i ? Math.max(512, boy >> (S.yumusak || 0)) : Math.max(512, boy >> (S.yumusak || 0));
      if (l.shadow.mapSize.x !== b) { l.shadow.mapSize.set(b, b); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } }
    });
  }
  // yumusak: 0 keskin güneş, 1-2 bulutlu gün (küçük harita = geniş yarı gölge)
  // ust: güneşe doğru gölge atan nesne payı; alçak güneşte uzaktaki ağacın gölgesi de gelsin
  function tema({ yon, renk, siddet, mesafe = [9, 30, 95], ust = Math.min(125, Math.max(40, 24 / Math.tan(Math.asin(Math.min(.99, Math.max(.05, yon.y)))))), yumusak = 0 }) {
    S.yon.copy(yon).normalize(); S.mesafe = mesafe; S.ust = ust; S.yumusak = yumusak;
    for (const l of isiklar) { l.color.copy(renk); l.intensity = siddet; }
    zorla = true; ayarla();
  }
  return { isiklar, yerlestir, ayarla, tema, kaydir, S, get kare() { return kare; } };
}
