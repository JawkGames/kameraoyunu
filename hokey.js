// Interactive Game — MASA HOKEYİ (1 kişi, robota karşı) ve HOKEY DÜELLOSU (2 kişi)   (v5.153)
// Salondaki masa hokeyi (beyaz masa, kırmızı çizgiler, ışıklı kenar). Her oyuncunun bir tokmağı var:
//  • Gövdeni sağa sola YATIR: tokmak o yana kayar (yalnız yatarak).
//  • Kollarını YUKARI kaldır: tokmak ileri atılır; kollar havada kalırsa ileride bekler, indirince geri gelir.
//    İleride beklerken de yatarak sağa sola gider. Orta çizgiyi geçemez.
//  • Kolları ne kadar hızlı kaldırırsan tokmak o kadar hızlı atılır: o kadar sert vurur.
//  • Disk tokmağın neresine değerse o yöne seker (sağ kenarından vurursan sağa doğru gider).
// 5 golü ilk atan ya da süre bitince önde olan kazanır. 2 kişide ekran ikiye bölünür, herkes kendi ucundan bakar.
import ortakKur from "./yeniOrtak.js";
import { OL, MY } from "./hokey-masa.js";
export default function hokeyKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, sinirla } = O;
  const { us, grupYap, oyuncuYeni, girdiOku, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, GX = 3.0, GZ = 5.2, KALE = 1.05, SR = 0.42, PR = 0.3, HEDEF = 5, ILERI = 2.6, EL_ALT = .16, EL_UST = .64, AT_HIZ = 24;
  // Göz (m): oyun yüzeyinden yükseklik, tokmağın gerisi, bakış eğimi. Baş tokmağı bütünüyle izlemez, kol uzanır (KAM_X, KAM_Z: izleme payı)
  const KAM_Y = .46, KAM_GERI = .47, KAM_EGIM = Math.tan(.345), KAM_X = .72, KAM_Z = .42, KAM_FOV = 60;
  // GX / GZ: oyun alanının yarı eni / yarı boyu • SR tokmak, PR disk yarıçapı • ILERI: tokmağın atılınca gittiği yol • EL_ALT / EL_UST: tokmağın geride / tam ileride olduğu el yüksekliği (0,1 göğüs, 0,45 omuz) • AT_HIZ: en yüksek atılış hızı

  const TOKMAK = [0x8e0f12, 0x0d2f86];
  function oyun(iki) {
    let halk, rakip = [], grup, masa, robot, diskG, spot, ks = [], kamB = [kamYeni(), kamYeni()], disk, pv, sure, bitti, bitisT, bitirildi, gol, dur, mesaj, mesajT, bot;
    // oyuncu i: 0 yakın uç (z < 0, +z'ye bakar), 1 uzak uç (z > 0, -z'ye bakar)
    const yon = i => i ? -1 : 1, taban = i => yon(i) * -(GZ - 0.75), sinirZ = i => yon(i) * -(PR + SR + 0.05);
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🏒 " + gol[0]); O.sagYaz(AD[1] + " 🏒 " + gol[1]); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); } else hud("⏱ " + sn + "   🏒 " + gol[0] + " - " + gol[1] + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function oyuncuDurus(q, s, D) {      // masanın ucunda ayakta: kolu tokmakta, atılınca uzanır
      O.durusSifir(D); const u = s.ileri || 0;
      D.rKolX = D.lKolX = 0.9 + u * 0.6; D.rDirX = D.lDirX = 0.5 - u * 0.4; D.lKolZ = -0.12; D.rKolZ = 0.12; D.govdeX = 0.18 + u * 0.15; D.govdeY = 0; D.basX = 0.1;
      O.durusUygula(q, D);
    }
    // Karşı oyuncunun gövdesi (yalnız öbür ekranda görünür): ağırlık tokmağın gittiği yana kayar, atılışta öne uzanır, gözü diskte
    function rakipDurus(r, s, i, dt) {
      const y = yon(i), tx = y * s.x * OL, tz = (s.z - taban(i)) * y * OL + .75 * OL + .47, u = s.ileri || 0; r.x += (tx - r.x) * us(dt, 7); const kx = r.x * .42, dx = y * disk.position.x * OL - kx, dz = (disk.position.z * y + GZ) * OL + .3, bak = sinirla(Math.atan2(dx, dz), -.7, .7), don = sinirla(.10 - (tx - kx) * .5 + u * .22, -.35, .45);
      r.I.poz({ kalca: [kx, -.075 - .03 * u, .02 + .06 * u], kalcaD: [.22 + .10 * u, don * .4, -kx * .25], bel: [.20 + .12 * u, don * .4, -kx * .3], gogus: [.18 + .10 * u, don * .6, 0], bas: [-.14 - .20 * u, bak - don, 0], ayakL: { p: [.21, .09, .06], yon: .22 }, ayakR: { p: [-.21, .09, -.10], yon: -.28 }, elR: { p: [tx - .012, MY + .118, tz - .085], k: [.05, -.42, 1], b: [1, .05, 0], dirsek: [-1, -.25, -.55] }, elL: { p: [.33, MY + .075, .335], k: [.25, -.12, 1], b: [-1, -.1, 0], dirsek: [1, .1, -.6] } });
    }
    function sahne_(dt) {
      masa.guncelle(dt, O.zaman()); masa.sayac(gol[0], gol[1], sure); halk.guncelle(O.zaman()); rakip.forEach((r, i) => rakipDurus(r, ks[i], i, dt));
      ks.forEach((s, i) => { s.g.position.set(s.x * OL, MY + .0008, s.z * OL); s.kok.position.set(s.x * OL * .85, 0, yon(i) * -(GZ * OL + .3)); s.kok.rotation.y = i ? 0 : PI; });
      if (bot) { bot.g.position.set(bot.x * OL, MY + .0008, bot.z * OL); robot.hedef(bot.g.position.x, MY + .052, bot.g.position.z, dt); }
      diskG.position.set(disk.position.x * OL, MY + .0012, disk.position.z * OL); diskG.rotation.y += (pv.x - pv.z) * dt * .4;
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => oyuncuDurus(q, ks[i], i ? ks[i].D : O.D));
      // Birinci şahıs: masanın başında, hafif öne eğik ayakta. Tokmak dünyadaki yerinde durur; aynı yere çizilen eldeki tokmağı sağ el kavrar.
      ks.forEach((s, i) => { const y = yon(i), t = taban(i), z = (t + (s.z - t) * KAM_Z) * OL - y * KAM_GERI, x = s.x * OL * KAM_X; kamB[i].poz.set(x, MY + KAM_Y, z); kamB[i].bak.set(x, MY + KAM_Y - KAM_EGIM * 2, z + y * 2); });
      if (!iki) { O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { O.hPoz.set(1.9, 2.3, -.4); O.hBak.set(0, .8, 0); O.ikiTakip({ x: ks[0].x * OL, z: ks[0].z * OL }, { x: ks[1].x * OL, z: ks[1].z * OL }, { y: 2.3, geri: 1.2, ileri: .6, hep: true, bol: true, kameralar: kamB }); }
    }
    function merkez(kim) {
      // v5.154: her tur başında disk ortadan bir oyuncuya doğru atılır (gol yiyene; ilk turda rastgele)
      const hedef = kim === 0 || kim === 1 ? kim : (Math.random() < 0.5 ? 0 : 1);
      disk.position.set(0, 0.01, 0); pv.x = (Math.random() - 0.5) * 2.4; pv.z = yon(hedef) * -4.2;
      ks.forEach((s, i) => { s.x = 0; s.z = taban(i); s.vx = s.vz = 0; s.ileri = 0; });
      if (bot) { bot.x = 0; bot.z = taban(1); bot.vx = bot.vz = 0; }
    }
    // tokmak - disk çarpışması: değme noktasının yönünde seker (kenarından vurulan disk o yana gider), tokmağın hızı kadar sert
    function vur(t, geri) {      // geri (sn): tokmağın bu alt adımdaki yeri kare sonundakinden bu kadar geride; hızlı atılış diskin üstünden atlamaz
      const tx = t.x - t.vx * geri, tz = t.z - t.vz * geri, dx = disk.position.x - tx, dz = disk.position.z - tz, d = Math.hypot(dx, dz) || 0.001;
      if (d >= SR + PR) return;
      const nx = dx / d, nz = dz / d; disk.position.x = tx + nx * (SR + PR); disk.position.z = tz + nz * (SR + PR);
      const rel = (pv.x - t.vx) * nx + (pv.z - t.vz) * nz;
      if (rel < 0) {
        pv.x -= 1.95 * rel * nx; pv.z -= 1.95 * rel * nz; const sp = Math.hypot(pv.x, pv.z);
        if (sp < 2.5) { pv.x = nx * 2.5; pv.z = nz * 2.5; }
        if (!t.sesT || O.zaman() - t.sesT > 0.12) { t.sesT = O.zaman(); O.cal("hokeyVur", 0.4 + Math.min(0.4, sp / 40), 0.9 + Math.min(sp / 40, 0.4)); }
      }
    }
    // oyuncunun tokmağı: x yalnız gövde yatışıyla; kollar yukarı = ileri (kaldırış hızı = atılış hızı), indirince geri
    function tokmak(s, i, dt) {
      const kam = O.kameraKontrol() && s.kamT > 0, y = yon(i), ox = s.x, oz = s.z;
      const yat = kam ? s.yatH : s.tusX || 0, hx = sinirla(-y * yat * 1.25, -1, 1) * (GX - SR - 0.05);      // ekranda sağa yatınca tokmak ekranın sağına
      s.x += (hx - s.x) * us(dt, 38);
      // v0.46: tokmak eşik beklemez, kolların yüksekliğini aynı anda izler; tokmağın hızı (vuruş gücü) kolun kalkış hızıdır
      const u = kam ? sinirla((s.elH - EL_ALT) / (EL_UST - EL_ALT), 0, 1) : s.tusYukari ? 1 : 0, fark = taban(i) + y * ILERI * u - s.z;
      s.z += sinirla(kam ? fark * O.uyumlu(fark, .3, dt, 12, 50) : fark, -AT_HIZ * dt, AT_HIZ * dt);
      s.z = y > 0 ? Math.min(s.z, sinirZ(i)) : Math.max(s.z, sinirZ(i));      // orta çizgiyi geçemez
      s.ileri = Math.abs(s.z - taban(i)) / ILERI;
      s.vx = (s.x - ox) / Math.max(dt, 1e-3); s.vz = (s.z - oz) / Math.max(dt, 1e-3);
      const ilk = s.vz * y; if (ilk > 6 && s.ileri > .12 && !s.yukari) { s.yukari = 1; O.cal("tokmakKay", 0.45, 0.95 + Math.min(0.25, ilk / 60)); } else if (s.ileri < .08) s.yukari = 0;
    }
    return {
      kamOnce(i) { rakip.forEach((r, j) => { r.g.visible = i !== j; }); },      // kendi gövdesi kendi gözünden çizilmez
      id: iki ? "hokey2" : "hokey", esi: iki ? "hokey" : undefined, fpsPoz: (i, kam) => kam && ks[i] ? O.ekipman.tokmak.poz(ks[i].elde, ks[i].g.position, kam, Math.min(1, ks[i].ileri || 0)) : { tutus: "hokey" }, ad: iki ? "Hokey Düellosu" : "Masa Hokeyi", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Gövdenizi sağa sola yatırarak tokmağı götürün. Kollarınızı yukarı kaldırınca tokmak ileri atılır: ne kadar hızlı kaldırırsanız o kadar sert vurur. Diski rakibin kalesine sokun, 5 golü ilk atan kazanır" : "Gövdeni sağa sola yatırarak tokmağı götür. Kollarını yukarı kaldır: tokmak ileri atılır, ne kadar hızlı kaldırırsan o kadar sert vurur. Diski robotun kalesine sok",
      ogretici: [
        { tr: "Gövdeni sağa sola yatır: tokmak o yana gider", a: { ...PZ.duz, egim: -0.3 }, b: { ...PZ.duz, egim: 0.3 }, efekt: "🏒↔️", sonuc: "" },
        { tr: "Kollarını yukarı kaldır: tokmak ileri atılır", a: PZ.duz, b: PZ.yukari, efekt: "⬆️🏒", sonuc: "Hızlı kaldırırsan sert vurur" },
        { tr: "Kollar havada: tokmak ileride bekler", a: PZ.yukari, b: PZ.yukari, efekt: "🙌🏒", sonuc: "İndirince geri gelir" },
        { tr: "Diski rakibin kalesine sok", a: PZ.duz, b: PZ.duz, efekt: "🔴🥅", sonuc: "Kenarından vurursan o yana gider. 5 gol atan kazanır" }
      ],
      kur() {
        const H = O.hokey; grup = grupYap(); O.lokal.bar(grup); masa = H.masa(grup); O.oda.kayit.get("bar").engel = [masa.g]; diskG = H.disk(); grup.add(diskG); disk = { position: new THREE.Vector3() }; pv = { x: 0, z: 0 }; ks = [];
        for (let i = 0; i < (iki ? 2 : 1); i++) { const s = oyuncuYeni(i), r = TOKMAK[i]; s.g = H.tokmak(r); s.elde = H.tokmak(r); grup.add(s.g); s.kok = new THREE.Group(); grup.add(s.kok); ks.push(s); }
        if (!iki) { bot = { g: H.tokmak(TOKMAK[1]), x: 0, z: GZ - 0.75, vx: 0, vz: 0 }; grup.add(bot.g); robot = H.robot(grup); } else bot = null;
        halk = O.lokal.insanlar(grup, [{ ad: "kisi3", hal: "barmen", x: -.95, z: 5.42, ry: PI, boy: 1.80 }, { ad: "kisi2", hal: "tabure", x: 2.0, z: 4.02, ry: 0, boy: 1.68, otur: .74, yan: 1 }, { ad: "kisi5", hal: "tabure", x: 1.0, z: 4.06, ry: 0, boy: 1.82, otur: .74, yan: -1 }, { ad: "kisi1", hal: "makine", x: 3.92, z: -.52, ry: PI / 2, boy: 1.78 }, { ad: "kisi6", hal: "koltuk", x: -4.30, z: 1.62, ry: PI / 2, boy: 1.70, otur: .42, bak: -.2 }]);
        // 2 kişi: masanın iki ucunda gerçek oyuncular; sağ el tokmakta, sol el masanın kenarında
        rakip = iki ? ["insanKirmizi", "insanMavi"].map((ad, i) => { const I = O.insan.yap(ad, { es: O.insan.ES.rb, boy: 1.80 }), g = new THREE.Group(); g.name = "oyuncu" + i; g.position.set(0, 0, yon(i) * -(GZ * OL + .47)); g.rotation.y = i ? PI : 0; g.add(I.kok); grup.add(g); const t = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .9).rotateX(-PI / 2), O.lokal.temasM()); t.position.y = .016; t.renderOrder = 2; g.add(t); return { I, g, x: 0 }; }) : [];
        // Masanın üstündeki kafesli lamba: hareketli nesneleri aydınlatan tek gölgeli ışık (oda ışığı pişmiştir)
        spot = new THREE.SpotLight(0xffdcae, 7.4, 7, 1.15, .5, 2); spot.position.set(0, 2.08, 0); spot.target.position.set(0, 0, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = .3; spot.shadow.camera.far = 4; spot.shadow.bias = -.0006; spot.shadow.normalBias = .006; spot.shadow.radius = 4; grup.add(spot, spot.target);
        // Odanın öbür lambalarının hareketli nesnelere düşen payı (pişmiş yüzeyler bunları görmez): bar tarafı sıcak, makine tarafı pembe-mor
        for (const [r, g, x, y, z] of [[0xffb878, 7, 1.6, 2.5, 3.2], [0xffc890, 5, -2.6, 2.6, .6], [0xff6a9a, 2.6, 3.2, 2.2, -.4]]) { const l = new THREE.PointLight(r, g, 9, 2); l.position.set(x, y, z); grup.add(l); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: taban(i), a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, vx: 0, vz: 0, ileri: 0, yukari: 0, tusX: 0, tusYukari: false, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].kok, 0, 0, 0, 0.8, 0)); ch.forEach(q => { q.kok.visible = false; });      // v5.154: bu oyunda çocuk görünmez, yalnız araç
        const z = O.Z(); sure = z.kolay ? 120 : z.zor ? 90 : 100; gol = [0, 0]; dur = 0; mesaj = ""; mesajT = 0; bitti = false; bitirildi = false; bitisT = 0; merkez(-1); O.fov(KAM_FOV); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const kazan = () => gol[0] === gol[1] ? -1 : gol[0] > gol[1] ? 0 : 1;
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true; const k = kazan();
            if (iki) O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🏒 " + gol[0] + " - " + gol[1] });
            else O.bitir(Math.max(0, gol[0] * 60 - gol[1] * 20 + (k === 0 ? 100 : 0)), { baslik: k === 0 ? "🏆 " + T("Kazandın!") : k < 0 ? T("Berabere") : T("Kaybettin"), satir: "🏒 " + gol[0] + " - " + gol[1] });
          }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt); const h = Math.min(dt, 0.04);
        ks.forEach((s, i) => { s.kamT -= dt; tokmak(s, i, h); });
        if (dur > 0) { dur -= dt; if (dur <= 0) merkez(dur < -9 ? -1 : gol.sonYiyen); sahne_(dt); yaz(); return 0; }
        if (bot) {      // robot: diski kendi yarısında bekler, yaklaşınca atılır
          const z = O.Z(), sp = z.kolay ? 2.6 : z.zor ? 4.6 : 3.5, ox = bot.x, oz = bot.z, dz0 = disk.position.z;
          const tx = sinirla(dz0 > 0 ? disk.position.x : disk.position.x * 0.5, -GX + SR, GX - SR);
          const tz = dz0 > 0.4 && pv.z > -3 ? Math.max(sinirZ(1), Math.min(GZ - 0.75, dz0 + 0.35)) : GZ - 0.75;
          const dx = tx - bot.x, dz = tz - bot.z, dl = Math.hypot(dx, dz) || 1, st = Math.min(dl, (dz < 0 ? sp * 1.8 : sp) * h);
          bot.x += dx / dl * st; bot.z += dz / dl * st; bot.vx = (bot.x - ox) / h; bot.vz = (bot.z - oz) / h;
        }
        // disk: alt adımlarla hareket (hızlı vuruşta tokmağın içinden geçmesin)
        const N = 4;
        for (let k = 0; k < N; k++) {
          const hh = h / N; (bot ? [...ks, bot] : ks).forEach(t => vur(t, h - hh * (k + 1)));
          disk.position.x += pv.x * hh; disk.position.z += pv.z * hh;
          if (Math.abs(disk.position.x) > GX - PR) { disk.position.x = Math.sign(disk.position.x) * (GX - PR); pv.x *= -0.94; O.cal("hokeyBant", 0.4, 1.1); }
          const dz = disk.position.z;
          if (Math.abs(dz) > GZ - PR) {
            if (Math.abs(disk.position.x) < KALE - PR * 0.3) {
              if (Math.abs(dz) > GZ + PR) {
                const sk = dz > 0 ? 0 : 1; gol[sk]++; gol.sonYiyen = 1 - sk; O.cal(!iki && sk === 1 ? "masaGolYeme" : "masaGol", 0.85); masa.parla(sk);
                mesaj = "🥅 " + (iki ? AD[sk] : (sk ? T("Robot") : T("Sen"))) + "!"; mesajT = 2; dur = 1.6; pv.x = pv.z = 0; if (gol[sk] >= HEDEF) { bitti = true; bitisT = 0; } break;
              }
            } else { disk.position.z = Math.sign(dz) * (GZ - PR); pv.z *= -0.94; O.cal("hokeyBant", 0.4, 1.1); }
          }
        }
        const f = Math.exp(-0.18 * h); pv.x *= f; pv.z *= f; const sp = Math.hypot(pv.x, pv.z); if (sp > 26) { pv.x *= 26 / sp; pv.z *= 26 / sp; }
        if (sure <= 0 && !bitti) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); mesaj = "⏰"; mesajT = 2; }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k, bas) {
        const t = String(k), b = bas !== false;
        const s0 = ks[0], s1 = ks[1];
        if (t === "ArrowLeft" || t === "a") { const s = iki && t === "ArrowLeft" ? s1 : s0; if (s) s.tusX = b ? -1 : 0; }
        if (t === "ArrowRight" || t === "d") { const s = iki && t === "ArrowRight" ? s1 : s0; if (s) s.tusX = b ? 1 : 0; }
        if (t === "ArrowUp" || t === "w" || t === " ") { const s = iki && t === "ArrowUp" ? s1 : s0; if (s) { s.tusYukari = true; clearTimeout(s.tusZ); s.tusZ = setTimeout(() => { s.tusYukari = false; }, 450); } }
      },
      dokun() { if (ks[0]) { ks[0].tusYukari = true; clearTimeout(ks[0].tusZ); ks[0].tusZ = setTimeout(() => { ks[0].tusYukari = false; }, 450); } },
      pozAra: true, poz(P, dt, ara) {
        const oku = (s, H) => {
          girdiOku(s, H, dt || 0.033, ara);
        };
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) oku(ks[i], H); }); }
        else oku(ks[0], P);
      },
      onizle() { this.ac(); ks[0].x = -0.8; ks[0].z = -2.6; disk.position.set(0.4, 0.01, -1.4); if (bot) { bot.x = 0.8; bot.z = 3.4; } if (iki) { ks[1].x = 0.8; ks[1].z = 3.4; } sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
