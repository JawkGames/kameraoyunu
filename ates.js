// ATEŞ, DUMAN, KIVILCIM: tamamı ekran kartında canlanır (ORTAK.uSaat), JS güncellemesi gerekmez. Mangal, meşale, enkaz yangını, egzoz.
import { ORTAK } from "./golge-sis.js";
export function atesKur(O) {
  const { THREE: T, V } = O, kare = new T.PlaneGeometry(1, 1);
  // Dikey eksene bağlı (y) ya da tam kameraya dönük dörtgen
  const VS = y => `varying vec2 vU; varying float vH; uniform vec2 uB; void main(){ vU = uv; vH = uv.y; vec3 o = ( modelMatrix * vec4( 0., 0., 0., 1. ) ).xyz; float k = length( modelMatrix[ 1 ].xyz ); vec3 d = cameraPosition - o; ${y ? "d.y = 0.;" : ""} d = normalize( d ); vec3 r = normalize( cross( vec3( 0., 1., 0. ), d ) ), u = ${y ? "vec3( 0., 1., 0. )" : "cross( d, r )"}; vec3 w = o + r * position.x * uB.x * k + u * ( position.y + ${y ? ".5" : "0."} ) * uB.y * k; gl_Position = projectionMatrix * viewMatrix * vec4( w, 1. ); }`;
  const ORT = `varying vec2 vU; uniform float uSaat; uniform float uS; uniform float uG; ${V.GURULTU}`;
  function alev(boy = 1, en = .7, guc = 1, renk = [1, .42, .10]) {
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, toneMapped: false, uniforms: { uSaat: ORTAK.uSaat, uS: { value: Math.random() * 37 }, uG: { value: guc }, uB: { value: new T.Vector2(en, boy) }, uR: { value: new T.Vector3(...renk) } }, vertexShader: VS(true),
      fragmentShader: `${ORT} uniform vec3 uR; void main(){ vec2 p = vec2( vU.x * 2. - 1., vU.y ); float t = uSaat, n = _gur3( vec2( p.x * 1.3 + uS, p.y * 1.5 - t * 1.35 ) ), n2 = _gur3( vec2( p.x * 2.8 - uS + n * 1.2, p.y * 2.9 - t * 2.5 ) ), n3 = _gur( vec2( p.x * 7. + uS, p.y * 6. - t * 4.6 ) );
        p.x += ( n - .5 ) * 1.1 * p.y; float g = 1. - pow( abs( p.x ) / mix( .92, .30, pow( p.y, .8 ) ), 2. ); float f = g * 1.05 - p.y * 1.28 + ( n2 - .46 ) * 1.55 * ( .30 + p.y ) + ( n3 - .5 ) * .34 * p.y; f *= smoothstep( 0., .07, p.y ); f = clamp( f, 0., 1. ); float a = smoothstep( .02, .42, f );
        vec3 c = uR * 2.6 * a + vec3( 2.6, 1.55, .42 ) * pow( f, 1.7 ) * 1.7 + vec3( 3.2, 2.8, 1.9 ) * pow( f, 4. ); c += vec3( .04, .10, .42 ) * smoothstep( .16, .03, p.y ) * a; gl_FragColor = vec4( c * uG, a * .55 ); }` });
    const a = new T.Mesh(kare, m); a.frustumCulled = false; a.renderOrder = 6; a.name = "alev"; return a;
  }
  // Duman: n adet yükselen, dağılan, birbirine karışan yumak (tek çizim)
  function duman(boy = 4, r = .5, { n = 12, renk = [.10, .095, .09], yog = .5, hiz = .32, yan = .35, isik = .5 } = {}) {
    const g = new T.InstancedBufferGeometry(); g.index = kare.index; g.attributes.position = kare.attributes.position; g.attributes.uv = kare.attributes.uv; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = i / n; a[i * 3 + 1] = Math.random(); a[i * 3 + 2] = Math.random(); } g.setAttribute("aS", new T.InstancedBufferAttribute(a, 3)); g.instanceCount = n;
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uSaat: ORTAK.uSaat, uS: { value: Math.random() * 9 }, uG: { value: yog }, uK: { value: new T.Vector4(boy, r, hiz, yan) }, uR: { value: new T.Vector3(...renk) }, uI: { value: isik } },
      vertexShader: `attribute vec3 aS; varying vec2 vU; varying vec3 vD; uniform vec4 uK; uniform float uSaat; void main(){ float t = fract( aS.x + uSaat * uK.z * ( .8 + aS.y * .4 ) ); vU = uv; vD = vec3( t, aS.y, aS.z ); vec3 o = ( modelMatrix * vec4( 0., 0., 0., 1. ) ).xyz; float e = pow( t, .85 ); o += vec3( sin( aS.y * 6.28 + t * 2. ) * uK.y * .6 * t + uK.w * uK.x * t * t, uK.x * e, cos( aS.z * 6.28 + t * 1.6 ) * uK.y * .6 * t ); float b = uK.y * ( .7 + t * 3.4 ) * ( .8 + aS.z * .5 ); vec3 d = normalize( cameraPosition - o ), r = normalize( cross( vec3( 0., 1., 0. ), d ) ), u = cross( d, r ); float ac = aS.y * 6.28 + t * ( aS.z - .5 ) * 2.; vec2 q = mat2( cos( ac ), sin( ac ), - sin( ac ), cos( ac ) ) * position.xy; gl_Position = projectionMatrix * viewMatrix * vec4( o + ( r * q.x + u * q.y ) * b * 2., 1. ); }`,
      fragmentShader: `varying vec2 vU; varying vec3 vD; uniform float uG; uniform vec3 uR; uniform float uI; uniform float uS; ${V.GURULTU} void main(){ vec2 p = vU * 2. - 1.; float d = length( p ), n = _gur3( vU * 2.6 + vD.yz * 17. + vD.x * .6 ); float a = smoothstep( 1., .15, d + ( n - .5 ) * .95 ); a *= smoothstep( 0., .10, vD.x ) * pow( 1. - vD.x, 1.5 ) * uG; vec3 c = uR * ( .65 + n * .8 + p.y * .18 ); c += vec3( 1., .36, .09 ) * uI * smoothstep( .22, 0., vD.x ); gl_FragColor = vec4( c, a ); }` });
    const s = new T.Mesh(g, m); s.frustumCulled = false; s.renderOrder = 7; s.name = "duman"; return s;
  }
  // Kıvılcım: yukarı savrulan parlak noktalar
  function kivilcim(boy = 2, r = .3, { n = 26, hiz = .5, px = 5 } = {}) {
    const g = new T.BufferGeometry(), p = new Float32Array(n * 3), a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = Math.random(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("aS", new T.BufferAttribute(a, 3));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { uSaat: ORTAK.uSaat, uK: { value: new T.Vector4(boy, r, hiz, px) } }, vertexShader: `attribute vec3 aS; varying float vA; uniform vec4 uK; uniform float uSaat; void main(){ float t = fract( aS.x + uSaat * uK.z * ( .5 + aS.y ) ); vec3 o = ( modelMatrix * vec4( 0., 0., 0., 1. ) ).xyz; float f = aS.z * 6.28; o += vec3( cos( f ) * uK.y * ( .5 + t * 1.5 ) + sin( t * 9. + f ) * .10, uK.x * t * ( .5 + aS.y * .7 ), sin( f ) * uK.y * ( .5 + t * 1.5 ) + cos( t * 7. + f * 2. ) * .10 ); vec4 mv = viewMatrix * vec4( o, 1. ); gl_Position = projectionMatrix * mv; vA = ( 1. - t ) * smoothstep( 0., .06, t ) * ( .5 + .5 * sin( uSaat * 21. + f * 5. ) ); gl_PointSize = clamp( uK.w * 6. / - mv.z, 1., 9. ); }`,
      fragmentShader: "varying float vA; void main(){ float d = length( gl_PointCoord - .5 ); gl_FragColor = vec4( vec3( 5., 1.9, .5 ) * smoothstep( .5, .1, d ) * vA, 1. ); }" });
    const s = new T.Points(g, m); s.frustumCulled = false; s.renderOrder = 8; return s;
  }
  // Hazır takım: boy = alev yüksekliği (m)
  function ates({ boy = 1, en = boy * .8, guc = 1, dumanBoy = boy * 4.5, kiv = 26, isik = 0, isikR = 14 } = {}) {
    const g = new T.Group(); for (let i = 0; i < 2; i++) { const a = alev(boy * (i ? .78 : 1), en * (i ? 1.15 : .9), guc * (i ? .6 : 1)); a.position.set(i ? en * .10 : 0, 0, i ? -.02 : .02); g.add(a); } if (dumanBoy) { const d = duman(dumanBoy, boy * .34, { yog: .34 }); d.position.y = boy * .62; g.add(d); } if (kiv) g.add(kivilcim(boy * 2.6, en * .3, { n: kiv }));
    if (isik) { const l = new T.PointLight(0xff8a3a, isik, isikR, 1.8); l.position.y = boy * .7; g.add(l); g.userData.isik = l; l.userData.guc = isik; l.userData.faz = Math.random() * 20; } g.userData.titre = zm => { const l = g.userData.isik; if (l) l.intensity = l.userData.guc * (.86 + .10 * Math.sin(zm * 11.3 + l.userData.faz) + .08 * Math.sin(zm * 23.7 + l.userData.faz * 2)); }; return g;
  }
  return { alev, duman, kivilcim, ates };
}
