// KARANLIK LABİRENT sahnesi: servis galerisinin görünen her şeyi (kapılar, uçurum, köprü, pano, kepenk, buhar, morg çekmeceleri, anahtar).
// Kurallar, girdi ve görev zinciri labirent.js'te kalır; burası yalnız durumu (s) gösterir. Mekânın kabuğu ve pişmiş ışığı korku-mekan.js'ten.
//   labirentSahne(O, ...) → { g, mekan, N (etkileşim noktaları: Object3D), murekkep, ipucu, ac(s), guncelle(s, dt, parilti), sigortaYap, anahtarYap }
import { HUCRE as S, TAVAN as H } from "./gece-korku.js";
import { KW, KH, KD } from "./korku-parca.js";

// Bölgeler: 1-2. sıra boyalı sıva, 3. sıra batısı yıkık tuğla, doğusu ve 5. sıra beton boru galerisi, 7. sıra pas kızılı boyalı buhar koridoru, güney morg
const BOLGE = (x, z) => z <= 2 ? "siva" : z === 3 ? (x <= 7 ? "yikik" : "beton") : x === 1 && z === 4 ? "yikik" : z <= 5 ? "beton" : z <= 7 ? "kizil" : "karo";

export default function labirentSahne(O, { plan, HARITA, duvarNokta, sembolCiz }) {
  const { THREE: T, V, Y } = O, KM = O.korku, PI = Math.PI, g = new T.Group(), N = {}, r = KM.tohum(4242), merkez = ([x, z]) => ({ x: x * S, z: z * S }), yum = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  g.visible = false; g.name = "labirent"; O.sahne.add(g);
  KM.KIT.kizil ||= { ...KM.KIT.siva, duvar: () => KM.duvarM("kizil", { taban: "duvarSiva", renk: 0xcfc4b2, ust: "boyaYesil", y: 1.42, pul: .455, ustRenk: [1.35, .52, .40], serit: [.05, .045, .04], k: [.85, .9, .62] }) };
  const { metal, lin } = KM, { boyali, paslanmaz, siyah, porselen, pirinc, sigortaYap, sigortaYuva, isikT: pT } = KM.P;
  const salterM = (m, k) => KM.mal("salter" + k, () => { const q = m.clone(); q.metalness *= .25; q.color.multiplyScalar(2.1); return boyali(q, k); });

  const PAR = [], parilti = (ad, ust, yer, renk, boy) => { const m = KM.P.parilti(ust, yer, renk, boy); PAR.push({ ad, m }); return m; };
  const ag = (geo, mat, a = {}, ust = g) => { const m = Y.ag(geo, mat, a); ust.add(m); return m; }, parca = (md, tek, ust, a = {}, malz = m => boyali(m, .3)) => { const k = V.kopya(md, { ...a, ...(tek ? { tek } : {}), malz }); ust.add(k); return k; };
  const yerlestir = n => { const q = new T.Group(); q.position.set(n.x, n.y, n.z); q.rotation.y = n.ry; g.add(q); return q; };

  // ================= Durağan parçalar (ışığı pişen) =================
  function ozel(K) {
    const { koy, model, kutu, yuz, boru, r } = K, yer = (b, lx, ly, lz) => { const c = Math.cos(b.ry), s = Math.sin(b.ry); return { x: b.x + c * lx + s * lz, y: ly, z: b.z - s * lx + c * lz, ry: b.ry }; };
    const kasa = (...a) => KM.P.kasa(K, ...a);
    kasa([4, 1], true); kasa([14, 4], false); kasa([7, 9], true); const kb = kasa([8, 5], true, 2.34, 2.40);
    // Kepenk kutusu ve rayları (oyuncu doğudan gelir)
    { for (const s of [-1, 1]) kutu(.07, 2.42, .09, metal.koyu(), yer(kb, s * 1.165, 1.21, KD / 2 + .06)); kutu(2.50, .36, .36, metal.koyu(), yer(kb, 0, 2.61, KD / 2 + .19)); for (const s of [-1, 1]) kutu(.02, .40, .40, metal.demir(), yer(kb, s * 1.26, 2.61, KD / 2 + .20)); }

    // ---- Uçurum: çökmüş iki hücre ----
    { const z0 = 3 * S, xa = 3.5 * S, xb = 5.5 * S, D = 7, tug = K.kitOf(4, 3).duvar(); for (const s of [-1, 1]) { const q = K.yuzGeo(2 * S, D); koy(q.translate(0, -D, 0), tug, { x: (xa + xb) / 2, z: z0 + s * S / 2, ry: s > 0 ? PI : 0 }, false); }
      for (const [x, ry] of [[xa, PI / 2], [xb, -PI / 2]]) koy(K.yuzGeo(S, D - .3).translate(0, -D, 0), K.kitOf(4, 3).duvar(), { x, z: z0, ry }, false); koy(new T.PlaneGeometry(2 * S, S).rotateX(-PI / 2), siyah, { x: (xa + xb) / 2, y: -D, z: z0 }, false);
      // Kırık döşeme kenarı: tırtıklı plak, içinden fırlayan donatı
      const kenar = (x0, yon) => { const KT = [[-.018, .10, .30, .20], [-.105, .13, .16, .26], [-.215, .10, .05, .20]]; KT.forEach(([y, kal, ic, gen], q) => { const P = [[-.05, -S / 2]], n = 46; let u = 0; for (let i = 0; i <= n; i++) { u += (r() - .5) * .12; u *= .86; P.push([ic + gen * (.5 + .5 * Math.sin(i * .37 + q * 2.1 + x0) * .7) + u + (r() - .5) * .035, -S / 2 + i / n * S]); } P.push([-.05, S / 2]); const ge = new T.ExtrudeGeometry(new T.Shape(P.map(([a, b]) => new T.Vector2(a * yon, b))), { depth: kal, bevelEnabled: true, bevelSize: .010, bevelThickness: .012, bevelSegments: 1 }).rotateX(PI / 2); koy(ge, q ? metal.kirik() : [K.kitOf(3, 3).zemin(), metal.kirik()], { x: x0, y, z: z0 }); });
        for (let i = 0; i < 9; i++) { const z = z0 - S / 2 + .2 + i * .28, u = .5 + r() * .55, d = (r() - .5) * .3; koy(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [u * .45, .01, d * .2], [u * .8, -.05 - r() * .1, d * .6], [u, -.16 - r() * .22, d]].map(([a, b, c]) => new T.Vector3(a * yon, b, c))), 8, .008, 5), metal.demir(), { x: x0 + yon * .1, y: -.13 - (i % 2) * .05, z }); } }; kenar(xa, 1); kenar(xb, -1);
      // Aşağıdan geçen borular, kopuk kiriş, sarkan kablo, dipteki soğuk lamba
      boru([xa + .9, -1.5, z0 - S / 2], [xa + .9, -1.5, z0 + S / 2], "b"); boru([xa + 1.15, -1.62, z0 - S / 2], [xa + 1.15, -1.62, z0 + S / 2], "i"); boru([xb - 1.3, -2.7, z0 - S / 2], [xb - 1.3, -2.7, z0 + S / 2], "b"); koy(Y.kiris(S * .7, .22, .16, metal.demir()).geometry, metal.demir(), { x: xa + 1.9, y: -2.1, z: z0 - .35, ry: PI / 2 + .2, rz: -.38 });
      for (const [x, z, y] of [[xa + 1.2, z0 - .9, -1.7], [xb - .7, z0 + .8, -2.4], [xb - 1.7, z0 + .2, -1.1]]) koy(new T.TubeGeometry(new T.CatmullRomCurve3([[0, H, 0], [.05, H - .5, .03], [-.04, .9, .06], [.03, y * .4, -.02], [0, y, 0]].map(p => new T.Vector3(...p))), 26, .011, 6), siyah, { x, z });
      K.isik({ tur: "nokta", y: [xa + 2.6, -5.6, z0], I: 9, r: [.34, .60, 1], boy: .25, grup: 1 }); K.lamba({ x: xa + 2.6, y: -5.6, z: z0, r: [.34, .60, 1], k: .5, grup: 1, menzil: 7 }); }

    // ---- Pano, kol, vana gövdeleri ----
    model("salterKol", { ...yuz(6, 3, 2, 0, 1.25, .060) }, { tek: "govde", malz: m => salterM(m, .3) }); kutu(.44, .62, .02, metal.koyu(), yuz(6, 3, 2, 0, 1.22, .012)); K.kablo(6, 3, 2, [0, 1.50], [0, H - .02], "cift");
    for (const [gx, gz, j] of [[1, 4, 0], [9, 5, 2]]) { model("panoSigorta", { ...yuz(gx, gz, j, -.245, 1.35 - .435, .115) }, { malz: m => boyali(m, .22) }); K.kablo(gx, gz, j, [0, 1.80], [0, H - .02], "cift"); K.kablo(gx, gz, j, [0, .92], [0, .1]); }
    { const f = yuz(5, 7, 2, 0, 0, .26), o = 1.55, y = 1.30, h = .379 * o / 2; model("vanaKirmizi", { x: f.x, y, z: f.z, ry: f.ry, o }, { tek: "govde", malz: m => boyali(m, .3) }); const by = (a, b) => { const uz = b - a; koy(new T.CylinderGeometry(.095, .095, uz, 20), metal.demir(), { x: f.x, y: (a + b) / 2, z: f.z }); }; by(0, y - h); by(y + h, H - .62);
      // Tavandan geçen buhar hattı: flanşlı kalın boru, (4,7)'de çatlamış
      const yb = H - .36, zb = 7 * S - .55; for (const [x0, x1] of [[2.55 * S, 3.86 * S], [4.10 * S, 6.4 * S]]) { koy(new T.CylinderGeometry(.13, .13, x1 - x0, 22).rotateZ(PI / 2), KM.mal("yalitim", () => V.pbr("sivaCatlak", { esle: "uc", m: .9, renk: 0xb9ad98 })), { x: (x0 + x1) / 2, y: yb, z: zb }); for (const x of [x0, x1]) { koy(new T.CylinderGeometry(.19, .19, .035, 20).rotateZ(PI / 2), metal.demir(), { x, y: yb, z: zb }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; koy(new T.CylinderGeometry(.014, .014, .07, 6).rotateZ(PI / 2), metal.koyu(), { x, y: yb + Math.cos(a) * .16, z: zb + Math.sin(a) * .16 }); } } for (let x = x0 + .5; x < x1; x += 1.3) { kutu(.05, .36 - .13, .03, metal.koyu(), { x, y: H - .115, z: zb }); koy(new T.TorusGeometry(.137, .012, 5, 20).rotateY(PI / 2), metal.koyu(), { x, y: yb, z: zb }); } }
      koy(new T.CylinderGeometry(.095, .095, Math.abs(f.z - zb) + .02, 20).rotateX(PI / 2), metal.demir(), { x: f.x, y: H - .62 + .02, z: (f.z + zb) / 2 }); koy(new T.SphereGeometry(.097, 16, 12), metal.demir(), { x: f.x, y: H - .62 + .02, z: f.z }); koy(new T.CylinderGeometry(.095, .095, .30, 20), metal.demir(), { x: f.x, y: H - .48, z: zb }); }

    // ---- Morg: altı çekmece yuvası, çelik masa, ameliyat lambası, dolap, paravan ----
    for (let i = 0; i < 6; i++) { const f = yuz(1 + i, 10, 0, 0, 0, 0), b = { x: f.x, z: f.z, ry: f.ry }, y = 1.05, a = .29, d = .62; for (const [w, h, x, yy] of [[.72, .07, 0, a + .035], [.72, .07, 0, -a - .035], [.07, .58, a + .035, 0], [.07, .58, -a - .035, 0]]) kutu(w, h, .05, paslanmaz, yer(b, x, y + yy, .018));
      const pl = (w, h, x, yy, z, rx, ry) => koy(new T.PlaneGeometry(w, h), KM.mal("cekmeceIc", () => V.pbr("pasliMetal", { esle: "uc", m: 1.2, renk: 0x8a8782, puruz: .8 })), new T.Matrix4().multiplyMatrices(K.m4(b.x, y, b.z, 0, b.ry), K.m4(x, yy, z, rx, ry)), false); pl(.58, d, 0, -a, -d / 2, -PI / 2, 0); pl(.58, d, 0, a, -d / 2, PI / 2, 0); pl(d, .58, -a, 0, -d / 2, 0, PI / 2); pl(d, .58, a, 0, -d / 2, 0, -PI / 2); pl(.58, .58, 0, 0, -d, 0, 0); kutu(.50, .012, d - .06, paslanmaz, yer(b, 0, y - a + .05, -d / 2)); }
    { const zd = 8.5 * S; model("otopsiMasa", { x: 3.45 * S, z: zd + .78, ry: PI / 2 + .04 }, { malz: m => boyali(m, .3) }); model("ameliyatLamba", { x: 4.25 * S, z: zd + .62, ry: 2.5 }, { malz: m => boyali(m, .22) }); model("ilacDolap", { x: 5.55 * S, z: zd + .60, ry: -PI / 2 }, { malz: m => boyali(m, .30) }); model("serumAski", { x: 2.62 * S, z: zd + .45, ry: .7 }, { malz: m => boyali(m, .25) }); model("paravan", { x: 1.98 * S, z: zd + .62, ry: PI / 2 - .3 }, { malz: m => boyali(m, .18) });
      kutu(.46, .02, .46, metal.izgara(), { x: 3.6 * S, y: .008, z: 9.55 * S }); model("dolapDosya", { ...yuz(1, 9, 3, -.55, 0, .46), ry: K.ryOf(3) }, { malz: m => boyali(m, .3) }); }
    // Çıkış hücresi: merdiven boşluğu, tavandaki kapağa çıkan demir basamaklar
    { const f = yuz(8, 9, 1, 0, 0, 0); for (const s of [-1, 1]) kutu(.04, H + .3, .05, metal.demir(), yer({ ...f }, s * .24, H / 2 + .1, .16)); for (let y = .28; y < H; y += .28) koy(new T.CylinderGeometry(.013, .013, .48, 8).rotateZ(PI / 2), metal.demir(), yer({ ...f }, 0, y, .16)); for (const y of [.4, 1.7]) for (const s of [-1, 1]) kutu(.03, .03, .16, metal.demir(), yer({ ...f }, s * .24, y, .08)); }

    // ---- Işıklar: 1 = pilli acil lambalar (hep), 2 = elektrik gelince yanan floresanlar ----
    const KZ = [1, .13, .045], AM = [1, .50, .13], MV = [.55, .78, 1]; K.acil(1, 1, 3, 0, 2.2, { r: KZ, I: 2.6 }); K.acil(3, 1, 2, .55, 2.25, { r: AM, I: 1.6 }); K.acil(8, 2, 1, 0, 2.2, { r: KZ, I: 2.2 }); K.acil(6, 3, 2, 0, 2.3, { r: AM, I: 1.7 }); K.acil(1, 4, 0, .5, 2.3, { r: MV, I: 1.7 }); K.acil(11, 3, 0, 0, 2.25, { r: KZ, I: 1.7 }); K.acil(14, 3, 1, 0, 2.2, { r: KZ, I: 2.2 }); K.acil(9, 5, 2, 0, 2.35, { r: AM, I: 1.7 }); K.acil(14, 5, 0, .3, 2.2, { r: AM, I: 1.3 }); K.acil(6, 6, 1, 0, 2.2, { r: KZ, I: 1.8 }); K.acil(5, 7, 2, .62, 2.25, { r: AM, I: 1.7 }); K.acil(11, 7, 0, 0, 2.2, { r: KZ, I: 1.2 }); K.acil(1, 8, 3, 0, 2.2, { r: MV, I: 1.6 }); K.acil(6, 9, 2, .3, 2.35, { r: KZ, I: 1.7 });
    K.tavanLambasi(3.5 * S, 9.55 * S, true, { I: 2.6, r: [.62, .82, 1], grup: 1 });
    for (const [x, z, yan] of [[2, 1, 1], [6, 1, 1], [8, 1, 1], [3, 3, 1], [7, 3, 1], [10, 3, 1], [13, 3, 1], [12, 5, 1], [7, 5, 1], [8, 7, 1], [11, 7, 1], [2.4, 7, 1], [5.5, 9.5, 1]]) K.tavanLambasi(x * S, z * S, !!yan);
  }
  const DOLU = ["1:1:3", "3:1:2", "8:2:1", "6:3:2", "1:4:0", "11:3:0", "14:3:1", "9:5:2", "14:5:0", "6:6:1", "5:7:2", "11:7:0", "1:8:3", "6:9:2", "13:7:1", "7:7:0", "2:1:2", "2:9:2", "3:9:2", "4:9:2", "5:9:2", "1:9:3", "8:9:1", "8:9:0", "8:9:2", ...[1, 2, 3, 4, 5, 6].map(i => i + ":10:0"), "4:7:2", "3:7:2", "2:3:0", "7:3:0"], delik = Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => [i + ":10:0", [[0, .76, .58, .58]]]));
  const kapiMi = (x, z) => "DKG".includes(HARITA[z]?.[x] || "#"); plan.kapi = kapiMi;
  const mekan = KM.kur({ ad: "labirent", plan, bolge: BOLGE, tohum: 20261, delik, dolu: DOLU, ozel }); g.add(mekan.g);

  // ================= Hareketli parçalar =================
  // Çift kanatlı demir kapı. Yerel −z oyuncunun geldiği yön; kanatlar +z'ye açılır
  const kapilar = {}; function kapi(ad, cell, eksenX, yon, kilitli) { const k = kapilar[ad] = KM.P.kapi(g, cell, eksenX, yon, { kilitli }); parilti(ad, k.kol, [0, 0, -.03]); N[ad] = k.kilit || k.kol; return k; }
  kapi("kapi1", [4, 1], true, -1); kapi("kapi2", [14, 4], false, -1); kapi("cikisKapi", [7, 9], true, -1, true);

  // Köprü: döşemenin içinden kayarak çıkan ızgara platform; korkuluklar sonunda kalkar
  const kopru = new T.Group(), kopruM = new T.Group(), KL = 2 * S + .1; kopru.position.set(5.5 * S + .02, 0, 3 * S); g.add(kopru); kopru.add(kopruM); const kork = [];
  { const L = [], C = [], k = (w, h, d, x, y, z, D = L) => D.push({ geo: new T.BoxGeometry(w, h, d).translate(x, y, z) }), W = 2.20; for (const z of [-W / 2 + .03, 0, W / 2 - .03]) k(KL, .10, .045, -KL / 2, -.072, z); for (let x = .04; x < KL; x += .66) k(.045, .08, W, -x, -.075, 0); for (let z = -W / 2 + .06; z < W / 2 - .05; z += .036) k(KL, .028, .004, -KL / 2, -.014, z, C); for (let x = .06; x < KL; x += .11) k(.006, .008, W - .08, -x, -.004, 0, C); kopruM.add(Y.topla(L, metal.yesil())); kopruM.add(Y.topla(C, metal.demir()));
    for (const s of [-1, 1]) { const m = new T.Group(); m.position.set(0, -.03, s * (W / 2 - .02)); const P = []; for (let i = 0; i < 5; i++) P.push({ geo: new T.CylinderGeometry(.017, .017, .98, 8).translate(-.12 - i * (KL - .24) / 4, .49, 0) }); for (const y of [.52, .98]) P.push({ geo: new T.CylinderGeometry(.017, .017, KL - .2, 8).rotateZ(PI / 2).translate(-KL / 2, y, 0) }); m.add(Y.topla(P, metal.yesil())); kopruM.add(m); kork.push({ m, s }); } }

  // Şalter kolu
  const kolG = yerlestir(duvarNokta([6, 3], [0, -1], 1.25, .060)), kolS = parca("salterKol", "kol", kolG, {}, m => salterM(m, .16)); kolS.position.set(0, -.0759, .025); N.kol = new T.Object3D(); N.kol.position.set(0, .30, .03); kolS.add(N.kol); parilti("kol", N.kol, [0, 0, .03]);
  const anahtarYap = () => { const q = new T.Group(); parca("anahtarEski", null, q, {}, m => boyali(m, .12)); return q; };
  const sigG = yerlestir(duvarNokta([1, 4], [0, 1], 1.35)), sigM = sigortaYap(); sigM.position.set(-.115, -.165, .155); sigM.scale.setScalar(1.35); sigG.add(sigM); N.sigorta = new T.Object3D(); N.sigorta.position.set(-.115, -.165, .18); sigG.add(N.sigorta); parilti("sigorta", N.sigorta, [0, 0, .02], 0xffd9a0, .30);
  const sokG = yerlestir(duvarNokta([9, 5], [0, -1], 1.35)), sokY = sigortaYap(); sokY.position.copy(sigM.position); sokY.scale.setScalar(1.35); sokG.add(sokY); N.soket = new T.Object3D(); N.soket.position.set(-.115, -.165, .18); sokG.add(N.soket); parilti("soket", N.soket, [0, 0, .02], 0x9fdcff, .30);
  for (const q of [sigG, sokG]) sigortaYuva(q, -.115, -.24, -.09, .150);
  const led = Y.ag(new T.SphereGeometry(.009, 12, 10), Y.isikM(0xff2010, 2), { x: .13, y: .20, z: .115, golge: false }); sokG.add(led); const ledH = new T.Sprite(new T.SpriteMaterial({ map: pT, color: 0xff3018, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); ledH.scale.setScalar(.16); ledH.position.set(.13, .20, .13); sokG.add(ledH);

  // Kepenk perdesi: çelik lamel; yukarı sarılınca kutunun içinde kalan kısmı çizilmez
  const kepG = new T.Group(), kepP = new T.Group(); { const { x, z } = merkez([8, 5]); kepG.position.set(x, 0, z); kepG.rotation.y = PI / 2; g.add(kepG); kepG.add(kepP); const P = [], n = 29, h = .084; for (let i = 0; i < n; i++) for (const [a, b] of [[0, .010], [.012, .002], [.020, 0], [.036, .012], [.052, .015], [.066, .011], [.076, .002]]) P.push([b, i * h + a]);
    const pg = K => { const q = K.length, V0 = [], Nn = [], Uu = [], I = []; for (let i = 0; i < q - 1; i++) { const a = K[i], b = K[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ny = -(b[0] - a[0]) / l, nz = (b[1] - a[1]) / l, o = V0.length / 3; for (const [p, x] of [[a, -1.14], [a, 1.14], [b, -1.14], [b, 1.14]]) { V0.push(x, p[1], p[0]); Nn.push(0, ny, nz); Uu.push(x, p[1]); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(V0, 3)); G.setAttribute("normal", new T.Float32BufferAttribute(Nn, 3)); G.setAttribute("uv", new T.Float32BufferAttribute(Uu, 2)); G.setIndex(I); return G; };
    const km = V.ek(V.pbr("pasliMetal", { esle: "uc", m: 1.3, renk: 0xa8a59c, puruz: .8, side: T.DoubleSide }), "kepenk", { vb: "varying float vKy;", va: "vKy = ( modelMatrix * vec4( transformed, 1. ) ).y;", fb: "varying float vKy;", boya: "if ( vKy > 2.45 ) discard;" }); ag(pg(P), km, { z: KD / 2 + .055 }, kepP); ag(new T.BoxGeometry(2.27, .075, .036), metal.koyu(), { y: .034, z: KD / 2 + .062 }, kepP); }

  // Buhar vanası çarkı
  const vanaG = yerlestir(duvarNokta([5, 7], [0, -1], 1.30, .26)), cark = parca("vanaKirmizi", "cark", vanaG, { olcek: 1.55 }, m => boyali(m, .22)); cark.position.set(-.0295 * 1.55, -.0004 * 1.55, .0928 * 1.55); N.vana = cark; const vk = new T.Object3D(); vk.position.set(.075, 0, .05); cark.add(vk); parilti("vana", vk, [0, 0, .02], 0xffb080, .26);
  // Morg çekmece kapakları
  const emaye = KM.mal("emaye", () => new T.MeshStandardMaterial({ color: 0xb9b5a3, roughness: .34 })), kapakM = [.34, .26, .42].map(k => boyali(emaye, k)), KAPAK = [];
  { const nn = (p, f) => { const s = new T.Shape(); const a = .278, c = .035; s.moveTo(-a + c, -a); s.lineTo(a - c, -a); s.quadraticCurveTo(a, -a, a, -a + c); s.lineTo(a, a - c); s.quadraticCurveTo(a, a, a - c, a); s.lineTo(-a + c, a); s.quadraticCurveTo(-a, a, -a, a - c); s.lineTo(-a, -a + c); s.quadraticCurveTo(-a, -a, -a + c, -a); return new T.ExtrudeGeometry(s, { depth: .040, bevelEnabled: true, bevelSize: .007, bevelThickness: .008, bevelSegments: 2, curveSegments: 5 }); }, kg = nn();
    for (let i = 0; i < 6; i++) {
      const q = yerlestir(duvarNokta([1 + i, 10], [0, 1], 1.05, 0)), m = new T.Group(); m.position.set(-.29, 0, .042); q.add(m); ag(kg, kapakM[i % 3], { x: .29, z: 0 }, m); const L = [], b = (geo, x, y, z) => L.push({ geo: geo.translate(x, y, z) }); for (const y of [-.17, .17]) { b(new T.CylinderGeometry(.014, .014, .10, 12), .0, y, .035); b(new T.BoxGeometry(.13, .046, .010), .075, y, .054); for (const x of [.045, .115]) b(new T.CylinderGeometry(.007, .007, .008, 6).rotateX(PI / 2), x, y, .062); }
      b(new T.BoxGeometry(.060, .15, .012), .505, 0, .054); b(new T.CylinderGeometry(.013, .013, .05, 12).rotateX(PI / 2), .505, .03, .078); b(new T.BoxGeometry(.030, .17, .016), .505, -.045, .104); b(new T.CylinderGeometry(.015, .015, .03, 12).rotateX(PI / 2), .505, -.125, .104); m.add(Y.topla(L, paslanmaz));
      const sem = new T.Mesh(new T.PlaneGeometry(.30, .30), new T.MeshStandardMaterial({ transparent: true, roughness: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); sem.position.set(.27, 0, .050); sem.receiveShadow = true; m.add(sem); const nk = new T.Object3D(); nk.position.set(.505, -.05, .12); m.add(nk); N["kapak" + i] = nk; parilti("kapak" + i, nk, [0, 0, .02], 0xffd0a0, .26); KAPAK.push({ q, m, sem });
    } }
  const anahtar = anahtarYap(); anahtar.visible = false; g.add(anahtar); N.anahtar = anahtar;

  // ---- Gizli mürekkep: yalnız fener ışığında görünen boya ----
  const cizim = (w, h, f) => O.dokuYap(w, h, (c, W, Hh) => { c.clearRect(0, 0, W, Hh); c.lineCap = c.lineJoin = "round"; f(c, W, Hh); }), murekkep = [];
  // Fırça izi: kenarı saçaklı, akan boya
  const firca = (c, ciz, kal, renk) => { for (let i = 0; i < 9; i++) { c.save(); c.translate((r() - .5) * kal * .5, (r() - .5) * kal * .5); c.globalAlpha = .28 + r() * .3; c.lineWidth = kal * (.45 + r() * .6); c.strokeStyle = renk; ciz(c); c.restore(); } }, akit = (c, L, renk) => { c.strokeStyle = renk; for (const [x, y, b] of L) { c.globalAlpha = .75; c.lineWidth = 2 + r() * 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (r() - .5) * 5, y + b * .6, x + (r() - .5) * 4, y + b); c.stroke(); } c.globalAlpha = 1; };
  function murekkepYap(n, w, h, tx) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, roughness: .55, polygonOffset: true, polygonOffsetFactor: -3 })); m.position.set(n.x, n.y, n.z); m.rotation.y = n.ry; m.renderOrder = 3; m.receiveShadow = true; g.add(m); murekkep.push(m); return m; }
  const BOYA = "rgb(150,26,16)", yaz = O.t("IŞIK GÖSTERİR"), ipucu = murekkepYap(duvarNokta([13, 7], [1, 0], 1.55, .012), 1.4, 1.4, cizim(8, 8, () => { }));
  murekkepYap(duvarNokta([7, 7], [0, 1], 1.5, .012), 1.5, .75, cizim(512, 256, (c, W, Hh) => { firca(c, k => { k.beginPath(); k.moveTo(60, Hh / 2 + 8); k.lineTo(W - 80, Hh / 2 - 4); k.moveTo(W - 170, Hh / 2 - 84); k.lineTo(W - 76, Hh / 2 - 4); k.lineTo(W - 176, Hh / 2 + 78); k.stroke(); }, 24, BOYA); akit(c, [[120, 140, 70], [260, 132, 96], [350, 200, 40], [420, 130, 60]], BOYA); }));
  murekkepYap(duvarNokta([2, 1], [0, -1], 1.62, .012), 1.9, .95, cizim(768, 384, (c, W, Hh) => { const L = yaz.split(" "), S2 = L.length > 1 ? [L.slice(0, Math.ceil(L.length / 2)).join(" "), L.slice(Math.ceil(L.length / 2)).join(" ")] : L; c.textAlign = "center"; c.fillStyle = BOYA; S2.forEach((q, i) => { for (let k = 0; k < 6; k++) { c.globalAlpha = .34; c.font = `bold ${118 + r() * 8}px Georgia, serif`; c.fillText(q, W / 2 + (r() - .5) * 7, Hh * (.40 + i * .40) + (r() - .5) * 7, W - 40); } }); akit(c, [[190, 160, 60], [330, 170, 90], [520, 300, 66], [610, 310, 50], [250, 310, 60]], BOYA); }));
  // Tırnak izi: sıvada kalmış beş çizik
  murekkepYap(duvarNokta([2, 9], [0, -1], 1.55, .012), 1.5, .9, cizim(512, 308, (c, W, Hh) => { for (let i = 0; i < 5; i++) firca(c, k => { k.beginPath(); k.moveTo(90 + i * 74, 34 + i * 5); k.quadraticCurveTo(72 + i * 76, Hh * .55, 40 + i * 80, Hh - 30 - i * 9); k.stroke(); }, 9, "rgb(38,24,18)"); }));

  // ---- Buhar: çatlaktan püsküren, ışığı alan duman ----
  const BN = 70, bg = new T.InstancedBufferGeometry(), bk = new T.PlaneGeometry(1, 1), bs = new Float32Array(BN * 4).map(() => r()); bg.index = bk.index; bg.attributes.position = bk.attributes.position; bg.attributes.uv = bk.attributes.uv; bg.setAttribute("aS", new T.InstancedBufferAttribute(bs, 4)); bg.instanceCount = BN;
  const bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { ...KM.U, uGuc: { value: 1 }, uYer: { value: new T.Vector3(3.98 * S, H - .36, 7 * S - .55) } }, vertexShader: `attribute vec4 aS; uniform vec3 uYer; uniform float uGuc; uniform float uSaat; uniform vec4 uFen; uniform vec4 uFenY; uniform vec3 uFenR; uniform vec4 uLam[ 5 ]; uniform vec3 uLamR[ 5 ]; varying vec2 vU; varying vec4 vC; varying float vD; ${KM.HUZ}
      void main(){ float t = fract( aS.x + uSaat * ( .55 + aS.y * .35 ) ), a = ( aS.z - .5 ) * 1.5; vec3 y = normalize( vec3( ( aS.w - .5 ) * .7, - 1. + aS.y * .35, .62 + a * .5 ) ); vec3 p = uYer + y * ( t * 2.7 * ( .7 + .5 * uGuc ) ) + vec3( sin( uSaat * 2. + aS.x * 30. ) * .10 * t, t * t * .55, cos( uSaat * 1.7 + aS.y * 40. ) * .12 * t ); p.y = max( p.y, .12 + aS.z * .3 ); float b = ( .16 + t * 1.25 ) * ( .8 + aS.w * .5 );
        vec3 o = p - uFen.xyz; float l = length( o ); vec3 e = uFenR * uFen.w * fenAci( dot( o, uFenY.xyz ) / max( l, .01 ) ) / ( .5 + l * l ) * .13 + uFenR * uFen.w * .0007; for ( int i = 0; i < 5; i ++ ) { vec3 q = p - uLam[ i ].xyz; e += uLamR[ i ] * 2.2 / ( .6 + dot( q, q ) ); }
        vC = vec4( e, uGuc * smoothstep( 0., .08, t ) * ( 1. - t ) * .55 ); vU = uv * 2. - 1.; vD = aS.x * 17.; float c = cos( aS.y * 6.3 + t * 1.4 ), s = sin( aS.y * 6.3 + t * 1.4 ); vec4 mv = viewMatrix * vec4( p, 1. ); mv.xy += mat2( c, s, - s, c ) * position.xy * b; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec4 vC; varying float vD; ${V.GURULTU} void main(){ float d = length( vU ), n = _gur3( vU * 1.6 + vD ), a = smoothstep( 1., .15, d + ( n - .5 ) * .9 ) * vC.a; if ( a < .003 ) discard; gl_FragColor = vec4( vC.rgb * ( .7 + .6 * n ), a ); }` }), buhar = new T.Mesh(bg, bm); buhar.frustumCulled = false; buhar.renderOrder = 6; g.add(buhar);
  // Çıkıştaki gün ışığı (kapı açılınca)
  const cikis = new T.PointLight(0xcfe2ff, 0, 7, 2); { const c = merkez([8, 9]); cikis.position.set(c.x + .3, 2.55, c.z); } g.add(cikis);

  // ================= Durumu göster =================
  const KM2 = new T.Vector3(); let sonE = -1;
  function guncelle(s, dt, parla) {
    for (const ad in kapilar) kapilar[ad].ac(s[ad]);
    kopru.visible = s.kopru > 0; kopruM.position.x = (1 - yum(0, .82, s.kopru)) * KL; for (const { m, s: y } of kork) m.rotation.x = -y * (1 - yum(.80, 1, s.kopru)) * PI * .5;
    const kolA = s.kopru > 0 ? 1 : s.surukle?.h.ad === "kol" ? s.surukle.ilerle * .9 : 0; kolS.rotation.x += (kolA * PI * .96 - kolS.rotation.x) * Math.min(1, dt * 12 + (dt ? 0 : 1));
    sigM.visible = s.salter === "duvar"; sokY.visible = s.salter === "takili"; const yan = s.salter === "takili", t = O.zaman(); led.material.color.setRGB(...(yan ? [.12, 2.2, .3] : Math.sin(t * 4) > 0 ? [2.4, .16, .06] : [.10, .01, .005])); ledH.material.color.setRGB(...(yan ? [.10, .9, .2] : [1, .12, .05])); ledH.material.opacity = yan ? .8 : Math.sin(t * 4) > 0 ? .9 : .06;
    kepP.position.y = yum(0, 1, s.kepenk) * 2.36;
    const v = s.surukle?.h.ad === "vana" ? s.surukle.ilerle : s.vana; cark.rotation.z = -v * PI * 3; bm.uniforms.uGuc.value = s.buhar * (1 - (s.surukle?.h.ad === "vana" ? s.surukle.ilerle * .6 : 0)); buhar.visible = bm.uniforms.uGuc.value > .01;
    KAPAK.forEach((k, i) => { k.m.rotation.y = -yum(0, 1, s.kapak[i]) * 1.95; });
    if (anahtar.visible) anahtar.rotation.z = Math.sin(t * 1.9) * .10; cikis.intensity = s.cikisKapi > 0 ? 26 * yum(.1, .8, s.cikisKapi) : 0;
    for (const p of PAR) { const k = parla(p.ad); p.m.material.opacity = k * .85; p.m.visible = k > .01; }
    // Elektrik: sigorta takılınca floresanlar kekeleyerek yanar, sonra ara sıra kırpışır
    if (yan) { s.elk = (s.elk || 0) + dt; const e = s.elk < 1.6 ? (Math.sin(s.elk * 41) * Math.sin(s.elk * 17 + 1) > .1 - s.elk * .35 ? .5 + s.elk * .25 : .04) : Math.sin(t * 23) > .985 || Math.sin(t * 1.3) > .992 && Math.sin(t * 57) > 0 ? .35 : 1; if (Math.abs(e - sonE) > .01) mekan.guc(1, sonE = e); } else if (sonE !== 0) mekan.guc(1, sonE = 0);
  }
  function kapakSemboller(s) {
    const ciz = (tip, renk, kal, eski) => cizim(256, 256, (c, W, Hh) => { firca(c, k => { k.lineWidth = kal * (.7 + r() * .5); sembolCiz(k, tip, W / 2, Hh / 2, W * .31); }, kal, renk); if (eski) { c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 240; i++) { c.globalAlpha = .25 + r() * .6; c.beginPath(); c.arc(r() * W, r() * Hh, .6 + r() * 4.5, 0, 7); c.fill(); } c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; } else akit(c, [[90, 190, 40], [128, 205, 46], [170, 180, 50]], renk); });
    KAPAK.forEach((k, i) => { k.sem.material.map?.dispose?.(); k.sem.material.map = ciz(s.semboller[i], "rgb(206,200,180)", 15, true); k.sem.material.needsUpdate = true; }); ipucu.material.map?.dispose?.(); ipucu.material.map = ciz(s.semboller[s.dogru], BOYA, 19, false); ipucu.material.needsUpdate = true;
  }
  function anahtarKoy(i) { const n = duvarNokta([1 + i, 10], [0, 1], 1.06, -.16); anahtar.position.set(n.x, n.y, n.z); anahtar.rotation.set(0, n.ry, 0); anahtar.scale.setScalar(1.5); anahtar.visible = true; }
  return { g, mekan, N, murekkep, ipucu, guncelle, kapakSemboller, anahtar, anahtarKoy, sigortaYap, anahtarYap, kapilar, BUHAR: { x: 4 * S, z: 7 * S } };
}
