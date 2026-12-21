// ORMAN (Dinozordan Kaç, 1 ve 2 kişilik): kendini tekrarlayan 128 m'lik orman dilimi (arazi, ağaç, eğrelti, kaya), gerçek boyda engeller, T-Rex.
// Dünya oyuncuya doğru akar: tek grup z'de kayar ve T'de sarılır; nesneler tek tek taşınmaz.
export function ormanKur(O) {
  const { THREE, V, B, sahne, sinirla } = O, T = 128, { gurP, smooth } = B;
  const ORT = { grup: new THREE.Group(), kay: 0, yol: 0, set: {} }; ORT.grup.name = "orman"; ORT.grup.visible = false; sahne.add(ORT.grup);
  // Yükseklik: patika düz, kenarda set, dışarı doğru tepeler. Aynı formül çim gölgelendiricisinde de var (YUK).
  const yuk = (x, z, en) => { const a = Math.abs(x), k = smooth(en, en + 1.5, a), b = smooth(en + 1, en + 30, a); return k * (.05 + .34 * gurP(x * .25 + 5, z * .25, 32) + .12 * gurP(x + 3, z, 128)) + b * b * (.8 + 6 * gurP(x * .0625 + 9, z * .0625, 8)) - (1 - k) * .03; };
  const YUK = en => `float a = abs( p.x ), k = smoothstep( ${en.toFixed(2)}, ${(en + 1.5).toFixed(2)}, a ), b = smoothstep( ${(en + 1).toFixed(2)}, ${(en + 30).toFixed(2)}, a ); return k * ( .05 + .34 * gTp( vec2( p.x * .25 + 5., p.y * .25 ), 32. ) + .12 * gTp( vec2( p.x + 3., p.y ), 128. ) ) + b * b * ( .8 + 6. * gTp( vec2( p.x * .0625 + 9., p.y * .0625 ), 8. ) ) - ( 1. - k ) * .03`;

  function setYap(n) {      // n: şerit sayısı (3 ya da 5)
    const en = n + .35, g = new THREE.Group(), S = { g, en, sac: [], mal: [] }, r = B.rasgele(n * 101 + 7);
    // Arazi: patika çakıllı nemli toprak, dışı yaprak örtüsü; ara geçiş gürültülü
    const zm = V.pbr("ormanZemin", { esle: "zemin", karistir: true, islak: .22, puruz: 1, normal: 1.25, renk: 0xb9bba6, ikinci: { ad: "patika", maske: "yol", oran: en - .15 } }); S.mal.push(zm);
    const xs = [...new Set([...B.aralik(-en - 6, en + 6, 44).map(v => +v.toFixed(3)), ...[8, 10, 12.5, 15.5, 19, 23, 28, 34, 41, 49, 58].flatMap(v => [en + v, -en - v])])].sort((a, b) => a - b), zs = B.aralik(-T, 0, 160);
    const geo = B.yuzeyGeo(xs, zs, (x, z) => yuk(x, z, en)); for (let k = -1; k < 2; k++) { const a = new THREE.Mesh(geo, zm); a.position.z = -k * T; a.receiveShadow = true; a.name = "arazi"; g.add(a); }
    // Bitki ve kaya dağılımı: dilim başına bir kez, üç dilime kopyalanır
    const koy = (ad, L, a = {}) => { const s = (a.agac ? B.agaclar : V.sacilim)(ad, L.length * 3, a); let i = 0; for (let k = -1; k < 2; k++) for (const q of L) s.koy(i++, q[0], q[1], q[2] - k * T, q[3], q[4], q[5] || 0, q[6] || 0); g.add(s.g); S.sac.push(s); return s; };
    const liste = {}, ekle = (ad, x, z, o, a = {}) => (liste[ad] || (liste[ad] = [])).push([x, yuk(x, z, en) - (a.gom || 0), z, r() * 6.283, o, a.rx || 0, a.rz || 0]);
    const AG = ["cam1", "cam2", "cam3", "cam1", "ladin1", "mese1", "disbudak", "cam3", "kavak", "mese2"], sec = l => l[Math.floor(r() * l.length)];
    for (const y of [-1, 1]) {
      for (const [a, b, dz, ts] of [[2.3, 5.5, 9, 0], [5.5, 10, 7, 0], [10, 17, 6, 1], [17, 27, 5.5, 1], [27, 40, 5.5, 1], [40, 54, 6, 1]]) for (let z = 0; z < T; z += dz) { const x = y * (en + a + r() * (b - a)); ekle(ts && r() < .3 ? "ladin1" : sec(AG), x, -(z + r() * dz * .8), .78 + r() * .5, { gom: .12 }); }
      for (let z = 0; z < T; z += 2.1) { const d = Math.pow(r(), 1.5) * 13; ekle("egrelti:" + sec(["a", "b", "b", "c", "d"]), y * (en + .5 + d), -(z + r() * 2), 1.0 + r() * 1.3); }
      for (let z = 0; z < T; z += 1.5) ekle("egrelti:" + sec(["b", "c"]), y * (en + 1.2 + r() * 7), -(z + r() * 1.5), .9 + r() * 1.2);
      for (let z = 0; z < T; z += 7) ekle(sec(["cali1", "cali2", "fidan", "cali1"]), y * (en + 2 + r() * 12), -(z + r() * 6), .7 + r() * .7, { gom: .05 });
      for (let z = 0; z < T; z += 4.6) { const uz = r() < .45; ekle((r() < .5 ? "kayalar1:r" + (1 + Math.floor(r() * 6)) : "kayalar2:r" + (7 + Math.floor(r() * 7))), y * (en + (uz ? 5 + r() * 12 : .75 + r() * 1.6)), -(z + r() * 4), uz ? .8 + r() * 1.3 : .28 + r() * .42, { gom: uz ? .15 : .06 }); }
      for (let z = 0; z < T; z += 11) ekle("dal:" + sec(["a", "b"]), y * (en - .2 + r() * 4), -(z + r() * 10), .9 + r() * .8, { gom: .01 });
      for (let z = 10; z < T; z += 32) ekle("kutuk", y * (en + 4 + r() * 7), -(z + r() * 20), .8 + r() * .5, { gom: .12 });
      for (let z = 4; z < T; z += 26) ekle(sec(["kutukIp", "kutukIp2"]), y * (en + 1.6 + r() * 5), -(z + r() * 18), .7 + r() * .6, { gom: .04 });
      for (let z = 20; z < T; z += 40) ekle("kokler", y * (en + 3 + r() * 6), -(z + r() * 20), .8 + r() * .4, { gom: .15 });
      for (let z = 0; z < T; z += 3.4) ekle("yabanOt:" + sec(["a", "b", "c"]), y * (en - .7 + r() * 1.5), -(z + r() * 3), 1.6 + r() * 1.6);
    }
    for (const ad in liste) { const L = liste[ad], agac = !!B.AGAC[ad]; koy(ad, L, agac ? { agac: 1, uzak: ad === "cali1" || ad === "cali2" || ad === "fidan" ? [10, 26, 90] : [16, 42, 170] } : ad[0] === "e" || ad[0] === "y" ? { uzak: [8, 20, 46], golge: ad[0] === "e", golgeKat: 1 } : { uzak: [9, 26, 90] }); }
    // Çim: patika kenarı ve ağaç altları
    S.cim = B.cimAlani({ n: 9000, S: 32, boy: .30, y0: -.02, yuk: "_y( p )", maske: `( smoothstep( ${(en - .75).toFixed(2)}, ${(en + .7).toFixed(2)}, abs( p.x ) + ( gT( p * .7 ) - .5 ) * 1.3 ) * ( .35 + .9 * smoothstep( .30, .62, gTp( vec2( p.x * .5 + 11., p.y * .5 ), 64. ) ) ) )`, ek: `float _y( vec2 p ){ ${YUK(en)}; }`, renk: [[.035, .055, .014], [.16, .225, .055]], kuru: [.30, .25, .11], kuruPay: .22 });
    ORT.grup.parent.add(S.cim); S.cim.visible = false; ORT.grup.add(g); g.visible = false; return S;
  }
  function goster(b, n = 3) { ORT.grup.visible = b; for (const k in ORT.set) { ORT.set[k].g.visible = false; ORT.set[k].cim.visible = false; } ORT.ac = null; if (!b) return; const s = ORT.set[n] || (ORT.set[n] = setYap(n)); s.g.visible = s.cim.visible = true; ORT.ac = s; }
  function kaydir(adim) { if (!ORT.ac) return; ORT.kay = (ORT.kay + adim) % T; ORT.yol = (ORT.yol + adim) % 6144; ORT.grup.position.z = ORT.kay; ORT.ac.cim.userData.u.uKay.value.y = -ORT.kay; for (const m of ORT.ac.mal) m.userData.kay.y = -ORT.yol; }

  // ---- Engeller (gerçek boy; çarpışma ölçüleri oyunda) ----
  const mGovde = () => V.pbr("kabukMese", { vertexColors: true, renk: 0xb4a896, ikinci: { ad: "yosunKalin", maske: "ust", oran: .42 } });
  let mG = null; const gG = {};
  const govde = (ad, a) => { const m = new THREE.Mesh(gG[ad] || (gG[ad] = B.govdeGeo(a)), mG || (mG = mGovde())); m.castShadow = m.receiveShadow = true; return m; };
  const E = {
    // Boydan boya alçak: yola devrilmiş kütük (üstü ~0.8 m)
    kutuk(g, w) { const n = Math.round(w / 3.6), P = w / n; for (let i = 0; i < n; i++) g.add(V.kopya("kutuk", { x: (i - (n - 1) / 2) * P, y: -.05, z: (i % 2 ? .10 : -.08), ry: (i % 2 ? Math.PI : 0) + (i % 2 ? .05 : -.04), olcek: P / 3.72, hazir: q => { q.scale.y = q.scale.z = .80; } }));
      for (const [x, z, o, k] of [[-w * .5 + .1, .5, 1.5, "b"], [w * .5 - .2, .45, 1.7, "b"], [w * .12, .62, 1.0, "c"], [-w * .2, -.6, 1.1, "c"]]) g.add(V.kopya("egrelti", { x, z, olcek: o, ry: x * 3, tek: k })); g.add(V.kopya("kayalar2", { x: -w * .44, y: -.1, z: .42, olcek: .42, ry: 1, tek: "r12" }), V.kopya("kayalar2", { x: w * .46, y: -.08, z: -.3, olcek: .4, ry: 2.4, tek: "r8" })); },
    // Boydan boya alçak: yosunlu kaya sırası
    tasDuvar(g, w) { const R = ["r12", "r9", "r11", "r2", "r10", "r8", "r5", "r7", "r13"], n = Math.round(w / 1.15); for (let i = 0; i < n; i++) { const ad = R[i % R.length], e = (V.MODEL[ad[1] >= 7 || ad.length > 2 ? "kayalar2" : "kayalar1"].parca[ad] || {}).e || [1.5, .7, 1.2], o = Math.min(.82 / e[1], 1.75 / Math.min(e[0], e[2])); g.add(V.kopya(ad.length > 2 || +ad[1] >= 7 ? "kayalar2" : "kayalar1", { x: -w / 2 + (i + .5) * w / n, y: -.08, z: ((i * 37) % 5 - 2) * .07, olcek: o * (.92 + ((i * 53) % 7) * .02), ry: i * 1.9 + (e[2] > e[0] ? Math.PI / 2 : 0), tek: ad })); }
      for (const [x, z, o] of [[-w * .5, .5, 1.6], [w * .48, .4, 1.5], [w * .1, .7, .9]]) g.add(V.kopya("egrelti", { x, z, olcek: o, ry: x * 2, tek: "b" })); },
    // Boydan boya yüksek: iki yandaki kayalara devrilmiş büyük ağaç (altı ~1.45 m)
    kemer(g, w) { const b = w + 3.4, m = govde("kemer" + w, { boy: b, r: .46, r2: .34, egri: .05, tohum: 4, dal: 6, hal: Math.round(b * 9), cev: 26, kirik: .5 }); m.position.y = 1.90; m.rotation.z = .035; g.add(m);
      for (const s of [-1, 1]) { g.add(V.kopya("kayalar1", { x: s * (w / 2 + .55), y: -.12, z: .05, olcek: s < 0 ? .95 : 1.0, ry: s < 0 ? .4 : 2.6, tek: s < 0 ? "r4" : "r1" }), V.kopya("kayalar2", { x: s * (w / 2 + 1.0), y: .1, z: -.7, olcek: .8, ry: s, tek: "r11" }), V.kopya("egrelti", { x: s * (w / 2 + .1), z: .85, olcek: 1.7, ry: s * 2, tek: "b" })); }
      g.add(sarkik(w)); },
    // Şerit kapatanlar (en ~1.6 m)
    sandik(g) { g.add(V.kopya("kasaAskeri", { y: 0, z: 0, olcek: 1.38, ry: .06 }), V.kopya("kasaAskeri", { y: .64, x: .04, z: .02, olcek: 1.30, ry: -.10 }), V.kopya("kasa", { y: 1.25, x: -.12, olcek: 1.55, ry: .22 }), V.kopya("egrelti", { x: .8, z: .42, olcek: 1.2, tek: "c" }), V.kopya("egrelti", { x: -.86, z: .3, olcek: 1.1, ry: 2, tek: "b" })); },
    varil(g) { g.add(V.kopya("varil", { x: -.40, z: .06, olcek: 1.16, ry: .5 }), V.kopya("varil2", { x: .40, z: -.12, olcek: 1.24, ry: 2.2 }), V.kopya("varil2", { x: .02, y: 1.075, z: -.02, olcek: 1.18, ry: 4 }), V.kopya("egrelti", { x: .72, z: .44, olcek: 1.1, tek: "c" })); },
    kaya(g) { g.add(V.kopya("kayaBuyuk", { y: -.12, olcek: 1.34, ry: 1.45, hazir: q => { q.scale.y = 1.72; } }), V.kopya("kayalar2", { x: .72, y: -.06, z: .42, olcek: .55, ry: .8, tek: "r8" }), V.kopya("egrelti", { x: -.72, z: .52, olcek: 1.35, ry: 1, tek: "b" })); },
    sutun(g) { g.add(V.kopya("catlakAgac", { y: -.05, olcek: .98, ry: .4 }), V.kopya("egrelti", { x: .62, z: .5, olcek: 1.25, tek: "b" }), V.kopya("kayalar2", { x: -.7, y: -.05, z: .3, olcek: .45, ry: 2, tek: "r9" })); }
  };
  // Devrik gövdeden sarkan yosun / sarmaşık
  let gS = null; function sarkik(w) { if (!gS) gS = {}; if (!gS[w]) { const P = [], N = [], U = [], C = [], I = [], r = B.rasgele(41); for (let i = 0; i < w * 5; i++) { const x = (r() - .5) * (w + 1.6), z = (r() - .5) * .5, y = 1.86 - Math.abs(z) * .5, h = .35 + r() * r() * .62, e = .22 + r() * .2, a = r() * 3.14, c = Math.cos(a) * e, s = Math.sin(a) * e, o = P.length / 3; P.push(x - c, y, z - s, x + c, y, z + s, x - c * .7, y - h, z - s * .7, x + c * .7, y - h, z + s * .7); for (let k = 0; k < 4; k++) N.push(-s * .5, .4, c * .8); U.push(0, 0, 1, 0, 0, 1, 1, 1); const t = .55 + r() * .45; C.push(t, t, .1, t, t, .1, t * .9, t, 1, t * .9, t, 1); I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); gS[w] = g; }
    const m = new THREE.Mesh(gS[w], B.yaprak("mese")); m.castShadow = m.receiveShadow = true; return m; }
  function engelYap(ad, genis = 1) { const g = new THREE.Group(); g.name = "engel:" + ad; E[ad](g, 7.2 * genis); return g; }

  // ---- T-Rex: taranmış, iskeletli. z'de kök, önü -z ----
  function trexYap() {
    const kok = new THREE.Group(), g = V.kopya("trex", { olcek: 2.55, ry: Math.PI }), oy = V.oynatici(g); kok.add(g); kok.visible = false; sahne.add(kok);
    let faz = 0, adimNo = 0; return { kok, g, oy, isir: 0, kos(hiz = 1) { oy.oy("run", { hiz: hiz, gecis: .2 }); }, kukre() { oy.oy("roar", { bir: true, gecis: .15 }); }, isirT() { oy.oy("bite", { bir: true, gecis: .08, hiz: 1.5 }); }, dur() { oy.oy("idle", { gecis: .4 }); },
      guncelle(dt) { oy.guncelle(dt); const a = oy.mx && oy.son === "run" ? oy.mx._actions.find(q => q._clip.name === "run") : null; if (!a) return false; const t = (a.time / a._clip.duration * 2 * (this.turAdim || 1)) | 0; if (t !== adimNo) { adimNo = t; return true; } return false; } };
  }
  return { goster, kaydir, engelYap, trexYap, yuk, get en() { return ORT.ac?.en || 3.35; }, ORT };
}
