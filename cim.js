// Interactive Game — ÇİM BİÇME (1 kişi) ve ÇİM SAVAŞI (2 kişi)
// Bahçedeki uzun çimleri çim biçme traktörüyle biç. Dik dur: traktör gider. Yumruklar direksiyondur.
// 1 kişi: süre dolmadan bahçenin mümkün olduğunca çoğunu biç. 2 kişi: kendi renginle biçtiğin yer senin olur, rakibin biçtiği yeri yeniden biçip geri alabilirsin; süre bitince çok yer biçen kazanır.
import ortakKur from "./yeniOrtak.js";
export default function cimKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, konL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const YARI = 18, N = 96, HUCRE = YARI * 2 / N, AD = O.oyuncuAdlari;
  const BICILI = [0x97b34b, 0x41b595];
  const UZUN = [0x60763b, 0x84964b, 0x728941, 0x4c6634, 0x71834d];
  const ENGEL = [[-12, -11, 1.5, "agac"], [12, -11, 1.5, "agac"], [-12, 10, 1.5, "agac"], [12, 10, 1.5, "agac"], [0, 0, 2.0, "havuz"], [-6, -14, 1.5, "cicek"], [6, -14, 1.5, "cicek"], [-6, 14, 1.5, "cicek"], [6, 14, 1.5, "cicek"],
    [-5, 4.5, 0.7, "cuce"], [5, 4.5, 0.7, "cuce"], [-5, -4.5, 0.7, "cuce"], [5, -4.5, 0.7, "cuce"]];      // v5.153: banklar kalktı (arkasından geçilemiyordu)

  function traktorYap(renk) {
    const g = new THREE.Group(), l = [], par = [];
    kutu(l, renk, 0, 0.62, -0.3, 1.4, 0.5, 1.9); l.push(p(O.govde([{ z: 0.35, w: 0.55, h: 0.26, y: 0.84 }, { z: 0.8, w: 0.56, h: 0.27, y: 0.86 }, { z: 1.25, w: 0.5, h: 0.22, y: 0.8 }, { z: 1.4, w: 0.4, h: 0.16, y: 0.74 }], { n: 3.6, adim: 12, seg: 28 }), renk, 0, 0, 0));      // yuvarlatılmış motor kaputu kutu(l, 0x2a2b2d, 0, 0.7, 1.4, 0.8, 0.28, 0.06); kutu(l, R.siyah, 0, 1.12, -0.55, 0.9, 0.12, 0.8);
    kutu(l, R.siyah, 0, 1.35, -0.85, 0.9, 0.5, 0.14); silL(l, R.siyah, 0, 1.15, 0.45, 0.04, 0.9, PI / 2 - 0.7, 0, 8); silL(l, R.siyah, 0, 1.45, 0.2, 0.3, 0.05, PI / 2 - 0.7, 0, 14);
    silL(l, R.gri, 0.45, 1.3, 1.0, 0.07, 0.6, 0, 0, 8);
    for (const sx of [-1, 1]) { K.cevre.tekerTak(g, sx * 0.85, 0.55, -0.9, 0.55, 0.4, 0xffcd2a, "arazi"); K.cevre.tekerTak(g, sx * 0.7, 0.32, 0.95, 0.32, 0.26, 0xffcd2a, "arazi"); kureL(par, 0xfff6c0, sx * 0.4, 0.88, 1.38, 0.13, 0.13, 0.06, 8); }
    kutu(l, R.gri, 0, 0.32, 1.7, 2.3, 0.2, 1.1); kutu(l, 0x4a4d50, 0, 0.45, 1.7, 2.3, 0.1, 1.1);
    for (const sx of [-1, 1]) silL(l, R.gri, sx * 0.9, 0.58, 1.0, 0.04, 0.6, PI / 2, 0, 6);
    
    kutu(l, 0x2a2b2d, 0, 1.174, 0.85, 0.26, 0.033, 0.85);
    kutu(l, 0x232426, 0, 0.835, 1.405, 0.69, 0.32, 0.059);
    for (let i = 0; i < 6; i++) kutu(l, 0x5a5d60, (i - 2.5) * 0.108, 0.83, 1.444, 0.041, 0.25, 0.038);
    for (const yan of [-1, 1]) {
      l.push(p(O.yKutu(0.45, 0.16, 0.99, 0.058), renk, yan * 0.8, 1.115, -0.86));
      kutu(l, 0x232426, yan * 0.72, 0.63, -0.23, 0.42, 0.09, 0.68);
      kutu(l, 0x55585b, yan * 1.01, 0.44, 1.68, 0.23, 0.11, 1.16);
      kutu(par, 0xff4530, yan * 0.66, 0.86, -1.28, 0.22, 0.12, 0.06);
    }
    for (const yan of [-1, 1]) {
      kutu(l, 0x2a2b2d, yan * 0.553, 0.93, 0.72, 0.046, 0.22, 0.53);
      for (let j = 0; j < 6; j++) kutu(l, 0x45484b, yan * 0.583, 0.947, 0.52 + j * 0.080, 0.028, 0.135, 0.025);
      silL(l, 0x5f7686, yan * 0.947, 0.49, 1.73, 0.082, 0.073, 0, 0, 14);
      K.cevre.boruL(l, 0x6d7073, yan * 0.22, 0.54, 1.25, yan * 0.97, 0.46, 1.57, 0.033);
    }
    K.cevre.arkaDonanim(l, 0, 0.67, -1.234, 1.29, 0xb07a24);
    g.add(K.cevre.kaportaAg(l), ag(par, false, O.mParlak));
    const b = []; kutu(b, R.siyah, 0, 0, 0, 1.9, 0.04, 0.16); kutu(b, R.siyah, 0, 0, 0, 0.16, 0.04, 1.9); const bl = ag(b, false); bl.position.set(0, 0.27, 1.7); g.add(bl); g.userData.bl = bl;
    return g;
  }
  function oyun(iki) {
    let grup, araclar = [], kam = [], cimAg, sahip, sayac = [0, 0], toplam, sure, bitti, bitisT, bitirildi, kirli, ts = [0, 0], kalan;
    const kamB = [kamYeni(), kamYeni()];
    const cimMatris = new THREE.Matrix4(), cimRenk = new THREE.Color();
    function cimDurum(i, k) {
      const col = i % N, row = Math.floor(i / N);
      const x = -YARI + (col + 0.28 + (i * 7 % 9) / 22) * HUCRE;
      const z = -YARI + (row + 0.24 + (i * 13 % 11) / 23) * HUCRE;
      const boy = k === -2 ? 0 : k < 0 ? 0.75 + (i * 37 % 23) / 36 : 0.16 + i % 3 * 0.03;
      cimMatris.makeRotationY(i * 2.39996).scale(cimBoy.set(1, boy, 1)).setPosition(x, 0.031, z);
      cimAg.setMatrixAt(i, cimMatris);
      cimAg.setColorAt(i, cimRenk.set(k < 0 ? UZUN[i % 5] : iki ? O.aracRengi(k) : BICILI[k]));
    }
    const cimBoy = new THREE.Vector3();
    function dunya(g) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(YARI * 2, YARI * 2), K.cevre.yuzey("cim", YARI * 2, YARI * 2, 0x829760));
      m.rotation.x = -PI / 2; m.position.y = 0.02; m.receiveShadow = true; g.add(m);
      // Her hücrede dört kıvrık yaprak. Bıçak geçince gövde kısalır ve saplar kalır.
      const gCim = new THREE.BufferGeometry(), yaprak = [], ucgen = [];
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.062, y = 0.33 + (i % 3) * 0.069, z = (i % 2 ? -1 : 1) * 0.068;
        const n = yaprak.length / 3, eg = (i - 1.5) * 0.061;
        yaprak.push(x - 0.025, 0, z, x + 0.025, 0, z, x + eg * 0.45 - 0.014, y * 0.62, z - 0.044,
          x + eg * 0.45 + 0.014, y * 0.62, z - 0.044, x + eg, y, z - 0.11);
        ucgen.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4);
      }
      gCim.setAttribute("position", new THREE.Float32BufferAttribute(yaprak, 3)); gCim.setIndex(ucgen); gCim.computeVertexNormals();
      cimAg = new THREE.InstancedMesh(gCim, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.19 }), N * N);
      cimAg.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      cimAg.receiveShadow = true; cimAg.frustumCulled = false; g.add(cimAg);
      // dış zemin + taş yol çerçevesi + çalı çiti
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), K.cevre.yuzey("cim", 300, 300, 0xb2be9b)); yer.rotation.x = -PI / 2; g.add(yer);
      const c = []; for (const [ax, az, w, d] of [[0, -1, YARI * 2 + 3, 1.4], [0, 1, YARI * 2 + 3, 1.4], [-1, 0, 1.4, YARI * 2 + 3], [1, 0, 1.4, YARI * 2 + 3]]) kutu(c, 0xd8cdb7, ax * (YARI + 0.75), 0.06, az * (YARI + 0.75), w, 0.12, d);
      for (const [ax, az] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) for (let i = 0; i < 16; i++) {
        const boy = -YARI - 1 + i * 2.62;
        const x = ax ? ax * (YARI + 2.45) : boy, z = az ? az * (YARI + 2.45) : boy;
        caliL(c, x, z, 0.94 + (i % 3) * 0.15);
        if (i % 3 === 1) K.cevre.cayirL(c, x - ax * 0.64, z - az * 0.64, 0.68);
      }
      g.add(ag(c, false));
      const t = []; for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2, r = YARI + 9 + (i % 3) * 5; agacL(t, Math.cos(a) * r, Math.sin(a) * r, 1.3 + (i % 4) * 0.25); if (i % 3 === 0) caliL(t, Math.cos(a + 0.1) * (YARI + 5), Math.sin(a + 0.1) * (YARI + 5), 1.1); } g.add(ag(t, false));
      ufukDekor(g, YARI + 12, "park");
      // Köklü park arazisi: uzakta taş malikâne ve gölge veren yakın sıra ağaçlar.
      const e = [], taclar=[];
      const Z=-YARI-17;
      K.cevre.evL(e, 0, Z, 14.8, 7.2, 7.4, 0xb3ab9b, 0x62605a);
      for(const s of [-1,1]){
        K.cevre.evL(e,s*10.35,Z-.35,5.85,6.06,7.05,0xa59d8d,0x66635d);
        kutu(e,0x988d79,s*4.36,.31,Z+4.12,4.48,.58,2.26);
        for(let i=0;i<3;i++)kutu(e,0x787262,s*4.36,.11+i*.10,Z+5.37-i*.18,4.55,.13,2.35-i*.45);
      }
      for(const [x,z,k] of [[-23,14,1.98],[20,1,1.83],[-24,-9,2.32],[24,-13,2.44],[-19,-20,1.67],[15,-24,1.87]]) {
        K.cevre.yaprakAgacParca(taclar,x,z,k);
        K.cevre.cayirL(taclar,x+.66,z+.15,.91);
      }
      const ant = new THREE.Mesh(new THREE.CircleGeometry(8.2,36),new THREE.MeshStandardMaterial({color:0x475c54,roughness:.31,metalness:.09,envMapIntensity:.76}));
      ant.rotation.x=-PI/2;ant.position.set(27.8,.027,-16.7);ant.scale.y=.48;g.add(ant);
      g.add(ag(taclar,false,K.cevre.dogal));
      g.add(ag(e, true, K.cevre.dogal));
      // engeller
      const o = [], suKap = [];
      for (const [x, z, r, tip] of ENGEL) {
        if (tip === "agac") { agacL(o, x, z, 1.1); }
        else if (tip === "havuz") {
          silL(o, 0x969389, x, 0.207, z, 2.1, 0.414, 0, 0, 32);
          o.push(p(O.simit(1.91, 0.125, PI * 2, 32), 0xb5ac98, x, 0.439, z, PI / 2, 0, 0));
          silL(o, 0x82786b, x, 0.64, z, 0.285, 1.28, 0, 0, 14);
          silL(o, 0x596764, x, 1.29, z, 0.62, 0.105, 0, 0, 20);
          silL(o, 0x897853, x, 1.4, z, 0.085, 0.16, 0, 0, 10);
          const su = new THREE.Mesh(new THREE.CircleGeometry(1.79, 32), new THREE.MeshStandardMaterial({ color: 0x527e78, roughness: 0.25, metalness: 0.14, envMapIntensity: 0.52 }));
          su.rotation.x = -PI / 2; su.position.set(x, 0.424, z); suKap.push(su);
          for (let j = 1; j <= 5; j++) o.push(p(O.simit(j * 0.265, 0.013, PI * 2, 24), j % 2 ? 0x769a91 : 0x6c8e86, x, 0.432, z, PI / 2, 0, 0));
        }
        else if (tip === "cicek") {
          silL(o, 0x785642, x, 0.16, z, 1.67, 0.32, 0, 0, 24);
          silL(o, 0x463d2d, x, 0.332, z, 1.53, 0.056, 0, 0, 24);
          o.push(p(O.simit(1.58, 0.105, PI * 2, 28), 0xb79070, x, 0.33, z, PI/2, 0, 0));
          for (let i = 0; i < 18; i++) {
            const a = i * 2.39996, rr = 0.22 + i % 6 * 0.214, h = 0.43 + i % 5 * 0.116;
            const dx = x + Math.cos(a) * rr, dz = z + Math.sin(a) * rr;
            silL(o, 0x52723b, dx, 0.34 + h / 2, dz, 0.023, h, 0, 0, 7);
            for (const yan of [-1, 1]) o.push(p(kure(9), 0x66914d, dx + yan * 0.105, 0.36 + h * 0.44, dz, 0.35, a, yan * 0.42, 0.15, 0.037, 0.079));
            for (let j = 0; j < 6; j++) {
              const aci = j * PI / 3;
              o.push(p(kure(9), [0xb47751, 0xc6a35f, 0x986a76, 0x767584][i % 4], dx + Math.cos(aci) * 0.097, 0.34 + h, dz + Math.sin(aci) * 0.097, 0, -aci, 0, 0.098, 0.034, 0.05));
            }
            kureL(o, 0xafa046, dx, 0.38 + h, dz, 0.068, 0.045, 0.068, 10);
          }
        } else if (tip === "cuce") { // Eski dekor yuvası; aynı çarpışma alanındaki taş bahçe feneri.
          kutu(o, 0x76736a, x, 0.085, z, 0.79, 0.17, 0.58);
          kutu(o, 0x88867b, x, 0.42, z, 0.32, 0.62, 0.32);
          kutu(o, 0xa49d8c, x, 0.744, z, 0.51, 0.092, 0.47);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(o, 0x454742, x + sx * 0.172, 0.949, z + sz * 0.153, 0.06, 0.36, 0.063);
          kutu(o, 0xc3ad79, x, 0.935, z, 0.23, 0.26, 0.21);
          kutu(o, 0x969083, x, 1.164, z, 0.55, 0.115, 0.51);
          koniL(o, 0x686860, x, 1.34, z, 0.28, 0.29, 4);
        }
        else if (tip === "bank") K.cevre.bankL(o, x, z, x > 0 ? -PI / 2 : PI / 2, 0.98);
      }
      g.add(ag(o), ...suKap);
    }
    function bic(s, k) {
      const mx = s.x + Math.sin(s.a) * 1.7, mz = s.z + Math.cos(s.a) * 1.7, r = O.Z().kolay?1.72:O.Z().zor?1.09:1.35, rc = Math.ceil(r / HUCRE), c0 = Math.floor((mx + YARI) / HUCRE), r0 = Math.floor((mz + YARI) / HUCRE); let degisti = 0;
      for (let dr = -rc; dr <= rc; dr++) for (let dc = -rc; dc <= rc; dc++) {
        const col = c0 + dc, row = r0 + dr; if (col < 0 || row < 0 || col >= N || row >= N) continue;
        const cx = -YARI + (col + 0.5) * HUCRE, cz = -YARI + (row + 0.5) * HUCRE; if ((cx - mx) * (cx - mx) + (cz - mz) * (cz - mz) > r * r) continue;
        const i = row * N + col, eski = sahip[i]; if (eski === k || eski === -2) continue;
        if (eski >= 0) sayac[eski]--; sahip[i] = k; sayac[k]++; cimDurum(i, k); degisti++;
      }
      if (degisti) {
        cimAg.instanceMatrix.needsUpdate = cimAg.instanceColor.needsUpdate = true; if (Math.random() < 0.5) O.parAt(mx, 0.6, mz, 2, k ? 0x7fe8d0 : 0xa6e85c, 3, 0.09);
        const sm = O.zaman(); if (!s.bicT || sm - s.bicT > 0.16) { s.bicT = sm; O.cal("cimBic", 0.35, 0.92 + Math.random() * 0.2); }
      }
    }
    function yaz() {
      const y = i => Math.round(sayac[i] / toplam * 100), sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🟩 " + y(0) + "%"); O.sagYaz(AD[1] + " 🟦 " + y(1) + "%"); hud("⏱ " + sn); }
      else hud("⏱ " + sn + "   🌱 " + y(0) + "%");
    }
    function sahne_(dt) {
      const zm = O.zaman();
      araclar.forEach((s, i) => { s.g.position.set(s.x, Math.abs(s.v) > 0.5 ? Math.sin(zm * 25 + i) * 0.012 : 0, s.z); s.g.rotation.y = s.a; K.cevre.tekerDondur(s.g, s.v * dt); s.g.userData.bl.rotation.y += dt * 30; });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((k, i) => surucuDurus(k, araclar[i], i ? araclar[i].D : O.D));
      if (!iki) { kamAyarla(kamB[0], araclar[0], 8.5, 7.2, 6, 0.4); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { kamAyarla(kamB[0], araclar[0], 9, 7.6, 5, 0.4); kamAyarla(kamB[1], araclar[1], 9, 7.6, 5, 0.4); O.hPoz.set(0, 30, 24); O.hBak.set(0, 0, 0); O.ikiTakip({ x: araclar[0].x, z: araclar[0].z }, { x: araclar[1].x, z: araclar[1].z }, { y: 8, geri: 9, ileri: 5, hep: true, bol: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "cim2" : "cim", esi: iki ? "cim" : undefined, ad: "Çim Biçme", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün. Biçtiğin yer senin rengin olur; rakibin yerini yeniden biçip geri al. Süre bitince çok yer biçen kazanır" : "Dik dur: traktör gider, yumruklarınla dön. Süre dolmadan bahçenin çoğunu biç, ağaçlara ve çiçeklere çarpma",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚜💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Traktör sağa sola döner" },
        { tr: iki ? "Biçtiğin yer senin rengin olur" : "Uzun çimlerin üstünden geç, hepsini biç", a: PZ.onde, b: PZ.onde, efekt: iki ? "🟩🟦" : "🌾➡️🌱", sonuc: iki ? "Rakibin yerini yeniden biçerek geri al" : "Süre dolmadan çok yer biç" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); sahip = new Int8Array(N * N); araclar = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = traktorYap(iki ? O.boya(i) : 0x09953c); grup.add(s.g); araclar.push(s); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        // çimi sıfırla
        sahip.fill(-1); sayac = [0, 0];
        toplam = 0; for (let row = 0; row < N; row++) for (let col = 0; col < N; col++) { const cx = -YARI + (col + 0.5) * HUCRE, cz = -YARI + (row + 0.5) * HUCRE; if (ENGEL.some(([x, z, r]) => (cx - x) ** 2 + (cz - z) ** 2 < (r * 0.9) ** 2)) sahip[row * N + col] = -2; else toplam++; cimDurum(row * N + col, sahip[row * N + col]); }
        cimAg.instanceMatrix.needsUpdate = cimAg.instanceColor.needsUpdate = true;
        araclar.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 9 : -9) : 0, z: 15, a: PI, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, en: { onc: null, e: 0 } }));
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((k, i) => O.karakterTak(k, araclar[i].g, 0, 0.95, -0.7, 0.5, PI));
        const z = O.Z(); sure = iki ? 150 : (z.kolay ? 160 : z.zor ? 116 : 136);      bitti = false; bitirildi = false; bitisT = 0; O.fov(64); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 2 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); const y = i => Math.round(sayac[i] / toplam * 100); if (iki) { const k = sayac[0] === sayac[1] ? -1 : sayac[0] > sayac[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🟩 " + y(0) + "%  •  🟦 " + y(1) + "%" }); } else O.bitir(y(0) * 10, { baslik: T("Süre doldu!"), satir: "🌱 " + y(0) + "%" }); }
          return 0;
        }
        sure -= dt;
        araclar.forEach(s => {
          surus(s, dt, { vmax: iki ? 8.2 : 8.8, don: 1.7 }, iki);
          for (const [x, z, r] of ENGEL) { if (K.engelKay(s, x, z, r, dt, 1.0)) { if (s.v > 2.8 && (!s.carpT || O.zaman() - s.carpT > 0.5)) { s.carpT = O.zaman(); O.cal("aracCarp", 0.5); } } }
          K.alanKay(s, YARI - 1.2, YARI - 1.2, dt);
        });
        if (iki) { const a = araclar[0], b = araclar[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < 2.4) { const it = (2.4 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; if (Math.abs(a.v) + Math.abs(b.v) > 3 && (!a.acT || O.zaman() - a.acT > 0.5)) { a.acT = O.zaman(); O.cal("aracCarp", 0.5); } } }
        araclar.forEach((s, i) => bic(s, i));
        O.sesDongu("arabaMotor", 0.2, 0.6 + Math.abs(araclar[0].v) * 0.05);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(araclar[i], H, dt || 0.033); }); }
        else girdiOku(araclar[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); const a = araclar[0]; a.x = iki ? -7 : -4; a.z = 12; a.a = PI - 0.15; a.v = 6;
        for (let i = 0; i < 90; i++) { a.z -= 0.15; a.x += Math.sin(i * 0.09) * 0.09; a.a = PI + Math.cos(i * 0.09) * 0.4 - 0.2; bic(a, 0); if (iki) { const b = araclar[1]; b.x = 8 - Math.sin(i * 0.07) * 1.2; b.z = 14 - i * 0.12; b.a = PI + 0.05; bic(b, 1); } }
        sahne_(0.05); yaz();
      }
    };
  }
  return [oyun(false), oyun(true)];
}
