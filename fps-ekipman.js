// FPS eldeki aletler: kamera önü katmanında (fps-kollar.js) ellerin tuttuğu nesneler.
// Her alet tek nesne + duruş fonksiyonudur: duruş, aleti yerleştirir ve ellerin tutma noktasını
// alete göre hesaplar (elTut). Oyun fpsPoz'da bunu döndürür: {tutus, nesne, poz:[sol, sağ]}.
// Alet modeli kamera önü ölçüsündedir (birim ≈ metre, kamera başlangıçta, -z ileri).

// Eldiven modelinde kapalı parmakların ortası (fps-kollar.js modelKur): tutulan sapın geçtiği nokta.
const EL_TUT = [-.006, -.040, -.100];

export function fpsEkipmanKur(O) {
  const T = O.THREE;
  const v = new T.Vector3(), e = new T.Euler(), yukari = new T.Vector3(0, 1, 0), yon3 = new T.Vector3();
  const mat = (color, roughness = .7, metalness = 0, ek = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...ek });
  const silindir = (r, boy, malzeme, n = 12) => new T.Mesh(new T.CylinderGeometry(r, r, boy, n), malzeme);

  // Hedef tutma noktası ve el dönüşü verilince kolun konumu: kol, avucu tam hedefe gelecek yere konur.
  function elTut(hedef, donus, yon) {
    v.set(EL_TUT[0] * yon, EL_TUT[1], EL_TUT[2]).applyEuler(e.set(donus[0], donus[1], donus[2]));
    return { konum: [hedef.x - v.x, hedef.y - v.y, hedef.z - v.z], donus };
  }
  // İki nokta arasına (silindir y ekseni) uzanan parça: sopa, ip, sap
  function uzat(parca, a, b) {
    yon3.subVectors(b, a); const boy = yon3.length() || 1e-4;
    parca.position.addVectors(a, b).multiplyScalar(.5);
    parca.quaternion.setFromUnitVectors(yukari, yon3.multiplyScalar(1 / boy));
    parca.scale.set(1, boy, 1);
  }

  // ---------------------------------------------------------------------------------------------
  //  Çift palalı kürek (Kürek Çek): sol çekiş sol palayı suya indirip geriye süpürür, sağ çekiş sağı.
  // ---------------------------------------------------------------------------------------------
  const kurek = (() => {
    const g = new T.Group(); O.V.kopya("kurekCift", { golge: false, hazir: k => { O.fps.onKat(k); g.add(k); } });
    const tutA = new T.Vector3(), tutB = new T.Vector3();
    function poz(sol, sag, t) {
      const d = sol - sag, k = Math.abs(d);
      g.position.set(-d * .08, -.218 + k * .035 + Math.sin(t * 1.7) * .004, -.6 + k * .03);
      g.rotation.set(.04, -d * .45, d * .5);      // çekilen tarafın palası öne ve aşağı: suya giriş
      g.updateMatrix();
      tutA.set(-.24, .02, 0).applyMatrix4(g.matrix); tutB.set(.24, .02, 0).applyMatrix4(g.matrix);
      const don = y => [.32 + k * .2, y * .28, g.rotation.z * .85 - y * .08];
      return { tutus: "kurek", nesne: g, poz: [elTut(tutA, don(-1), -1), elTut(tutB, don(1), 1)] };
    }
    return { nesne: g, poz };
  })();

  // ---------------------------------------------------------------------------------------------
  //  Kayak batonları (Kayak): eller önde, batonlar aşağı-geriye; adım ritmiyle itilir, çömelince toplanır.
  // ---------------------------------------------------------------------------------------------
  const kayak = (() => {
    const g = new T.Group(), alu = mat(0x9aa3a8, .38, .8), kaucuk = mat(0x1f2326, .9), kayis = mat(0x8b2f2a, .8);
    const parca = [];
    for (let i = 0; i < 2; i++) {
      const govde = silindir(.0085, 1, alu, 10), sap = silindir(.018, 1, kaucuk, 12), bant = silindir(.0195, 1, kayis, 12);
      g.add(govde, sap, bant); parca.push({ govde, sap, bant });
    }
    const ust = new T.Vector3(), alt = new T.Vector3(), a = new T.Vector3();
    function poz(egil, t, egim) {
      const p = [];
      for (let j = 0; j < 2; j++) {
        const yn = j ? 1 : -1, ritim = Math.sin(t * 2.4 + j * Math.PI) * (1 - egil);
        ust.set(yn * (.27 - egil * .05) + egim * .03, -.175 - egil * .02 + ritim * .015, -.50 + ritim * .035);
        const don = [.5 + egil * .3, yn * .2, -yn * .1];
        p.push(elTut(ust, don, yn));
        alt.set(ust.x + yn * .20, ust.y - .98, ust.z + .46 - egil * .3 + ritim * .12);
        const q = parca[j];
        uzat(q.govde, ust, alt);
        a.lerpVectors(ust, alt, .09); uzat(q.sap, ust.clone().lerp(alt, -.03), a);
        uzat(q.bant, ust.clone().lerp(alt, -.05), ust.clone().lerp(alt, -.02));
      }
      return { tutus: "kayak", nesne: g, poz: p };
    }
    return { nesne: g, poz };
  })();

  // ---------------------------------------------------------------------------------------------
  //  Yamaç paraşütü (Yamaç Geçişi): üstte kavisli kanopi, aski ipleri, ellerde fren kolları.
  // ---------------------------------------------------------------------------------------------
  // Hava dolu kanat: her hücre kaburgalar arasında şişer, hücum kenarında ağızlar açıktır, kumaş güneşi içinden geçirir. alt: A/B/C askı noktaları, arka: fren ipleri
  let kanopiD = null; const kanopiBoya = () => kanopiD ||= O.Y.baski(2048, 512, (x, w, h) => {
    x.fillStyle = "#f2f1ec"; x.fillRect(0, 0, w, h); const ser = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a * w, b * h)); x.fill(); };
    for (const y of [0, 1]) { const m = a => y ? 1 - a : a; ser([[m(0), 0], [m(.30), 0], [m(.17), 1], [m(0), 1]], "#c5281c"); ser([[m(.30), 0], [m(.345), 0], [m(.215), 1], [m(.17), 1]], "#e8861a"); ser([[m(0), 0], [m(.10), 0], [m(.045), 1], [m(0), 1]], "#1b2430"); }
    x.fillStyle = "#1b2430"; x.fillRect(0, h * .90, w, h * .10); x.save(); x.translate(w / 2, h * .48); x.scale(1, 1); x.fillStyle = "#1b2430"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "italic 900 250px 'Arial Black', Arial, sans-serif"; x.fillText("JAWK", 0, 0, w * .32); x.restore();
  }).map;
  let kanopiMt = null; function kanopiM() {
    if (kanopiMt) return kanopiMt; const m = new T.MeshStandardMaterial({ name: "kanopi", map: kanopiBoya(), roughness: .72, side: T.DoubleSide });
    return kanopiMt = O.V.ek(m, "kanopi", { vb: "attribute float aHc; varying float vHc; varying vec3 vKd;", va: "vHc = aHc; vKd = normalize( mat3( modelMatrix ) * objectNormal );", fb: "varying float vHc; varying vec3 vKd;",
      boya: "{ float d = abs( fract( vHc ) - .5 ), w = fwidth( vHc ), dk = smoothstep( .47 - w, .5, d ); diffuseColor.rgb *= 1. - .30 * dk; diffuseColor.rgb *= .93 + .07 * cos( fract( vHc ) * 6.2832 * 3. ) * smoothstep( .2, .02, w ); }",
      son: "#if NUM_DIR_LIGHTS > 0\n { vec3 _l = directionalLights[ 0 ].direction; float _g = abs( dot( normalize( vNormal ), _l ) ); reflectedLight.directDiffuse += diffuseColor.rgb * diffuseColor.rgb * directionalLights[ 0 ].color * _g * .085; }\n#endif" });
  }
  function kanopiYap(olcek = 1, hucre = 34) {
    const g = new T.Group(), P = [], U = [], H = [], I = [], alt = [], arka = [], ACI = 2.12, R = olcek, ARA = 4, NT = 13, n3 = new T.Vector3();
    const kesit = t => .165 * 2.6 * (.2969 * Math.sqrt(t) - .126 * t - .3516 * t * t + .2843 * t ** 3 - .1015 * t ** 4), nok = (u, t, ust, sis) => { const a = u * ACI / 2, uc = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) * .985, 2.6)), .62), c = R * .50 * (.22 + .78 * uc), h = c * (ust ? kesit(t) * 1.45 + .010 : -kesit(t) * .42) * (.55 + .45 * uc) + (ust ? 1 : -1) * sis * c * .030 * Math.sin(Math.PI * Math.min(1, t * 1.15 + .05)); return n3.set((R + h) * Math.sin(a), (R + h) * Math.cos(a) - R, (t - .30) * c + R * .10 * u * u).clone(); };
    const N = hucre * ARA; for (const ust of [true, false]) { const of = P.length / 3; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, f = (i % ARA) / ARA, sis = Math.sin(Math.PI * f); for (let j = 0; j <= NT; j++) { const t0 = j / NT, t = ust ? t0 * t0 * (1.6 - .6 * t0) : .045 + .955 * t0, p = nok(u, t, ust, sis); P.push(p.x, p.y, p.z); U.push(i / N, 1 - t); H.push(i / ARA); } } for (let i = 0; i < N; i++) for (let j = 0; j < NT; j++) { const a = of + i * (NT + 1) + j, b = a + NT + 1; if (ust) I.push(a, a + 1, b, b, a + 1, b + 1); else I.push(a, b, a + 1, a + 1, b, b + 1); } }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(P, 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); geo.setAttribute("aHc", new T.Float32BufferAttribute(H, 1)); geo.setIndex(I); geo.computeVertexNormals(); const kubbe = new T.Mesh(geo, kanopiM()); kubbe.castShadow = true; g.add(kubbe);
    // Hücre ağızları (koyu iç) ve kaburga yüzleri
    { const Q = [], J = []; for (let i = 0; i < hucre; i++) { const e = .10 / hucre, u0 = i / hucre * 2 - 1 + e, u1 = (i + 1) / hucre * 2 - 1 - e, o = Q.length / 3; for (const [u, ust] of [[u0, true], [u1, true], [u1, false], [u0, false]]) { const p = nok(u, ust ? .012 : .045, ust, .3); Q.push(p.x, p.y, p.z + .001); } J.push(o, o + 1, o + 2, o, o + 2, o + 3); } const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(Q, 3)); q.setIndex(J); q.computeVertexNormals(); g.add(new T.Mesh(q, new T.MeshStandardMaterial({ name: "kanopiAgiz", color: 0x14161a, roughness: 1, side: T.DoubleSide }))); }
    for (let i = 1; i < hucre; i += 2) { const u = i / hucre * 2 - 1; for (const t of [.10, .36, .64]) alt.push(Object.assign(nok(u, t, false, 0), { sira: t, u })); } for (let i = 0; i <= hucre; i += 2) { const u = i / hucre * 2 - 1; if (Math.abs(u) > .16) arka.push(nok(u, .985, false, 0)); }
    g.userData = { alt, arka, olcek }; return g;
  }
  // Askı ipleri: kanopinin alt noktalarından iki kolon (aski) noktasına inen ince çizgiler
  function ipCiz(sayi) {
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(sayi * 6), 3));
    return new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0x3b3f40, transparent: true, opacity: .75 }));
  }
  function ipYaz(ip, ciftler) {
    const a = ip.geometry.attributes.position; let i = 0;
    for (const [p, q] of ciftler) { a.setXYZ(i++, p.x, p.y, p.z); a.setXYZ(i++, q.x, q.y, q.z); }
    a.needsUpdate = true; ip.geometry.setDrawRange(0, i); ip.geometry.computeBoundingSphere();
  }
  let parasutK = null; const parasut = { poz: (...a) => (parasutK ||= parasutYap()).poz(...a) };      // kanat ilk uçuşta kurulur
  function parasutYap() {
    const g = new T.Group(), kanopi = kanopiYap(1.04), { alt, arka } = kanopi.userData, kolon = O.V.ek(new T.MeshStandardMaterial({ name: "kolonSerit", color: 0x4b5058, roughness: .82 }), "kolonSerit", { vb: "varying vec3 vKs;", va: "vKs = position * vec3( 1., length( modelMatrix[ 1 ].xyz ), 1. );", fb: "varying vec3 vKs;", boya: "{ vec2 u = vKs.xy / vec2( .0014, .0022 ); float w = fwidth( u.y ), k = 1. - smoothstep( .3, 1., w ), a = abs( fract( u.y * .5 + step( .5, fract( u.x * .5 ) ) * .5 ) - .5 ); diffuseColor.rgb *= mix( .8, .45 + 1.1 * a, k ); float d = abs( abs( vKs.x ) - .0042 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .62, .20, .03 ), smoothstep( .0009, .0004, d ) * step( .35, fract( vKs.y / .0052 ) ) ); }" }), celik = new T.MeshStandardMaterial({ name: "maylon", color: 0xaeb4b8, roughness: .26, metalness: 1 }), kol = mat(0xb8351f, .55), mak = mat(0x15171a, .5);
    // İpler kademeli: kanatta çok nokta, aşağıda birleşen düğümler, kolon ucundaki halkalar
    const dug = []; for (const y of [-1, 1]) for (const [k, t] of [.10, .36, .64].entries()) { const L = alt.filter(p => p.sira === t && (p.u < 0) === (y < 0)).sort((a, b) => a.u - b.u); for (let i = 0; i < L.length; i += 3) dug.push({ y, k, L: L.slice(i, i + 3), p: new T.Vector3() }); }
    const RENK = [[.62, .06, .04], [.60, .42, .05], [.05, .20, .50]], sayi = dug.reduce((t, d) => t + d.L.length + 1, 0), ip = ipCiz(sayi + arka.length + 6), C = new Float32Array((sayi + arka.length + 6) * 6); ip.material = new T.LineBasicMaterial({ name: "askiIp", vertexColors: true, transparent: true, opacity: .85 }); ip.geometry.setAttribute("color", new T.BufferAttribute(C, 3)); ip.frustumCulled = false;
    { let i = 0; const yz = c => { for (let j = 0; j < 2; j++) C.set(c, (i * 2 + j) * 3); i++; }; for (const d of dug) { for (const _ of d.L) yz(RENK[d.k]); yz(RENK[d.k]); } for (; i < C.length / 6;) yz([.55, .53, .48]); }
    const serit = [-1, 1].map(() => [0, 1, 2].map(() => { const m = new T.Mesh(new T.BoxGeometry(.0135, 1, .0026), kolon); m.frustumCulled = false; g.add(m); return m; })), hal = [-1, 1].map(() => [0, 1, 2].map(() => { const m = new T.Mesh(new T.TorusGeometry(.0085, .0022, 8, 18), celik); g.add(m); return m; })), makara = [-1, 1].map(() => { const m = new T.Mesh(new T.CylinderGeometry(.010, .010, .009, 18).rotateX(Math.PI / 2), mak); g.add(m); return m; });
    const fren = [-1, 1].map(() => { const f = new T.Group(), a = new T.Mesh(new T.CapsuleGeometry(.0115, .080, 6, 16).rotateZ(Math.PI / 2), kol), b = new T.Mesh(new T.TorusGeometry(.036, .0055, 8, 28, Math.PI), kolon); b.position.y = .004; f.add(a, b); g.add(f); return f; }); g.add(kanopi, ip);
    const TAB = [-1, 1].map(y => new T.Vector3(y * .300, -.66, -.30)), UC = [-1, 1].map(() => [0, 1, 2].map(() => new T.Vector3())), h = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), top = new T.Vector3();
    function poz(frenDurum, egim, t) {
      const sal = Math.sin(t * 1.3) * .010, fr = Math.max(0, frenDurum), da = Math.max(0, -frenDurum); kanopi.position.set(egim * .06, .640 + sal, -1.20 + fr * .05 - da * .07); kanopi.rotation.set(-.10 + fr * .07 - da * .06, 0, -egim * .13 + Math.sin(t * .9) * .010); kanopi.updateMatrix();
      const cift = []; for (let j = 0; j < 2; j++) { const y = j * 2 - 1; for (let k = 0; k < 3; k++) { const u = UC[j][k].set(y * (.262 - k * .006) + egim * .02, .010 - k * .014 - (k === 0 ? da * .030 : 0) + sal * .4 - y * egim * .012, -.470 + k * .030), m = serit[j][k]; uzat(m, TAB[j], u); hal[j][k].position.copy(u); hal[j][k].rotation.set(0, .5 * y, 0); } makara[j].position.set(y * .252 + egim * .02, -.040 + sal * .4, -.405); }
      for (const d of dug) { const u = UC[d.y < 0 ? 0 : 1][d.k]; d.p.set(0, 0, 0); for (const q of d.L) d.p.add(a.copy(q).applyMatrix4(kanopi.matrix)); d.p.multiplyScalar(1 / d.L.length); d.p.lerp(u, .30); for (const q of d.L) cift.push([q.clone().applyMatrix4(kanopi.matrix), d.p]); cift.push([d.p, u]); }
      const p = []; for (let j = 0; j < 2; j++) {
        const yn = j ? 1 : -1; h.set(yn * .238, -.158 - fr * .125 + da * .050 - yn * egim * .075 + sal, -.450 + fr * .02); const don = [.70 - fr * .35, yn * .20, -yn * .16]; p.push(elTut(h, don, yn)); const f = fren[j]; f.position.copy(h); f.rotation.set(-.25, yn * .20, -yn * .10);
        b.set(h.x, h.y + .038, h.z - .006); cift.push([b.clone(), makara[j].position]); top.set(0, 0, 0); const L = arka.filter(q => (q.x < 0) === (yn < 0)); for (const q of L) top.add(a.copy(q).applyMatrix4(kanopi.matrix)); top.multiplyScalar(1 / L.length).lerp(makara[j].position, .38); const tp = top.clone(); cift.push([makara[j].position, tp]); for (const q of L) cift.push([tp, q.clone().applyMatrix4(kanopi.matrix)]);
      }
      ipYaz(ip, cift); return { tutus: "parasut", nesne: g, poz: p };
    }
    return { nesne: g, poz };
  }
  // ---------------------------------------------------------------------------------------------
  //  Masa hokeyi tokmağı: gerçek yerinde ve gerçek ölçüde. Eldeki tokmak dünyadaki eşiyle üst üste çizilir (tamOlcek), sağ el topuzu üstten kavrar.
  //  poz(tokmak nesnesi, dünya yeri, oyun kamerası, atılış 0..1)
  // ---------------------------------------------------------------------------------------------
  const tokmak = (() => {
    const p = new T.Vector3(), h = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), qe = new T.Quaternion(), TOPUZ = [0, .079, 0], yer = new T.Vector3(), Y1 = new T.Vector3(0, 1, 0), qy = new T.Quaternion();
    function poz(nesne, dunya, kamera, vurus) {
      q.setFromRotationMatrix(kamera.matrixWorldInverse); nesne.position.copy(p.copy(dunya).applyMatrix4(kamera.matrixWorldInverse)); nesne.quaternion.copy(q);
      h.fromArray(TOPUZ).applyQuaternion(q).add(p); const yan = Math.max(-1, Math.min(1, p.x * 1.6));      // bilek dirseğe doğru döner: tokmak soldayken el içe bakar
      const m = kamera.matrixWorld.elements; qy.setFromAxisAngle(Y1, Math.atan2(m[8], m[10])).premultiply(q);      // oyuncu masanın hangi ucundaysa oraya döner
      e.set(-.30 + vurus * .10, .20 - yan * .45, -.10 - yan * .10); qe.setFromEuler(e).premultiply(qy); e.setFromQuaternion(qe);
      yer.set(0, -.026, -.082).applyQuaternion(qe); return { tutus: "hokey", tamOlcek: true, nesne, poz: [{ gizle: true }, { konum: [h.x - yer.x, h.y - yer.y, h.z - yer.z], donus: [e.x, e.y, e.z] }] };
    }
    return { poz };
  })();

  // ---------------------------------------------------------------------------------------------
  //  Tırmanış halatı (Ağla Salınış): iki el halatta, halat yukarıdaki kancaya gider, ucu aşağı sarkar.
  //  h: kancanın kamera uzayındaki yeri; uz: halatın kancaya ulaşma payı (0..1); hiz: savrulma
  // ---------------------------------------------------------------------------------------------
  const halat = (() => {
    const g = new T.Group(); let P = null; const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), d = new T.Vector3(), k = new T.Vector3();
    const kur = () => { const m = O.V.ek(new T.MeshStandardMaterial({ name: "tirmanisHalati", color: 0xffffff, roughness: .84 }), "tirmanisHalati", { vb: "varying vec2 vHt;", va: "vHt = vec2( atan( position.z, position.x ) / 6.2832, ( position.y + .5 ) * length( modelMatrix[ 1 ].xyz ) );", fb: "varying vec2 vHt;",
      boya: "{ vec2 u = vec2( vHt.x * 10., vHt.y / .0135 ); float p = u.x + u.y, q = u.x - u.y, a = abs( fract( p ) - .5 ), b = abs( fract( q ) - .5 ), ust = step( b, a ), w = fwidth( u.y ), yk = 1. - smoothstep( .35, 1.1, w ); vec3 c1 = vec3( .50, .055, .028 ), c2 = vec3( .040, .040, .046 ), iz = vec3( .62, .52, .30 ); vec3 c = mix( c1, c2, ust * step( .5, fract( floor( q ) * .5 ) ) ); if ( mod( floor( p ), 10. ) < 1. ) c = mix( c, iz, ust ); float ck = smoothstep( .5, .30, ust > .5 ? b : a ); c *= mix( 1., .45 + .65 * ck, yk ); diffuseColor.rgb = c * ( .8 + .3 * fract( sin( dot( floor( vec2( p, q ) ), vec2( 12.9, 78.2 ) ) ) * 43758.5 ) * yk ); }" }); P = [0, 1, 2, 3].map(() => { const x = new T.Mesh(new T.CylinderGeometry(.0085, .0085, 1, 16, 1), m); g.add(x); return x; }); };
    function poz(h, uz, t, hiz = 0) {
      if (!P) kur(); const L = Math.max(.3, h.length()); d.copy(h).multiplyScalar(1 / L); const te = Math.atan2(d.z, Math.max(.15, d.y)), th = Math.max(-.62, Math.min(.42, te)), yan = Math.max(-.35, Math.min(.35, d.x)), tit = Math.sin(t * 9) * .0022 * Math.min(1, hiz / 12);
      k.set(yan, Math.cos(th), Math.sin(th)).normalize(); a.set(.030 + yan * .05, -.205 + Math.sin(t * 2.3) * .004 + tit, -.47); b.copy(a).addScaledVector(k, .180); c.copy(b).addScaledVector(k, .055);
      uzat(P[0], a.clone().addScaledVector(k, -.05), c); k.copy(h).sub(c); uzat(P[1], c, k.multiplyScalar(Math.max(.02, uz)).add(c)); const s = Math.sin(t * 2.1) * .05, u = a.clone().addScaledVector(d, -.045), w = new T.Vector3(a.x + .03 + s * .5, a.y - .28, a.z + .07 + s * .2); uzat(P[2], u, w); uzat(P[3], w, new T.Vector3(w.x + .02 + s, w.y - .55, w.z + .10 + s * .6));
      const don = y => [th * .82 + .10, y > 0 ? -.34 : .30, -y * 1.40 - yan]; return { tutus: "salin", nesne: g, poz: [elTut(b, don(-1), -1), elTut(a, don(1), 1)] };
    }
    return { nesne: g, poz };
  })();

  return { halat, elTut, kurek, kayak, parasut, tokmak, kanopiYap };
}
