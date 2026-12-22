// KORKU OYUNLARININ YARATIKLARI (O.yaratik). İskelet O.insan ile oynar; hazır hareket dosyası yok.
//   golge(): Karanlık Labirent'in gölgesi. Işık almayan simsiyah siluet: kenarı duman gibi dağılır, arkasından duman bırakır, yüzü yoktur.
//   → { g, canlandir(faz, hiz, durum, dt), kafa(hedef) }   durum: "yuru" | "isik" (fenerden yüzünü kapar) | "saldir" | "yuz" (korkutma: kameraya atılır)
const ES_GOLGE = { kalca: "^hips_", bel: ["^spine_"], gogus: ["^chest_"], bas: ["^head_"], on: 0,
  kol: y => ({ kopru: `^${y}_shoulder`, ust: `^${y}_arm`, alt: `^${y}_elbow`, el: `^${y}_wrist`, kok: [`^${y}_point1`, `^${y}_middle1`, `^${y}_ring1`, `^${y}_pink1`] }), bacak: y => ({ ust: `^${y}_leg`, alt: `^${y}_knee`, ayak: `^${y}_ankle`, uc: `^${y}_toes` }) };

const ES_KADIN = { kalca: "^hips$", bel: ["^spine$"], gogus: ["^chest$"], bas: ["^head$"], on: 0,
  kol: y => ({ kopru: `^clav${y}$`, ust: `^ust${y}$`, alt: `^alt${y}$`, el: `^el${y}$`, kok: [`^p1${y}$`, `^p2${y}$`, `^p3${y}$`, `^p4${y}$`] }), bacak: y => ({ ust: `^but${y}$`, alt: `^bal${y}$`, ayak: `^ayak${y}$`, uc: `^uc${y}$` }) };

export default function yaratikKur(O) {
  const { THREE: T, V } = O, PI = Math.PI, v = new T.Vector3(), w = new T.Vector3(), kis = (x, a, b) => Math.min(b, Math.max(a, x)), sm = t => t * t * (3 - 2 * t);
  const SAAT = V.ORTAK.uSaat;

  // Siluet malzemesi: siyah; bakışa yan duran kenarlar gürültüyle aşınır (keskin hat kalmaz)
  let siyahM = null; const siyah = () => siyahM ||= (() => { const m = new T.MeshBasicMaterial({ color: 0x000000 }); m.onBeforeCompile = s => {
    s.uniforms.uT = SAAT; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vGn; varying vec3 vGv; varying vec3 vGp;").replace("#include <project_vertex>", "#include <project_vertex>\n { vec3 _on = normal;\n#ifdef USE_SKINNING\n mat4 _bm = boneMatX * skinWeight.x + boneMatY * skinWeight.y + boneMatZ * skinWeight.z + boneMatW * skinWeight.w; _bm = bindMatrixInverse * _bm * bindMatrix; _on = ( _bm * vec4( _on, 0. ) ).xyz;\n#endif\n vGn = normalMatrix * _on; } vGv = - mvPosition.xyz; vGp = transformed;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vGn; varying vec3 vGv; varying vec3 vGp; uniform float uT; ${V.GURULTU}`).replace("#include <opaque_fragment>", "#include <opaque_fragment>\n { float k = abs( dot( normalize( vGn ), normalize( vGv ) ) ), n = _gur3( gl_FragCoord.xy * .045 + vec2( 0., uT * 2.1 ) ) * .6 + _gur3( gl_FragCoord.xy * .16 - vec2( uT * 3., 0. ) ) * .4; if ( k < .10 + .34 * n ) discard; gl_FragColor = vec4( 0., 0., 0., 0. ); }"); }; m.customProgramCacheKey = () => "golgeSiluet"; m.toneMapped = false; m.fog = false; return m; })();

  // Duman: kemiklerden doğan, yükselip geride kalan siyah öbekler (tek çizim)
  function duman(N, kaynak) {
    const q = new T.PlaneGeometry(1, 1), ge = new T.InstancedBufferGeometry(); ge.index = q.index; ge.setAttribute("position", q.attributes.position); ge.setAttribute("uv", q.attributes.uv);
    const A = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), B = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2); A.setUsage(T.DynamicDrawUsage); B.setUsage(T.DynamicDrawUsage); ge.setAttribute("aYer", A); ge.setAttribute("aHal", B); ge.instanceCount = N;
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uT: SAAT, uK: { value: 1 } }, vertexShader: "attribute vec4 aYer; attribute vec2 aHal; varying vec2 vU; varying vec2 vH; void main(){ vU = uv; vH = aHal; float a = ( aHal.y - .5 ) * 1.6 + aHal.x * .5, c = cos( a ), s = sin( a ); vec4 p = viewMatrix * vec4( aYer.xyz, 1. ); p.xy += mat2( c, s, - s, c ) * ( position.xy * vec2( .86, 1. + aHal.x * .75 ) ) * aYer.w; gl_Position = projectionMatrix * p; }",
      fragmentShader: `varying vec2 vU; varying vec2 vH; uniform float uT; uniform float uK; ${V.GURULTU} void main(){ vec2 p = vU * 2. - 1.; float b = _gur3( p * 1.1 + vH.y * 23. - vec2( 0., uT * .3 ) ); vec2 q = p + ( vec2( b, _gur3( p * 1.1 - vH.y * 31. ) ) - .5 ) * 1.1; float n = _gur3( q * vec2( 2.1, 1.0 ) + vH.y * 17. - vec2( 0., uT * .5 ) ) * .6 + _gur3( q * vec2( 5.2, 2.4 ) - vH.y * 9. ) * .4; float d = 1. - length( p ), a = smoothstep( .06, .95, d * 1.25 + ( n - .5 ) * 1.25 ) * smoothstep( 0., .40, d ); a *= sin( pow( vH.x, .7 ) * 3.14159 ) * uK * .86; if ( a < .004 ) discard; gl_FragColor = vec4( 0., 0., 0., a ); }` });
    const ag = new T.Mesh(ge, m); ag.frustumCulled = false; ag.renderOrder = 4; const P = Array.from({ length: N }, (_, i) => ({ k: i % kaynak.length, t: Math.random(), om: .55 + Math.random() * .8, h: new T.Vector3(), p: new T.Vector3(), s: Math.random(), ilk: true }));
    ag.userData.adim = dt => { P.forEach((q, i) => { q.t += dt / q.om; if (q.t >= 1 || q.ilk) { q.t = q.ilk ? q.t % 1 : 0; q.ilk = false; q.k = Math.floor(Math.random() * kaynak.length); q.om = .55 + Math.random() * .8; q.s = Math.random(); const K = kaynak[q.k]; K.yer(q.p); q.p.x += (Math.random() - .5) * K.yay; q.p.y += (Math.random() - .5) * K.yay; q.p.z += (Math.random() - .5) * K.yay; q.b = K.boy * (.7 + Math.random() * .6); q.h.set((Math.random() - .5) * .22, .10 + Math.random() * .34, (Math.random() - .5) * .22); } q.p.addScaledVector(q.h, dt); A.setXYZW(i, q.p.x, q.p.y, q.p.z, q.b * (.55 + 1.15 * q.t)); B.setXY(i, q.t, q.s); }); A.needsUpdate = B.needsUpdate = true; };
    ag.userData.yenile = () => P.forEach(q => { q.ilk = true; }); return ag;
  }

  // ================= GÖLGE =================
  function golge({ boy = 2.38, dumanSay = 72 } = {}) {
    const g = new T.Group(), I = O.insan.yap("golge", { es: ES_GOLGE, boy, malz: () => {} }); g.add(I.kok); let D = null, zaman = 0, gor = false, dAc = false; const P = {}, yum = { isik: 0, saldir: 0, yuz: 0, hiz: 0 }, son = new T.Vector3(1e9, 0, 0);
    I.soz.then(() => { const u = m => { if (m.isMesh) { m.material = siyah(); m.receiveShadow = false; m.castShadow = true; } }; I.kok.traverse(u); const S = I.sira, k = r => S.find(b => r.test(b.n.name)), L = [];
      const ek = (r, boy, yay, ag = 1, r2) => { const a = k(r), b = r2 && k(r2); if (a) for (let i = 0; i < ag; i++) L.push({ boy, yay, yer: h => { a.n.getWorldPosition(h); if (b) { b.n.getWorldPosition(v); h.lerp(v, Math.random()); } } }); };
      ek(/^head_/, .34, .12, 3); ek(/^chest_/, .52, .22, 5, /^neck_/); ek(/^hips_/, .46, .2, 4, /^chest_/); for (const y of ["L", "R"]) { ek(new RegExp(`^${y}_arm`), .26, .08, 2, new RegExp(`^${y}_elbow`)); ek(new RegExp(`^${y}_elbow`), .22, .06, 2, new RegExp(`^${y}_wrist`)); ek(new RegExp(`^${y}_middle1`), .20, .10, 2); ek(new RegExp(`^${y}_leg`), .30, .08, 2, new RegExp(`^${y}_knee`)); ek(new RegExp(`^${y}_knee`), .26, .08, 2, new RegExp(`^${y}_ankle`)); }
      I.parmak = S.filter(b => /(point|middle|ring|pink|thumb)\d/.test(b.n.name)).map(b => ({ b, q0: b.n.quaternion.clone(), bas: /thumb/.test(b.n.name), uc: /2_/.test(b.n.name), i: /point/.test(b.n.name) ? 0 : /middle/.test(b.n.name) ? 1 : /ring/.test(b.n.name) ? 2 : 3 }));
      D = duman(dumanSay, L); O.sahne.add(D); });
    const qx = new T.Quaternion(), X = new T.Vector3(1, 0, 0);
    function canlandir(faz = 0, hiz = 1, durum = "yuru", dt = 1 / 60) {
      zaman += dt; const y = kis(dt * 7, 0, 1); for (const k of ["isik", "saldir", "yuz"]) yum[k] += ((durum === k ? 1 : 0) - yum[k]) * (k === "yuz" ? 1 : y); yum.hiz += (hiz - yum.hiz) * y; if (!I.hazir) return;
      const t = zaman, tit = Math.sin(t * 31) * Math.sin(t * 2.3) * .5 + Math.sin(t * 47) * .25, ani = Math.sin(t * 1.9) > .93 ? Math.sin(t * 38) : 0, ad = O.insan.adim(P, faz * .62, 1.05 * yum.hiz + .02, { gen: .13, agir: 1.4, ayakY: .11 }), sal = Math.sin(ad.tek), I1 = yum.isik, S1 = yum.saldir, Y1 = yum.yuz;
      // Kambur, öne düşük gövde; başı omuzlarının arasında, ara sıra kasılır
      P.kalca[1] -= .10 + .10 * I1; P.kalcaD[0] += .12 + .10 * S1; P.bel = [.26 - .34 * I1 + .10 * S1, P.bel[1] * 1.4, .05 * Math.sin(t * .8)]; P.gogus = [.34 - .30 * I1 - .02 * S1, P.gogus[1] * 1.3, .04 * Math.sin(t * 1.1 + 1)]; P.bas = [-.52 + .62 * I1 + .16 * ani - .10 * S1 + .18 * Y1, .10 * Math.sin(t * .63) + .35 * ani + .30 * I1 * Math.sin(t * 5), .12 * Math.sin(t * .47) + .30 * ani + .05 * tit * (I1 + S1)];
      for (const [k, yn] of [["L", 1], ["R", -1]]) { const s = yn * sal * yum.hiz, a = [yn * (.34 + .03 * Math.sin(t * 1.3 + yn)), .62 + .03 * Math.sin(t * 1.7 + yn * 2), .22 - s * .26], b = [yn * (.10 + .03 * tit), 1.86 + .05 * Math.sin(t * 9 + yn), .40 + .02 * tit], c = [yn * (.40 + .05 * Math.sin(t * 7 + yn)), 1.62 + .10 * Math.sin(t * 5 + yn * 1.3), .92 + .10 * Math.sin(t * 11 + yn)];
        const d = [yn * (.62 + .04 * Math.sin(t * 13 + yn)), 1.98 + .06 * Math.sin(t * 17 + yn * 2), 1.02 + .05 * tit]; const p = a.map((x, i) => x + (b[i] - x) * I1); for (let i = 0; i < 3; i++) { p[i] += (c[i] - p[i]) * S1; p[i] += (d[i] - p[i]) * Y1; } P["el" + k] = { p, dirsek: [yn * (.75 + .5 * S1), -.35 + .5 * S1 - .5 * I1, -.8], b: null }; }
      I.poz(P);
      // Pençeler: yürürken yarı kapalı, saldırıda açık ve gergin
      for (const q of I.parmak) { const a = (q.uc ? .55 : .30) * (1 - .8 * Math.max(S1, Y1)) - .22 * Math.max(S1, Y1) * (q.uc ? -1 : 1) + .10 * Math.sin(t * 4 + q.i * 1.4) + .14 * I1; q.b.n.quaternion.copy(q.q0).multiply(qx.setFromAxisAngle(X, q.bas ? a * .5 : -a)); }
      I.kok.updateMatrixWorld(true); if (D) { const ac = g.visible && gorunur(g); D.visible = dAc = ac; if (ac) { g.getWorldPosition(w); if (!gor || w.distanceTo(son) > 2) D.userData.yenile(); son.copy(w); D.userData.adim(Math.min(dt, .05)); } gor = ac; }
    }
    const gorunur = n => { for (; n; n = n.parent) if (!n.visible) return false; return true; };
    return { g, I, canlandir, goster(v) { g.visible = v; if (D) D.visible = v && dAc; }, kafa: h => { const b = I.hazir && I.sira[I.k.bas]; if (b) b.n.getWorldPosition(h); else g.getWorldPosition(h).y += 2; return h; }, get duman() { return D; } };
  }
  // ================= HASTANENİN GEZGİNİ =================
  // Beyaz gecelikli, saçı yüzüne inen kadın. Ağır, sürükleyen adım; başı yana düşük, ara sıra kırılır gibi kasılır. durum: "yuru" (dolaşır) | "duydu" (sese yürür) | "saldir"
  function kadin({ boy = 1.86 } = {}) {
    const g = new T.Group(), I = O.insan.yap("kadin", { es: ES_KADIN, boy }), P = {}; g.add(I.kok); let zaman = Math.random() * 20, hz = 0, D = 0, S1 = 0, son = 0, tikT = 3, tik = 0, yon = 1;
    function canlandir(faz = 0, hiz = 1, durum = "yuru", dt = 1 / 60) {
      zaman += dt; const t = zaman, y = kis(dt * 4, 0, 1); hz += (hiz - hz) * y; D += ((durum === "yuru" ? 0 : 1) - D) * y; S1 += ((durum === "saldir" ? 1 : 0) - S1) * kis(dt * 7, 0, 1); if (!I.hazir) return;
      if ((tikT -= dt) <= 0) { tikT = 1.6 + Math.random() * 4.5; tik = .34; yon = Math.random() < .5 ? -1 : 1; } tik = Math.max(0, tik - dt); const tk = tik > 0 ? Math.sin(t * 44) * tik * 2.2 : 0;      // baş birden titrer
      const a = O.insan.adim(P, faz * (.86 - .22 * D), (.62 + .75 * D) * hz + .01, { gen: .085, agir: 1.6, ayakY: .10 }), s = Math.sin(a.tek), top = Math.max(0, Math.sin(a.tek + .6));      // aksak yürüyüş: bir ayağını sürür
      P.kalca[1] -= .035 + .03 * top; P.kalcaD = [.04 + .05 * D, P.kalcaD[1] * 1.2, .05 * s + .03]; P.bel = [.07 + .10 * D, .05 * s, .06 * Math.sin(t * .7) - .05 * top]; P.gogus = [.10 + .12 * D, -.06 * s, .05 + .04 * s]; P.bas = [.20 - .34 * D - .10 * S1 + .5 * tk, .22 * Math.sin(t * .43) * (1 - D) + tk * yon, .34 * (1 - .55 * D) * (Math.sin(t * .21) > -.3 ? 1 : -1) * kis(Math.abs(Math.sin(t * .21) + .3) * 6, 0, 1) + tk * .8];
      for (const [k, yn] of [["L", 1], ["R", -1]]) {
        const w1 = [yn * (.25 + .015 * Math.sin(t * 1.1 + yn)), .86 + .015 * Math.sin(t * 1.9 + yn), .07 - .07 * s * yn * hz], d1 = [yn * (.17 + .02 * Math.sin(t * 2.3 + yn)), 1.16 + .04 * Math.sin(t * 1.7 + yn * 2), .44 + .03 * Math.sin(t * 2.9 + yn)], s1 = [yn * (.24 + .03 * Math.sin(t * 9 + yn)), 1.42 + .05 * Math.sin(t * 11 + yn), .56 + .05 * Math.sin(t * 13 + yn * 2)], p = w1.map((x, i) => x + (d1[i] - x) * D); for (let i = 0; i < 3; i++) p[i] += (s1[i] - p[i]) * S1; P["el" + k] = { p, dirsek: [yn * .55, -.7, -.7] }; }
      I.poz(P);
    }
    return { g, I, canlandir, goster(v) { g.visible = v; }, kafa: h => { const b = I.hazir && I.sira[I.k.bas]; if (b) b.n.getWorldPosition(h); else g.getWorldPosition(h).y += 1.6; return h; } };
  }
  return { golge, kadin };
}
