// Elde taşınan fener. Başlangıç noktası elin kavradığı yer; ışık −z'ye (kameranın baktığı yöne) çıkar.
//   "elFeneri": üstten kulplu projektör (Karanlık Labirent), "elFeneri2": cep feneri (Hastane)
const FENER = { elFeneri: { kay: [0, -.079, .006], cam: [0, .004, .118], r: .062 }, elFeneri2: { kay: [0, 0, .030], cam: [0, 0, .112], r: .021 } };
export function fpsFenerYap(O, tur = "elFeneri") {
  const T = O.THREE, F = FENER[tur], g = new T.Group(), ic = new T.Group(), b = O.V.kopya(tur, { golge: false, malz: m => { if (/glass/i.test(m.name)) { m = m.clone(); m.transparent = true; m.opacity = .22; m.depthWrite = false; m.roughness = .08; } return m; } });
  ic.rotation.y = Math.PI; b.position.set(...F.kay); ic.add(b); g.add(ic);
  // Yanan ampulün camdaki parlaklığı: fener öne baktığı için yalnız kenarından görünür
  const cam = new T.Mesh(new T.CircleGeometry(F.r, 24), new T.MeshBasicMaterial({ color: new T.Color(6, 5.2, 4), toneMapped: false, fog: false })); cam.position.set(F.kay[0] + F.cam[0], F.kay[1] + F.cam[1], F.kay[2] + F.cam[2]); ic.add(cam);
  g.userData.isik = k => { cam.material.color.setRGB(6 * k, 5.2 * k, 4 * k); }; return g;
}
// Tek alev: kameraya dönük dörtgen, gölgelendiricide yükselen gürültüyle titrer (doğrusal HDR, ışık taşmasıyla parlar)
export function alevYap(O, boy = .1, guc = 1, { en = .55, renk = [1, .52, .16], dal = 0 } = {}) {
  const T = O.THREE, geo = new T.PlaneGeometry(boy * 2 * en, boy * 2).translate(0, boy * .8, 0);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { uT: { value: 0 }, uG: { value: guc }, uR: { value: new T.Vector3(...renk) }, uS: { value: Math.random() * 40 }, uD: { value: dal } },
    vertexShader: `varying vec2 vU; void main(){ vU = uv; vec4 mvPosition = modelViewMatrix * vec4( 0., position.y, 0., 1. ); mvPosition.xy += vec2( position.x, 0. ) * length( modelMatrix[ 0 ].xyz ); gl_Position = projectionMatrix * mvPosition; /*ON*/ }`,
    fragmentShader: `varying vec2 vU; uniform float uT; uniform float uG; uniform vec3 uR; uniform float uS; uniform float uD; ${O.V.GURULTU}
      void main(){ vec2 p = vU * 2. - 1.; float y = vU.y; float n = _gur3( vec2( p.x * 1.6 + uS, y * 2.2 - uT * 2.6 ) ), n2 = _gur3( vec2( p.x * 3.4 - uS, y * 4.2 - uT * 4.4 ) );
        p.x += ( n - .5 ) * .9 * y * y + ( n2 - .5 ) * .4 * y; float w = mix( .62, .02, pow( y, .85 ) ) * smoothstep( 0., .16, y ) * ( 1. + uD * ( n2 - .4 ) ); float d = 1. - smoothstep( w * .25, w, abs( p.x ) );
        float a = d * smoothstep( 1., .55, y + ( n - .5 ) * .5 ); float ic = smoothstep( .35, 1., d ) * smoothstep( .75, .1, y );
        vec3 c = mix( uR * vec3( 1.2, .72, .4 ), uR * vec3( 4.2, 4.0, 3.4 ), ic ) * a; c += vec3( .05, .14, .5 ) * smoothstep( .12, .02, y ) * d * .6;
        gl_FragColor = vec4( c * uG * 2.2, 1. ); }` });
  const a = new T.Mesh(geo, m); a.userData.guncelle = t => { m.uniforms.uT.value = t; }; a.userData.malz = m; a.renderOrder = 6; return a;
}
