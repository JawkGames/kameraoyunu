// Görüntü hattı: sahne doğrusal HDR hedefe çizilir → ortam gölgesi (AO) → ışık taşması → pozlama, film tonlaması, renk, vinyet, keskinlik, gren.
// Her oyunun havası GORUNUM tablosundan gelir (varlik-tema.js); kademe (kalite) MSAA, AO ve taşma maliyetini belirler.
const KADEME = [
  { ms: 4, ao: 12, aoOlcek: .5, tas: 5, tasBas: 2, keskin: 1 },      // Yüksek
  { ms: 4, ao: 8, aoOlcek: .5, tas: 4, tasBas: 4, keskin: 1 },       // Orta
  { ms: 0, ao: 0, aoOlcek: .5, tas: 3, tasBas: 4, keskin: 0 },       // Düşük
  { ms: 0, ao: 0, aoOlcek: .5, tas: 0, tasBas: 4, keskin: 0 }
];
export const GORUNUM0 = { poz: 1, ao: 1, aoCap: .7, tasma: .10, tasEsik: 1.15, kontrast: 1.12, doygun: 1.12, golgeTon: [1, 1, 1], isikTon: [1, 1, 1], vinyet: .22, gren: .018, keskin: .22, huzme: 0 };

export function cizimHattiKur(THREE, cizer) {
  let kareNo = 0, iskeletKare = 0; { const f = THREE.Skeleton.prototype.update; THREE.Skeleton.prototype.update = function () { if (iskeletKare && this._kare === iskeletKare) return; this._kare = iskeletKare; f.call(this); }; }
  const yari = cizer.extensions.has("EXT_color_buffer_float") || cizer.extensions.has("EXT_color_buffer_half_float");
  const TIP = yari ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const gl = cizer.getContext(), kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sq = new THREE.Scene();
  const ug = new THREE.BufferGeometry(); ug.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const ag = new THREE.Mesh(ug, undefined); ag.frustumCulled = false; sq.add(ag); sq.matrixWorldAutoUpdate = false;
  const VS = "varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4( position.xy, 0., 1. ); }";
  const mat = (fs, u, def = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: "precision highp float; varying vec2 vUv;\n" + fs, uniforms: u, defines: def, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, fog: false });
  const ORT = `uniform highp sampler2D tD; uniform vec4 uP; uniform vec2 uPx;
    float zL( float d ){ return uP.x * uP.y / ( uP.y - d * ( uP.y - uP.x ) ); }`;
  const mAo = mat(ORT + `uniform vec3 uA;
    vec2 orta( vec2 u ){ return ( floor( u / uPx ) + .5 ) * uPx; }      // derinlik pikselinin tam ortası: eğik yüzeylerde çizgi oluşmasın
    vec3 poz( vec2 u ){ float z = zL( texture2D( tD, u ).x ); return vec3( ( u * 2. - 1. ) * uP.zw * z, - z ); }
    void main(){
      vec2 U = orta( vUv + uPx * .25 ); float d0 = texture2D( tD, U ).x; if ( d0 >= 1. ) { gl_FragColor = vec4( 1., 1., 1., 1. ); return; }
      vec3 p = poz( U ); float z = - p.z, uz = clamp( z / 120., 0., 1. ); vec2 zp = vec2( floor( uz * 255. ) / 255., fract( uz * 255. ) );
      float R = uA.x / ( z * uP.w ) * .5; if ( z > uA.z || R < uPx.y * 1.5 ) { gl_FragColor = vec4( 1., zp, 1. ); return; }
      R = min( R, .16 );
      vec3 a = poz( U + vec2( uPx.x, 0. ) ) - p, b = p - poz( U - vec2( uPx.x, 0. ) ), c = poz( U + vec2( 0., uPx.y ) ) - p, d = p - poz( U - vec2( 0., uPx.y ) );
      vec3 n = normalize( cross( abs( a.z ) < abs( b.z ) ? a : b, abs( c.z ) < abs( d.z ) ? c : d ) );
      float f0 = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ), s = 0., r2 = uA.x * uA.x; vec2 en = vec2( uP.w / uP.z, 1. );
      for ( int i = 0; i < AO_N; i ++ ) {
        float k = ( float( i ) + .5 ) / float( AO_N ), an = float( i ) * 2.3999632 + f0; vec2 o = vec2( cos( an ), sin( an ) ) * en * R * k;
        vec3 q = poz( orta( U + o ) ) - p; float vv = dot( q, q ), vn = dot( q, n ) - .004 * z - .01, f = max( r2 - vv, 0. );
        s += f * f * f * max( vn / ( vv + .012 * r2 ), 0. );
      }
      float ao = max( 0., 1. - s * 5. / ( float( AO_N ) * r2 * r2 * r2 ) * uA.y * uA.x );
      ao = mix( 1., ao, smoothstep( .3, 1.5, z ) * .75 + .25 ); gl_FragColor = vec4( mix( ao, 1., smoothstep( uA.z * .6, uA.z, z ) ), zp, 1. );
    }`, { tD: { value: null }, uP: { value: new THREE.Vector4() }, uPx: { value: new THREE.Vector2() }, uA: { value: new THREE.Vector3(.7, 1, 60) } }, { AO_N: 12 });
  const mBul = mat(`uniform sampler2D t; uniform vec2 uY;
    void main(){ vec4 c = texture2D( t, vUv ); float z0 = ( c.y * 255. + c.z ) / 255., s = c.x * .30, w = .30;
      for ( int i = 1; i < 4; i ++ ) { float g = i == 1 ? .24 : i == 2 ? .16 : .09; for ( int k = - 1; k < 2; k += 2 ) { vec4 q = texture2D( t, vUv + uY * float( i * k ) ); float dz = abs( ( q.y * 255. + q.z ) / 255. - z0 ) / max( z0, .004 ); float ww = g * max( 0., 1. - dz * 14. ); s += q.x * ww; w += ww; } }
      gl_FragColor = vec4( s / w, c.yz, 1. ); }`, { t: { value: null }, uY: { value: new THREE.Vector2() } });
  const mIn = mat(`uniform sampler2D t; uniform vec2 uPx; uniform vec2 uE; uniform float uIlk;
    vec3 al( vec2 o ){ vec3 c = min( texture2D( t, vUv + o * uPx ).rgb, vec3( 40. ) ); if ( uIlk > .5 ) { float l = max( c.r, max( c.g, c.b ) ), k = clamp( l - uE.x + uE.y, 0., 2. * uE.y ); k = k * k / ( 4. * uE.y + 1e-4 ); c *= max( k, l - uE.x ) / max( l, 1e-4 ); } return c; }
    float kr( vec3 c ){ return uIlk > .5 ? 1. / ( 1. + max( c.r, max( c.g, c.b ) ) ) : 1.; }
    void main(){ vec3 a = al( vec2( - 1., - 1. ) ), b = al( vec2( 1., - 1. ) ), c = al( vec2( - 1., 1. ) ), d = al( vec2( 1., 1. ) ), e = al( vec2( 0. ) ); vec4 w = vec4( kr( a ), kr( b ), kr( c ), kr( d ) ); float x = kr( e ) * 2.;
      gl_FragColor = vec4( ( a * w.x + b * w.y + c * w.z + d * w.w + e * x ) / ( w.x + w.y + w.z + w.w + x ), 1. ); }`, { t: { value: null }, uPx: { value: new THREE.Vector2() }, uE: { value: new THREE.Vector2(1.1, .4) }, uIlk: { value: 0 } });
  const mCik = mat(`uniform sampler2D t; uniform sampler2D tU; uniform vec2 uPx; uniform float uK;
    void main(){ vec3 s = vec3( 0. ); s += texture2D( t, vUv + uPx * vec2( - 1., - 1. ) ).rgb + texture2D( t, vUv + uPx * vec2( 1., - 1. ) ).rgb + texture2D( t, vUv + uPx * vec2( - 1., 1. ) ).rgb + texture2D( t, vUv + uPx * vec2( 1., 1. ) ).rgb;
      s += 2. * ( texture2D( t, vUv + uPx * vec2( 1., 0. ) ).rgb + texture2D( t, vUv - uPx * vec2( 1., 0. ) ).rgb + texture2D( t, vUv + uPx * vec2( 0., 1. ) ).rgb + texture2D( t, vUv - uPx * vec2( 0., 1. ) ).rgb ) + 4. * texture2D( t, vUv ).rgb;
      gl_FragColor = vec4( texture2D( tU, vUv ).rgb + s / 16. * uK, 1. ); }`, { t: { value: null }, tU: { value: null }, uPx: { value: new THREE.Vector2() }, uK: { value: .85 } });
  // Güneş huzmesi: parlak bölgeden güneşin ekrandaki yerine doğru toplanır (çeyrek çözünürlük)
  // iki geçiş: önce uzun adımlar, sonra adım aralarını dolduran kısa adımlar (iz / benek kalmaz)
  const mHuz = mat(`uniform sampler2D t; uniform vec4 uG;
    void main(){ vec2 y = ( uG.xy - vUv ) * uG.w / 12.; vec2 u = vUv; vec3 s = vec3( 0. ); float w = 1., a = 0.; for ( int i = 0; i < 12; i ++ ) { s += texture2D( t, u ).rgb * w; a += w; w *= mix( 1., .89, step( .5, uG.w ) ); u += y; } gl_FragColor = vec4( s / a * uG.z, 1. ); }`, { t: { value: null }, uG: { value: new THREE.Vector4() } });
  const mSon = mat(`uniform sampler2D tR; uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tH; uniform vec2 uPx; uniform vec4 uX; uniform vec4 uY; uniform vec3 uGolge; uniform vec3 uIsik; uniform vec3 uZ; uniform float uSaat; uniform vec4 uEk; uniform highp sampler2D tD; uniform vec4 uP; uniform vec2 uAp;
    // Yarı çözünürlüklü AO'yu derinliğe bakarak büyüt: yaprak / gövde kenarından gökyüzüne koyu leke taşmaz
    float aoAl(){ float d = texture2D( tD, vUv ).x; if ( d >= 1. ) return 1.; float z = uP.x * uP.y / ( uP.y - d * ( uP.y - uP.x ) ), s = 0., w = 1e-4; for ( int i = 0; i < 4; i ++ ) { vec4 q = texture2D( tA, vUv + vec2( i < 2 ? -.5 : .5, i == 0 || i == 2 ? -.5 : .5 ) * uAp ); float k = 1. / ( .006 + abs( ( q.y * 255. + q.z ) / 255. * 120. - z ) / z ); s += q.x * k; w += k; } return s / w; }
    vec3 agx( vec3 v ){
      v = mat3( .842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104 ) * max( v, vec3( 0. ) );
      v = clamp( ( log2( max( v, 1e-10 ) ) + 12.47393 ) / 16.5, 0., 1. ); vec3 a = v * v, b = a * a;
      v = 15.5 * b * a - 40.14 * b * v + 31.96 * b - 6.868 * a * v + .4298 * a + .1191 * v - .00232;
      return v; }
    vec3 agxT( vec3 v ){ return mat3( 1.19687900512017, - .0528968517574562, - .0529716355144438, - .0980208811401368, 1.15190312990417, - .0980434501171241, - .0990297440797205, - .0989611768448433, 1.15107367264116 ) * v; }
    void main(){
      vec4 c0 = texture2D( tR, vUv ); vec3 c = c0.rgb;      // c0.a: ortam gölgesi payı (su gibi yansıtan yüzey 0'a yakın yazar)
      if ( uEk.x > 0. ) { vec3 o = texture2D( tR, vUv + vec2( uPx.x, 0. ) ).rgb + texture2D( tR, vUv - vec2( uPx.x, 0. ) ).rgb + texture2D( tR, vUv + vec2( 0., uPx.y ) ).rgb + texture2D( tR, vUv - vec2( 0., uPx.y ) ).rgb; o *= .25;
        vec3 f = c - o; float l = max( max( c.r, c.g ), c.b ) + .05; c = max( c + clamp( f * uEk.x * 2., - l * .22, l * .22 ), 0. ); }
      if ( uX.y > 0. ) { float a = mix( 1., aoAl(), uX.y * clamp( c0.a, 0., 1. ) ); float l = dot( c, vec3( .2126, .7152, .0722 ) ) * uX.x; a = mix( a, 1., smoothstep( .8, 3., l ) * .7 ); c *= mix( vec3( a ), pow( vec3( a ), vec3( .82, .94, 1.06 ) ), .5 ); }
      if ( uX.z > 0. ) c += texture2D( tB, vUv ).rgb * uX.z;
      if ( uX.w > 0. ) c += texture2D( tH, vUv ).rgb * uX.w;
      c *= uX.x; vec2 m = ( vUv - .5 ) * vec2( 1.06, 1. ); c *= 1. - uY.x * smoothstep( .16, .92, dot( m, m ) * 2.3 );
      c = agx( c ); float l = dot( c, vec3( .2126, .7152, .0722 ) ); c *= mix( uGolge, uIsik, smoothstep( .1, .75, l ) );
      c = pow( max( c, 0. ), vec3( uZ.x ) ); l = dot( c, vec3( .2126, .7152, .0722 ) ); c = l + ( c - l ) * uZ.y; c = agxT( c );
      float g = fract( sin( dot( gl_FragCoord.xy + fract( uSaat ) * 61.7, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - .5; c += g * uY.y * ( 1.2 - l );
      gl_FragColor = vec4( clamp( c, 0., 1. ), 1. ); }`, { tR: { value: null }, tA: { value: null }, tB: { value: null }, tH: { value: null }, uPx: { value: new THREE.Vector2() }, uX: { value: new THREE.Vector4() }, uY: { value: new THREE.Vector4() }, uGolge: { value: new THREE.Vector3(1, 1, 1) }, uIsik: { value: new THREE.Vector3(1, 1, 1) }, uZ: { value: new THREE.Vector3(1.1, 1.1, 0) }, uSaat: { value: 0 }, uEk: { value: new THREE.Vector4() }, tD: { value: null }, uP: { value: new THREE.Vector4() }, uAp: { value: new THREE.Vector2() } });
  let g = { ...GORUNUM0 }, kd = KADEME[0], hedefler = new Map(), saat = 0;
  const siyah = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); siyah.needsUpdate = true;
  const gunesYon = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3(), boyut = new THREE.Vector2();
  const rt = (w, h, tip = TIP, ek = {}) => { const r = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type: tip, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false, ...ek }); r.texture.name = "hat"; return r; };
  function hedef(w, h) {      // çizim alanı boyutuna göre hedef takımı (tam ekran ve bölünmüş ekran ayrı takım)
    const an = w + "x" + h; let t = hedefler.get(an); if (t) { t.son = saat; return t; }
    for (const [k, o] of hedefler) if (hedefler.size > 1) { birak(o); hedefler.delete(k); }
    t = { son: saat }; const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter;
    t.ana = rt(w, h, TIP, { depthBuffer: true, samples: kd.ms, depthTexture: dt });
    if (kd.ao) { const aw = Math.round(w * kd.aoOlcek), ah = Math.round(h * kd.aoOlcek); const en = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; t.ao = [rt(aw, ah, THREE.UnsignedByteType, en), rt(aw, ah, THREE.UnsignedByteType, en)]; /* derinlik iki kanala bölünür, ara değer alınamaz */ }
    t.in = []; t.cik = []; let bw = Math.round(w / kd.tasBas), bh = Math.round(h / kd.tasBas); for (let i = 0; i < kd.tas; i++) { t.in.push(rt(bw, bh)); if (i < kd.tas - 1) t.cik.push(rt(bw, bh)); bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); }
    if (kd.tas) { t.huz = rt(Math.round(w / 4), Math.round(h / 4)); t.huz2 = rt(Math.round(w / 4), Math.round(h / 4)); }
    hedefler.set(an, t); return t;
  }
  function birak(t) { t.ana.depthTexture?.dispose(); for (const k in t) { const r = t[k]; if (Array.isArray(r)) r.forEach(x => x.dispose()); else r?.dispose?.(); } }
  function gec(m, r) { ag.material = m; cizer.setRenderTarget(r); cizer.render(sq, kam); }
  // vp: css piksel cinsinden { x, y, w, h } (bölünmüş ekranda yarı), ek: ana sahneden sonra aynı hedefe çizilecek katman (FPS kollar)
  function ciz(sahne, kamera, vp, ek) {
    const pr = cizer.getPixelRatio() * Api.olcek, w = Math.max(2, Math.floor(vp.w * pr)), h = Math.max(2, Math.floor(vp.h * pr)), t = hedef(w, h);
    const oto = cizer.autoClear, sTest = cizer.getScissorTest(), tm = cizer.toneMapping; cizer.toneMapping = THREE.NoToneMapping; cizer.setScissorTest(false);
    // Ayna ve ana çizim aynı dünyayı görür: matrisler ve iskeletler bu görüntü için bir kez hesaplanır
    sahne.updateMatrixWorld(); const oto2 = sahne.matrixWorldAutoUpdate; sahne.matrixWorldAutoUpdate = false; iskeletKare = ++kareNo;
    try { cizer.autoClear = true; Api.once?.(kamera, w, h); cizer.setRenderTarget(t.ana); cizer.render(sahne, kamera); } finally { sahne.matrixWorldAutoUpdate = oto2; iskeletKare = 0; }
    cizer.autoClear = false;
    if (ek) { gl.depthRange(0, .02); try { ek(w, h); } finally { gl.depthRange(0, 1); } }
    const golgeOto = cizer.shadowMap.autoUpdate; cizer.shadowMap.autoUpdate = false;
    const aoAcik = kd.ao && g.ao > 0;
    if (aoAcik) {
      const u = mAo.uniforms, ta = Math.tan(kamera.fov * Math.PI / 360); u.tD.value = t.ana.depthTexture; u.uP.value.set(kamera.near, kamera.far, ta * w / h, ta); u.uPx.value.set(1 / w, 1 / h); u.uA.value.set(g.aoCap, 1.7, g.aoUzak || 48);
      if (mAo.defines.AO_N !== kd.ao) { mAo.defines.AO_N = kd.ao; mAo.needsUpdate = true; }
      gec(mAo, t.ao[0]); mBul.uniforms.t.value = t.ao[0].texture; mBul.uniforms.uY.value.set(1.4 / t.ao[0].width, 0); gec(mBul, t.ao[1]); mBul.uniforms.t.value = t.ao[1].texture; mBul.uniforms.uY.value.set(0, 1.4 / t.ao[0].height); gec(mBul, t.ao[0]);
    }
    let huz = 0;
    if (kd.tas && g.tasma > 0) {
      const u = mIn.uniforms; let kay = t.ana;
      for (let i = 0; i < t.in.length; i++) { u.t.value = kay.texture; u.uPx.value.set(.9 / kay.width * (i ? 1 : kd.tasBas / 2), .9 / kay.height * (i ? 1 : kd.tasBas / 2)); u.uIlk.value = i ? 0 : 1; u.uE.value.set(g.tasEsik / g.poz, .35 / g.poz); gec(mIn, t.in[i]); kay = t.in[i]; }
      let alt = t.in[t.in.length - 1]; for (let i = t.in.length - 2; i >= 0; i--) { const q = mCik.uniforms; q.t.value = alt.texture; q.tU.value = t.in[i].texture; q.uPx.value.set(1 / alt.width, 1 / alt.height); q.uK.value = .9; gec(mCik, t.cik[i]); alt = t.cik[i]; }
      if (g.huzme > 0) { v3.copy(gunesYon).multiplyScalar(200).add(kamera.position).project(kamera); const on = v3.z < 1 ? Math.max(0, 1 - Math.max(Math.abs(v3.x), Math.abs(v3.y)) / 1.9) : 0; if (on > .01) { mHuz.uniforms.t.value = t.in[Math.min(1, t.in.length - 1)].texture; mHuz.uniforms.uG.value.set(v3.x * .5 + .5, v3.y * .5 + .5, on, .92); gec(mHuz, t.huz2); mHuz.uniforms.t.value = t.huz2.texture; mHuz.uniforms.uG.value.z = 1; mHuz.uniforms.uG.value.w = .92 / 12; gec(mHuz, t.huz); huz = g.huzme; } }
    }
    // Hacimli ışık (Api.hacim): su altı ışık sütunları, far / fener konisi. Çeyrek çözünürlükte derinliğe kadar ışın yürütülür, yumuşatılıp eklenir
    const H = Api.hacim; if (H && kd.tas && t.huz) { const ta = Math.tan(kamera.fov * Math.PI / 360), q = H.mat.uniforms; q.tD.value = t.ana.depthTexture; q.uP.value.set(kamera.near, kamera.far, ta * w / h, ta); q.uKM.value.copy(kamera.matrixWorld); H.hazirla?.(kamera); gec(H.mat, t.huz2); const b = mCik.uniforms; b.t.value = t.huz2.texture; b.tU.value = siyah; b.uPx.value.set(1.1 / t.huz.width, 1.1 / t.huz.height); b.uK.value = 1; gec(mCik, t.huz); huz = 1; }
    const u = mSon.uniforms; u.tR.value = t.ana.texture; u.tA.value = aoAcik ? t.ao[0].texture : siyah; if (aoAcik) { u.tD.value = t.ana.depthTexture; u.uP.value.copy(mAo.uniforms.uP.value); u.uAp.value.set(1 / t.ao[0].width, 1 / t.ao[0].height); } u.tB.value = kd.tas && g.tasma > 0 ? (t.cik[0] || t.in[0]).texture : siyah; u.tH.value = huz ? t.huz.texture : siyah; u.uPx.value.set(1 / w, 1 / h);
    u.uX.value.set(g.poz, aoAcik ? g.ao : 0, kd.tas ? g.tasma : 0, huz); u.uY.value.set(g.vinyet, g.gren, 0, 0); u.uZ.value.set(g.kontrast, g.doygun, 0); u.uGolge.value.fromArray(g.golgeTon); u.uIsik.value.fromArray(g.isikTon); u.uSaat.value = saat; u.uEk.value.set(kd.keskin ? g.keskin : 0, 0, 0, 0);
    ag.material = mSon; cizer.setRenderTarget(null); cizer.setViewport(vp.x, vp.y, vp.w, vp.h); if (sTest) { cizer.setScissorTest(true); cizer.setScissor(vp.x, vp.y, vp.w, vp.h); } cizer.render(sq, kam);
    cizer.autoClear = oto; cizer.toneMapping = tm; cizer.shadowMap.autoUpdate = golgeOto; saat = (saat + .137) % 7;
  }
  const Api = {
    olcek: 1,        // iç çözünürlük (grafik-kalite.js olcekButcesiKur): sahne küçük çizilir, son geçiş ekran çözünürlüğüne keskinleştirerek büyütür
    once: null,      // ana çizimden hemen önce (ayna yansıması)
    hacim: null,     // { mat, hazirla(kamera) }: hacimli ışık gölgelendiricisi (tD, uP, uKM değişkenleri doldurulur)
    ciz, KADEME, gorunum(y) { g = { ...GORUNUM0, ...y }; return g; }, get g() { return g; }, gunesYon,
    kalite(k) { const y = KADEME[Math.min(k, 3)]; if (y === kd) return; kd = y; for (const o of hedefler.values()) birak(o); hedefler.clear(); },
    temizle() { for (const o of hedefler.values()) birak(o); hedefler.clear(); }
  }; return Api;
}
