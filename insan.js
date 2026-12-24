// İSKELETLİ İNSAN: taranmış karakteri (assets/model) hazır hareket dosyası olmadan oynatır. Eller ve ayaklar ters kinematikle hedefe gider,
// gövde / kalça / baş açıları verilir; yürüyüş, koşu ve anahtar kareli hareketler buradan üretilir. Model +z'ye bakar, taban y = 0.
//   const I = O.insan.yap("sovalye", { es: ES.sovalye, boy: 1.86 }); I.poz(P) ; P: { kalca:[x,y,z], kalcaD:[x,y,z], bel, gogus, bas, elL/elR:{p, b, k}, ayakL/ayakR:{p, egim, yon} }
export const ES = {
  // Microsoft Rocketbox insanları (Biped iskeleti): bütün kıyafetler aynı kemik adlarını kullanır
  rb: { kalca: "Bip01.Pelvis$", bel: ["Bip01.Spine$", "Spine1$"], gogus: ["Spine2$"], bas: ["Bip01.Head$"], on: 0,
    kol: y => ({ kopru: `${y}.Clavicle$`, ust: `${y}.UpperArm$`, alt: `${y}.Forearm$`, el: `${y}.Hand$`, kok: [`${y}.Finger1$`, `${y}.Finger2$`, `${y}.Finger3$`, `${y}.Finger4$`] }), bacak: y => ({ ust: `${y}.Thigh$`, alt: `${y}.Calf$`, ayak: `${y}.Foot$`, uc: `${y}.Toe0$` }) },
  // Yarış sürücüsü (tulum + kask): Bip001 iskeleti, adların sonunda sıra numarası var
  yarisci: { kalca: "Bip001_Pelvis", bel: ["Bip001_Spine_", "Spine1"], gogus: ["Spine2"], bas: ["Bip001_Head"], on: 0,
    kol: y => ({ kopru: `${y}_Clavicle`, ust: `${y}_UpperArm`, alt: `${y}_Forearm`, el: `${y}_Hand`, kok: [`${y}_Finger1_`, `${y}_Finger2_`, `${y}_Finger3_`, `${y}_Finger4_`] }), bacak: y => ({ ust: `${y}_Thigh`, alt: `${y}_Calf`, ayak: `${y}_Foot`, uc: `${y}_Toe0` }) },
  sovalye: { tasi: [["handIKL", "^armL_"], ["handIKR", "^armR_"], ["toeL_", "footL_"], ["toeR_", "footR_"]], kalca: "spine0", bel: ["spine_1", "spine_2_"], gogus: ["coreIK", "spine_3", "spine_4"], bas: ["head_0"], on: 0,
    kol: y => ({ kopru: `clavicle${y}_`, ust: `upperarm${y}`, alt: `^arm${y}_`, el: `handIK${y}`, kok: [`pointer2${y}`, `middle2${y}`, `ring2${y}`, `ittle2${y}`] }), bacak: y => ({ ust: `^leg${y}`, alt: `leg2${y}`, ayak: `foot${y}`, uc: `foot${y}_end` }) }
};
export function insanKur(O) {
  const { THREE: T, V } = O, V3 = T.Vector3, Q = T.Quaternion, sm = t => t * t * (3 - 2 * t), kl = (x, a, b) => Math.min(b, Math.max(a, x));
  const e0 = new T.Euler(), m0 = new T.Matrix4(), oy = (a, q = new Q()) => q.setFromEuler(e0.set(a?.[0] || 0, a?.[1] || 0, a?.[2] || 0, "YXZ"));
  const cer = (d, n) => { const z = d.clone().normalize(), x = n.clone().addScaledVector(z, -n.dot(z)); if (x.lengthSq() < 1e-8) x.set(z.y, z.z, -z.x).addScaledVector(z, -(z.y * z.x + z.z * z.y - z.x * z.z)); x.normalize(); return new Q().setFromRotationMatrix(m0.makeBasis(x, z.clone().cross(x), z)); };
  function yap(ad, { es, boy = 1.82, malz, hazir, golge = true, kademeler = false } = {}) {
    const I = { kok: new T.Group(), hazir: false, B: [], olc: null, son: null, el: {} }; I.kok.name = "insan:" + ad;
    I.soz = V.model(ad).then(v => {
      const s = V.iskeletKopya(v.sahne), ic = new T.Group(); ic.add(s); ic.rotation.y = es.on || 0; I.kok.add(ic); const klon = new Map();
      if (!kademeler) s.traverse(n => { if (n.isMesh && (/_L\d$/.test(n.name) || /_L\d$/.test(n.parent?.name || ""))) n.visible = false; });
      s.traverse(n => { if (!n.isMesh) return; n.castShadow = golge; n.receiveShadow = true; n.frustumCulled = false; if (malz) { let k = klon.get(n.material); if (!k) { k = n.material.clone(); k.userData = { ...n.material.userData }; malz(k, n); klon.set(n.material, k); } n.material = k; } });
      const ks = []; s.traverse(n => { if (n.isBone) ks.push(n); }); const bul = r => { const q = new RegExp(r, "i"); return ks.find(b => q.test(b.name)); };
      const u = I.kok.parent; if (u) I.kok.removeFromParent(); const kp = I.kok.position.clone(), kq = I.kok.quaternion.clone(), ko = I.kok.scale.clone(); I.kok.position.set(0, 0, 0); I.kok.quaternion.identity(); I.kok.scale.set(1, 1, 1); I.kok.updateMatrixWorld(true);
      for (const [c, p] of es.tasi || []) { const a = bul(c), b = bul(p); if (a && b) b.attach(a); } I.kok.updateMatrixWorld(true);
      // Boy: iskeletli köşelerden ölçülür
      const kt = new T.Box3(), vv = new V3(); s.traverse(n => { if (!n.isSkinnedMesh) return; const p = n.geometry.attributes.position; n.skeleton.update(); for (let i = 0; i < p.count; i += 7) { n.getVertexPosition(i, vv); kt.expandByPoint(vv.applyMatrix4(n.matrixWorld)); } });
      const k = boy / (kt.max.y - kt.min.y); ic.scale.setScalar(k); ic.position.y = -kt.min.y * k; I.kok.updateMatrixWorld(true); { const h = bul(es.kalca).getWorldPosition(new V3()); ic.position.x -= h.x; ic.position.z -= h.z; I.kok.updateMatrixWorld(true); }
      // Dinlenme durumu
      const sira = []; const gez = (n, ust) => { let j = ust; if (n.isBone) { const p = new V3(), q = new Q(), o = new V3(); n.matrixWorld.decompose(p, q, o); j = sira.length; sira.push({ n, ust, p0: p, q0: q, o: Math.abs(o.x), lp: null, p: p.clone(), q: q.clone(), parca: null }); } for (const c of n.children) gez(c, j); }; gez(ic, -1);
      for (const b of sira) { const a = b.ust < 0 ? null : sira[b.ust]; b.lp = a ? b.p0.clone().sub(a.p0).applyQuaternion(a.q0.clone().invert()) : b.p0.clone(); b.uq = new Q(); if (!a && b.n.parent) b.n.parent.getWorldQuaternion(b.uq); }
      const ix = r => { if (!r) return -1; const q = new RegExp(r, "i"); return sira.findIndex(b => q.test(b.n.name)); }; const P = (r, ad2) => { for (const x of [].concat(r)) { const i = ix(x); if (i >= 0) sira[i].parca = ad2; } };
      P(es.kalca, "kalca"); P(es.bel || [], "bel"); P(es.gogus || [], "gogus"); P(es.bas || [], "bas"); I.k = { kalca: ix(es.kalca), bas: ix(es.bas?.[0]) };
      for (const y of ["L", "R"]) {
        const c = es.kol(y), d = es.bacak(y), K = { ust: ix(c.ust), alt: ix(c.alt), el: ix(c.el) }, Bk = { ust: ix(d.ust), alt: ix(d.alt), ayak: ix(d.ayak) }, yn = y === "R" ? 1 : -1;
        const S = sira[K.ust].p0, E = sira[K.alt].p0, W = sira[K.el].p0; K.L1 = S.distanceTo(E); K.L2 = E.distanceTo(W); const n1 = new V3().subVectors(E, S).cross(new V3().subVectors(W, E)); K.n = n1.length() > .012 ? n1.normalize() : new V3(0, 0, -1).cross(new V3().subVectors(W, S)).normalize().multiplyScalar(-1); K.r1 = cer(new V3().subVectors(E, S), K.n).invert(); K.r2 = cer(new V3().subVectors(W, E), K.n).invert();
        const r = c.kok.map(x => sira[ix(x)]?.p0).filter(Boolean), ort = r.reduce((a, b) => a.add(b), new V3()).multiplyScalar(1 / r.length), z = W.clone().sub(ort).normalize(), x = r[0].clone().sub(r[r.length - 1]).multiplyScalar(-yn); x.addScaledVector(z, -x.dot(z)).normalize(); K.can = new Q().setFromRotationMatrix(m0.makeBasis(x, z.clone().cross(x), z)); K.elBoy = ort.distanceTo(W); K.canD = sira[K.el].q0.clone().invert().multiply(K.can);
        const H = sira[Bk.ust].p0, D = sira[Bk.alt].p0, A = sira[Bk.ayak].p0; Bk.L1 = H.distanceTo(D); Bk.L2 = D.distanceTo(A); Bk.n = new V3(1, 0, 0); Bk.r1 = cer(new V3().subVectors(D, H), Bk.n).invert(); Bk.r2 = cer(new V3().subVectors(A, D), Bk.n).invert(); Bk.a0 = A.clone(); I["kol" + y] = K; I["bac" + y] = Bk; for (const [j, a] of [[K.ust, "x"], [K.alt, "x"], [K.el, "x"], [Bk.ust, "x"], [Bk.alt, "x"], [Bk.ayak, "x"]]) sira[j].parca = a + j; I.el[y] = sira[K.el].n;
      }
      I.sira = sira; I.boyK = sira[I.k.kalca].p0.y; I.kok.position.copy(kp); I.kok.quaternion.copy(kq); I.kok.scale.copy(ko); if (u) u.add(I.kok); I.hazir = true; I.golgeler = klon; if (I.son) I.poz(I.son); hazir?.(I);
    }).catch(e => console.warn(e));
    const D = {}, R = { kalca: new Q(), bel: new Q(), gogus: new Q(), bas: new Q() };
    // Sıradaki kemikleri baştan sona yerleştir; hedef[j]: dünya dönüşü (model uzayı)
    const yay = (a, b, hedef) => { for (let j = a; j < b; j++) { const k = I.sira[j], u = k.ust < 0 ? null : I.sira[k.ust]; if (u) k.p.copy(k.lp).applyQuaternion(u.q).add(u.p); else k.p.copy(k.lp).add(hedef.kay || new V3()); const h = hedef[j]; if (h) k.q.copy(h); else if (u) k.q.copy(u.q).multiply(k.yq || (k.yq = u.q0.clone().invert().multiply(k.q0))); else k.q.copy(k.q0); } };
    I.poz = Pz => {
      I.son = Pz; if (!I.hazir) return; const S = I.sira, h = {}; const kD = oy(Pz.kalcaD, R.kalca), bD = R.bel.copy(kD).multiply(oy(Pz.bel)), gD = R.gogus.copy(bD).multiply(oy(Pz.gogus)), sD = R.bas.copy(gD).multiply(oy(Pz.bas));
      for (let j = 0; j < S.length; j++) { const p = S[j].parca; if (p && R[p]) h[j] = R[p].clone().multiply(S[j].q0); }
      // Kök kemikler: kalça kayması bütün gövdeyi taşır
      const kay = new V3(...(Pz.kalca || [0, 0, 0])); h.kay = null; const kj = I.k.kalca; for (let j = 0; j < S.length; j++) if (S[j].ust < 0) S[j].kok = 1; const yayK = () => { for (let j = 0; j < S.length; j++) { const k = S[j], u = k.ust < 0 ? null : S[k.ust]; if (u) k.p.copy(k.lp).applyQuaternion(u.q).add(u.p); else k.p.copy(k.p0); if (j === kj) k.p.copy(k.p0).add(kay); const d = h[j]; if (d) k.q.copy(d); else if (u) k.q.copy(u.q).multiply(k.yq || (k.yq = u.q0.clone().invert().multiply(k.q0))); else k.q.copy(k.q0); } }; yayK();
      for (const y of ["L", "R"]) {
        const b = I["bac" + y], a = Pz["ayak" + y], yn = y === "R" ? -1 : 1; { const H = S[b.ust].p.clone(), A = a?.p ? new V3(...a.p) : b.a0.clone(), d = A.clone().sub(H); let L = d.length(); const en = (b.L1 + b.L2) * .998; if (L > en) { A.copy(H).addScaledVector(d, en / L); L = en; } d.normalize(); const x = (b.L1 * b.L1 - b.L2 * b.L2 + L * L) / (2 * L), hh = Math.sqrt(Math.max(0, b.L1 * b.L1 - x * x)), po = new V3(yn * (a?.ac ?? .10), .12, 1).applyQuaternion(kD); po.addScaledVector(d, -po.dot(d)).normalize(); const D0 = H.clone().addScaledVector(d, x).addScaledVector(po, hh), n = po.clone().cross(d).normalize(); if (n.dot(new V3(1, 0, 0).applyQuaternion(kD)) < 0) n.negate();
          h[b.ust] = cer(D0.clone().sub(H), n).multiply(b.r1).multiply(S[b.ust].q0); h[b.alt] = cer(A.clone().sub(D0), n).multiply(b.r2).multiply(S[b.alt].q0); h[b.ayak] = oy([a?.egim || 0, a?.yon || 0, 0]).multiply(S[b.ayak].q0); }
        const c = I["kol" + y], e = Pz["el" + y]; if (e?.p) { const s0 = S[c.ust].p.clone(), W = new V3(...e.p); if (e.uzay === "gogus") W.applyQuaternion(gD).add(S[I.k.kalca].p); const d = W.clone().sub(s0); let L = d.length(); const en = (c.L1 + c.L2) * .995; if (L > en) { W.copy(s0).addScaledVector(d, en / L); L = en; } L = Math.max(L, Math.abs(c.L1 - c.L2) + .02); d.normalize(); const x = (c.L1 * c.L1 - c.L2 * c.L2 + L * L) / (2 * L), hh = Math.sqrt(Math.max(0, c.L1 * c.L1 - x * x)), po = new V3(...(e.dirsek || [yn * .7, -.8, -.55])).applyQuaternion(gD); po.addScaledVector(d, -po.dot(d)).normalize(); const E = s0.clone().addScaledVector(d, x).addScaledVector(po, hh), n = E.clone().sub(s0).cross(W.clone().sub(E)); if (n.lengthSq() < 1e-7) n.copy(po).cross(d).negate(); n.normalize();
          h[c.ust] = cer(E.clone().sub(s0), n).multiply(c.r1).multiply(S[c.ust].q0); const alt = cer(W.clone().sub(E), n).multiply(c.r2); h[c.alt] = alt.clone().multiply(S[c.alt].q0);
          if (e.b) { const X = new V3(...e.b).normalize().multiplyScalar(y === "R" ? -1 : 1), Z = new V3(...(e.k || [0, -.3, 1])).negate(); Z.addScaledVector(X, -Z.dot(X)).normalize(); const C = new Q().setFromRotationMatrix(m0.makeBasis(X, Z.clone().cross(X), Z)); h[c.el] = C.multiply(c.canD.clone().invert()); } else h[c.el] = alt.multiply(S[c.el].q0); }
      }
      yayK(); for (let j = 0; j < S.length; j++) { const k = S[j], u = k.ust < 0 ? null : S[k.ust]; k.n.quaternion.copy(u ? u.q : k.uq).invert().multiply(k.q); if (j === kj) { const pr = k.n.parent; if (!k.tm) { k.tm = new T.Matrix4(); const t = pr.matrixWorld.clone(); k.tm.copy(I.kok.matrixWorld).invert().multiply(t).invert(); } k.n.position.copy(k.p).applyMatrix4(k.tm); } }
    };
    // Parmakları yumruk yapar: el kemiğinin altındaki (başparmak dışı) her boğum avuç eksenince bükülür
    I.yumruk = (aci = 1.25) => { const S = I.sira, ax = new V3(), dq = new Q(); for (const y of ["L", "R"]) { const c = I["kol" + y]; ax.set(1, 0, 0).applyQuaternion(c.can); for (let j = c.el + 1; j < S.length; j++) { let a = S[j].ust, ic = false; while (a >= 0) { if (a === c.el) { ic = true; break; } a = S[a].ust; } if (!ic) continue; const bas = /thumb|Finger0/i.test(S[j].n.name), k = S[j]; dq.setFromAxisAngle(ax, (bas ? .35 : aci)); k.yq = S[k.ust].q0.clone().invert().multiply(dq).multiply(k.q0); } } if (I.son) I.poz(I.son); };
    // Avuca nesne: kabza eksenli model (+y namlu / sap yönü, z balçak) eldeki tutuş noktasına bağlanır
    I.tuttur = (y, nesne, { tut = [0, 0, 0], ters = 1, don = 0 } = {}) => { const kur = () => { const c = I["kol" + y], yn = y === "R" ? 1 : -1, b = I.el[y], g = new T.Group(), o = I.sira[c.el].o, ol = c.elBoy / .100; g.quaternion.copy(c.canD); g.scale.setScalar(1 / o); const uf = new V3(-.006 * yn, -.036, -.092).multiplyScalar(ol / o).applyQuaternion(c.canD); g.position.copy(uf); const ig = new T.Group(); ig.rotation.set(0, 0, yn * Math.PI / 2 * ters); ig.rotateY(don); nesne.position.set(...tut); ig.add(nesne); g.add(ig); b.add(g); }; if (I.hazir) kur(); else { const e = I.hazirT || []; e.push(kur); I.hazirT = e; const bek = () => I.hazir ? kur() : setTimeout(bek, 30); bek(); } return nesne; };
    return I;
  }
  // ---- Donmuş insan: verilen duruşta sabit ağ → V.sanal(yeni) (kalabalık: V.sacilim(yeni, n) ile tek çizimde, uzaklık kademeli) ----
  function heykel(yeni, ad, P, { es = ES.rb, boy = 1.76 } = {}) {
    return V.sanal(yeni, (async () => {
      const I = yap(ad, { es, boy, kademeler: true }); await I.soz; I.poz(P); I.kok.updateMatrixWorld(true); const s = new T.Group(), b = new T.Matrix4(), m = new T.Matrix4(), v = new V3(), k4 = new T.Vector4(), w4 = new T.Vector4(), e = new Float32Array(16); let j = 0;
      I.kok.traverse(n => {
        if (!n.isSkinnedMesh) return; n.skeleton.update(); const g = n.geometry, A = g.attributes, N = A.position.count, B = n.skeleton.boneMatrices, po = new Float32Array(N * 3), no = new Float32Array(N * 3), uv = new Float32Array(N * 2);
        for (let i = 0; i < N; i++) { k4.fromBufferAttribute(A.skinIndex, i); w4.fromBufferAttribute(A.skinWeight, i); e.fill(0); const top = w4.x + w4.y + w4.z + w4.w || 1; for (let q = 0; q < 4; q++) { const w = w4.getComponent(q) / top; if (w <= 0) continue; const o = k4.getComponent(q) * 16; for (let r = 0; r < 16; r++) e[r] += B[o + r] * w; } m.fromArray(e).multiply(n.bindMatrix); v.fromBufferAttribute(A.position, i).applyMatrix4(m).toArray(po, i * 3); v.fromBufferAttribute(A.normal, i).transformDirection(m).toArray(no, i * 3); uv[i * 2] = A.uv.getX(i); uv[i * 2 + 1] = A.uv.getY(i); }
        const y = new T.BufferGeometry(); y.setAttribute("position", new T.BufferAttribute(po, 3)); y.setAttribute("normal", new T.BufferAttribute(no, 3)); y.setAttribute("uv", new T.BufferAttribute(uv, 2)); y.setIndex(g.index); const L = (n.name.match(/_L(\d)$/) || n.parent?.name.match(/_L(\d)$/) || [])[1], q = new T.Mesh(y, n.material); q.name = "h" + j++ + (L ? "_L" + L : ""); q.castShadow = q.receiveShadow = true; s.add(q);
      }); return s;
    })());
  }
  // ---- Yürüyüş / koşu: faz 0..1 (sol ayak basar = 0). hiz m/sn, bacak boyu ~1 m. P'nin ayak, kalça ve gövde alanlarını doldurur
  function adim(P, faz, hiz, { gen = .11, agir = 0, ayakY = .09 } = {}) {
    const kos = kl((hiz - 1.7) / 1.6, 0, 1), dur = .62 - .24 * kos, T0 = 1.12 - .40 * kos, S = hiz * dur * T0, kal = .07 + .17 * kos; const f = ((faz % 1) + 1) % 1;
    for (const [y, o, s] of [["L", 0, 1], ["R", .5, -1]]) { const t = (f + o) % 1; let z, yk, eg; if (t < dur) { const u = t / dur; z = S * (.5 - u); yk = ayakY + Math.max(0, u - .62) * .20; eg = u < .14 ? -.30 * (1 - u / .14) : u > .58 ? (u - .58) / .42 * .75 : 0; } else { const u = (t - dur) / (1 - dur), e = sm(u); z = -S * .5 + S * e; yk = ayakY + .076 * (1 - u) + Math.sin(u * Math.PI) * kal; eg = .75 * (1 - u) * (1 + kos * .5) - .30 * u * u; } P["ayak" + y] = { p: [s * gen * (1 - .3 * kos), yk, z], egim: eg, yon: s * .08 }; }
    const iki = f * 4 * Math.PI, tek = f * 2 * Math.PI; P.kalca = [Math.sin(tek + .5) * .022 * (1 - kos * .4), -.028 - .030 * kos - agir * .02 + Math.cos(iki + .6) * (.018 + .024 * kos) * -1, 0]; P.kalcaD = [.05 + .12 * kos, Math.sin(tek) * (.10 + .08 * kos), Math.cos(tek) * .035]; P.bel = [.02, -Math.sin(tek) * .10, 0]; P.gogus = [.03 + .05 * kos, -Math.sin(tek) * (.10 + .10 * kos), 0]; P.bas = [-.10 - .14 * kos, Math.sin(tek) * .10, 0]; return { T: T0, S, tek, kos };
  }
  // Anahtar kareler: [[t, {alan: değer}], ...] → t anındaki ara değer (yumuşak)
  function kare(L, t) { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, A] = L[i], [b, B] = L[i + 1], u = kl((t - a) / Math.max(1e-6, b - a), 0, 1), e = B.dog ? u : sm(u), o = {}; for (const k in A) if (Array.isArray(A[k])) o[k] = A[k].map((x, j) => x + ((B[k] || A[k])[j] - x) * e); else if (typeof A[k] === "number") o[k] = A[k] + ((B[k] ?? A[k]) - A[k]) * e; return o; }
  const karis = (P, A, k) => { for (const n in A) if (Array.isArray(A[n])) P[n] = (P[n] || [0, 0, 0]).map((x, i) => x + (A[n][i] - x) * k); return P; };
  return { yap, heykel, adim, kare, karis, ES };
}
