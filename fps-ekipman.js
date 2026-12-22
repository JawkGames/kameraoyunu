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
  const KANOPI_RENK = [0xb8452f, 0xd8d1c1, 0xb8452f, 0x2c3338];
  function kanopiYap(olcek = 1, hucre = 19) {
    const g = new T.Group(), kumas = mat(0xffffff, .82, 0, { vertexColors: true, side: T.DoubleSide });
    const P = [], N = [], C = [], I = [], renk = new T.Color(), alt = [], arka = [];
    const ACI = 2.05, R = olcek;
    for (let k = 0; k < hucre; k++) {
      const u = k / (hucre - 1) - .5, a = u * ACI, uc = 1 - .38 * (2 * u) ** 2;
      const kutu = new T.BoxGeometry(R * ACI / (hucre - 1) * 1.01, R * .055 * uc, R * .44 * uc);
      kutu.rotateZ(-a); kutu.translate(R * Math.sin(a), R * (Math.cos(a) - 1), 0);
      renk.setHex(KANOPI_RENK[k % KANOPI_RENK.length]).multiplyScalar(.9 + .1 * Math.cos(k * 2.3));
      const pa = kutu.attributes.position, na = kutu.attributes.normal, of = P.length / 3;
      for (let i = 0; i < pa.count; i++) { P.push(pa.getX(i), pa.getY(i), pa.getZ(i)); N.push(na.getX(i), na.getY(i), na.getZ(i)); C.push(renk.r, renk.g, renk.b); }
      for (let i = 0; i < kutu.index.count; i++) I.push(kutu.index.getX(i) + of);
      const ax = R * Math.sin(a) * .985, ay = R * (Math.cos(a) - 1) - R * .03 * uc;
      if (k % 2 === 0) alt.push(new T.Vector3(ax, ay, -R * .14 * uc), new T.Vector3(ax, ay, R * .06 * uc));
      if (k < 4 || k > hucre - 5) arka.push(new T.Vector3(ax, ay, R * .2 * uc));
      kutu.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(P, 3)); geo.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(C, 3)); geo.setIndex(I);
    const kubbe = new T.Mesh(geo, kumas); kubbe.castShadow = true; g.add(kubbe);
    g.userData = { alt, arka, olcek };
    return g;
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
  const parasut = (() => {
    const g = new T.Group(), kanopi = kanopiYap(1.02), { alt, arka } = kanopi.userData;
    const askiIp = ipCiz(alt.length), frenIp = ipCiz(arka.length), kol = mat(0xb8452f, .7);
    const fren = [silindir(.013, .085, kol, 10), silindir(.013, .085, kol, 10)];
    g.add(kanopi, askiIp, frenIp, ...fren);
    const aski = [new T.Vector3(-.31, -.62, -.2), new T.Vector3(.31, -.62, -.2)], h = new T.Vector3(), tmp = [];
    for (let i = 0; i < alt.length + arka.length; i++) tmp.push(new T.Vector3());
    function poz(frenDurum, egim, t) {
      const sal = Math.sin(t * 1.3) * .012;
      kanopi.position.set(egim * .05, .63 + sal, -1.22); kanopi.rotation.set(-.08, 0, -egim * .12 + Math.sin(t * .9) * .01);
      kanopi.updateMatrix();
      const ciftler = alt.map((p, i) => [tmp[i].copy(p).applyMatrix4(kanopi.matrix), aski[p.x < 0 ? 0 : 1]]);
      ipYaz(askiIp, ciftler);
      const p = [], frenCift = [];
      for (let j = 0; j < 2; j++) {
        const yn = j ? 1 : -1;
        h.set(yn * .25, -.215 + frenDurum * .1 - yn * egim * .07 + sal, -.43 - frenDurum * .03);
        const don = [.92 - frenDurum * .2, yn * .24, -yn * .16];
        p.push(elTut(h, don, yn));
        const f = fren[j]; f.position.copy(h); f.rotation.set(0, 0, Math.PI / 2);
        arka.forEach((q, i) => { if ((q.x < 0) === (yn < 0)) frenCift.push([tmp[alt.length + i].copy(q).applyMatrix4(kanopi.matrix), f.position]); });
      }
      ipYaz(frenIp, frenCift);
      return { tutus: "parasut", nesne: g, poz: p };
    }
    return { nesne: g, poz };
  })();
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
