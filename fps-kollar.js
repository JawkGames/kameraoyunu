// Kamera önü kollar: taranmış kalitede iskeletli kol modeli (assets/model/kol-*.glb). Omuz-dirsek-bilek ters kinematik, parmaklar POZ tablosundan.
// Kollar ana sahnede, dünyanın ışığı ve gölgesiyle çizilir; kendi görüş açısı vardır ve derinliği en öne sıkıştırılır (duvara girmez).
// El çerçevesi (eskiyle aynı): grup başlangıcı bilek, -z parmak yönü, -y avuç içi; tutulan sapın geçtiği nokta EL_TUT.
import { fpsFenerYap } from "./fps-lamba.js";
export const EL_TUT = [-.006, -.040, -.100];
const ARAC_VE_OZEL = new Set(["araba", "motor", "gokart", "tank", "kepce", "denizalti", "boks", "sovalye"]);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function fpsKollarGerekir(id) { return !!id && !ARAC_VE_OZEL.has(id.replace(/2$/, "")); }

// Parmak bükümü (radyan): [kök, orta, uç]; baş: başparmak. ac: parmak arası açıklık
export const POZ = {
  gevsek:  { bas: [.05, .25, .25], isaret: [.10, .38, .26], orta: [.20, .48, .32], yuzuk: [.30, .56, .36], serce: [.34, .60, .38] },
  kosu:    { bas: [.22, .55, .60], isaret: [.62, 1.18, .72], orta: [.74, 1.28, .78], yuzuk: [.82, 1.32, .80], serce: [.88, 1.30, .78] },
  kavra:   { bas: [.18, .50, .55], isaret: [.62, 1.22, .72], orta: [.72, 1.26, .76], yuzuk: [.80, 1.26, .76], serce: [.86, 1.20, .72] },
  yumruk:  { bas: [.30, .70, .80], isaret: [1.00, 1.50, .95], orta: [1.08, 1.55, 1.0], yuzuk: [1.14, 1.55, 1.0], serce: [1.20, 1.50, .95] },
  acik:    { bas: [-.10, .08, .05], isaret: [-.04, .10, .06], orta: [0, .12, .08], yuzuk: [.02, .14, .08], serce: [.02, .16, .10] },
  top:     { bas: [.10, .50, .45], isaret: [.24, .46, .34], orta: [.42, .78, .50], yuzuk: [.44, .80, .50], serce: [.18, .40, .25] },
  destek:  { bas: [-.05, .20, .20], isaret: [.14, .34, .24], orta: [.16, .36, .26], yuzuk: [.18, .38, .28], serce: [.20, .40, .30] },
  topuz:   { bas: [.22, .42, .42], isaret: [.42, .72, .44], orta: [.50, .78, .48], yuzuk: [.56, .80, .48], serce: [.60, .78, .46] }
};
const STIL = {
  normal: { rig: "siyah", poz: "gevsek" }, kosu: { rig: "siyah", poz: "kosu" }, bowling: { rig: "ciplak", poz: "top" }, pole: { rig: "deri", poz: "kavra" }, lamba: { rig: "ceket", poz: "kavra", sag: "gevsek", fener: "elFeneri" }, fener2: { rig: "ceket", poz: "kavra", sag: "gevsek", fener: "elFeneri2", renk: 0x77808a },
  klinik: { rig: "ceket", poz: "gevsek" }, salin: { rig: "siyah", poz: "kavra" }, kurek: { rig: "siyah", poz: "kavra" }, kayak: { rig: "ceket", poz: "kavra", renk: 0x5a6a86 }, parasut: { rig: "ceket", poz: "kavra", renk: 0x8f8a80 },
  zirh: { rig: "zirh", poz: "kavra", ic: true }, hokey: { rig: "takim", poz: "topuz" }, motor: { rig: "siyah", poz: "kavra" }, boks: { rig: "ceket", poz: "yumruk", renk: 0x8b9097 }
};
const TEMA = { kosu: "kosu", bowling: "bowling", ipcambazi: "pole", ip: "pole", karanliklabirent: "lamba", terkedilmishastane: "klinik", aglasalinis: "salin" };
const PARMAK = { bas: "thumb", isaret: "point", orta: "middle", yuzuk: "ring", serce: "pink" };

const TEN = { ciplak: /./, takim: /^Material$/ };      // çıplak ten: yakın planda gözenek kabartısı (ince deri dokusu)

export function fpsKollarKur(O) {
  const T = O.THREE, { sahne, V } = O, uP = { value: new T.Matrix4() }, uTv = { value: 1e4 }, izdusum = new T.PerspectiveCamera(52, 1, .03, 30);
  const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), m1 = new T.Matrix4(), e1 = new T.Euler(), XE = new T.Vector3(1, 0, 0), ILERI = new T.Vector3(0, 0, -1);
  // Kamera önü malzemesi: kendi izdüşümü + derinliği [0, .04] dilimine sıkıştır
  function onMalzeme(m) {
    if (m.userData.onKat) return m; m.userData.onKat = true; m.userData.sira = -1; const eski = m.onBeforeCompile, anahtar = m.customProgramCacheKey === T.Material.prototype.customProgramCacheKey ? eski.toString() : m.customProgramCacheKey();
    m.customProgramCacheKey = () => anahtar + "|on";
    m.onBeforeCompile = function (s, r) { eski.call(this, s, r); const y = "\n gl_Position = uFpsP * mvPosition; gl_Position.z = gl_Position.z * .04 - gl_Position.w * .96;\n"; s.uniforms.uFpsP = uP; s.uniforms.uFpsT = uTv; s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight = min( outgoingLight, vec3( uFpsT ) );\n#include <opaque_fragment>").replace("#include <common>", "#include <common>\nuniform float uFpsT;"); s.vertexShader = m.isShaderMaterial ? "uniform mat4 uFpsP;\n" + s.vertexShader.replace("/*ON*/", y) : s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uFpsP;").replace("#include <project_vertex>", "#include <project_vertex>" + y); };      // özel gölgelendiricide yer: /*ON*/
    m.needsUpdate = true; return m;
  }
  function onKat(g) { g.traverse(n => { if (!n.isMesh && !n.isLine && !n.isSprite) return; n.frustumCulled = false; n.castShadow = false; n.receiveShadow = true; const d = m => { if (m.userData.onKat) return m; const k = m.clone(); k.onBeforeCompile = m.onBeforeCompile; if (m.customProgramCacheKey !== T.Material.prototype.customProgramCacheKey) k.customProgramCacheKey = m.customProgramCacheKey; k.userData = { ...m.userData }; return onMalzeme(k); }; n.material = Array.isArray(n.material) ? n.material.map(d) : d(n.material); }); return g; }

  // ---- İskeletli kol takımı ----
  // ic: kesik ucu görünen kol (zırh eldiven): içi karanlık çizilir
  const icKaranlik = m => { m.side = T.DoubleSide; m.customProgramCacheKey = () => "icKaranlik"; m.onBeforeCompile = s => { V.ortakUniform(s); s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "if ( ! gl_FrontFacing ) outgoingLight *= .03;\n#include <opaque_fragment>"); }; };
  function rigYap(ad, { on = true, renk, malz, ic } = {}) {
    const R = { g: new T.Group(), hazir: false, L: null, R: null };
    V.model("kol-" + ad).then(v => {
      const s = V.iskeletKopya(v.sahne); s.traverse(n => { if (!n.isMesh) return; n.frustumCulled = false; n.castShadow = !on; n.receiveShadow = true; n.material = TEN[ad]?.test(n.material.name) ? V.detay(n.material, "deri", { m: .055, guc: .10, normal: .30, puruz: .12 }) : n.material.clone(); n.material.side = T.FrontSide; if (ic) icKaranlik(n.material); if (renk) n.material.color.set(renk).multiplyScalar(2); if (malz) malz(n.material); if (on) onMalzeme(n.material); });
      R.g.add(s); R.g.updateWorldMatrix(true, true); const kokT = new T.Matrix4().copy(R.g.matrixWorld).invert();
      for (const yan of ["L", "R"]) {
        const K = {}; s.traverse(n => { if (n.isBone && n.name.startsWith(yan + "_")) K[n.name.slice(2).replace(/_0*\d+$/, "")] = n; });
        const P0 = new T.Matrix4().multiplyMatrices(kokT, K.arm.parent.matrixWorld), pq = new T.Quaternion(), ps = new T.Vector3(); P0.decompose(v1, pq, ps); K.arm.parent.updateWorldMatrix(true, false);
        const dq = b => b.getWorldQuaternion(new T.Quaternion());
        // Kanonik el çerçevesi: bilekten parmak köklerine ileri (-z), serçe → işaret yönü yan
        const w = K.wrist, yerel = b => w.worldToLocal(b.getWorldPosition(new T.Vector3())), i1 = yerel(K.point1), o1 = yerel(K.middle1), y1 = yerel(K.ring1), s1 = yerel(K.pink1);
        const ort = i1.clone().add(o1).add(y1).add(s1).multiplyScalar(.25), z = ort.clone().normalize().negate(), x = i1.clone().sub(s1).multiplyScalar(yan === "R" ? -1 : 1); x.addScaledVector(z, -x.dot(z)).normalize(); const y = z.clone().cross(x);
        const C = new T.Quaternion().setFromRotationMatrix(m1.makeBasis(x, y, z)), el = ort.length() > 4 ? ort.length() + 8.4 : ort.length() * 1.92;
        const olc = .188 / (el * ps.x), L1 = Math.abs(K.elbow.position.z) * ps.x * olc, L2 = Math.abs(K.wrist.position.z) * ps.x * olc;
        const qA = dq(K.arm), qE = dq(K.elbow), qH = dq(K.wrist).multiply(C);
        const P = { K, P0i: P0.clone().invert(), pqi: pq.clone().invert(), Ci: C.clone().invert(), olc, L1, L2, dE: qH.clone().invert().multiply(qE), dA: qE.clone().invert().multiply(qA), kokQ: {}, renk: null };
        for (const f in PARMAK) for (let j = 1; j < 4; j++) { const b = K[PARMAK[f] + j]; if (b) P.kokQ[f + j] = b.quaternion.clone(); } if (K.palm) P.kokQ.avuc = K.palm.quaternion.clone();
        K.arm.scale.setScalar(olc); R[yan] = P;
      }
      R.hazir = true;
    }).catch(() => {});
    return R;
  }
  const pozKaris = (a, b, t) => { if (!b || t <= 0) return a; const o = {}; for (const f in a) o[f] = a[f].map((x, i) => x + (b[f][i] - x) * t); return o; };
  // Bir kolu yerleştir: konum + donus (eski el çerçevesi, rig.g uzayında), parmak pozu, omuz noktası
  function kolKoy(R, yan, konum, donusQ, poz, omuz, gizle, hizali) {
    const P = R[yan]; if (!P) return; const yn = yan === "R" ? 1 : -1, { K } = P;
    if (gizle) { K.arm.scale.setScalar(1e-5); return; } K.arm.scale.setScalar(P.olc);
    const W = v1.set(-.006 * yn, -.012, -.015).applyQuaternion(donusQ).add(konum), S = v2.copy(omuz), d = v3.subVectors(W, S); let u = d.length(); const enc = (P.L1 + P.L2) * .985; if (u > enc) { S.copy(W).addScaledVector(d, -enc / u); u = enc; } u = Math.max(u, Math.abs(P.L1 - P.L2) + .01);
    const yon = d.subVectors(W, S).normalize(), a = (P.L1 * P.L1 - P.L2 * P.L2 + u * u) / (2 * u), h = Math.sqrt(Math.max(0, P.L1 * P.L1 - a * a));
    const kut = new T.Vector3(yn * .62, -1, .15); kut.addScaledVector(yon, -kut.dot(yon)).normalize(); const E = new T.Vector3().copy(S).addScaledVector(yon, a).addScaledVector(kut, h);
    if (hizali) { E.set(0, 0, 1).applyQuaternion(donusQ).multiplyScalar(P.L2).add(W); const k = new T.Vector3().subVectors(omuz, E); S.copy(E).addScaledVector(k, P.L1 / (k.length() || 1)); }      // ön kol elin tam arkasında (boks eldiveni): bilek bükülmez, omuz dirseğe göre yerleşir
    // Dirsek bükümü eli izler (bilekte burulma olmaz), sonra ekseni hedefe çevrilir
    const nis = (q, bas, son) => { const e = ILERI.clone().applyQuaternion(q), t = new T.Vector3().subVectors(son, bas).normalize(); return q2.setFromUnitVectors(e, t).multiply(q); };
    const qE = donusQ.clone().multiply(P.dE); qE.copy(nis(qE, E, W)); const qA = qE.clone().multiply(P.dA); qA.copy(nis(qA, S, E));
    K.arm.position.copy(S).applyMatrix4(P.P0i); K.arm.quaternion.copy(P.pqi).multiply(qA); K.elbow.quaternion.copy(qA).invert().multiply(qE); K.wrist.quaternion.copy(qE).invert().multiply(donusQ).multiply(P.Ci);
    for (const f in PARMAK) for (let j = 1; j < 4; j++) { const b = K[PARMAK[f] + j]; if (!b) continue; q1.setFromAxisAngle(XE, -poz[f][j - 1]); if (j === 1) b.quaternion.copy(P.kokQ[f + j]).multiply(q1); else b.quaternion.copy(q1); }
  }
  // Dünya nesnesi olarak tek el (ör. kılıcı tutan el): eski elYap ile aynı çerçeve; .poz(ad), .dirsek yönü sabit geriye
  function elYap(yon, ad = "normal", { sadeceEl = false, poz, renk, on = false } = {}) {
    const st = STIL[ad] || STIL.normal, R = rigYap(st.rig, { on, renk: renk ?? st.renk, ic: st.ic }), yan = yon > 0 ? "R" : "L"; const durum = { poz: POZ[poz || st.poz], omuz: new T.Vector3(yon * .06, -.10, .52) }; let son = null;
    R.g.userData.el = durum; R.g.onBeforeRender = () => {}; const kur = () => { if (!R.hazir) { requestAnimationFrame(kur); return; } R.g.userData.guncelle(); };
    R.g.userData.guncelle = () => { if (!R.hazir) return; kolKoy(R, yan, v3.set(0, 0, 0).clone(), q1.identity().clone(), durum.poz, durum.omuz, false, durum.hizali); kolKoy(R, yan === "R" ? "L" : "R", null, null, null, null, true); son = durum.poz; }; kur(); return R.g;
  }

  // Kulplu feneri taşıyan sol el: kulp (yerel x) ileri bakar, ön kol soldan ve aşağıdan gelir
  const qF = new T.Quaternion(), FENER_Q = (() => { const b = new T.Vector3(.22, 0, .97).normalize(), f = new T.Vector3(.75, .55, -.35); f.addScaledVector(b, -f.dot(b)).normalize(); const z = f.negate(), y = z.clone().cross(b); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(b, y, z)); })();
  function fenerAl(o, tur) { if (o.lamba?.userData.tur !== tur) { o.lamba?.removeFromParent(); o.lamba = onKat(fpsFenerYap(O, tur)); o.lamba.userData.tur = tur; o.g.add(o.lamba); } return o.lamba; }
  // ---- Kamera önü katmanı (oyuncu başına) ----
  const oyuncular = [0, 1].map(() => ({ g: new T.Group(), rig: new Map(), elde: null, lamba: null, sopa: null, d: { l: 0, r: 0, ls: 0, rs: 0 }, pz: [null, null] })); oyuncular.forEach(o => { o.g.visible = false; o.g.name = "fpsKollar"; sahne.add(o.g); });
  // Denge sopası: eklemli alüminyum boru, tutuş yerlerinde sarma bant. boy: yarı uzunluk; dunya: true → dünya katmanı (öbür cambazın elindeki uzun, ucları sarkan sopa)
  let sopaM = null; function dengeSopasi(boy = 1.7, dunya = false) {
    const m = sopaM && dunya === sopaM.dunya ? sopaM.m : V.ek(new T.MeshStandardMaterial({ name: "dengeSopa", color: 0xffffff, roughness: .4, metalness: 1 }), "dengeSopa", { vb: "varying vec3 vDs;", va: "vDs = position;", fb: `varying vec3 vDs; ${V.GURULTU}`,
      boya: `float _dt, _dh, _dr, _dm; { float x = abs( vDs.x ), a = atan( vDs.z, vDs.y ) / 6.2832; _dt = smoothstep( .078, .080, x ) * ( 1. - smoothstep( .372, .374, x ) ); _dh = fract( vDs.x / .024 + a ); float k = fract( x / .50 ), ek = _dt < .5 && x > .4 ? 1. - smoothstep( .010, .013, abs( k - .5 ) * .50 - .010 ) : 0., gr = _gur3( vec2( vDs.x * 9., a * 40. ) ), g2 = _gur3( vec2( vDs.x * 260., a * 5. ) );
        vec3 al = vec3( .60, .61, .62 ) * ( .72 + .34 * g2 ) * ( 1. - .34 * smoothstep( .60, .82, gr ) ), bn = vec3( .030, .029, .028 ) * ( .7 + .9 * _gur3( vec2( vDs.x * 420., a * 90. ) ) ); bn = mix( bn, vec3( .105, .088, .070 ), .55 * smoothstep( .45, .8, gr ) ); bn *= .55 + .45 * smoothstep( 0., .10, _dh ); float kr = step( .386, x ) * step( x, .412 );
        vec3 c = mix( al, vec3( .36, .37, .38 ), ek ); c = mix( c, vec3( .42, .016, .020 ), kr ); diffuseColor.rgb = mix( c, bn, _dt ); _dr = mix( mix( .30 + .22 * gr, .26, ek ), .86, max( _dt, kr * .6 ) ); _dm = ( 1. - _dt ) * ( 1. - kr ); }`,
      nor: "roughnessFactor = _dr; metalnessFactor = _dm; { float e = smoothstep( .10, 0., _dh ) - smoothstep( .90, 1., _dh ); normal = normalize( normal + ( viewMatrix * vec4( e * .55 * _dt, 0., 0., 0. ) ).xyz ); }" }); if (!sopaM) sopaM = { m, dunya };
    const P = [[0, -boy], [.0150, -boy], [.0158, -boy + .004]]; const N = Math.ceil(boy * 26); for (let i = 1; i < N; i++) { const x = -boy + i / N * 2 * boy; P.push([.0158, x]); } P.push([.0158, boy - .004], [.0150, boy], [0, boy]); for (const s of [-1, 1]) for (const [r, x] of [[.0158, .0785], [.0172, .080], [.0172, .372], [.0158, .3735]]) P.push([r, s * x]); P.sort((a, b) => a[1] - b[1] || 0);
    const ic = P.filter(q => q[0]).map(q => { const x = Math.abs(q[1]); return new T.Vector2(x > .0795 && x < .3725 ? .0172 : q[0], q[1]); }), g = new T.LatheGeometry([new T.Vector2(.0001, -boy), ...ic, new T.Vector2(.0001, boy)], 24).rotateZ(-Math.PI / 2); if (dunya) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) - .021 * x * x); } g.computeVertexNormals(); }
    const o = new T.Mesh(g, m), G = new T.Group(); o.castShadow = true; G.add(o); return dunya ? G : onKat(G);
  }
  function sifirla() { oyuncular.forEach(o => { o.d.l = o.d.r = o.d.ls = o.d.rs = 0; o.pz = [null, null]; }); }
  function gizle() { oyuncular.forEach(o => { o.g.visible = false; }); }
  // Oyun açılırken: kol modeli ilk karede hazır olsun
  function onYukle(oyun) { if (!fpsKollarGerekir(oyun?.id)) return; for (const i of oyun.ikiKisi ? [0, 1] : [0]) { let q = null; try { q = oyun.fpsPoz?.(i); } catch (e) {} const ad = q?.tutus || TEMA[oyun.id.replace(/2$/, "")] || "normal", st = STIL[ad] || STIL.normal, o = oyuncular[i]; if (o.rig.has(ad)) continue; const R = rigYap(st.rig, { renk: st.renk }); R.g.visible = false; o.rig.set(ad, R); o.g.add(R.g); if (st.fener) fenerAl(o, st.fener); } }
  // Çizimden hemen önce: kolları bu kameranın önüne koy. Kol yoksa false.
  function hazirla(kamera, oyun, durum, D, zaman, i, en) {
    gizle(); if (durum !== "oyun" || !fpsKollarGerekir(oyun?.id)) return false;
    kamera.updateMatrixWorld(); const o = oyuncular[i], q = oyun.fpsPoz?.(i, kamera), ad = q?.tutus || TEMA[oyun.id.replace(/2$/, "")] || "normal", st = STIL[ad] || STIL.normal;
    let R = o.rig.get(ad); if (!R) { for (const r of o.rig.values()) r.g.visible = false; R = rigYap(st.rig, { renk: st.renk }); o.rig.set(ad, R); o.g.add(R.g); } for (const [k, r] of o.rig) r.g.visible = k === ad;
    const yE = q?.nesne || null; if (o.elde !== yE) { o.elde?.removeFromParent(); o.elde = yE; if (yE) { if (!yE.userData.onKatli) { yE.userData.onKatli = true; onKat(yE); } o.g.add(yE); } }
    if (izdusum.aspect !== en) { izdusum.aspect = en; izdusum.fov = en < 1.25 ? 58 : 50; izdusum.updateProjectionMatrix(); } uP.value.copy(q?.tamOlcek ? kamera.projectionMatrix : izdusum.projectionMatrix);      // tamOlcek: eldeki nesne dünyadaki eşiyle aynı yerde çizilir (oyun kamerasının izdüşümü)
    kamera.matrixWorld.decompose(o.g.position, o.g.quaternion, v1); o.g.visible = true;
    const yakin = en < 1.25, hareket = ad === "kosu" || !!q?.kosu, d = o.d, egil = clamp(q?.egil || 0, 0, 1);
    const gc = clamp(zaman - (o.sonT ?? zaman), 0, .1), yk = 1 - Math.exp(-gc * 28); o.sonT = zaman;      // geçen süreye göre: kare hızı değişse de kollar aynı çabuklukta
    d.l += (clamp(-(D?.lKolX || 0), -.55, 1.2) - d.l) * yk; d.r += (clamp(-(D?.rKolX || 0), -.55, 1.2) - d.r) * yk; d.ls += (clamp(D?.lKolZ || 0, -.75, .75) - d.ls) * yk; d.rs += (clamp(D?.rKolZ || 0, -.75, .75) - d.rs) * yk;
    const faz = zaman * (hareket ? 9.7 : 2.4), sal = Math.sin(faz) * (hareket ? .034 * (1 - egil * .68) : .004), kalk = Math.cos(faz * 2) * (hareket ? .011 * (1 - egil * .66) : .003), sopaEgi = clamp(q?.egim || 0, -.49, .49), gen = clamp(en * .165, .115, .27);
    const lam = st.fener, sop = ad === "pole" && !q?.dusuyor; if (lam) fenerAl(o, lam); if (sop && !o.sopa) { o.sopa = dengeSopasi(); o.g.add(o.sopa); } if (o.lamba) o.lamba.visible = !!lam; if (o.sopa) o.sopa.visible = sop;
    if (sop) { o.sopa.position.set(0, -.235, -.602); o.sopa.rotation.z = sopaEgi; o.sopa.scale.x = clamp(en * .86, .63, 1); }
    for (let j = 0; j < 2; j++) {
      const yon = j ? 1 : -1, yuk = j ? d.r : d.l, yan = j ? d.rs : d.ls, p = q?.poz?.[j], K = v2.set(yon * (gen + yan * .022) - yon * .04 * egil, -.250 + yuk * .071 + kalk + yon * sal * .7 + .042 * egil, -.430 - yuk * .056 + yon * sal * 1.4 - .027 * egil).clone();
      e1.set(.30 + yuk * .43 + yon * sal * (hareket ? 4.2 : 5) + egil * .14, yon * (hareket ? .34 : yakin ? .14 : .20), (hareket ? -yon * 1.28 : 0) - yon * (.105 + yan * .12));
      if (hareket) {      // depar koşusu: yumruk önde göğüs hizasına çıkar, geride kadrajdan iner; eğilince eller alçalır, zıplayınca öne uzanır
        const f = zaman * 9.7 + (j ? Math.PI : 0), u = Math.sin(f), on = Math.max(0, u), b = 1 - egil * .55; K.set(yon * (gen * .92 - .075 * on * b), -.205 + .105 * u * b + .012 * Math.cos(f * 2) + yuk * .05 - .02 * egil, -.405 - .085 * u * b); e1.set(.42 + .62 * u * b, yon * (.30 + .30 * on), -yon * (1.18 - .22 * on)); }
      if (lam && j === 0) K.set(-gen * (yakin ? 1.16 : 1.02), (yakin ? -.205 : -.215) + sal, yakin ? -.47 : -.40);
      else if (sop) { const x = yon * .216 * o.sopa.scale.x; e1.set(.14, yon * .08, sopaEgi - yon * .19); q1.setFromEuler(e1); K.set(x * Math.cos(sopaEgi), o.sopa.position.y + x * Math.sin(sopaEgi), o.sopa.position.z).sub(v3.set(EL_TUT[0] * yon, EL_TUT[1], EL_TUT[2]).applyQuaternion(q1)); }
      else if (ad === "pole") { K.set(yon * gen * 1.18, -.19 + yon * sal, -.46); e1.set(.57, yon * -.28, -yon * .49); }
      else if (ad === "salin" && !hareket) { K.y += .12 + yuk * .06; e1.x += .18 + yuk * .31; }
      if (p?.konum) K.fromArray(p.konum); if (p?.donus) e1.set(...p.donus);
      const fen = lam && j === 0, Q = fen ? qF.setFromEuler(e1.set(q?.fener?.[1] || 0, q?.fener?.[0] || 0, .03 * Math.sin(zaman * 1.7), "YXZ")).clone().multiply(FENER_Q) : q1.setFromEuler(e1).clone(), hp = POZ[p?.parmak || (j && st.sag) || st.poz]; e1.order = "XYZ"; o.pz[j] = o.pz[j] ? pozKaris(o.pz[j], hp, 1 - Math.exp(-gc * 20)) : hp;
      kolKoy(R, j ? "R" : "L", K, Q, o.pz[j], fen ? v3.set(-.66, -.50, -.02).clone() : v3.set(yon * (yakin ? .13 : .19), -.34, .06).clone(), !!p?.gizle, fen);
      if (fen) { o.lamba.position.copy(v3.set(-EL_TUT[0], EL_TUT[1], EL_TUT[2]).applyQuaternion(Q).add(K)); o.lamba.quaternion.copy(qF); o.lamba.userData.isik?.(q?.isik ?? 1); }
    }
    return true;
  }
  return { hazirla, onYukle, gizle, sifirla, elYap, onKat, onMalzeme, rigYap, kolKoy, izdusum, dengeSopasi, set tavan(k) { uTv.value = k || 1e4; } };      // tavan: karanlık oyunda eldeki nesnenin en yüksek parlaklığı (kenarda yanan pikseller olmasın)
}
