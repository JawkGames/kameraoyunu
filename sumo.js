// Interactive Game — SUMO DOZER (1 kişi: robot dozerlere karşı • 2 kişi: düello)
// Yuvarlak sahnede dozerler birbirini sahneden itmeye çalışır. Dik dur: dozer gider. Yumruklar direksiyondur.
// Kollarını yukarı kaldır: hamle atarsın (kısa süre çok hızlı ve çok güçlü, sonra biraz beklersin). Küreğini rakibe çevir, yandan ya da arkadan itene dikkat!
// 1 kişi: robotları sahneden düşür, tur tur ilerle (3 canın var). 2 kişi: 3 turluk düello, önce 2 tur kazanan galip.
import ortakKur from "./yeniOrtak.js";
export default function sumoKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, ufukDekor, zeminYap, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SAHNE_R = 16, YUK = 1.3, RAD = 1.95, AD = O.oyuncuAdlari;
  const RENKLER = [0xb1892e, 0x94352e, 0x567153, 0x675377];

  const PALET_UC = 1.50, PALET_R = 0.437;
  const PALET_BOY = PALET_UC * 4 + 2 * PI * PALET_R, PALET_N = 32;
  const paletPulu = new THREE.BoxGeometry(0.78, 0.105, 0.22);
  const paletM = new THREE.MeshStandardMaterial({ color: 0x2b2c2e, metalness: 0.42, roughness: 0.66, envMapIntensity: 0.45 });      // çelik palet
  O.triplanarPbrUygula?.(paletM, { olcek: 1.5, ton: 0.14, puruz: 0.24, kabarti: 0.032, ao: 0.12, anahtar: "sumoPalet" });
  const paletMatris = new THREE.Matrix4();

  function paletDondur(arac, mesafe) {
    const ver = arac.userData;
    ver.paletYol = (ver.paletYol + mesafe) % PALET_BOY;
    K.cevre.tekerDondur(arac, mesafe);
    for (const palet of ver.palet) {
      for (let i = 0; i < PALET_N; i++) {
        let s = (i * PALET_BOY / PALET_N + ver.paletYol + PALET_BOY) % PALET_BOY;
        let y, z, a;
        if (s < 2 * PALET_UC) {
          y = PALET_R; z = s - PALET_UC; a = 0;
        } else if ((s -= 2 * PALET_UC) < PI * PALET_R) {
          a = s / PALET_R; y = Math.cos(a) * PALET_R; z = PALET_UC + Math.sin(a) * PALET_R;
        } else if ((s -= PI * PALET_R) < 2 * PALET_UC) {
          y = -PALET_R; z = PALET_UC - s; a = PI;
        } else {
          a = PI + (s - 2 * PALET_UC) / PALET_R;
          y = Math.cos(a) * PALET_R; z = -PALET_UC + Math.sin(a) * PALET_R;
        }
        palet.setMatrixAt(i, paletMatris.makeRotationX(a).setPosition(0, 0.49 + y, z));
      }
      palet.instanceMatrix.needsUpdate = true;
    }
  }

  function dozerYap(renk, bot) {
    const g = new THREE.Group(), l = [], cam = [], par = [];
    g.userData.palet = []; g.userData.paletYol = 0;
    for (const sx of [-1, 1]) {
      kutu(l, 0x1f2022, sx * 1.15, 0.49, 0, 0.665, 0.71, 3.01);
      for (const z of [-1.5, -0.75, 0, 0.75, 1.5]) K.cevre.tekerTak(g, sx * 1.35, 0.49, z, 0.365, 0.23, renk);
      const palet = new THREE.InstancedMesh(paletPulu, paletM, PALET_N);
      palet.position.x = sx * 1.15; palet.castShadow = true;
      palet.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      g.add(palet); g.userData.palet.push(palet);
    }
    paletDondur(g, 0);
    kutu(l, renk, 0, 0.95, -0.1, 1.9, 0.7, 2.6); l.push(p(O.govde([{ z: 0.12, w: 0.84, h: 0.3, y: 1.55 }, { z: 0.5, w: 0.86, h: 0.32, y: 1.56 }, { z: 1.1, w: 0.82, h: 0.3, y: 1.52 }, { z: 1.3, w: 0.75, h: 0.24, y: 1.47 }], { n: 4.5, adim: 12, seg: 28 }), renk, 0, 0, 0));      // yuvarlatılmış motor kaputu
    kutu(l, 0x333737, 0, 1.45, 1.277, 1.31, 0.42, 0.05);
    kutu(l, R.siyah, 0, 1.2, -1.36, 1.7, 0.4, 0.1); silL(l, R.gri, 0.55, 2.1, 0.45, 0.07, 0.8, 0, 0, 8); silL(l, R.siyah, 0.55, 2.52, 0.45, 0.1, 0.08, 0, 0, 8);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(l, R.siyah, sx * 0.72, 2.0, -0.9 + (sz > 0 ? 0 : -0.1) - 0.1 + sz * 0.5 + 0.5, 0.07, 1.0, 0.07);      // kabin direkleri
    l.push(p(O.yKutu(1.76, 0.19, 1.51, 0.08), renk, 0, 2.55, -0.85)); kutu(l, R.siyah, 0, 1.45, -0.9, 0.7, 0.3, 0.5);
    for (const sx of [-1, 1]) { kutu(l, renk, sx * 0.86, 1.0, 1.55, 0.14, 0.14, 1.5); kutu(l, R.gri, sx * 0.86, 1.0, 1.7, 0.08, 0.08, 1.2); }
    // Kürek: boyası sıyrılmış çelik, takım rengi taşıyıcı gövdede kalır.
    l.push(p(O.yKutu(3.30, 1.35, 0.32, 0.12), 0x545759, 0, 0.96, 2.45, -0.12));
    kutu(l, 0x3a3c3e, 0, 0.79, 2.62, 3.08, 0.56, 0.058, 0, -0.12); kutu(l, 0x737875, 0, 1.65, 2.52, 3.3, 0.14, 0.34); kutu(l, R.siyah, 0, 0.32, 2.58, 3.3, 0.14, 0.34);
    for (const sx of [-1, 1]) { kutu(l, R.gri, sx * 1.62, 0.95, 2.1, 0.18, 1.1, 0.8); kutu(l, R.siyah, sx * 1.55, 0.85, 2.35, 0.1, 0.12, 0.4); }
    for (let i = 0; i < 7; i++) kutu(l, i % 2 ? 0xc39221 : 0x1d1e20, (i - 3) * 0.435, 0.92, 2.675, 0.25, 0.40, 0.045, 0, -0.12, -0.47);
    for (const sx of [-1, 1]) kureL(par, 0xfff6c0, sx * 0.55, 1.5, 1.34, 0.15, 0.15, 0.06, 8);
    for (let i = 0; i < 8; i++) {
      kutu(l, 0x232426, -0.55 + i * 0.157, 1.55, 1.306, 0.046, 0.27, 0.033);
      kutu(l, 0x555e67, -1.34 + i * 0.38, 0.42, 2.743, 0.11, 0.09, 0.037);
    }
    for (const sx of [-1, 1]) {
      kutu(l, 0x2a2b2d, sx * 0.8, 2.53, -0.83, 0.13, 0.12, 1.46);
      kutu(l, 0x8b969f, sx * 0.88, 1.35, 1.63, 0.11, 0.11, 1.42, 0, 0.24);
      kutu(l, 0x3d3f42, sx * 0.88, 1.42, 1.32, 0.19, 0.2, 0.84, 0, 0.24);
      kutu(par, 0xff4438, sx * 0.63, 1.22, -1.435, 0.22, 0.13, 0.055);
    }
    kutu(cam, 0x6e8590, 0, 2.05, 0.12, 1.36, 0.83, 0.04);
    for (const sx of [-1, 1]) kutu(cam, 0x5d7480, sx * 0.72, 2.07, -0.83, 0.04, 0.75, 0.81);
    if (bot) { silL(l, R.gri, 0, 2.75, -0.85, 0.05, 0.6, 0, 0, 6); kureL(par, 0xff3040, 0, 3.1, -0.85, 0.14, 0.14, 0.14, 8); kutu(l, R.siyah, 0, 1.7, -0.9, 0.8, 0.8, 0.7); kutu(par, 0xff3040, 0, 1.85, -0.54, 0.5, 0.12, 0.04); }
    for (const yan of [-1, 1]) {
      K.cevre.boruL(l, 0x2a2b2d, yan * 0.87, 1.32, 0.66, yan * 1.06, 1.21, 1.49, 0.105);
      K.cevre.boruL(l, 0xb5c5cd, yan * 1.06, 1.21, 1.42, yan * 1.29, 0.91, 2.23, 0.052);
      for (let j = 0; j < 4; j++) kureL(l, 0x55585b, yan * (0.35 + j * 0.29), 1.37, 2.66, 0.038, 0.038, 0.025, 9);
    }
    kutu(l, 0x343738, 0, 1.13, -1.438, 1.4, .29, .035);
    for (let i = 0; i < 8; i++) kutu(l, 0x686961, 0, 1.025 + i * .032, -1.464, 1.31, .009, .018);
    K.cevre.arkaDonanim(l, 0, 1.13, -1.415, 1.63, 0xb58429);
    g.add(K.cevre.kaportaAg(l), ag(cam, false, O.mCam), ag(par, false, O.mParlak)); return g;
  }
  function sahneYap(g) {
    // Atölye-arena: döküm beton, derzler ve araçların kirlettiği çalışma hatları.
    const disZemin = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), K.cevre.yuzey("tas", 260, 260, 0xb4aea1));
    disZemin.rotation.x = -PI / 2; disZemin.receiveShadow = true; g.add(disZemin);
    const l = [], dis = [];
    silL(l, 0x6a6154, 0, YUK / 2 - 0.2, 0, SAHNE_R + 0.9, YUK + 0.4, 0, 0, 40); silL(l, 0x615a4e, 0, YUK - 0.35, 0, SAHNE_R + 1.05, 0.5, 0, 0, 40);
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; kutu(l, i % 2 ? 0xa38c62 : 0x403b35, Math.sin(a) * (SAHNE_R + 1.07), YUK - 0.35, Math.cos(a) * (SAHNE_R + 1.07), 1.6, 0.52, 0.4, a); }
    g.add(ag(l));
    const top = O.dokuYap(512, 512, (c, w, h) => {
      const cx = w / 2, cy = h / 2;
      c.fillStyle = "#69645a"; c.fillRect(0,0,w,h);
      let seed = 811;
      const rast = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 44; i++) {
        const x = rast() * w, y = rast() * h;
        c.fillStyle = i % 2 ? "rgba(43,37,31,.12)" : "rgba(204,183,147,.09)";
        c.beginPath(); c.ellipse(x,y,12+rast()*38,4+rast()*18,rast()*PI,0,PI*2); c.fill();
      }
      c.strokeStyle = "#453f37"; c.lineWidth = 1.25;
      for (let j = 1; j < 5; j++) { c.beginPath(); c.moveTo(w * j / 5,0); c.lineTo(w * j / 5,h); c.stroke(); }
      for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(0,h * j / 4); c.lineTo(w,h * j / 4); c.stroke(); }
      for (let i = 0; i < 6800; i++) {
        c.fillStyle = i % 3 ? "rgba(205,180,145,.11)" : "rgba(18,17,16,.18)";
        c.fillRect(rast()*w,rast()*h,1.1+rast()*1.8,1.1+rast());
      }
      // Kalın lastik izleri: merkezden eşiklere uzanan eski kavisler beton üzerinde kalır.
      for(let j=0;j<28;j++){
        const a=rast()*PI*2, rr=w*(.18+rast()*.18);
        c.lineWidth=2+rast()*4;
        c.strokeStyle=j%4?"rgba(37,37,35,.30)":"rgba(198,181,147,.17)";
        c.beginPath();c.ellipse(cx+(rast()-.5)*70,cy+(rast()-.5)*66,rr,rr*(.61+rast()*.25),a,a,rast()*1.1+a+.4);c.stroke();
      }
      c.lineWidth = 6; c.strokeStyle = "#c0a477"; c.beginPath(); c.arc(cx,cy,w * 0.464,0,PI*2); c.stroke();
      c.lineWidth = 2; c.strokeStyle = "#b8ae96"; c.beginPath(); c.arc(cx,cy,w * 0.198,0,PI*2); c.stroke();
      c.fillStyle = "#c1b89f"; c.fillRect(cx - 14,cy - 1.2,28,2.4); c.fillRect(cx - 1.2,cy - 14,2.4,28);
    });
    const ust_ = new THREE.Mesh(new THREE.CircleGeometry(SAHNE_R, 48), new THREE.MeshStandardMaterial({ map: top, roughness: 0.85 })); ust_.rotation.x = -PI / 2; ust_.position.y = YUK + 0.011; ust_.receiveShadow = true; K.cevre.kaplama.uygula(ust_.material, "tas"); g.add(ust_);
    // Kapaktaki kapalı bakım salonu: pencereli metal duvar, I-kirişler ve floresanlar.
    const at=[], cam=[], aydin=[], R0=SAHNE_R+9.5;
    for(const s of [-1,1]){
      for(let i=-4;i<=4;i++){
        const u=i*5.5;
        kutu(at,0x4b4c47,s*R0,1.35,u,.28,2.7,5.43);
        kutu(at,0x53616a,s*R0,6.56,u,.27,3.15,5.42);
        kutu(cam,0x96a5a4,s*R0,3.96,u,.04,2.16,5.28);
        for(const dz of [-2.67,-.88,.88,2.67])kutu(at,0x424a4d,s*(R0-.10),3.98,u+dz,.16,2.4,.095);
        kutu(at,0x676f6c,s*R0,4.0,u,.11,.073,5.24);
        kutu(at,0x8b806d,u,1.00,s*R0,5.43,2.0,.33);
        kutu(at,0x444b4f,u,5.89,s*R0,5.43,6.1,.23);
      }
      for(const z of [-22,-11,0,11,22]){
        kutu(at,0x4a5052,s*R0,4.34,z,.59,8.7,.51);
      }
    }
    for(const z of [-22,-11,0,11,22]){
      kutu(at,0x55595a,0,8.78,z,R0*2,.52,.47);
      kutu(at,0x323e45,0,9.36,z,R0*2,.065,10.97);
      for(const x of [-17,-9,0,9,17])kutu(aydin,0xf3ecd7,x,8.47,z,3.30,.047,.26);
    }
    g.add(ag(at,false),ag(cam,false,O.mCam),ag(aydin,false,O.mParlak));
    // Arena dışındaki basamaklı oturma sıraları ve çevre ışıkları.
    const harf = [0x665c4e, 0x4d5d62, 0x716454, 0x555b54, 0x61554e, 0x6b6d67];
    for (let i = 0; i < 28; i++) {
      const a = i * PI * 2 / 28, cs = Math.cos(a), sn = Math.sin(a);
      for (let kat = 0; kat < 3; kat++) {
        const r = SAHNE_R + 9 + kat * 1.8, y = 0.55 + kat * 0.82;
        kutu(dis, 0x81776d, sn * r, y / 2, cs * r, r * 0.223, y, 1.64, a);
        if (i % 7 !== 0) for (let j = -1; j <= 1; j++) {
          const dx = j * r * 0.059;
          kutu(dis, harf[(i + kat) % 6], sn * r + cs * dx, y + 0.17, cs * r - sn * dx, 0.94, 0.34, 0.68, a);
          kutu(dis, 0x635e5b, sn * (r + 0.3) + cs * dx, y + 0.43, cs * (r + 0.3) - sn * dx, 0.94, 0.66, 0.11, a);
        }
      }
      if (i % 4 === 0) K.cevre.lambaL(dis, sn * (SAHNE_R + 15.4), cs * (SAHNE_R + 15.4), 7.5);
    }
    g.add(ag(dis, false));
    const bariyer = [];
    for (let i = 0; i < 28; i++) {
      if (i % 7 === 0) continue; // erişim kapıları açık kalır
      const a = i * PI * 2 / 28, r = SAHNE_R + 5.5, x = Math.sin(a) * r, z = Math.cos(a) * r;
      kutu(bariyer, 0x5c5e58, x, 0.25, z, 1.75, 0.5, 0.36, a);
      for (const y of [0.66, 1.02]) kutu(bariyer, 0x71746c, x, y, z, 1.75, 0.055, 0.05, a);
      silL(bariyer, 0x3d413d, x, 0.72, z, 0.048, 0.86, 0, 0, 8);
    }
    g.add(ag(bariyer, false));
  }
  function oyun(iki) {
    let grup, araclar = [], kam = [], bitti, bitisT, bitirildi, tur, kalp, skor, evre, evreT, mesaj, galibiyet = [0, 0], sonKaz, cNo, geriN, kutla, mesajT;
    const kamB = [kamYeni(), kamYeni()];
    const BOT_N = 3;
    function yeniAr(i, renk, bot) { const s = oyuncuYeni(i); s.bot = bot; s.g = dozerYap(renk, bot); grup.add(s.g); Object.assign(s, { kx: 0, kz: 0, y: YUK, vy: 0, dash: 0, dashC: 0, dusuyor: false, canli: true, hitC: 0, hedef: 0, rastT: 0, gorus: 0 }); return s; }
    function yerles(s, x, z, a) { Object.assign(s, { x, z, a, v: 0, don: 0, kx: 0, kz: 0, y: YUK, vy: 0, dash: 0, dashC: 0, dusuyor: false, canli: true, hitC: 0, el: 0, elH: 0, dir: 0, kamT: 0, en: { onc: null, e: 0 } }); s.g.visible = true; s.g.rotation.set(0, a, 0); }
    const BPOS = { 1: [[0, 8.6]], 2: [[-6, 6.6], [6, 6.6]], 3: [[-7.6, 4.6], [0, 8.8], [7.6, 4.6]] };
    function turKur(n) {
      const botSay = iki ? 0 : Math.min(BOT_N, 1 + Math.floor((n - 1) / 2));
      if (iki) { yerles(araclar[0], -8, 0, PI / 2); yerles(araclar[1], 8, 0, -PI / 2); }
      else {
        yerles(araclar[0], 0, -8, 0);
        for (let i = 1; i < araclar.length; i++) {
          const b = araclar[i];
          if (i <= botSay) { const [x, z] = BPOS[botSay][i - 1]; yerles(b, x, z, Math.atan2(-x, -z)); b.tur = (1 + n * 0.08)*O.Z().hiz; }
          else { b.g.visible = false; b.canli = false; b.dusuyor = true; b.y = -50; }
        }
      }
      evre = "geri"; evreT = 3.2; geriN = 4; hudSifirla();
    }
    function kameralar() {
      if (!iki) { kamAyarla(kamB[0], araclar[0], 11.5, 9.6, 5, YUK + 0.6); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); return; }
      kamAyarla(kamB[0], araclar[0], 12, 10, 4, YUK + 0.6); kamAyarla(kamB[1], araclar[1], 12, 10, 4, YUK + 0.6);
      O.hPoz.set(0, 22, 20); O.hBak.set(0, YUK, 0);
      O.ikiTakip({ x: araclar[0].x, z: araclar[0].z }, { x: araclar[1].x, z: araclar[1].z }, { y: 10, geri: 12, ileri: 4, hep: true, bol: true, kameralar: kamB });
    }
    function sahne_(dt) {
      const zm = O.zaman();
      araclar.forEach((s, i) => {
        if (!s.g.visible) return; s.g.position.set(s.x, s.y + (s.dusuyor ? 0 : Math.sin(zm * 22 + i) * 0.01 * Math.min(1, Math.abs(s.v))), s.z);
        s.g.rotation.y = s.a + (s.dash > 0 ? Math.sin(zm * 50) * 0.02 : 0); s.g.rotation.x = s.dusuyor ? sinirla(-s.vy * 0.07, -1.2, 0) : 0;
        if (!s.dusuyor) paletDondur(s.g, s.v * dt);
        if (s.dash > 0 && Math.random() < 0.7) O.parAt(s.x - Math.sin(s.a) * 2, s.y + 0.5, s.z - Math.cos(s.a) * 2, 2, 0xfff2b0, 3, 0.12);
      });
      const ks = iki ? O.oyuncular() : [O.karakter()];
      ks.forEach((k, i) => { const s = araclar[i]; surucuDurus(k, s, i ? s.D : O.D); });
      kameralar();
    }
    function bot(b, dt, ben) {
      const hedef = araclar[0], dx = hedef.x - b.x, dz = hedef.z - b.z, d = Math.hypot(dx, dz) || 1, rb = Math.hypot(b.x, b.z);
      let ist = Math.atan2(dx, dz);
      if (!hedef.canli || hedef.dusuyor) ist = Math.atan2(-b.x, -b.z);
      if (rb > SAHNE_R - 4.2) { const merkez = Math.atan2(-b.x, -b.z); ist = merkez + Math.sin(b.rastT) * 0.3; }
      b.rastT += dt * 1.3; const fark = ((ist - b.a + PI * 3) % (PI * 2)) - PI;
      const bt = b.tur || 1; b.don += (sinirla(-fark * 2.2, -1.5, 1.5) - b.don) * us(dt, 6); b.a += b.don * dt * 1.15;
      const hiz = (6.3 + bt * 0.9) * (rb > SAHNE_R - 3 ? 0.5 : 1); b.v += (hiz - b.v) * us(dt, 3);
      b.dashC -= dt; if (b.dash > 0) b.dash -= dt;
      if (b.dashC <= 0 && d < 6.5 && Math.abs(fark) < 0.28 && rb < SAHNE_R - 4.5 && Math.random() < dt * 1.4) { b.dash = 0.5; b.dashC = 3.2 - Math.min(1.2, bt * 0.25); }
      if (b.dash > 0) b.v += (13 - b.v) * us(dt, 6);
      b.x += Math.sin(b.a) * b.v * dt; b.z += Math.cos(b.a) * b.v * dt;
    }
    function carp(A, B, dt) {
      const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 0.001, mn = RAD * 2;
      if (d >= mn) return; const nx = dx / d, nz = dz / d, ov = mn - d;
      A.x -= nx * ov / 2; A.z -= nz * ov / 2; B.x += nx * ov / 2; B.z += nz * ov / 2;
      const gA = Math.max(0, Math.sin(A.a) * nx + Math.cos(A.a) * nz), gB = Math.max(0, -(Math.sin(B.a) * nx + Math.cos(B.a) * nz));
      const kA = (1.2 + Math.max(0, A.v) * (0.25 + 0.9 * gA)) * (A.dash > 0 ? 1.9 : 1) * (0.35 + 0.65 * gA + 0.15), kB = (1.2 + Math.max(0, B.v) * (0.25 + 0.9 * gB)) * (B.dash > 0 ? 1.9 : 1) * (0.35 + 0.65 * gB + 0.15);
      const gucA = (A.bot ? 5.2 : 6), gucB = (B.bot ? 5.2 : 6);
      B.kx += nx * kA * gucA * dt * 4; B.kz += nz * kA * gucA * dt * 4; A.kx -= nx * kB * gucB * dt * 4; A.kz -= nz * kB * gucB * dt * 4;
      A.v *= 1 - dt * 1.5; B.v *= 1 - dt * 1.5;
      if (A.hitC <= 0 && (kA > 6 || kB > 6)) { A.hitC = 0.35; O.cal("metalCarp", kA > 9 || kB > 9 ? 0.8 : 0.55, (kA > 9 || kB > 9 ? 0.8 : 0.95) + Math.random() * 0.2); O.sarsinti(0.12); O.parAt((A.x + B.x) / 2, YUK + 1, (A.z + B.z) / 2, 8, 0xffe066, 4, 0.1); }
    }
    function yaz() {
      if (evre === "geri") { hud(geriN > 3 ? T("Hazır ol!") : "▶ " + geriN); }
      else if (iki) { hud("🏁 " + T("Tur") + " " + (galibiyet[0] + galibiyet[1] + 1) + "/3 • " + T("Hamle") + ": " + AD[0] + (araclar[0].dashC > 0 ? " ⏳" : " ⚡") + " " + AD[1] + (araclar[1].dashC > 0 ? " ⏳" : " ⚡")); }
      else hud("🏁 " + T("Tur") + " " + tur + "   🤖 " + araclar.filter((s, i) => i > 0 && s.canli && !s.dusuyor).length + "   " + "❤️".repeat(Math.max(0, kalp)) + "   ⭐ " + skor + "   " + (araclar[0].dashC > 0 ? "⏳" : "⚡"));
      if (iki) { O.solYaz(AD[0] + " 🏆 " + galibiyet[0]); O.sagYaz(AD[1] + " 🏆 " + galibiyet[1]); }
    }
    function bitir_(baslik, satir) { if (bitirildi) return; bitirildi = true; O.sesDongu("arabaMotor", 0); O.bitir(iki ? 1 : skor, { baslik, satir }); }
    return {
      id: iki ? "sumo2" : "sumo", esi: iki ? "sumo" : undefined, ad: "Sumo Dozer", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "İkiniz de dik durun, yumruklarla dönün. Kollarını kaldır: hamle! Rakibi sahneden düşüren turu alır, önce 2 tur kazanan galip" : "Dik dur, yumruklarınla dön. Kollarını kaldır: hamle atarsın. Robot dozerleri sahneden düşür, sen düşme",
      ogretici: [
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: PZ.direL, b: PZ.direR, efekt: "🚜↪️", sonuc: "" },
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚜💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Kürekle rakibi it, yandan ya da arkadan yeme", a: PZ.onde, b: PZ.onde, efekt: "🚜💥🚜", sonuc: "" },
        { tr: "Kollarını kaldır: hamle atarsın", a: PZ.onde, b: PZ.yukari, efekt: "🙌⚡", sonuc: "Kısa süre çok güçlü, sonra beklersin" },
        { tr: "Rakibi sahneden düşür", a: PZ.onde, b: PZ.onde, efekt: "🚜➡️🚜🕳️", sonuc: iki ? "Önce 2 tur kazanan galip" : "Tur tur ilerle, 3 canın var" }
      ],
      kur() {
        grup = grupYap(); sahneYap(grup); const n = iki ? 2 : 1 + BOT_N;
        araclar = []; for (let i = 0; i < n; i++) araclar.push(yeniAr(i, iki ? O.boya(i) : RENKLER[i], !iki && i > 0));
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); tur = 1; kalp = 3; skor = 0; galibiyet = [0, 0]; bitti = false; bitirildi = false; bitisT = 0; mesajT = 0; sonKaz = 0;
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((k, i) => O.karakterTak(k, araclar[i].g, 0, 1.0, -0.85, 0.5, PI));
        turKur(1); O.fov(64); sahne_(0.016);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) { bitisT += dt; araclar.forEach(s => { s.hitC -= dt; }); sahne_(dt); if (bitisT > 2.0) bitir_(bitti.baslik, bitti.satir); return 0; }
        const zr = O.Z(); araclar.forEach(s => { s.hitC -= dt; });
        if (evre === "geri") {
          evreT -= dt; const n = Math.ceil(evreT); if (n !== geriN && n >= 1 && n <= 3) { geriN = n; O.cal("geriSayim", 0.6); } if (evreT <= 0) { evre = "oyun"; O.cal("sumoGong", 0.75); hudSifirla(); }
          sahne_(dt); yaz(); return 0;
        }
        if (evre === "oyun") {
          araclar.forEach((s, i) => {
            if (!s.canli || s.dusuyor) return;
            if (s.bot) bot(s, dt, i);
            else {
              s.dashC -= dt; if (s.dash > 0) { s.dash -= dt; s.gazZorla = 1; }
              surus(s, dt, { vmax: s.dash > 0 ? 14 : 8.4, don: 1.6 }, iki);
              if (s.dash <= 0 && s.dashC <= 0 && s.el > 0.78) { s.dash = 0.55; s.dashC = 3.0; O.cal("hamleAtil", 0.65); }
            }
            s.x += s.kx * dt; s.z += s.kz * dt; const k = Math.exp(-dt * 2.4); s.kx *= k; s.kz *= k;
          });
          for (let i = 0; i < araclar.length; i++) for (let j = i + 1; j < araclar.length; j++) if (araclar[i].canli && araclar[j].canli && !araclar[i].dusuyor && !araclar[j].dusuyor) carp(araclar[i], araclar[j], dt);
        } else { evreT -= dt; }
        // sahneden düşme
        let dususOldu = false;
        for (const s of araclar) {
          if (s.dusuyor) { s.vy += 24 * dt; s.y -= s.vy * dt; s.x += s.kx * dt; s.z += s.kz * dt; s.v *= 1 - dt; s.x += Math.sin(s.a) * s.v * dt; s.z += Math.cos(s.a) * s.v * dt; if (s.y < -12) s.g.visible = false; continue; }
          if (!s.canli) continue; if (Math.hypot(s.x, s.z) > SAHNE_R + 0.6) { s.dusuyor = true; s.vy = 1; dususOldu = true; s.dusT = 0; O.cal("asagiDus", 0.55); if (s.bot) O.cal("bonus", 0.45); O.parAt(s.x, YUK + 1, s.z, 14, 0xffe066, 5, 0.12); }
        }
        O.sesDongu("arabaMotor", 0.22, 0.55 + Math.abs(araclar[0].v) * 0.05);
        if (evre === "oyun") {
          const dus = araclar.map(s => s.dusuyor);
          if (iki) {
            if (dus[0] || dus[1]) { evre = "bitti"; evreT = 1.8; if (dus[0] && dus[1]) mesaj = T("Berabere"); else { const k = dus[0] ? 1 : 0; galibiyet[k]++; mesaj = "🏆 " + AD[k] + " " + T("turu aldı!"); } hud(mesaj); }
          } else {
            const botlar = araclar.filter((s, i) => i > 0 && s.canli);
            if (dus[0]) { evre = "bitti"; evreT = 1.8; kalp--; hud("💥 " + T("Düştün!")); if (kalp <= 0) { bitti = { baslik: T("Oyun bitti"), satir: T("Tur") + " " + tur + "  •  ⭐ " + skor }; } }
            else if (botlar.length && botlar.every(b => b.dusuyor)) { evre = "bitti"; evreT = 1.8; const puan = 100 * tur + botlar.length * 25; skor += puan; tur++; hud("🏆 +" + puan); O.cal("kazan", 0.8); }
          }
        }
        if (evre === "bitti" && evreT <= 0) {
          if (iki) { const [a, b] = galibiyet; if (a >= 2 || b >= 2) { bitti = { baslik: "🏆 " + AD[a >= 2 ? 0 : 1] + " " + T("kazandı!"), satir: a + " - " + b }; bitisT = 0; } else turKur(1); }
          else if (!bitti) turKur(tur);
        }
        sahne_(dt); if (evre !== "bitti") yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(araclar[i], H, dt || 0.033); }); }
        else girdiOku(araclar[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); evre = "oyun"; const a = araclar[0], b = araclar[1];
        if (iki) { a.x = -2.4; a.z = 0.4; a.a = PI / 2 - 0.1; b.x = 2.4; b.z = -0.2; b.a = -PI / 2 + 0.2; a.dash = 0.4; b.v = 4; }
        else { a.x = 0.5; a.z = -2.2; a.a = 0.2; b.x = 1.2; b.z = 2.2; b.a = PI + 0.4; a.dash = 0.4; if (araclar[2].canli) { araclar[2].x = -6; araclar[2].z = 5; } if (araclar[3] && araclar[3].canli) { araclar[3].x = 7; araclar[3].z = 3.5; } }
        for (let i = 0; i < 4; i++) sahne_(0.05);
      }
    };
  }
  return [oyun(false), oyun(true)];
}
