// Elde taşınan gaz lambası: taranmış model (assets/model/gaz-lambasi.glb) + titreyen alev. Başlangıç noktası kulpun tepesi (elin tuttuğu yer).
export function fpsLambaYap(O) {
  const T = O.THREE, g = new T.Group(), b = O.V.kopya("gaz-lambasi", { golge: false, malz: m => { if (/glass|cam/i.test(m.name)) { m.transparent = true; m.opacity = .28; m.depthWrite = false; m.roughness = .08; } return m; } });
  g.add(b); const alev = alevYap(O, .052, 1.0); alev.position.set(0, -.213, 0); g.add(alev);
  g.userData.salla = t => { alev.userData.guncelle(t); }; g.userData.alev = alev; return g;
}
// Tek alev: kameraya dönük dörtgen, gölgelendiricide yükselen gürültüyle titrer (doğrusal HDR, ışık taşmasıyla parlar)
export function alevYap(O, boy = .1, guc = 1, { en = .55, renk = [1, .52, .16], dal = 0 } = {}) {
  const T = O.THREE, geo = new T.PlaneGeometry(boy * 2 * en, boy * 2).translate(0, boy * .8, 0);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { uT: { value: 0 }, uG: { value: guc }, uR: { value: new T.Vector3(...renk) }, uS: { value: Math.random() * 40 }, uD: { value: dal } },
    vertexShader: `varying vec2 vU; void main(){ vU = uv; vec4 o = modelViewMatrix * vec4( 0., position.y, 0., 1. ); o.xy += vec2( position.x, 0. ) * length( modelMatrix[ 0 ].xyz ); vec4 mvPosition = o; vec3 transformed = position; gl_Position = projectionMatrix * mvPosition;
      #include <project_vertex>
      mvPosition = o; gl_Position = projectionMatrix * o; }`,
    fragmentShader: `varying vec2 vU; uniform float uT; uniform float uG; uniform vec3 uR; uniform float uS; uniform float uD; ${O.V.GURULTU}
      void main(){ vec2 p = vU * 2. - 1.; float y = vU.y; float n = _gur3( vec2( p.x * 1.6 + uS, y * 2.2 - uT * 2.6 ) ), n2 = _gur3( vec2( p.x * 3.4 - uS, y * 4.2 - uT * 4.4 ) );
        p.x += ( n - .5 ) * .9 * y * y + ( n2 - .5 ) * .4 * y; float w = mix( .62, .02, pow( y, .85 ) ) * smoothstep( 0., .16, y ) * ( 1. + uD * ( n2 - .4 ) ); float d = 1. - smoothstep( w * .25, w, abs( p.x ) );
        float a = d * smoothstep( 1., .55, y + ( n - .5 ) * .5 ); float ic = smoothstep( .35, 1., d ) * smoothstep( .75, .1, y );
        vec3 c = mix( uR * vec3( 1.2, .72, .4 ), uR * vec3( 4.2, 4.0, 3.4 ), ic ) * a; c += vec3( .05, .14, .5 ) * smoothstep( .12, .02, y ) * d * .6;
        gl_FragColor = vec4( c * uG * 2.2, 1. ); }` });
  const a = new T.Mesh(geo, m); a.userData.guncelle = t => { m.uniforms.uT.value = t; }; a.userData.malz = m; a.renderOrder = 6; return a;
}
