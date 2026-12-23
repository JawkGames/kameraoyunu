// Interactive Game — BOWLING (1 kişi) ve BOWLING DÜELLOSU (2 kişi)
// Yumruklarını sağa sola çevirerek nişan al. Güç çubuğu gidip gelir: ellerini kaldırınca topu fırlatırsın. Ortada bırakmak en iyisi.
// 5 tur, her turda 2 atış. Strike ve spare bonus verir. 2 kişi: sırayla oynanır, toplamı yüksek olan kazanır.
import ortakKur from "./yeniOrtak.js";
import { lobutFizik } from "./lobut-fizik.js";
import { LB } from "./bowling-salon.js";
// Görüntü gerçek ölçüde (metre) çizilir, kurallar eski oyun biriminde kalır. gx / gz: oyun yeri → metre.
const Z0 = -4.2, ZP = 18, GENIS = 2.1, GOZ_Y = 1.62, GOZ_Z = -1.35, TOP_EL = [0, -.308, -.57];
const yum = t => t * t * (3 - 2 * t), kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const gz = z => z < Z0 ? (z - Z0) * .6 : z < ZP ? (z - Z0) / (ZP - Z0) * LB.LZ : LB.LZ + (z - ZP) * LB.SIRA / .9;
export function gx(x, z = Z0) {      // yakında kulvar eni, uzakta lobut aralığı gerçek ölçüye oturur
  const a = Math.abs(x), dis = a > GENIS ? LB.YE + (a - GENIS) / .3 * LB.OLUK : null, y = dis ?? a * LB.YE / GENIS, u = dis ?? (a < 1.17 ? a * LB.ADIM / .78 : .457 + (a - 1.17) / (GENIS - 1.17) * (LB.YE - .457)), w = yum(kis(((z - Z0) / (ZP - Z0) - .35) / .65)); return Math.sign(x) * (y + (u - y) * w); }
// Kamera önü eller. hazir: top iki elle göğüs hizasında; yuru: sağ kol topun arkasından ileri ve yukarı savrulur, sonra iner
export function bowlingElDurusu(faz, t = 0, nesne = null, sal = 0) {
  const el = (konum, donus) => ({ konum, donus });
  if (faz === "hazir") return { tutus: "bowling", tamOlcek: true, nesne, poz: [
    { ...el([-.110, -.379 + sal, -.488], [-.502, -.493, 2.481]), parmak: "destek" },
    { ...el([.078, -.307 + sal, -.443], [.848, -.101, -.730]), parmak: "top" }
  ] };
  const u = kis(t / .42), v = kis((t - .42) / .5), e = yum(u) * (1 - yum(v)), in_ = yum(v);
  return { tutus: "bowling", nesne: null, poz: [
    el([-.30 - .05 * e, -.36 - .10 * u - .25 * in_, -.40], [.10, -.10, -.35]),
    { ...el([.165 - .075 * e, -.36 + .30 * e - .34 * in_, -.46 - .16 * e], [.10 + 1.02 * e, .10 + .18 * e, .55 - .25 * e]), parmak: "acik" }
  ] };
}
export default function bowlingKur(O) {
  const K = ortakKur(O);
  const { THREE, PI, sinirla } = O;
  const { us, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, KARE = 5, TR = 0.45;

  // ---- Komşu kulvardaki oyuncu: yaklaşır, topu bırakır, lobutları izler; sonra yeniden başlar (oyunla ilgisi yok, salonu yaşatır)
  const TUR = 12.5;
  function komsuAt(t) {
    const S = O.insan, P = { bas: [0, 0, 0] }; let z = -2.75, top = null, omuzZ = 0;
    const kol = (a, ac = 0) => [-.21 - ac * .06, 1.40 - Math.cos(a) * .66, omuzZ + Math.sin(a) * .66 + .02];      // sarkaç kol: a 0 aşağı, + ileri
    if (t < 1.6) { const n = Math.sin(t * 2.1) * .006; Object.assign(P, { ayakL: { p: [.12, .09, .06], yon: .08 }, ayakR: { p: [-.12, .09, -.04], yon: -.12 }, kalca: [0, -.03, 0], bel: [.08, 0, 0], gogus: [.10, 0, 0], bas: [.02, 0, 0], elL: { p: [.02, 1.06 + n, .34], k: [-.6, .1, .8], b: [-.3, 0, -1], dirsek: [1, -.8, -.4] }, elR: { p: [-.16, 1.10 + n, .28], k: [.25, .2, 1], b: [.4, .9, 0], dirsek: [-1, -.7, -.6] } }); top = [-.03, 1.17 + n, .36]; }
    else if (t < 3.5) { const u = (t - 1.6) / 1.9, hz = 1.25; z = -2.75 + 2.30 * yum(u * .92 + .04); S.adim(P, u * 1.9 + .5, hz * (.6 + .5 * u)); P.bel = [.14 + .22 * u, .10 * u, 0]; P.gogus = [.10 + .12 * u, .12 * u, 0]; P.bas = [-.18 - .20 * u, -.1 * u, 0]; P.kalca[1] -= .05 + .10 * u; omuzZ = .10 + .20 * u; const a = u < .28 ? .85 - .85 * yum(u / .28) : u < .72 ? -1.05 * yum((u - .28) / .44) : -1.05 + 1.15 * yum((u - .72) / .28), q = kol(a); P.elR = { p: q, k: [0, -Math.cos(a), Math.sin(a) + .15], b: [1, 0, 0], dirsek: [-.4, 0, -1] }; const l = yum(kis((u - .1) / .5)); P.elL = { p: [.08 + .48 * l, 1.10 - .04 * l, .32 - .22 * l], k: [.5, -.2, .4], b: [-1, 0, 0], dirsek: [.6, -.5, -.8] }; top = [q[0], q[1] - Math.cos(a) * .10, q[2] + Math.sin(a) * .10]; }
    else { const u = t - 3.5, s = yum(kis(u / .30)), g = yum(kis((u - 1.7) / .9)), se = kis((u - 3.3) / .35) * (1 - kis((u - 5.2) / .6)); z = -.45 + .16 * yum(kis(u / .35)); omuzZ = .30 * (1 - g); const a = .10 + 1.75 * s * (1 - g), q = kol(a, 1);
      const d = { ayakL: { p: [.10, .09, .34], yon: .05 }, ayakR: { p: [.20, .13, -.52], egim: .9, yon: -.2, ac: .3 }, kalca: [.02, -.24, .02], kalcaD: [.24, .16, 0], bel: [.26, 0, 0], gogus: [.10, .1, 0], bas: [-.46, -.1, 0], elL: { p: [.62, 1.02, .02], k: [.8, -.1, .3], b: [-1, 0, 0], dirsek: [.3, -.3, -1] } }, dur = { ayakL: { p: [.13, .09, .08], yon: .15 }, ayakR: { p: [-.13, .09, -.05], egim: 0, yon: -.2, ac: .1 }, kalca: [0, -.02, 0], kalcaD: [0, 0, 0], bel: [0, 0, 0], gogus: [-.02, 0, 0], bas: [.02, 0, 0], elL: { p: [.30, .93 + .75 * se, .10 + .06 * se], k: [-.2, -.9 + 1.8 * se, .3], b: [-1, 0, .1], dirsek: [1, -.3, -.4] } };
      for (const n in d) { if (Array.isArray(d[n])) P[n] = d[n].map((x, k) => x + (dur[n][k] - x) * g); else { const A = d[n], B = dur[n]; P[n] = { ...B }; for (const m in B) P[n][m] = Array.isArray(B[m]) ? A[m].map((x, k) => x + (B[m][k] - x) * g) : typeof B[m] === "number" ? (A[m] || 0) + (B[m] - (A[m] || 0)) * g : B[m]; } } const e = [-.31, .93 + .78 * se, .10 + .06 * se]; P.elR = { p: q.map((x, k) => x + (e[k] - x) * g), k: [0, -Math.cos(a) * (1 - g) - .9 * g + 1.8 * se, Math.sin(a) + .2], b: [1, 0, 0], dirsek: [-.7, -.3, -.6] }; }
    return { P, z, top };
  }

  function oyun(iki) {
    let grup, S, fz, kfz, lob, golge, supAg, supAg2, komsu, halk, topAg, spot, mT = -1, zum = 0, bakX = 0, kareler, ks = [], kamB = kamYeni(), pinler = [], top, eldeTop, faz, fazT, aktif, kare, atis, puan, mesaj, mesajT, bitti, bitisT, bitirildi, topS, yer, kalanOnce;
    // Dünya: O.bowl salonu (ışığı pişmiş), 7 x 10 lobut tek örnek ağda (sıra: kulvar * 10 + lobut; orta kulvar 3, komşu oyuncunun kulvarı 1)
    const ORTA = 3, KOM = 1, E = new Float32Array(16), M4 = new THREE.Matrix4();
    function dunya(g) {
      const B = O.bowl; S = B.salon(g); fz = lobutFizik(LB); kfz = lobutFizik({ ...LB, ox: (KOM - 3) * LB.ARA }); lob = new THREE.InstancedMesh(B.lobutGeo(), B.lobutM(), LB.KUL * 10); lob.name = "lobutlar"; lob.frustumCulled = false; lob.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(lob);
      const gg = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2); golge = new THREE.InstancedMesh(gg, B.golgeM(), LB.KUL * 10 + 2); golge.name = "temasGolge"; golge.frustumCulled = false; golge.renderOrder = 2; golge.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(golge); O.ayna.disla(golge);
      for (let k = 0; k < LB.KUL; k++) { if (k === ORTA || k === KOM) continue; const f = lobutFizik({ ...LB, ox: (k - 3) * LB.ARA }); for (let i = 0; i < 10; i++) { f.yaz(i, lob.instanceMatrix.array, (k * 10 + i) * 16); golgeKoy(k * 10 + i, (k - 3) * LB.ARA + f.P[i].x0, f.P[i].z0, .19, .62); } }
      const supYap = x => { const q = new THREE.Group(), Y = O.Y, m = new THREE.MeshStandardMaterial({ name: "supurge", color: 0x101114, roughness: .5, metalness: .3 }); q.add(Y.kutu(1.40, .13, .035, m, 0, .085, 0), Y.kutu(1.40, .03, .05, new THREE.MeshStandardMaterial({ name: "supurgeLastik", color: 0x050505, roughness: .9 }), 0, .018, 0)); for (const s of [-1, 1]) q.add(Y.kutu(.03, .62, .03, m, s * .68, .40, .01)); q.position.set(x, .9, LB.LZ - .30); q.visible = false; g.add(q); return q; }; supAg = supYap(0); supAg2 = supYap((KOM - 3) * LB.ARA);
      // Hareketli nesnelerin ışığı: faul çizgisinin üstündeki spot (gölgeli), kulvar şeritlerinin mavi payı, lobut yuvasından gelen soğuk dolgu
      spot = new THREE.SpotLight(0xffdfb8, 22, 9, .95, .7, 2); spot.position.set(.7, 3.5, -2.1); spot.target.position.set(-.2, .7, .1); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = .5; spot.shadow.camera.far = 6; spot.shadow.bias = -.0008; spot.shadow.normalBias = .008; g.add(spot, spot.target); const mv = new THREE.PointLight(0x5a8cff, 1.5, 5, 2); mv.position.set(0, .15, .9); g.add(mv); const dg = new THREE.PointLight(0xffd9b0, 9, 9, 2); dg.position.set(-3.6, 3.1, -1.6); g.add(dg); const dg2 = new THREE.PointLight(0xffd9b0, 9, 8, 2); dg2.position.set(4.6, 3.1, -2.6); g.add(dg2);
      komsu = { I: O.insan.yap("kisi4", { es: O.insan.ES.rb, boy: 1.70, golge: false }), g: new THREE.Group(), top: B.top(3), t: 4.2, at: 0, vur: 0 }; komsu.g.add(komsu.I.kok); komsu.g.position.set((KOM - 3) * LB.ARA, 0, -2.7); g.add(komsu.g, komsu.top); { const t = new THREE.Mesh(new THREE.PlaneGeometry(.95, .95).rotateX(-PI / 2), O.lokal.temasM()); t.position.y = .004; t.renderOrder = 2; komsu.g.add(t); O.ayna.disla(t); }
      halk = O.lokal.insanlar(g, [{ ad: "kisi5", hal: "izleyen", x: 3.75, z: -.62, ry: -.25, boy: 1.82 }, { ad: "kisi2", hal: "izleyen2", x: 4.62, z: -.95, ry: .2, boy: 1.67 }]);
    }
    function golgeKoy(n, x, z, en, guc) { const e = golge.instanceMatrix.array, o = n * 16; e.fill(0, o, o + 16); if (guc > .01) { e[o] = en; e[o + 5] = guc; e[o + 10] = en; e[o + 12] = x; e[o + 13] = .0025; e[o + 14] = z; } else e[o + 13] = -5; e[o + 15] = 1; }
    // Lobut makinesi: t (sn) top çukura girince başlar. Süpürge iner, ayaktakiler yukarı alınır, düşenler süpürülür, lobutlar yerine konur.
    const MK = { in: [.40, .62], kal: [.50, .86], sup: [.90, 1.28], yer: [1.34, 1.88], kalk: [1.80, 2.05] };
    function makine(f, ag, t) {
      const u = (q, a = 0) => yum(kis((t - q[0]) / (q[1] - q[0]))); if (t < 0 || t > MK.kalk[1] + .05) { ag.visible = false; f.supur(null); return 0; } ag.visible = t > MK.in[0]; ag.position.y = .78 * (1 - u(MK.in) + u(MK.kalk)); const g = kis((t - MK.sup[0]) / (MK.sup[1] - MK.sup[0])), don = kis((t - MK.sup[1]) / .35), z = LB.LZ - .30 + 1.32 * yum(g) * (1 - yum(don)); ag.position.z = z; if (g > 0 && g < 1) f.supur(z, 1.32 / (MK.sup[1] - MK.sup[0]) * 1.3); else f.supur(t > MK.in[1] && g === 0 ? z : null, 0); return 1.05 * u(MK.kal) * (1 - u(MK.yer)); }
    function pinDiz() { const k = []; for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) k.push([(c - r / 2) * 0.78, ZP + r * 0.9]); return k; }
    function pinSifirla(hepsi) {
      pinDiz().forEach((q, i) => { const pn = pinler[i]; if (hepsi || pn.ayakta) { pn.ayakta = true; pn.x = q[0]; pn.z = q[1]; fz.diz(fz.P[i]); } else fz.P[i].gor = false; });
    }
    function tablo() {      // skor ekranı: oyuncu başına 5 tur
      S.skor.yaz({ baslik: "JAWK BOWL", tur: T("Tur") + " " + Math.min(KARE, kare + 1) + "/" + KARE, aktif: bitti ? -1 : aktif, satir: ks.map((_, i) => ({ ad: iki ? String(AD[i]).toUpperCase() : T("SEN"), kare: kareler[i], toplam: puan[i] })) });
    }
    function yaz() {
      const pc = (iki ? ks.map((_, i) => puan[i]) : [puan[0]]), pm = Math.round(Math.abs(Math.sin(topS)) * 10);
      const cubuk = "▓".repeat(pm) + "░".repeat(10 - pm), ikon = faz === "hazir" ? "  🎳 " + cubuk : "";
      if (iki) { O.solYaz(AD[0] + " 🎳 " + pc[0] + (aktif === 0 ? " ◀" : "")); O.sagYaz(AD[1] + " 🎳 " + pc[1] + (aktif === 1 ? " ◀" : "")); hud(T("Tur") + " " + (kare + 1) + "/" + KARE + ikon + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Tur") + " " + (kare + 1) + "/" + KARE + "   🎳 " + pc[0] + ikon + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman(), h = Math.min(dt, .05); O.bowl.uNis.value.set(gx(ks[aktif].aim), faz === "hazir" && !bitti ? 1 : Math.max(0, O.bowl.uNis.value.y - dt * 5), 0, 0); S.vd.guncelle(dt);
      // Orta kulvar: lobut fiziği ve makine
      if (mT >= 0) { mT += dt; if (mT > 2.3) mT = -1; } const kal = makine(fz, supAg, mT), v = fz.adim(h); if (v > 2.2 && zm - (fz.sesT || 0) > .09) { fz.sesT = zm; O.cal("lobutDevril", Math.min(.5, v * .06), 1.05 + Math.random() * .25); } lobYaz(fz, ORTA, kal);
      // Komşu oyuncu
      { const q = komsu; q.t += dt; if (q.t > TUR) { q.t -= TUR; q.at = 0; q.vur = 0; } const r = komsuAt(q.t), ox = (KOM - 3) * LB.ARA; q.g.position.z = r.z; q.I.poz(r.P); if (r.top) { q.top.position.set(ox + r.top[0], r.top[1], r.z + r.top[2]); q.top.rotation.x = 0; q.sap = 0; q.top.userData.isik(.55); } else { if (!q.at) { q.at = 1; q.x0 = q.top.position.x - ox; q.z0 = q.top.position.z; q.y0 = q.top.position.y; q.hx = (Math.random() - .5) * .5; q.bt = 0; } q.bt += dt; const z = q.z0 + q.bt * 8.2, u = kis((z - q.z0) / (LB.LZ - q.z0)), x = q.x0 + (q.hx - q.x0) * u * u, y = Math.max(LB.TR, q.y0 - q.bt * 2.4) - (z > LB.LZ + .95 ? .12 : 0); q.top.position.set(ox + x, y, z); q.top.rotation.x = q.bt * 8.2 / LB.TR * .7; q.top.visible = z < LB.LZ + 1.5; q.top.userData.isik(topIsik(z)); Object.assign(kfz.T, { var: z > LB.LZ - .6 && z < LB.LZ + 1.4, x, y: LB.TR, z, vx: 0, vz: 7 });
          if (z > LB.LZ - .16 && !q.vur) { q.vur = 1; q.mT = 0; kfz.P.forEach((b, i) => { if (b.d || !b.gor) return; const d = Math.abs(b.x0 - x), y0 = d < .19 + (b.z0 - LB.LZ) * .22; if (y0 || Math.random() < .35) kfz.devir(i, b.x0 - x + (Math.random() - .5) * .1, .3, y0 ? 6.5 : 4, (b.z0 - LB.LZ) / 7 + (y0 ? 0 : .06)); }); } }
        q.top.visible = q.top.visible || !!r.top; let k2 = 0; if (q.vur) { q.mT += dt; const t = q.mT - .9; k2 = makine(kfz, supAg2, t); if (t > 1.32 && q.vur === 1) { q.vur = 2; kfz.P.forEach(b => kfz.diz(b)); } } else makine(kfz, supAg2, -1); kfz.adim(h); lobYaz(kfz, KOM, k2); golgeKoy(71, q.top.position.x, q.top.position.z, .34, r.top ? 0 : .9); }
      halk.guncelle(zm); lob.instanceMatrix.needsUpdate = golge.instanceMatrix.needsUpdate = true;
      const yu = faz === "yuru" && !bitti; top.visible = yu; golgeKoy(70, top.position.x, top.position.z, .34, yu && top.position.y > 0 ? kis(1.25 - (top.position.y - LB.TR) * 4) * .9 : 0);
      // Atanın gözü: nişanda omuz hizasında; top uzaklaştıkça bakış lobutlara yoğunlaşır (görüş açısı daralır), sonra geri açılır
      const uz = yu ? yum(kis(((top.position.z / LB.LZ) - .12) / .62)) : faz === "bekle" ? 1 : 0; zum += (uz - zum) * (1 - Math.exp(-dt * (uz > zum ? 5 : 3.2))); const a = gx(ks[aktif].aim); bakX += ((yu ? gx(yer.x, yer.z) * .5 : 0) - bakX) * us(dt, 4);
      kamB.poz.set(a * (1 - zum * .35), GOZ_Y - .14 * zum, GOZ_Z + .35 * zum); kamB.bak.set(a * (1 - zum) * .75 + bakX * zum * .4, .52 - .33 * zum, LB.LZ + .35); O.fov(50 - 35.5 * zum); O.hPoz.copy(kamB.poz); O.hBak.copy(kamB.bak);
    }
    const topIsik = z => { const u = kis(z / LB.LZ); return .85 - .30 * yum(kis(u * 2.2)) + .95 * yum(kis((u - .86) / .12)); };
    function lobYaz(f, k, kal) { const e = lob.instanceMatrix.array, ox = (k - 3) * LB.ARA; for (let i = 0; i < 10; i++) { const n = k * 10 + i, b = f.P[i]; f.yaz(i, e, n * 16, kal); const yk = b.d ? b.p[1] - .05 : kal; golgeKoy(n, ox + (b.d ? b.p[0] : b.x0), b.d ? b.p[2] : b.z0, b.d ? .28 : .19, b.gor && (b.d ? b.p[2] : 0) < LB.LZ + .95 ? .62 * kis(1 - yk * 5) : 0); } }
    function at() {
      const s = ks[aktif]; if (faz !== "hazir" || fazT > 0 || bitti) return;
      const pm = Math.abs(Math.sin(topS)); yer = { x: s.aim, z: Z0, hook: (pm - 0.7) * 2.2, v: 13 + pm * 6, ilk: s.aim, t: 0 }; faz = "yuru"; fazT = 0; O.cal("bowlingAt", 0.65, 0.9 + pm * 0.2);
    }
    function dusur(pn, dx, dz, hiz = 9.5, bek = 0) { if (!pn.ayakta) return; pn.ayakta = false; fz.devir(pinler.indexOf(pn), dx, dz, hiz, bek); }
    function topAdim(dt) {
      yer.t += dt; yer.z += yer.v * dt; const u = Math.max(0, (yer.z - Z0) / (ZP - Z0)); yer.x = yer.ilk + yer.hook * u * u;
      // Görüntü yolu metre cinsinden: elden kulvara iner, sonra yuvarlanır; olukta alçalır, lobutlardan sonra çukura düşer
      const Zm = gz(yer.z), bir = kis(yer.t / .20), q = yum(bir), olk = yer.oluk ? 1 : 0, oy = top.position.x, oz = top.position.z; yer.ol = (yer.ol || 0) + (olk - (yer.ol || 0)) * us(dt, 16);
      const yb = LB.TR - .088 * yer.ol - (Zm > LB.LZ + .97 ? Math.min(.10, (Zm - LB.LZ - .97) * .9) : 0); top.position.set(gx(yer.ilk) + (gx(yer.x, yer.z) - gx(yer.ilk)) * q, yb + (.40 - yb) * (1 - bir * bir), -.55 + (Zm + .55) * q); if (yer.t < .03) top.quaternion.identity();
      { const dx = top.position.x - oy, dz = top.position.z - oz, l = Math.hypot(dx, dz); if (l > 1e-4 && l < 3) top.quaternion.premultiply(donQ.setFromAxisAngle(donE.set(dz / l, 0, -dx / l), l / LB.TR * .62)); } top.userData.isik(topIsik(Zm));
      Object.assign(fz.T, { var: !yer.oluk && Zm > LB.LZ - .7, x: top.position.x, y: top.position.y, z: Zm, vx: 0, vz: yer.v * LB.LZ / (ZP - Z0) * (Zm > LB.LZ ? .36 : 1) });
      if (Math.abs(yer.x) > GENIS - 0.1 && yer.z < ZP - 1) { yer.x = Math.sign(yer.x) * (GENIS + 0.3); yer.hook = 0; yer.ilk = yer.x; if (!yer.oluk) { yer.oluk = true; O.cal("duvarCarp", 0.4, 0.7); } }
      if (!yer.oluk) pinler.forEach(pn => {
        if (!pn.ayakta) return; const dx = pn.x - yer.x, dz = pn.z - yer.z;
        if (dx * dx + dz * dz < (TR + (iki?0.26:O.Z().kolay?0.48:O.Z().zor?0.16:0.26)) ** 2) { dusur(pn, dx * .39 || 0.02, 0.16 + Math.abs(dz) * .2, 5.5 + yer.v * .32); O.cal("lobutDevril", 0.75, 0.92 + Math.random() * 0.18); pinler.forEach(q => { if (q.ayakta && Math.hypot(q.x - pn.x, q.z - pn.z) < 1.0 && Math.random() < 0.72) dusur(q, q.x - pn.x + (Math.random() - 0.5) * 0.4, q.z - pn.z + 0.3, 5.2, .05 + Math.random() * .06); }); }
      });
      if (yer.z > ZP + 4) { faz = "bekle"; fazT = 1.3; mT = 0; fz.T.var = false; top.visible = false; }
    }
    const donQ = new THREE.Quaternion(), donE = new THREE.Vector3();
    function elPoz() { if (faz === "bekle") return bowlingElDurusu("yuru", 9); const sl = Math.sin(topS) * .010; if (faz === "hazir") eldeTop.position.y = sl; return bowlingElDurusu(faz, yer?.t, eldeTop, sl); }
    return {
      id: iki ? "bowling2" : "bowling", esi: iki ? "bowling" : undefined, ad: iki ? "Bowling Düellosu" : "Bowling", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Sağa sola adım atıp nişan alın; güç çubuğu ortadayken kolunuzu aşağıdan öne savurup topu fırlatın. Sırayla oynanır, 5 turun toplamı yüksek olan kazanır" : "Sağa sola adım atıp nişan al; güç çubuğu ortadayken kolunu aşağıdan öne savurup topu fırlat. 5 turda mümkün olduğunca çok lobut devir; strike ve spare bonus verir",
      ogretici: [
        { tr: "Sağa sola adım at: nişan al", a: { ...PZ.duz, x: -0.3 }, b: { ...PZ.duz, x: 0.3 }, efekt: "🎯↔️", sonuc: "" },
        { tr: "Güç çubuğu ortadayken kolunu aşağıdan öne savur", a: { yan: true, kol: -0.9, x: 0.1 }, b: { yan: true, kol: 1.9, x: 0.1 }, efekt: "⬆️🎳", sonuc: "Top fırlar" },
        { tr: "Lobutları devir", a: PZ.duz, b: PZ.duz, efekt: "🎳💥", sonuc: "Hepsini devirirsen strike" },
        { tr: "5 turun toplamı kazanır", a: PZ.duz, b: PZ.duz, efekt: "🏆🎳", sonuc: iki ? "Sırayla oynanır" : "Strike ve spare bonus verir" }
      ],
      kur() {
        grup = grupYap(); kareler = [[], []]; pinler = pinDiz().map(q => ({ x: q[0], z: q[1], ayakta: true })); dunya(grup);
        top = O.bowl.top(0); grup.add(top); eldeTop = new THREE.Group(); { const t = O.bowl.top(0); t.position.set(...TOP_EL); t.quaternion.setFromUnitVectors(new THREE.Vector3(-.13, .76, -.56).normalize(), new THREE.Vector3(.20, .94, .06).normalize()); t.userData.isik(.9); eldeTop.add(t); eldeTop.userData.t = t; }
        ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = new THREE.Group(); grup.add(s.g); ks.push(s); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, aim: 0, arm: true, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0, 0, 0.68, PI)); ch.forEach(q => { q.kok.visible = false; });
        aktif = 0; kare = 0; atis = 0; puan = [0, 0]; mesaj = ""; mesajT = 0; bitti = false; bitirildi = false; bitisT = 0; faz = "hazir"; fazT = 1.0; topS = 0; yer = { x: 0, z: Z0, hook: 0, v: 0, ilk: 0, t: 0 }; kalanOnce = 10;
        kareler = [[], []]; mT = -1; zum = 0; bakX = 0; pinSifirla(true); sahne_(0.016); yaz(); tablo();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      fpsOyuncu() { return aktif ?? 0; },
      fpsPoz(i) { return bitti || i!==aktif ? {tutus:"bowling",nesne:null,poz:[{gizle:true},{gizle:true}]} : elPoz(); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🎳 " + puan[0] + "  •  🎳 " + puan[1] }); } else O.bitir(puan[0], { baslik: T("Oyun bitti!"), satir: "🎳 " + puan[0] }); }
          return 0;
        }
        mesajT = Math.max(0, mesajT - dt); fazT = Math.max(0, fazT - dt); topS += dt * 2.4;
        const s = ks[aktif], sal = s.salla || 0; ks.forEach(q => surus(q, dt, { vmax: 0, don: 0 }, iki)); ks.forEach(q => { q.x = 0; q.z = 0; q.salla = 0; });
        if (faz === "hazir") {
          if (O.kameraKontrol()) { if (s.kamT > 0) s.aim += (sinirla(-s.kayH, -1, 1) * (GENIS - 0.6) - s.aim) * us(dt, 12); if (sal > 0) at(); }      // yana adım: nişan • kolu aşağıdan savur: atış
          else { s.aim = sinirla(s.aim - s.dir * 2.4 * dt, -GENIS + 0.6, GENIS - 0.6); if (s.elH < 0.5) s.arm = true; if (s.arm && s.elH > 0.78 && s.el > 0.55) { s.arm = false; at(); } }
        } else if (faz === "yuru") topAdim(dt);
        else if (faz === "bekle" && fazT <= 0) {
          const ayakta = pinler.filter(pn => pn.ayakta).length, dusen = kalanOnce - ayakta; kalanOnce = ayakta;
          let pt = dusen; if (atis === 0 && ayakta === 0) { pt += 5; mesaj = "💥 " + T("Strike!"); mesajT = 1.8; S.vd.yazi(T("Strike!").toUpperCase()); O.cal("kazan", 0.8); } else if (atis === 1 && ayakta === 0) { pt += 3; mesaj = "✨ " + T("Spare!"); mesajT = 1.8; S.vd.yazi(T("Spare!").toUpperCase(), "#8fe6ff"); O.cal("kazan", 0.6); } else if (dusen === 0) { mesaj = T("Oluk!"); mesajT = 1.4; O.cal("yanlis", 0.4); } else { mesaj = "🎳 +" + dusen; mesajT = 1.2; }
          puan[aktif] += pt; { const k = kareler[aktif][kare] ||= []; k[atis] = dusen; k[2] = puan[aktif]; }
          if (atis === 0 && ayakta > 0) { atis = 1; faz = "hazir"; fazT = 0.7; pinSifirla(false); }
          else {
            atis = 0; kalanOnce = 10; pinSifirla(true); const son = !iki || aktif === 1;
            if (iki) { aktif = 1 - aktif; if (aktif === 0) kare++; } else kare++;
            if (kare >= KARE) { bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); } else { faz = "hazir"; fazT = 0.7; }
          }
        }
        sahne_(dt); yaz(); tablo();
        return 0;
      },
      tus(k) { const t = String(k); const ok1 = iki ? (aktif === 0 ? (t === "w" || t === " ") : (t === "ArrowUp" || t === "Enter")) : (t === " " || t === "ArrowUp" || t === "w" || t === "Enter"); if (ok1) at(); },
      dokun() { if (!iki) at(); },
      pozAra: true, poz(P, dt, ara) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033, ara); }); }
        else girdiOku(ks[0], P, dt || 0.033, ara);
      },
      onizle() { this.ac(); ks[0].aim = 0.3; faz = "yuru"; yer = { x: .12, z: ZP - .2, hook: 0, v: 15, ilk: .12, t: 1 }; top.position.set(.05, LB.TR, LB.LZ - .1); topAdim(.012); for (let i = 0; i < 9; i++) sahne_(.016); O.fov(46); O.hPoz.set(iki ? -.62 : .62, .62, LB.LZ - 2.05); O.hBak.set(0, .24, LB.LZ + .3); }
    };
  }
  return [oyun(false), oyun(true)];
}
