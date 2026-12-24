// Interactive Game — İP CAMBAZI (1 kişi) ve İP YARIŞI (2 kişi)
// Cambaz kendiliğinden yürür ve oyuncuyla birlikte yatar; rüzgâr ve kendi ağırlığı onu yana kaydırır, oyuncu ters yana eğilerek dengeler (denge()).
// Çok kayarsa düşer, son kontrol noktasından devam eder (1 kişide 3 can).
// 1 kişi: bölümler, her bölümde ip daha uzun. 2 kişi: iki ip yan yana, önce ulaşan kazanır.
// Denge sopası ve tutuş ortak birinci şahıs katmanında çizilir.
import ortakKur from "./yeniOrtak.js";
export default function ipKur(O) {
  const K = ortakKur(O);
  const { THREE, PI, sinirla } = O;
  const { us, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, KP = 18, LEN_MAX = 120, LEN2 = 60;

  const sar = a => Math.atan2(Math.sin(a), Math.cos(a));

  function oyun(iki) {
    let grup, D, rakip = [], ks = [], kamB = [kamYeni(), kamYeni()], bitti, bitisT, bitirildi, sonuc, mesaj, mesajT, LEN = 40, bolum = 1, can = 3, kule, ipler = [], toplam = 0, araT = 0;
    // ---- Dünya: gökdelenlerin arasında gün batımı. Sokak ip'in 165 m altında (GY). Yürüyüş +z yönünde, güneşe doğru.
    // Ortada meydan (|x| < 20), iki yanında cadde (|x| = 30), sonra bloklar; her 98 metrede bir ara sokak. Varış kulesi bölüme göre taşınır.
    const GY = 165, KW = 30;
    function dunya(g) {
      const N = O.kent, Y = O.Y, V = O.V, r = N.tohum(iki ? 77 : 41), B = N.binalar(1700), dp = new THREE.Group(); D = { B, t: 0 };
      // Varış ve çıkış kuleleri
      D.kI = B.ekle(0, -GY, 0, KW, GY - .06, KW, { stil: 0, tohum: 31.4, isik: .42, ton: .72 }); B.ekle(0, -GY, -17.5, KW, GY - .06, 34, { stil: 6, tohum: 57.2, isik: .30, ton: .5 });
      const yol = z => Math.abs(((z - 50 + 49) % 98 + 98) % 98 - 49) < 17, cs = [];
      // Meydanın iki yanındaki sıra: yakından görülen kuleler
      for (const s of [-1, 1]) { let z = -46, k = 0; while (z < 246) { if (yol(z)) { z += 2; continue; } const d = 22 + r() * 17, zc = z + d / 2; let bit = z + d; if (yol(bit)) { while (yol(bit)) bit -= 1; } const dd = bit - z; if (dd < 12) { z = bit + 1; while (yol(z)) z += 1; continue; } const w = 26 + r() * 14, q = r(), h = k % 3 === 1 ? 40 + r() * 80 : q < .55 ? 178 + r() * 105 : 96 + r() * 62; const u = N.kule(B, s * (46.5 + w / 2), -GY, z + dd / 2, w, h, dd, { r, stil: [4, 0, 2, 1, 6, 5, 3][(k * 2 + (s > 0 ? 3 : 0)) % 7], isik: .24 + r() * .26 }); if (h < 165) cs.push([s * (46.5 + w / 2), u.y, z + dd / 2, u.w, u.d]); z = bit + 3 + r() * 6; k++; } }
      // Arkadaki bloklar ve ufka uzanan kent
      const X = []; for (let x = 142; x < 1150; x += 98) X.push([x, x + 80]); for (let bz = -40; bz < 1300; bz += 98) for (const [x0, x1] of [...X, ...(bz > 250 ? [[-20, 20], [46, 124]] : [])]) for (const s of (x0 < 0 ? [1] : [-1, 1])) { const uz = Math.hypot((x0 + x1) / 2, Math.max(0, bz - 60)), kaba = uz > 520, nx = kaba ? 1 : 2, nz = kaba ? 1 + (r() < .5) : 2, W = (x1 - x0) / nx, Dz = 78 / nz; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { if (r() < .07) continue; const w = W - 5 - r() * 8, d = Dz - 5 - r() * 8, mer = Math.exp(-uz / 620), h = (24 + 40 * r()) * (1 - .3 * mer) + mer * 210 * Math.pow(r(), 1.7) + (r() < .035 ? 60 : 0), x = s * (x0 + W * (a + .5)), z = bz + 10 + Dz * (b + .5); if (kaba) B.ekle(x, -GY, z, w, h, d, { stil: Math.floor(r() * 7), tohum: 1 + r() * 900, isik: .22 + r() * .25, ton: r() }); else { const u = N.kule(B, x, -GY, z, w, h, d, { r }); if (uz < 230 && u.y < 0) cs.push([x, u.y, z, u.w, u.d]); } } }
      g.add(B.bitir());
      const zem = N.zemin(2600, 1700, `float ax = abs( p.x ); gx = ax < 84. ? 8. : 9.; yx = ax < 84. ? ax - 30. : mod( ax - 84., 98. ) - 49.; yz = mod( p.y - 1., 98. ) - 49.; gz = 8.;
        { float mz = mod( p.y, 24. ) - 12., li = step( 5., ax ) * step( ax, 18.2 ) * step( abs( mz ), 10.2 ), ca = abs( abs( mz ) - ( ax - 5. ) * .74 ); park = li * smoothstep( 1.3, 1.5, ca ) * step( 14., abs( yz ) ); }
        { vec2 q = vec2( ax - 20.6, mod( p.y, 26. ) - 13. ), q2 = vec2( ax - 40.2, q.y ), q3 = vec2( mod( p.x, 26. ) - 13., abs( yz ) - 10. ); isk = vec3( 1., .62, .32 ) * ( 1.35 * exp( - dot( q, q ) / 22. ) + 1.35 * exp( - dot( q2, q2 ) / 22. ) + 1.2 * exp( - dot( q3, q3 ) / 22. ) * step( 46., ax ) + .9 * smoothstep( 41., 46., ax ) * step( ax, 60. ) + .08 ); }`, { ad: "ip" }); zem.position.set(0, -GY, 610); g.add(zem);
      // Körfez: kentin bittiği yerde gün batımını yansıtan su
      { const m = V.ek(new THREE.MeshStandardMaterial({ name: "korfez", color: 0x0a1016, roughness: .16, metalness: 0, envMapIntensity: 1.3 }), "korfez", { vb: "varying vec3 vKw;", va: "vKw = ( modelMatrix * vec4( transformed, 1. ) ).xyz;", fb: `varying vec3 vKw; uniform float uSaat; ${V.GURULTU}`, nor: "{ vec2 p = vKw.xz; vec2 n = vec2( _gur3( p * .06 + uSaat * .1 ) - .5, _gur3( p * .06 + 40. - uSaat * .08 ) - .5 ) + .6 * vec2( _gur3( p * .22 - uSaat * .2 ) - .5, _gur3( p * .22 + 9. ) - .5 ); normal = normalize( normal + ( viewMatrix * vec4( n.x * .22, 0., n.y * .30, 0. ) ).xyz ); }" }), w = new THREE.Mesh(new THREE.PlaneGeometry(9000, 5000).rotateX(-PI / 2), m); w.position.set(0, -GY - .6, 3900); g.add(w); }
      // Alçak çatıların donanımı
      const kl = V.sacilim("catiKlima", 110, { uzak: [16, 90, 420], golgeKat: 1 }), dp2 = V.sacilim("suKulesi", 26, { uzak: [20, 110, 460] }), an = V.sacilim("antenGrup", 18, { uzak: [20, 100, 380] }); let nk = 0, nd = 0, na = 0; const dn = N.donatilar(60); g.add(dn.g); for (const [x, y, z, w, d] of cs) { if (y < 4 && Math.min(w, d) > 11) { const kk = Math.hypot(x, z - 60) < 190; for (let i = 0; i < (kk ? 2 : 1); i++) dn.koy(Math.floor(r() * 3), x + (r() < .5 ? -1 : 1) * w * .27, y + .02, z + (i ? -1 : 1) * d * .28, Math.floor(r() * 2) * PI, 1); } const n = 1 + Math.floor(r() * 3); for (let i = 0; i < n && nk < 110; i++) kl.koy(nk++, x + (r() - .5) * (w - 7), y + .05, z + (r() - .5) * (d - 7), Math.floor(r() * 4) * PI / 2, 1.3 + r() * .7); if (r() < .4 && nd < 26) dp2.koy(nd++, x + (r() - .5) * (w - 8), y, z + (r() - .5) * (d - 8), r() * 6, 1 + r() * .3); if (r() < .35 && na < 18) an.koy(na++, x + (r() - .5) * (w - 9), y, z + (r() - .5) * (d - 9), r() * 6, 1.2); } g.add(kl.g, dp2.g, an.g);
      // Meydan ağaçları, trafik
      const ag1 = O.B.agaclar("mese2", 60, { uzak: [0, 900, 1500], golgeKat: 3 }), ag2 = O.B.agaclar("disbudak", 60, { uzak: [0, 900, 1500], golgeKat: 3 }); let a1 = 0, a2 = 0; for (let z = -20; z < 245; z += 8) for (const s of [-1, 1]) for (const x of [8.5, 15.5]) { if (yol(z) || r() < .18) continue; const S = r() < .5, q = S ? ag1 : ag2, i = S ? a1++ : a2++; if (i < 60) q.koy(i, s * (x + (r() - .5) * 2), -GY, z + (r() - .5) * 3, r() * 6, .75 + r() * .4); } g.add(ag1.g, ag2.g);
      const YL = []; for (const o of [-6, -2, 2, 6]) YL.push({ eksen: "z", k: -30 + o, a: -60, b: 420, yon: 1, hiz: 11 + o * .3 }, { eksen: "z", k: 30 + o, a: -60, b: 420, yon: -1, hiz: 11 - o * .3 }); for (const z0 of [50, 148, 246]) for (const o of [-6, -2]) YL.push({ eksen: "x", k: z0 + o, a: -230, b: 230, yon: 1, hiz: 9 }, { eksen: "x", k: z0 - o, a: -230, b: 230, yon: -1, hiz: 9.6 }); D.tr = N.trafik(g, YL, 168, { y: -GY + .02, uzak: [30, 110, 1200] });
      D.kus = N.kuslar(22, { boy: 1.25, cirp: 6.5 }); g.add(D.kus.m);
      // ---- Varış çatısı
      D.varis = new THREE.Group(); g.add(D.varis); const C = N.cati(KW, KW, { r: N.tohum(9), acik: [["-z", 0, iki ? 12 : 5]], klima: 4, kapi: true }), ek = (...q) => C.add(...q), kr = Y.krom, ce = O.kent.pb("sacKaplama", { esle: "uc", m: .6, renk: 0x8c9196 }); const zk = -KW / 2;
      donanim(ek, zk + .55, 1); { const bn = Y.baski(iki ? 2048 : 1024, iki ? 200 : 200, (x, w, h) => { x.fillStyle = "#b3121c"; x.fillRect(0, 0, w, h); const nk = Math.round(w / 32); for (let i = 0; i < nk; i++) for (const y of [0, h - 22]) { x.fillStyle = (i + (y ? 1 : 0)) % 2 ? "#111" : "#f2f0ea"; x.fillRect(i * w / nk, y, w / nk + 1, 22); } x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "italic 900 150px 'Arial Black', Impact, sans-serif"; x.fillText(T("VARIŞ"), w / 2, h / 2 + 8, w * .86); }), en = iki ? 12.4 : 6.2; bn.side = THREE.DoubleSide; bn.roughness = .7; for (const s of [-1, 1]) ek(Y.boru([s * en / 2, 0, zk + 2.6], [s * en / 2, 4.5, zk + 2.6], .06, ce), Y.boru([s * en / 2, 2.4, zk + 2.6], [s * en / 2, 0, zk + 4.4], .035, ce), Y.kutu(.5, .06, .5, ce, s * en / 2, .03, zk + 2.6)); ek(Y.boru([-en / 2, 4.44, zk + 2.6], [en / 2, 4.44, zk + 2.6], .05, ce), Y.ag(new THREE.PlaneGeometry(en - .3, 1.15, 24, 4).rotateY(PI), bn, { y: 3.72, z: zk + 2.6 })); for (const s of [-1, 1]) { const p = Y.isikM(0xffe2b8, 10); p.name = "projektor"; ek(Y.kutu(.42, .32, .20, Y.koyu, s * (en / 2 + .1), 4.72, zk + 2.5), Y.kutu(.34, .24, .01, p, s * (en / 2 + .1), 4.72, zk + 2.395, { golge: false })); } }
      D.varis.add(V.pisir(C)); D.halk = O.lokal.insanlar(D.varis, [["kisi1", -4.4, 5.2, .3], ["kisi2", -3.3, 4.6, .1], ["kisi6", 3.6, 5.0, -.2], ["kisi3", 4.7, 4.4, -.35], ["kisi4", 5.8, 5.6, -.4]].map(([ad, x, z, ry], i) => ({ ad, hal: "alkis", x: iki ? x * 1.6 : x, z: zk + z, ry: PI + ry, boy: 1.66 + (i % 3) * .06 })));
      // ---- Çıkış kenarı
      { const c = new THREE.Group(); donanim((...q) => c.add(...q), -.55, -1); for (const s of [-1, 1]) { const x0 = iki ? 5.6 : 1.4, L = 15 - x0; c.add(Y.kutu(L, .95, .4, O.kent.pb("beton", { esle: "uc", m: 2.2, renk: 0xd8d2c8 }), s * (x0 + L / 2), .42, -.2), Y.kutu(L + .06, .07, .46, O.kent.pb("sacKaplama", { esle: "uc", m: .8, renk: 0x9aa0a4 }), s * (x0 + L / 2), .92, -.2)); } g.add(V.pisir(c)); }
      D.isik = new THREE.PointLight(0xffd3a0, 60, 26, 2); g.add(D.isik);
    }
    // Halatın bağlandığı çelik sehpa (yon: 1 varış, -1 çıkış) ve gergi
    function donanim(ek, z, yon) { const Y = O.Y, ce = O.kent.pb("sacKaplama", { esle: "uc", m: .6, renk: 0x9ba1a5 }); for (const cx of iki ? [-3.4, 3.4] : [0]) { for (const s of [-1, 1]) ek(Y.boru([cx + s * .62, 0, z], [cx + s * .10, -.03 + .02, z], .045, ce), Y.boru([cx + s * .62, .02, z], [cx + s * .62, .02, z + yon * .9], .03, ce), Y.kutu(.26, .03, .26, ce, cx + s * .62, .015, z)); ek(Y.kutu(.36, .05, .16, ce, cx, -.075, z), Y.ag(new THREE.CylinderGeometry(.085, .085, .06, 28).rotateX(PI / 2).rotateY(PI / 2), Y.krom, { x: cx, y: -.12, z: z + yon * .10 }), Y.kutu(.5, .16, .5, ce, cx, .05, z + yon * 5.2), Y.boru([cx, .08, z + yon * 5.0], [cx, .02, z + yon * 4.3], .035, Y.krom)); for (const [a, b] of [[-.16, -.16], [.16, -.16], [.16, .16], [-.16, .16]]) ek(Y.ag(new THREE.CylinderGeometry(.022, .022, .05, 6), Y.krom, { x: cx + a, y: .15, z: z + yon * 5.2 + b })); } }
    // Çelik halat: burgulu örgü gölgelendiricide; her KP metrede denge telleri (yandaki kulelere gergin)
    let halM = null; const halatM = () => halM ||= O.V.ek(new THREE.MeshStandardMaterial({ name: "celikHalat", color: 0x8d9092, roughness: .42, metalness: .9 }), "celikHalat", { vb: "varying vec3 vHl;", va: "vHl = vec3( position.xy / .021, ( modelMatrix * vec4( position, 1. ) ).z );", fb: "varying vec3 vHl;", nor: "{ float a = atan( vHl.y, vHl.x ), f = a * 6. / 6.2832 + vHl.z * 9., s = fract( f ) - .5, w = fwidth( f ), k = 1. - smoothstep( .25, .8, w ); vec3 tn = normalize( ( viewMatrix * vec4( - sin( a ), cos( a ), .25, 0. ) ).xyz ); normal = normalize( normal + tn * s * 1.5 * k ); diffuseColor.rgb *= 1. - .55 * smoothstep( .32, .5, abs( s ) ) * k - .18 * ( 1. - k ); }" });
    function ipKur(i) {
      const s = oyuncuYeni(i), Y = O.Y; s.cx = iki ? (i ? 3.4 : -3.4) : 0;
      const ip = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, 1, 12, 1).rotateX(PI / 2), halatM()); ip.castShadow = true; ip.position.set(s.cx, -.021, 0); grup.add(ip); s.ip = ip;
      s.direkler = []; const tel = new THREE.MeshStandardMaterial({ name: "gergiTel", color: 0x6f7376, roughness: .5, metalness: .8 }), bez = new THREE.MeshStandardMaterial({ name: "serit", color: 0xb0141c, roughness: .8, side: THREE.DoubleSide }); for (let k = 0; k * KP <= LEN_MAX; k++) { const g = new THREE.Group(), z = k * KP; if (k) { g.add(Y.kutu(.16, .035, .10, Y.krom, 0, -.052, 0), Y.kutu(.05, .10, .06, Y.krom, 0, -.10, 0)); for (const q of [-1, 1]) g.add(Y.boru([q * .07, -.06, 0], [q * 46.6 - s.cx, -34 - (k % 3) * 5, (k % 2 ? 7 : -6)], .007, tel, { yan: 5 }), Y.kutu(.045, .26, .003, bez, q * .34, -.36, .02)); } g.position.set(s.cx, 0, z); grup.add(g); s.direkler.push(g); }
      s.g = new THREE.Group(); grup.add(s.g); s.dus = null; return s;
    }
    function ipBoy() {      // ip, direkler ve karşı kule şimdiki boya göre
      ks.forEach(s => { s.ip.scale.z = LEN + 6; s.ip.position.z = LEN / 2; s.direkler.forEach((m, k) => { m.visible = k * KP < LEN - 3; }); });
      D.varis.position.set(0, 0, LEN + KW / 2); D.isik.position.set(0, 5.4, LEN + 1.5); D.B.yaz(D.kI, 0, -GY, LEN + KW / 2, KW, GY - .06, KW, { stil: 0, tohum: 31.4, isik: .42, ton: .72 }); D.B.bitir();
    }
    const Z = () => O.Z();
    const hiz = () => 2.2 + Math.min(0.8, (bolum - 1) * 0.12);      // kendiliğinden yürüme hızı (orta)
    function yaz() {
      const bar = s => { const k = Math.round((sinirla(s.th, -1, 1) + 1) / 2 * 8); return "◀" + "─".repeat(k) + "●" + "─".repeat(8 - k) + "▶"; };
      if (iki) { O.solYaz(AD[0] + " 🎪 " + Math.round(ks[0].z) + " m"); O.sagYaz(AD[1] + " 🎪 " + Math.round(ks[1].z) + " m"); hud("🎪 " + LEN + " m" + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Bölüm") + " " + bolum + "   " + "❤".repeat(Math.max(0, can)) + "   🎪 " + Math.round(ks[0].z) + "/" + LEN + " m   " + bar(ks[0]) + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function cambazDurus(q, s, D) {      // sopayı iki eliyle tutar, ipte kendiliğinden yürür
      O.durusSifir(D);
      D.lKolX = D.rKolX = 0.82; D.lDirX = D.rDirX = 0.55; D.lKolZ = -0.48; D.rKolZ = 0.48;
      const f = s.adF || 0, a = s.dus || s.bitirdi ? 0 : 1;
      D.lUst = Math.sin(f) * 0.45 * a; D.rUst = -Math.sin(f) * 0.45 * a; D.lAlt = -Math.max(0, -Math.sin(f)) * 0.7 * a; D.rAlt = -Math.max(0, Math.sin(f)) * 0.7 * a;
      D.govdeY = 0; D.basX = -0.1;
      O.durusUygula(q, D);
    }
    // Öbür cambaz: ayaklar halatın üstünde bir çizgide, sopa iki elde, gövde rüzgâra karşı; düşerken kollar açılır
    function rakipDurus(r, s) {
      const f = (s.adF || 0) / (2 * PI), th = sinirla(s.th + s.L * .4, -1.2, 1.2), P = {}, dus = s.dus, sc = .16, SY = 1.03, SZ = .36, eg = -th * .55, G = (x, y = 0) => [x * Math.cos(eg), SY + y + x * Math.sin(eg), SZ];
      r.sopa.visible = !dus; r.sopa.position.set(0, SY, SZ); r.sopa.rotation.z = eg;
      if (dus) { const k = Math.min(1, dus.t * 3), w = Math.sin(dus.t * 17); r.I.poz({ kalca: [0, 0, 0], kalcaD: [.2 * k, 0, 0], bel: [.1, 0, .1 * w], gogus: [0, .1 * w, 0], bas: [-.4 * k, 0, 0], ayakL: { p: [.18 + .1 * k, .16 + .12 * w * k, .20 * k], egim: .5, yon: .3 }, ayakR: { p: [-.18 - .1 * k, .20 - .12 * w * k, -.22 * k], egim: .7, yon: -.3 }, elL: { p: [.30 + .38 * k, 1.1 + .55 * k + .12 * w, .3], dirsek: [1, -.3, -.3] }, elR: { p: [-.30 - .38 * k, 1.1 + .55 * k - .12 * w, .3], dirsek: [-1, -.3, -.3] } }); return; }
      O.insan.adim(P, f, s.bitirdi || (iki && bitti) ? 0 : 1.25, { gen: .10 }); for (const y of ["L", "R"]) { const a = P["ayak" + y], k = y === "L" ? 1 : -1; a.p[0] = k * (.012 + .07 * Math.max(0, a.p[1] - .10) * 6); a.p[1] += .018; a.yon = k * .20; }
      const u = .24, gz = Math.sin(O.zaman() * 1.9) * .012; P.kalca = [th * .03, P.kalca[1] - .03, 0]; P.kalcaD = [.05, P.kalcaD[1] * .6, th * .10]; P.bel = [.04, 0, th * .16]; P.gogus = [.06, -P.kalcaD[1] * .6, th * .12]; P.bas = [.10, 0, -th * .22];
      P.elL = { p: [G(u)[0], G(u)[1] + gz * 0 + .055, SZ - .075], b: [-.18, -.62, .78], k: [-1, .1, .1], dirsek: [1, -.55, -.5] }; P.elR = { p: [G(-u)[0], G(-u)[1] + .055, SZ - .075], b: [.18, -.62, .78], k: [1, .1, .1], dirsek: [-1, -.55, -.5] }; r.I.poz(P);
    }
    function sahne_(dt) {
      const zm = O.zaman(); rakip.forEach((r, i) => rakipDurus(r, ks[i]));
      D.tr.guncelle(Math.min(dt, .1)); D.halk.guncelle(zm); D.kus.guncelle(zm, (i, t) => { const b = i < 13 ? 0 : 1, f = (i * .618 % 1), a = t * (b ? -.13 : .16) + (b ? 2.6 : 0) + f * .55, R = (b ? 26 : 17) + f * 7 + Math.sin(t * .5 + i) * 1.2; return [Math.cos(a) * R * 1.15, (b ? -26 : -9) + f * 7 + Math.sin(t * .4 + i * 1.7) * 1.6, (b ? 62 : 34) + Math.sin(a) * R]; });
      ks.forEach((s, i) => {
        if (s.dus) { s.g.position.set(s.cx + s.dus.vx * s.dus.t, -s.dus.t * s.dus.t * 9, s.z); s.g.rotation.set(0, 0, s.dus.yon * s.dus.t * 3); }
        else { s.g.position.set(s.cx, 0.05, s.z); s.g.rotation.set(0, 0, s.th * 0.5 + s.L * 0.16); }
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => cambazDurus(q, ks[i], i ? ks[i].D : O.D));
      ks.forEach((s, i) => {
        const k = kamB[i], egim = s.g.rotation.z;
        const adim = s.dus || s.bitirdi ? 0 : Math.sin(s.adF * 2) * .018;
        // Ayağın/ipin hemen üzerindeki gerçek göz noktası; düşüşte aynı gövdeyi izler.
        k.poz.set(s.g.position.x - Math.sin(egim) * .72,
          s.g.position.y + 1.58 - .16 * (1 - Math.cos(egim)) + adim,
          s.g.position.z + .065);
        k.bak.set(s.cx + (k.poz.x - s.cx) * .30,
          k.poz.y - 1.78 - (s.dus ? Math.min(3.6, s.dus.t * 3.2) : 0), k.poz.z + 7.4);      // bakış aşağıda: ip, karşı çatı ve altındaki boşluk birlikte görünür
      });
      ks.forEach((s, i) => O.kamYat(s.dus ? -s.dus.yon * Math.min(0.9, 0.27 + s.dus.t * 1.1) : -(s.th * 0.21 + s.L * 0.06), i));      // ufuk da yatar: kayma gözle görülür
      O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak);
      if (iki) O.ikiTakip({ x: ks[0].cx, z: ks[0].z }, { x: ks[1].cx, z: ks[1].z },
        { hep: true, bol: true, kameralar: kamB });
    }
    function cambazSifirla(s, i) { Object.assign(s, { x: s.cx, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, th: 0, dus: null, kp: 0, bitirdi: false, kor: 0, L: 0, om: 0, ruz: 0, ruzH: 0, ruzT: 1.6 + i * 0.5, esinti: false, ayniSay: 0, yon: Math.random() < 0.5 ? -1 : 1, adF: 0, en: { onc: null, e: 0 } }); }
    // Denge (v0.48): cambaz oyuncuyla birlikte yatar ve devrilen bir direk gibi davranır. th: kayma (-1..1, ±1 düşer), om: kayma hızı.
    // Hız = kaydıkça artan devrilme + rüzgâr + oyuncunun yatışı: çok kayan cambazı toplamak daha çok eğilmek ister, toplandıktan sonra da eğik kalırsan
    // cambaz o yana kayar. om yavaşça değişir (ATALET): ne birden ortaya zıplar ne birden öbür yana geçer. |th| < TOLERANS iken kendi kendine devrilmez.
    const DEVRIL = 0.55, YATIS = 0.95, ATALET = 3.4, TOLERANS = 0.07;
    const zorluk = () => (Z().kolay ? 0.72 : Z().zor ? 1.22 : 1) * Math.min(1.55, 1 + (bolum - 1) * 0.08);
    function denge(s, i, dt) {
      const kamD = O.kameraKontrol() && s.kamT > 0, L = kamD ? s.yatH : s.dir; s.L += (L - s.L) * us(dt, 26);      // L > 0: oyuncu sağa yatık (ekranda)
      s.ruzT -= dt; if (s.ruzT <= 0) {      // esinti ile ara dönüşümlü; aynı yana en çok iki kez üst üste
        s.esinti = !s.esinti; const z = zorluk();
        if (s.esinti) { const y = s.ayniSay >= 2 || Math.random() < 0.6 ? -s.yon : s.yon; s.ayniSay = y === s.yon ? s.ayniSay + 1 : 1; s.yon = y; s.ruzH = y * (0.19 + Math.random() * 0.17) * z; s.ruzT = 1.3 + Math.random() * 1.3; O.cal("ruzgarItme", 0.25 + Math.abs(s.ruzH) * 0.6); }
        else { s.ruzH = 0; s.ruzT = (0.7 + Math.random() * 1.3) / z; }
      }
      s.ruz += (s.ruzH - s.ruz) * us(dt, 2.2);
      const dev = Math.sign(s.th) * Math.max(0, Math.abs(s.th) - TOLERANS) * DEVRIL * Math.min(1.25, zorluk()), h = dev + s.ruz + YATIS * L;
      s.om += (h - s.om) * us(dt, ATALET); s.th += s.om * dt;
    }
    return {
      id: iki ? "ip2" : "ipcambazi", esi: iki ? "ipcambazi" : undefined, ad: iki ? "Cambaz Yarışı" : "İp Cambazı", ikiKisi: iki, elSerbest: true, elGerek: false, ayakGerek: false,
      ipucu: iki ? "Cambazlar kendiliğinden yürür ve sizinle birlikte yatar. Bir yana kaydıkça öbür yana daha çok eğilin; toplanınca dikleşin, yoksa o yana devrilir. Düşerseniz son kontrol noktasından devam edersiniz. Karşıya önce ulaşan kazanır" : "Cambaz kendiliğinden yürür ve seninle birlikte yatar. Bir yana kaydıkça öbür yana daha çok eğil; toplanınca dikleş, yoksa o yana devrilir. Her bölümde ip uzar",
      ogretici: [
        { tr: "Cambaz kendiliğinden yürür", a: PZ.duz, b: PZ.duz, efekt: "🎪🚶", sonuc: "" },
        { tr: "Cambaz seninle birlikte yatar", a: { ...PZ.yana, egim: -0.2 }, b: { ...PZ.yana, egim: 0.2 }, efekt: "🧍↔️", sonuc: "" },
        { tr: "Bir yana kaydıkça öbür yana daha çok eğil", a: { ...PZ.yana, egim: -0.4 }, b: { ...PZ.yana, egim: 0.4 }, efekt: "🎡⚖️", sonuc: "Toplanınca dikleş, yoksa o yana devrilir" },
        { tr: "Karşı kuleye ulaş", a: PZ.duz, b: PZ.duz, efekt: "🏁🏆", sonuc: iki ? "Önce ulaşan kazanır" : "Her bölümde ip uzar" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(ipKur(i));
        rakip = iki ? ["insanKirmizi", "insanMavi"].map((ad, i) => { const I = O.insan.yap(ad, { es: O.insan.ES.rb, boy: 1.80 }), sopa = O.fps.dengeSopasi(4.4, true); I.kok.name = "cambaz" + i; ks[i].g.add(I.kok, sopa); return { I, sopa }; }) : []; },
      kamOnce(i) { rakip.forEach((r, j) => { r.I.kok.visible = r.sopa.visible = i !== j; }); },      // kendi gövdesi kendi gözünden çizilmez
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        bolum = 1; can = 3; toplam = 0; LEN = iki ? LEN2 : 40; ipBoy();
        ks.forEach((s, i) => cambazSifirla(s, i));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0.1, 0, 0.4, PI)); ch.forEach(q => { q.kok.visible = false; });
        bitti = false; bitirildi = false; bitisT = 0; sonuc = null; araT = 0; mesaj = ""; mesajT = 0; O.kent.U.uGece.value = .8; O.kent.U.uGok.value.set(.5, .45, .55); O.kent.U.uYerY.value = -GY; O.fov(64); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const a = ks[0], b = ks[1], k = sonuc !== null ? sonuc : Math.abs(a.z - b.z) < 0.5 ? -1 : a.z > b.z ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🎪 " + Math.round(a.z) + " m  •  🎪 " + Math.round(b.z) + " m" }); } else { const m = Math.round(toplam + ks[0].z); O.bitir(m, { baslik: T("Düştün!"), satir: T("Bölüm") + " " + bolum + "  •  🎪 " + m + " m" }); } }
          return 0;
        }
        mesajT = Math.max(0, mesajT - dt); const dtc = Math.min(dt, 0.04);
        if (araT > 0) { araT -= dt; O.araSayim(araT - 0.6); if (araT <= 0) O.araSayim(null); ks.forEach(s => { s.th *= Math.exp(-dt * 4); s.L *= Math.exp(-dt * 4); surus(s, dt, { vmax: 0, don: 0 }, iki); }); sahne_(dt); yaz(); return 0; }      // bölüm arası 3-2-1
        ks.forEach((s, i) => {
          surus(s, dt, { vmax: 0, don: 0 }, iki); s.a = 0; s.x = s.cx; s.v = 0;
          if (s.dus) { s.dus.t += dt; if (s.dus.t > 1.3) { s.z = s.kp * KP; s.th = 0; s.dus = null; s.kor = 1.2; s.om = s.ruz = s.ruzH = 0; s.ruzT = 1.4; s.esinti = false; if (!iki && can <= 0) { bitti = true; bitisT = 0; } } return; }
          if (s.bitirdi) return;
          s.kor = Math.max(0, s.kor - dt);
          const v = hiz() * (1 - 0.45 * Math.min(1, Math.abs(s.th))); s.z = Math.min(LEN, s.z + v * dtc); s.adF += v * dtc * 2.6; s.kp = Math.floor(s.z / KP);
          s.adT = (s.adT || 0) - dt; if (s.adT <= 0) { s.adT = 0.42; O.cal("ipAdim", 0.32, 0.95 + Math.random() * 0.15); }
          if (s.kor <= 0) denge(s, i, dtc); else s.L *= Math.exp(-dtc * 6);
          if (Math.abs(s.th) >= 1.0) {
            s.dus = { t: 0, yon: Math.sign(s.th), vx: Math.sign(s.th) * -1.5 }; O.cal("asagiDus", 0.6); O.parAt(s.cx, 0.2, s.z, 10, 0xffffff, 4, 0.1);
            if (!iki) can--; mesaj = (iki ? AD[i] + ": " : "") + T("Düştün!"); mesajT = 1.4;
          }
          if (s.z >= LEN && !s.bitirdi) {
            O.cal("kazan", 0.8); O.parAt(s.cx, 1.5, LEN, 20, 0xffd23f, 5, 0.15);
            if (iki) { s.bitirdi = true; if (!bitti) { bitti = true; bitisT = 0; sonuc = i; } }
            else { toplam += LEN; bolum++; LEN = Math.min(LEN_MAX, 40 + (bolum - 1) * 15); ipBoy(); cambazSifirla(s, 0); mesaj = "🏆 " + T("Bölüm") + " " + (bolum - 1) + " " + T("tamam!"); mesajT = 2.6; araT = 4.8; }
          }
        });
        sahne_(dt); yaz();
        return 0;
      },
      fpsPoz(i) {
        const s = ks[i];
        if (!s) return null;
        return { tutus:'pole', egim: -(s.th * .20 + s.L * .16), dusuyor: !!s.dus };
      },
      tus() {}, dokun() {},
      pozAra: true, poz(P, dt, ara) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033, ara); }); }
        else girdiOku(ks[0], P, dt || 0.033, ara);
      },
      onizle() { this.ac(); ks.forEach((s, i) => { s.z = 14 + i * 4; s.th = 0.4 * (i ? -1 : 1); s.L = -s.th; }); sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
