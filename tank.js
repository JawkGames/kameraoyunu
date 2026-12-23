// Kamera Oyunu — TANK SAVAŞI
// Ortada moloz ve bariyerlerle çevrili yıkık bir şehir meydanı. Oyuncu ana muharebe tankını sürer. Her yandan piyade robotları ve
// robot köpekler gelir: onları tankla ez; ezilmeyen ağır yürüyen zırha tank topu at. Kamera tankın arkasından, tank döndükçe birlikte döner.
//   Dönmek: iki yumruğu direksiyon gibi tutup çevirmek (araba oyunuyla aynı okuma).
//   Gitmek: ayak açma (O.ayakGaz): sağ ayak sağa = ileri, sol ayak sola = geri.
//   Ateş: tekme atmak (sağ ya da sol ayak).
// Görünüm (alan, tank, eklemli robotlar) savas.js'te; burada yalnız oyun kuralları, mermi ve efekt çağrıları var.
import efektYap from "./efekt.js";
export default function tankKur(O, Y) {
  const { Z, THREE, PI, sinirla } = O, { Pz, us, grupYap, kalp } = Y, T = s => O.t(s), FX = efektYap(O);
  const ARENA = 30, TANK_EN = 1.5, TANK_BOY = 3.2;      // arena yarıçapı; ezme kutusu (yarı genişlik / yarı uzunluk, modelle aynı)
  // ---------------------------------- DÜŞMAN TÜRLERİ (tek tablo) ----------------------------------
  //  ezilir: tank üstünden geçince ölür mü; can: kaç top mermisi; hasar: tanka değince kaç can götürür; r / boy: gövde ölçüsü (m); adim: metre başına yürüyüş fazı
  const TUR = {
    asker: { ezilir: true, can: 1, hiz: 1.6, r: .45, boy: 1.9, hasar: 1, puan: 10, oran: .58, adim: 4.3 },      // tüfekli piyade robotu
    robot: { ezilir: true, can: 1, hiz: 2.8, r: .55, boy: 1.1, hasar: 1, puan: 15, oran: .28, adim: 6.8 },      // hızlı robot köpek
    dev: { ezilir: false, can: 3, hiz: .95, r: 1.35, boy: 4.4, hasar: 2, puan: 60, oran: .14, adim: 2.7 }      // ağır yürüyen zırh: ezilmez, 3 top ister
  };
  const ILK_SIRA = ["asker", "asker", "robot", "asker", "dev"], ADET = { asker: 18, robot: 12, dev: 5 }, KALIR = 5;      // KALIR: enkazın yerde kaldığı süre (sn)

  function tank() {
    let grup, alan, tk, RB, dusmanlar = [], mermiler = [], can, skor, ezilen, sure, sayac, ilk, bitti, yukleT, hasarT, tozT = 0;
    const S = { x: 0, z: 0, yon: 0, hiz: 0, donus: 0, geri: 0, y: 0, rx: 0, rz: 0 };      // tank: konum, yön (rad, +z ileri), hız, zemine oturuş
    const G = { dir: 0, onc: null, tekOnc: null, tekV: 0, tekHazir: true };      // kamera girdisi
    const tmp = new THREE.Vector3(), v1 = new THREE.Vector3(), ileri = (a = S.yon) => [Math.sin(a), Math.cos(a)];

    // ---------------- palet izi: her baklanın toprakta bıraktığı baskı (zemine oturur) ----------------
    const izAralik = .165, izKapasite = 4096, izMatris = new THREE.Matrix4(), izKalan = [0, 0]; let izler, izSira = 0;
    function izKur() {
      const geo = new THREE.PlaneGeometry(.52, izAralik * 1.02); geo.rotateX(-PI / 2);
      const doku = O.dokuYap(128, 48, (c, w, h) => { c.clearRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(30,25,20,0)"); g.addColorStop(.07, "rgba(26,22,18,.30)"); g.addColorStop(.93, "rgba(26,22,18,.30)"); g.addColorStop(1, "rgba(30,25,20,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(10,9,8,.42)"; for (const x of [10, 70]) { c.fillRect(x, 8, 48, 15); c.fillRect(x + 5, 28, 38, 8); } c.fillStyle = "rgba(120,106,88,.14)"; c.fillRect(6, 40, 116, 3); });
      izler = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: doku, transparent: true, depthWrite: false, roughness: .92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), izKapasite); izler.count = 0; izler.frustumCulled = false; izler.receiveShadow = true; izler.renderOrder = 2; izler.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grup.add(izler);
    }
    const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _1 = new THREE.Vector3(1, 1, 1);
    function izBirak(x0, z0, yon0) {
      for (const [i, s] of [[0, -1], [1, 1]]) {
        const a = 1.156 * s, xa = x0 + Math.cos(yon0) * a, za = z0 - Math.sin(yon0) * a, xb = S.x + Math.cos(S.yon) * a, zb = S.z - Math.sin(S.yon) * a, yol = Math.hypot(xb - xa, zb - za);
        for (let k = izAralik - izKalan[i]; k <= yol; k += izAralik) { const t = k / yol, x = xa + (xb - xa) * t, z = za + (zb - za) * t, y = alan.yuk(x, z), yn = yon0 + (S.yon - yon0) * t, f = [Math.sin(yn), Math.cos(yn)], e = .3; izMatris.compose(_p.set(x, y + .012, z), _q.setFromEuler(_e.set(-Math.atan2(alan.yuk(x + f[0] * e, z + f[1] * e) - alan.yuk(x - f[0] * e, z - f[1] * e), 2 * e), yn, Math.atan2(alan.yuk(x + f[1] * e, z - f[0] * e) - alan.yuk(x - f[1] * e, z + f[0] * e), 2 * e), "YXZ")), _1); izler.setMatrixAt(izSira, izMatris); izSira = (izSira + 1) % izKapasite; izler.count = Math.min(izler.count + 1, izKapasite); izler.instanceMatrix.needsUpdate = true; }
        izKalan[i] = (izKalan[i] + yol) % izAralik;
      }
    }

    // ---------------- düşmanlar ----------------
    function barYap() { const b = new THREE.Group(), a = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .13), new THREE.MeshBasicMaterial({ color: 0x0b0b0c, transparent: true, opacity: .72, depthWrite: false })), d = new THREE.Mesh(new THREE.PlaneGeometry(1.44, .075), new THREE.MeshBasicMaterial({ color: 0xd8402c, depthWrite: false })); d.position.z = .002; a.renderOrder = 10; d.renderOrder = 11; b.add(a, d); b.dolu = d; grup.add(b); return b; }
    function dusmanAl(tur) {
      let e = dusmanlar.find(d => d.tur === tur && !d.aktif); if (e) return e;
      if (dusmanlar.filter(d => d.tur === tur).length >= ADET[tur]) { e = dusmanlar.filter(d => d.tur === tur).sort((a, b) => (b.durum !== "gel") - (a.durum !== "gel") || b.ezT - a.ezT)[0]; kapatD(e); return e; }
      e = { ...RB.al(tur), aktif: false }; if (tur === "dev") e.bar = barYap(); dusmanlar.push(e); return e;
    }
    function dogur(e, x, z, a = {}) { if (e.dag) RB.topla(e); Object.assign(e, { aktif: true, durum: "gel", can: TUR[e.tur].can, x, z, t: Math.random() * 6, faz: Math.random() * 6, vurT: 0, ezT: 0, dumanT: 0, yon: Math.atan2(S.x - x, S.z - z), ...a }); e.kok.visible = true; if (e.bar) { e.bar.visible = true; barYaz(e); } }
    const barYaz = e => { const o = Math.max(.001, e.can / TUR.dev.can); e.bar.dolu.scale.x = o; e.bar.dolu.position.x = -.72 * (1 - o); };
    function dusmanGonder() {
      const zor = Math.min(1, sure * Z().rampa / 300), aktifSay = dusmanlar.filter(d => d.aktif && d.durum === "gel").length; if (aktifSay >= 4 + Math.round(zor * 8)) return;
      let tur = ilk < ILK_SIRA.length ? ILK_SIRA[ilk++] : null; if (!tur) { let r = Math.random(); for (const t in TUR) { r -= TUR[t].oran; if (r <= 0) { tur = t; break; } } tur = tur || "asker"; }
      // çoğunlukla tankın sağından ve solundan, bazen önünden; arena kenarından girer
      const yan = Math.random(), aci = S.yon + (yan < .4 ? PI / 2 : yan < .8 ? -PI / 2 : 0) + (Math.random() - .5) * .9, e = dusmanAl(tur); dogur(e, Math.sin(aci) * (ARENA - 1), Math.cos(aci) * (ARENA - 1), { hiz: TUR[tur].hiz * Z().hiz * (.85 + .35 * zor) * (.85 + Math.random() * .3) });
    }
    function kapatD(e) { e.aktif = false; RB.gizle(e); if (e.bar) e.bar.visible = false; }
    const skorYaz = () => { O.solYaz(String(skor)); O.sagYaz(kalp(can)); };
    function tankYerel(x, z) { const dx = x - S.x, dz = z - S.z, [fx, fz] = ileri(); return [dx * fz - dz * fx, dx * fx + dz * fz]; }      // tankın yerel çerçevesinde nokta: (yan, ileri)
    const PARCA = [0x2b2c2a, 0x4a4b44, 0x6b6a60];      // saçılan küçük sac parçalar
    function ezildi(e) {      // palet altında kalır: alçak savrulan parçalar, uzun kıvılcımlar, yağlı duman
      e.durum = "ez"; e.ezT = 0; ezilen++; skor += TUR[e.tur].puan; skorYaz(); const y = alan.yuk(e.x, e.z), [fx, fz] = ileri(), h = Math.sign(S.hiz) || 1;
      RB.dagit(e, 2.6, [fx * h * .5, fz * h * .5], alan.yuk); O.cal("oyuncakEz", .8, .9 + Math.random() * .25); O.cal("teneke", .6, .9 + Math.random() * .2); O.sarsinti(.06);
      O.par.kivilcim(e.x, y + .4, e.z, 22, 0xffa648, 6, .045); FX.parcaAt(e.x, y + .4, e.z, 7, 3.4, PARCA, .08, true); for (let i = 0; i < 4; i++) FX.duman(e.x, y + .3 + Math.random() * .4, e.z, .55, .9, i * .06, .14);
    }
    function oldu(e, buyuk) {      // top mermisi: parçalar havaya savrulur, alev ve kara duman
      e.durum = "uc"; e.ezT = 0; skor += TUR[e.tur].puan; ezilen++; skorYaz(); const y = alan.yuk(e.x, e.z), fx = e.x - S.x, fz = e.z - S.z, n = Math.hypot(fx, fz) || 1;
      RB.dagit(e, buyuk ? 6.5 : 7.5, [fx / n * .55, fz / n * .55], alan.yuk); if (e.bar) e.bar.visible = false; O.par.kivilcim(e.x, y + 1, e.z, buyuk ? 40 : 16, 0xffa040, 8, .05); FX.parcaAt(e.x, y + 1, e.z, buyuk ? 20 : 8, 6, PARCA, buyuk ? .16 : .09, true);
      if (buyuk) { FX.patla(e.x, y + 2.2, e.z, 1.7, PARCA, false, true); O.durumYaz("💥 " + T("Dev yıkıldı!") + " +" + TUR.dev.puan); }
    }
    function hasarAl(n, e) {
      if (hasarT > 0 || bitti) return; can -= n; hasarT = 1.1; O.flas(); O.sarsinti(.35); O.cal("metalCarp", .85, .85); skorYaz();
      if (e) { const fx = S.x - e.x, fz = S.z - e.z, d = Math.hypot(fx, fz) || 1; S.x += fx / d * (e.tur === "dev" ? 1.6 : .4); S.z += fz / d * (e.tur === "dev" ? 1.6 : .4); O.par.kivilcim((S.x + e.x) / 2, S.y + 1, (S.z + e.z) / 2, e.tur === "dev" ? 34 : 16, 0xffb050, 5, .05); }
      if (can <= 0) { bitti = true; O.cal("kaybet"); FX.patla(S.x, S.y + 1.5, S.z, 2.4, PARCA, true); setTimeout(() => { if (grup.visible) O.bitir(skor, { baslik: "Robotlar tankı sardı!", satir: "🪖 " + ezilen }); }, 1300); }
    }
    function dusmanGuncelle(e, dt) {
      const A = TUR[e.tur]; e.t += dt;
      if (e.durum === "gel") {
        const dx = S.x - e.x, dz = S.z - e.z, d = Math.hypot(dx, dz) || 1, [yan, onu] = tankYerel(e.x, e.z), temas = Math.abs(yan) < TANK_EN + A.r && Math.abs(onu) < TANK_BOY + A.r; let k = 1;
        if (temas) {
          if (A.ezilir && Math.abs(S.hiz) > .6) { ezildi(e); return; }      // tank üstünden geçti
          e.vurT -= dt; k = .25; if (e.vurT <= 0) { e.vurT = 1.2; hasarAl(A.hasar, e); }      // tanka yapışıp vuruyor
        } else {
          e.x += dx / d * e.hiz * dt; e.z += dz / d * e.hiz * dt; e.faz += e.hiz * dt * A.adim;
          for (const o of dusmanlar) if (o !== e && o.aktif && o.durum === "gel") { const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), r = (A.r + TUR[o.tur].r) * 1.1; if (od < r && od > 1e-3) { e.x += ox / od * (r - od) * .5; e.z += oz / od * (r - od) * .5; } }      // birbirinin içine girmesinler
        }
        let f = Math.atan2(dx, dz) - e.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); e.yon += f * Math.min(1, dt * 5); RB.yuru(e, temas ? e.t * 7 : e.faz, k); const y = alan.yuk(e.x, e.z); e.kok.position.set(e.x, y, e.z); e.kok.rotation.set(0, e.yon, 0);
        if (temas) e.p.govde.rotation.x += .22 * Math.max(0, Math.sin((1.2 - e.vurT) * 5.2));
        if (e.tur === "dev") { const a0 = Math.sin(e.faz - e.hiz * dt * A.adim), a1 = Math.sin(e.faz); if (!temas && a0 * a1 < 0) { O.par.toz(e.x, y + .1, e.z, 4, 0x9a8c78, 1.6, .5); if (d < 16) O.sarsinti(.03); } if (e.can < A.can) { e.dumanT -= dt; if (e.dumanT < 0) { e.dumanT = .10 + .12 * e.can; FX.duman(e.x, y + 3.2, e.z, .55, 1.1, 0, .10); if (Math.random() < .4) O.par.kivilcim(e.x, y + 3, e.z, 3, 0xffb060, 3, .035); } } e.bar.position.set(e.x, y + 5.0, e.z); e.bar.lookAt(O.kamera.position); }
      } else { e.ezT += dt; if (e.dag) RB.dagitGuncelle(e, dt, e.ezT, KALIR); if (e.durum === "uc" && e.ezT < 1.4 && Math.random() < dt * 14) { const q = e.dag[Math.floor(Math.random() * e.dag.length)].n.position; O.par.ates(q.x, q.y, q.z, .28, .5); } if (e.ezT > KALIR) kapatD(e); }
    }

    // ---------------- tank topu ----------------
    const HIZ = 56;      // mermi hızı (m/sn)
    function ates() {
      if (yukleT > 0 || bitti) return; yukleT = 1; const [fx, fz] = ileri(); tk.g.updateMatrixWorld(true); tk.namlu.localToWorld(tmp.set(...tk.agiz));
      let m = mermiler.find(q => !q.aktif); if (!m) m = mermiler[0]; Object.assign(m, { aktif: true, x: tmp.x, y: tmp.y, z: tmp.z, vx: fx * HIZ, vz: fz * HIZ, vy: .4, t: 0 }); m.m.visible = true; m.m.rotation.set(0, S.yon, 0); m.m.position.copy(tmp);
      // Namlu alevi, yana açılan gaz bulutları, yerden kalkan toz halkası
      for (let i = 0; i < 5; i++) O.par.ates(tmp.x + fx * i * .34, tmp.y, tmp.z + fz * i * .34, .85 - i * .10, .16 + Math.random() * .1, { vx: fx * 9, vz: fz * 9, vy: .2 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) O.par.ekle(tmp.x, tmp.y, tmp.z, { tur: 1, renk: 0xb9b0a4, yog: .55, boy: .4, buyu: 3.4, sure: .9 + Math.random() * .5, vx: fx * (3 + i) + fz * s * (2.5 + i), vy: .5, vz: fz * (3 + i) - fx * s * (2.5 + i), yer: -.1, sur: 2.6, sek: 0 });
      for (let i = 0; i < 5; i++) FX.duman(tmp.x + fx * i * .3, tmp.y, tmp.z + fz * i * .3, .7, 1.1, i * .02, .42); { const tx = S.x + fx * 4.6, tz = S.z + fz * 4.6; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; O.par.ekle(tx + Math.cos(a) * .8, S.y + .15, tz + Math.sin(a) * .8, { tur: 1, renk: 0xa08f79, yog: .42, boy: .5, buyu: 2.8, sure: .9 + Math.random() * .5, vx: Math.cos(a) * 4.5, vy: .5, vz: Math.sin(a) * 4.5, yer: .1, sur: 2.4, sek: 0 }); } }
      O.par.kivilcim(tmp.x, tmp.y, tmp.z, 14, 0xffb050, 6, .045, { vx: fx * 12, vz: fz * 12 }); FX.isik(tmp.x, tmp.y + .4, tmp.z, 9); O.cal("tankAtes", .75, .95 + Math.random() * .1); O.sarsinti(.22); S.geri = 1;
    }
    function mermiGuncelle(m, dt) {
      const n = Math.max(1, Math.ceil(dt * HIZ / .7)), h = dt / n; let vurdu = null, son = false;
      for (let i = 0; i < n && !son; i++) {
        m.t += h; m.vy -= 4 * h; m.x += m.vx * h; m.y += m.vy * h; m.z += m.vz * h; const y = alan.yuk(m.x, m.z);
        for (const e of dusmanlar) if (e.aktif && e.durum === "gel" && Math.hypot(e.x - m.x, e.z - m.z) < TUR[e.tur].r + .35 && m.y - y < TUR[e.tur].boy + .2) { vurdu = e; break; }
        son = !!vurdu || m.y < y + .12 || m.t > 1.6 || Math.hypot(m.x, m.z) > ARENA + 4;
      }
      m.m.position.set(m.x, m.y, m.z); m.m.rotation.x = -Math.atan2(m.vy, HIZ); O.par.ekle(m.x, m.y, m.z, { tur: 1, renk: 0xc8c0b4, yog: .32, boy: .10, buyu: 3.5, sure: .7, yer: 0, sur: 1, sek: 0 });
      if (son) {
        m.aktif = false; m.m.visible = false; const y = Math.max(alan.yuk(m.x, m.z) + .4, m.y); FX.patla(m.x, y, m.z, 1.35, [0x57524a, 0x7a7266, 0x2c2a28], true, true); O.cal("patlama", .85, .9 + Math.random() * .2); O.sarsinti(.18);
        for (const e of dusmanlar) {      // patlama alanı: küçükleri uçurur, deve yalnız tam isabet sayar
          if (!e.aktif || e.durum !== "gel") continue; const d = Math.hypot(e.x - m.x, e.z - m.z);
          if (e.tur === "dev") { if (e === vurdu) { e.can--; barYaz(e); if (e.can <= 0) oldu(e, true); else { O.cal("metalCarp", .75, .8); O.par.kivilcim(m.x, y, m.z, 26, 0xffb050, 7, .05); const [fx, fz] = ileri(); e.x += fx * 1.2; e.z += fz * 1.2; } } }
          else if (d < 3.2) oldu(e, false);
        }
      }
    }

    // ---------------- giriş (kamera) ----------------
    // Direksiyon: iki bileğin eğimi (araba oyunu gibi). Gaz: ayak açma. Ateş: tekme.
    function girdiOku(H, dt, ara) {
      G.dir = O.direksiyon(H) ?? 0; if (ara) return; H = H.ham || H; G.ag = O.ayakGaz(G.agD || (G.agD = {}), H, dt);      // ortak araç girişi
      const w = Math.max(H.tgovde || .25, .05);
      // Tekme: bir ayak bileği hızla yukarı kalkıp diğer ayaktan belirgin yükselince top atar (sağ ya da sol ayak)
      if (H.ayakSol.g > .4 && H.ayakSag.g > .4) {
        const yL = (H.kalcaY - H.ayakSol.y) / w, yR = (H.kalcaY - H.ayakSag.y) / w;      // + : ayak yukarıda (kalçaya yakın)
        if (G.tekOnc) {
          const d = Math.max(dt, .02), vL = (yL - G.tekOnc[0]) / d, vR = (yR - G.tekOnc[1]) / d, fark = Math.abs(yL - yR), v = Math.max(vL, vR); G.tekV += (v - G.tekV) * .6;
          if (G.tekHazir && G.tekV > 2 / O.has() && fark > .28 / O.has()) { G.tekHazir = false; ates(); }
          if (!G.tekHazir && fark < .15) G.tekHazir = true;      // ayak yere inince tekrar hazır
        }
        G.tekOnc = [yL, yR];
      }
    }

    // ---------------- sahne ----------------
    function sahne_(dt) {
      const zm = O.zaman(), z0 = alan.egim(S.x, S.z, S.yon, 1.15, 2.1), k = us(dt, 9), [fx, fz] = ileri(); S.y += (z0.y - S.y) * k; S.rx += (z0.rx - S.rx) * k; S.rz += (z0.rz - S.rz) * k; S.geri = Math.max(0, S.geri - dt * 2.6);
      const g2 = S.geri > .8 ? (1 - S.geri) * 5 : S.geri / .8, tit = Math.abs(S.hiz) > .3 ? Math.sin(zm * 31) * .006 : Math.sin(zm * 42) * .002, ivme = sinirla((S.hiz - (S.oncHiz || 0)) / Math.max(dt, .008), -9, 9); S.oncHiz = S.hiz; S.dal = (S.dal || 0) + (ivme * .006 + g2 * .035 - (S.dal || 0)) * us(dt, 7);
      tk.g.position.set(S.x, S.y, S.z); tk.g.rotation.set(S.rx, S.yon, S.rz, "YXZ"); tk.govde.position.y = tit; tk.govde.rotation.x = -S.dal; tk.guncelle(dt, { hiz: S.hiz, donus: -S.donus, dir: S.donus / 1.5, hasar: hasarT, geri: g2, zm });
      // Paletlerden kalkan toz, arka panjurdan egzoz
      tozT -= dt; if (tozT <= 0) { const h = Math.abs(S.hiz), y = S.hiz >= 0 ? -1 : 1; tozT = h > .8 ? .05 : .16; if (h > .8) for (const s of [-1, 1]) { const x = S.x + fx * y * 2.6 + fz * s * 1.16, z = S.z + fz * y * 2.6 - fx * s * 1.16; O.par.ekle(x, alan.yuk(x, z) + .15, z, { tur: 1, renk: 0x8f8a82, yog: .10 + h * .03, boy: .34 + h * .05, buyu: 3.4, sure: 1.2 + Math.random() * .7, vx: fx * y * 1.2 + (Math.random() - .5), vy: .5 + Math.random() * .5, vz: fz * y * 1.2 + (Math.random() - .5), yer: .05, sur: 1.6, sek: 0 }); if (Math.random() < .5) O.par.enkaz(x, alan.yuk(x, z) + .1, z, 1, 1.6, [0x5a5046, 0x6c6052], .035); } if (Math.random() < .7) O.par.ekle(S.x - fx * 3.3, S.y + .95, S.z - fz * 3.3, { tur: 1, renk: 0x3a3632, yog: .22 + h * .03, boy: .22, buyu: 3.4, sure: .9, vx: -fx * 1.4, vy: .9, vz: -fz * 1.4, yer: -.3, sur: 1.4, sek: 0 }); }
      FX.guncelle(dt); alan.guncelle(dt);
      // kamera tankın arkasından, tank döndükçe birlikte döner
      O.hPoz.set(S.x - fx * 10.8, S.y * .6 + 4.7, S.z - fz * 10.8); O.hBak.set(S.x + fx * 9, S.y * .6 + 1.5, S.z + fz * 9);
    }
    // Mermi: pirinç renkli değil, izli çelik çekirdek; arkasında sıcak parıltı
    function mermiYap() { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(.035, .05, .42, 12).rotateX(PI / 2), O.Y.koyu), p = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), O.Y.isikM(0xff9a40, 9)); p.scale.z = 3.4; p.position.z = -.34; g.add(c, p); g.visible = false; grup.add(g); return g; }

    return {
      id: "tank", ad: "Tank Savaşı", elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "Tank kendi gider, direksiyonu çevirerek yön ver. Tekme at: top atar! Robotları ez, ağır robota ateş et",
      ogretici: [
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: Pz("direL"), b: Pz("direR"), efekt: "🎡↪️", sonuc: "Tank sağa sola döner" },
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: Pz("onde", { al: -0.08, ar: -0.08 }), b: Pz("onde", { al: -0.08, ar: 0.42 }), efekt: "🚜➡️", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: Pz("onde", { al: -0.08, ar: -0.08 }), b: Pz("onde", { al: 0.42, ar: -0.08 }), efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Tekme at", a: { yan: true, kol: 0.3 }, b: { yan: true, kol: -0.4, bacak: 1.4, egim: -0.15 }, efekt: "🦵💥", sonuc: "Tank topu atar" },
        { tr: "Robotları ez, ağır robota top at", a: Pz("onde"), b: Pz("onde"), efekt: "🪖🤖🚜💣", sonuc: "Tanka yapışan düşman can götürür" }
      ],
      kur() { grup = grupYap(); alan = O.savas.alan(grup, { R: ARENA }); izKur(); FX.kur(grup); tk = O.savas.tankYap(); grup.add(O.V.onCiz(tk.g)); RB = O.savas.robotlar(grup, ADET); for (let i = 0; i < 4; i++) mermiler.push({ m: mermiYap(), aktif: false }); },
      ac() {
        grup.visible = true; FX.sifirla(); izSira = 0; izler.count = 0; izKalan.fill(0); O.zeminGoster(false); O.susGoster(false); O.karakter().kok.visible = false;
        dusmanlar.forEach(kapatD); mermiler.forEach(m => { m.aktif = false; m.m.visible = false; });
        Object.assign(S, { x: 0, z: -6, yon: 0, hiz: 0, donus: 0, geri: 0, dal: 0, oncHiz: 0, y: alan.yuk(0, -6), rx: 0, rz: 0 }); Object.assign(G, { dir: 0, tekOnc: null, tekV: 0, tekHazir: true });
        can = Z().kolay ? 8 : 6; skor = 0; ezilen = 0; sure = 0; sayac = 2; ilk = 0; bitti = false; yukleT = 0; hasarT = 0; skorYaz(); O.kamHiz(12); O.fov(62); sahne_(.001);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); O.sesDongu("tankPalet", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt; yukleT -= dt; hasarT -= dt;
        let dir = G.dir, gaz = .55 * (G.ag ?? 0);      // bacak açma: sağ ayak sağa = ileri, sol ayak sola = geri, bitişik = durur
        if (O.kameraKontrol() && !bitti) O.ayakUyari(!!(G.agD && G.agD.yok));
        if (!O.kameraKontrol()) { dir = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); gaz = O.tus.ArrowDown ? .2 : .55; if (O.isaretci.basili) dir = sinirla((O.isaretci.x - .5) * 3, -1, 1); }
        if (bitti) { dir = 0; gaz = 0; }
        const x0 = S.x, z0 = S.z, yon0 = S.yon; S.donus += (dir * 1.5 - S.donus) * us(dt, 24); S.yon -= S.donus * dt;      // direksiyon sağa → tank sağa döner
        S.hiz += (gaz * 7.5 - S.hiz) * us(dt, 3); const [fx, fz] = ileri(); S.x += fx * S.hiz * dt; S.z += fz * S.hiz * dt;
        const r = Math.hypot(S.x, S.z), sinir = ARENA - TANK_BOY - 1.5; if (r > sinir) { S.x *= sinir / r; S.z *= sinir / r; S.hiz *= .5; }
        izBirak(x0, z0, yon0); O.sesDongu("arabaMotor", .2, .55 + Math.abs(S.hiz) * .06); O.sesDongu("tankPalet", Math.abs(S.hiz) > .35 ? .22 : 0, .8 + Math.abs(S.hiz) * .05);
        if (!bitti) { sayac -= dt; if (sayac <= 0) { dusmanGonder(); const zor = Math.min(1, sure * Z().rampa / 300); sayac = (2.6 - 1.5 * zor) / Z().yogun; } }
        for (const e of dusmanlar) if (e.aktif) dusmanGuncelle(e, dt); for (const m of mermiler) if (m.aktif) mermiGuncelle(m, dt); sahne_(dt); return 0;
      },
      tus(k) { if (k === " ") ates(); },
      dokun() { if (!O.kameraKontrol()) ates(); },
      pozAra: true, poz(P, dt, ara) { girdiOku(P, dt || .033, ara); },
      onizle() {
        this.ac(); S.yon = .3; for (const [tur, x, z] of [["asker", -4, 4], ["robot", 5, 6], ["dev", 1, 14], ["asker", -7, 9], ["asker", 7, 1], ["robot", -2, 8]]) { const e = dusmanAl(tur); dogur(e, x, z - 4, { faz: Math.random() * 3, vurT: 1, hiz: 0 }); dusmanGuncelle(e, .016); }
        yukleT = 0; ates(); for (let i = 0; i < 6; i++) sahne_(.02);
      }
    };
  }
  return [tank()];
}
