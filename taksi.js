// Interactive Game — TAKSİ (1 kişi)
// Şehir trafiğinde taksi şoförüsün. Bacak açma gazdır, yumruklar direksiyondur. Mavi ışıktaki yolcuyu al, yeşil ışığa götür.
// Bölüm bölüm ilerler (BOLUM tablosu): 1. bölüm 1 yolcu, 2-3 sokak ötesi; sonra yavaş yavaş daha çok yolcu (en çok 4) ve daha uzak yol.
// Ne kadar hızlı götürürsen o kadar bahşiş alırsın. Ellerini kaldır: korna çal, önündeki trafik çekilir. Binalara ve arabalara çarpma!
import ortakKur from "./yeniOrtak.js";
import { yuzeyDokulari } from "./asinma-dokulari.js";
export default function taksiKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI } = O;
  const { us, kutu, silL, ag, grupYap, agacL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const PITCH = 32, BLOK = 22, YOLLAR = [-80, -48, -16, 16, 48, 80], KENAR = 86;
  const binalar = [];
  const BLOKLAR = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) BLOKLAR.push([i * PITCH, j * PITCH]);
  // Renkleri malzemeden al: açık kireçtaşı, kızıl tuğla, gri beton ve koyu çinko cepheler.
  const CEPHE = [0xa19888, 0x84685c, 0x9b9c97, 0x6b7476, 0xa18d71, 0x77746c, 0x7a837f, 0xb0a18e];
  const TRAFIK = [0x596a77, 0x794e49, 0x747b68, 0xa7a29a, 0x3c4b58, 0x665d55, 0x6a7274, 0x978779];
  const YOLCU_RENK = [R.mavi, 0xd9534f, 0x6bbf59, 0xb07cd8];
  const ALIS = 0x84c6ed, BIRAKIS = 0x8acaae, ISARET_KOYU = 0x182327;
  function arabaYap(renk, taksi) { const g = K.cevre.arabaYap(renk, taksi ? "taksi" : "ralli"); g.rotation.y = PI; const kok = new THREE.Group(); kok.add(g); return kok; }

  // Sabit yön işareti. Sınırları koyu; alınacak yolcu ve bırakılacak durak şekille de ayrılır.
  function okYap() {
    const g = new THREE.Group();
    const sekil = [[-0.76, -0.54], [0, 0.85], [0.76, -0.54], [0.42, -0.54], [0, 0.20], [-0.42, -0.54]];
    const geometri = katsayi => {
      const s = new THREE.Shape(sekil.map(([x, z]) => new THREE.Vector2(x * katsayi, -z * katsayi)));
      const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); return g;
    };
    const cerceve = new THREE.Mesh(geometri(1.17), new THREE.MeshBasicMaterial({ color: ISARET_KOYU, side: THREE.DoubleSide, toneMapped: false }));
    const ok = new THREE.Mesh(geometri(1), new THREE.MeshBasicMaterial({ color: ALIS, side: THREE.DoubleSide, toneMapped: false }));
    ok.position.y = 0.014; g.add(cerceve, ok); g.userData.renk = ok.material.color;
    return g;
  }

  function isaretYap(renk, bitis) {
    const g = new THREE.Group();
    const zemin = new THREE.Mesh(new THREE.CircleGeometry(2.02, 32), new THREE.MeshBasicMaterial({ color: ISARET_KOYU, transparent: true, opacity: 0.82, depthWrite: false, toneMapped: false }));
    const halo = new THREE.Mesh(new THREE.RingGeometry(1.76, 1.96, 32), new THREE.MeshBasicMaterial({ color: renk, toneMapped: false }));
    for (const [m, y] of [[zemin, 0.255], [halo, 0.27]]) { m.rotation.x = -PI / 2; m.position.y = y; g.add(m); }
    const doku = O.dokuYap(128, 160, (c) => {
      const boya = "#" + new THREE.Color(renk).getHexString();
      c.beginPath();
      c.moveTo(19, 10); c.lineTo(109, 10); c.quadraticCurveTo(120, 10, 120, 22); c.lineTo(120, 103);
      c.quadraticCurveTo(120, 115, 108, 115); c.lineTo(79, 115); c.lineTo(64, 143); c.lineTo(49, 115);
      c.lineTo(20, 115); c.quadraticCurveTo(8, 115, 8, 103); c.lineTo(8, 22); c.quadraticCurveTo(8, 10, 19, 10);
      c.closePath(); c.fillStyle = "#17262b"; c.fill();
      c.strokeStyle = boya; c.lineWidth = 6; c.stroke();
      c.beginPath(); c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 8;
      if (bitis) { c.moveTo(39, 65); c.lineTo(55, 82); c.lineTo(88, 47); c.stroke(); }
      else {
        c.arc(64, 44, 11.5, 0, PI * 2); c.stroke(); c.beginPath();
        c.moveTo(40, 88); c.lineTo(40, 84); c.quadraticCurveTo(40, 66, 64, 66);
        c.quadraticCurveTo(88, 66, 88, 84); c.lineTo(88, 88); c.stroke();
      }
    });
    const kat = new THREE.Sprite(new THREE.SpriteMaterial({ map: doku, toneMapped: false, depthWrite: false, alphaTest: 0.04 }));
    kat.scale.set(1.62, 2.025, 1);
    kat.position.y = 3.15; g.add(kat);
    return g;
  }

  // Bölümler: her adım "aN" = N yolcu al (aynı durakta), "bN" = N yolcu bırak. Taksiye en çok 4 kişi biner. Tablo bitince son bölümler
  // dönerek tekrar eder, yollar biraz daha uzar. Amaç zorlamak değil: yolcu sabırsızlanıp gitmez, hızlı götürmek yalnız bahşiş getirir.
  const BOLUM = ["a1 b1", "a1 b1 a1 b1", "a2 b2", "a1 a1 b2", "a2 b1 b1", "a3 b3", "a2 b1 a2 b3", "a4 b2 b2", "a1 a2 b3 a1 b1", "a4 b1 b1 b1 b1"];
  const YOLCU_MAX = 4, SOKAK = PITCH;
  const birakUz = n => [Math.min(5, 2 + (n - 1) * 0.3) * SOKAK, Math.min(6, 3 + (n - 1) * 0.35) * SOKAK];      // 1. bölüm: 2-3 sokak öteye
  const alUz = n => [18, 40 + Math.min(40, n * 4)];      // yolcu hep yakında bekler
  let bolum, adimlar, adimI, icerde, insanlar = [];
  let grup, s, taksi, ok, kamB = kamYeni(), trafik = [], yolcu, hedef, isaretM, isaretY, insan, sure, kazanc, teslim, bitti, bitisT, bitirildi, durum, yolcuT, mesajT, sonYaz, kornaT, sersem;

  function dunya(g) {
    const yer = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), K.cevre.yuzey("asfalt", 600, 600, 0x92918d)); yer.rotation.x = -PI / 2; yer.receiveShadow = true; g.add(yer);
    yer.material.roughness=.36;yer.material.metalness=.06;yer.material.envMapIntensity=.65;
    const yagGeo=new THREE.BufferGeometry();
    yagGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(116*6),3));
    const yagmur=new THREE.LineSegments(yagGeo,new THREE.LineBasicMaterial({color:0xcbd3d3,transparent:true,opacity:.20,depthWrite:false}));
    yagmur.frustumCulled=false;g.add(yagmur);g.userData.yagmur=yagmur;
    const o = [], duvarlar = [];
    // Merkez çizgisi kavşakta ve yaya geçidinde kesiliyor, omuzda düşük kontrastlı beyaz kenar çizgisi.
    for (const c of YOLLAR) {
      for (let t = -KENAR; t <= KENAR; t += 4.5) {
        if (YOLLAR.some(q => Math.abs(t - q) < 7.45)) continue;
        kutu(o, 0xc4ac76, c, 0.031, t, 0.14, 0.017, 1.95);
        kutu(o, 0xc4ac76, t, 0.031, c, 1.95, 0.017, 0.14);
      }
      for (let i = 1; i < YOLLAR.length; i++) for (const yan of [-1, 1]) {
        const t = (YOLLAR[i - 1] + YOLLAR[i]) * 0.5, bos = PITCH - 15;
        kutu(o, 0x9fa4a0, c + yan * 3.98, 0.03, t, 0.105, 0.016, bos);
        kutu(o, 0x9fa4a0, t, 0.03, c + yan * 3.98, bos, 0.016, 0.105);
      }
    }
    // Taş kaldırım döşemeleri 25 tek tek çizim değil, aynı yüksekliği koruyan bir örneklemeli yüzey.
    const dozeme = new THREE.InstancedMesh(new THREE.PlaneGeometry(BLOK + 1.5, BLOK + 1.5),
      K.cevre.yuzey("tas", BLOK + 1.5, BLOK + 1.5, 0xe8e1d6), BLOKLAR.length);
    const plaka = new THREE.Matrix4().makeRotationX(-PI / 2);
    dozeme.receiveShadow = true;
    // blok + bina
    BLOKLAR.forEach(([bx, bz], k) => {
      kutu(o, 0x8a8880, bx, 0.098, bz, BLOK + 1.5, 0.196, BLOK + 1.5);
      dozeme.setMatrixAt(k, plaka.setPosition(bx, 0.202, bz));
      dozeme.setColorAt(k, new THREE.Color(k % 4 === 0 ? 0xe1d4c4 : k % 3 === 1 ? 0xc9cdca : 0xd7d2c8));
      for (const yan of [-1, 1]) for (let j = 0; j < 9; j++) {
        const q = -10.4 + j * 2.6, renk = (j + k) % 3 ? 0xa4a098 : 0x948c7e;
        kutu(o, renk, bx + q, 0.205, bz + yan * 10.2, 2.56, 0.026, 2.85);
        if (j > 0 && j < 8) kutu(o, renk, bx + yan * 10.2, 0.205, bz + q, 2.85, 0.026, 2.56);
      }
      const n = k % 3 === 0 ? 1 : 2;
      for (let q = 0; q < n; q++) {
        const w = n === 1 ? 17 : 9, d = 17, ox = n === 1 ? 0 : (q ? 4.8 : -4.8), h = 8 + ((k * 7 + q * 5) % 9) * 2.2, renk = CEPHE[(k + q * 3) % CEPHE.length];
        binalar.push({ x: bx + ox, z: bz, w, d });
        K.cevre.binaL(o, bx + ox, bz, w, h, d, renk, 0, 0.2, true, duvarlar);
      }
      if (k % 4 === 1) { agacL(o, bx - 9.5, bz + 9.5, 1.0); agacL(o, bx + 9.5, bz - 9.5, 1.0); }
      if (k % 2 === 0) K.cevre.lambaL(o, bx - 10.8, bz + 10.55, 4.2);
      if (k % 5 === 2) K.cevre.bankL(o, bx + 7.0, bz - 10.7, PI, 0.86);
    });
    for (const cx of YOLLAR.slice(1,5)) for (const cz of YOLLAR.slice(1,5)) {
      const x = cx+5.4, z = cz+5.4;
      silL(o,0x414748,x,2,z,0.105,4);
      silL(o,0x8c7950,x,0.49,z,0.158,0.69);
      kutu(o,0x282e30,x,4.01,z,0.57,1.44,0.48);
      for (const yan of [-1,1]) {
        for (let j=0;j<3;j++) {
          const y=4.46-j*0.45;
          silL(o,[0x74383c,0x806c4d,0x61a382][j],x,y,z+yan*0.248,0.16,0.104,PI/2);
          kutu(o,0x303435,x,y+0.182,z+yan*0.29,0.41,0.045,0.24);
        }
        for (let j=-4;j<=4;j++) {
          kutu(o,0xc4c3b8,cx+j*0.9,0.026,cz+yan*6.1,0.48,0.025,1.85);
          kutu(o,0xc4c3b8,cx+yan*6.1,0.026,cz+j*0.9,1.85,0.025,0.48);
        }
      }
    }
    const duvarMat = new THREE.MeshStandardMaterial({vertexColors:true, ...yuzeyDokulari(THREE,"sehirCephe",.015), roughness:.98, bumpScale:.010, envMapIntensity:.18});
    const duvarAg = new THREE.Mesh(O.birlestir(duvarlar,true), duvarMat);
    duvarAg.castShadow = duvarAg.receiveShadow = true;
    dozeme.instanceMatrix.needsUpdate = true; g.add(dozeme, duvarAg, ag(o)); ufukDekor(g, KENAR + 12, "sehir");
  }
  function mesaj(y) { sonYaz = y; mesajT = 1.3; }
  function rastgeleNokta(minUz = 0, maxUz = 1e9) {
    let en = null, enF = 1e9;
    for (let i = 0; i < 80; i++) {
      const eks = Math.random() < 0.5, c = YOLLAR[1 + Math.floor(Math.random() * 4)], t = (Math.random() - 0.5) * 140, yan = (Math.random() < 0.5 ? -1 : 1) * 5.6;
      const x = eks ? c + yan : t, z = eks ? t : c + yan, d = Math.hypot(x - s.x, z - s.z);
      if (d >= minUz && d <= maxUz) return [x, z];
      const f = d < minUz ? minUz - d : d - maxUz; if (f < enF) { enF = f; en = [x, z]; }
    }
    return en || [10, 10];
  }
  function bolumBasla() {
    adimlar = BOLUM[(bolum - 1) < BOLUM.length ? bolum - 1 : BOLUM.length - 3 + (bolum - 1 - BOLUM.length) % 3].split(" ").map(a => ({ tip: a[0], n: +a.slice(1) }));
    adimI = 0; icerde = 0; durakKur();
  }
  function durakKur() {
    const ad = adimlar[adimI];
    insanlar.forEach(m => { m.visible = false; });
    if (ad.tip === "a") {
      const [x, z] = rastgeleNokta(...alUz(bolum)); yolcu = { x, z, n: Math.min(ad.n, YOLCU_MAX - icerde) }; durum = "bekle"; hedef = null;
      isaretY.position.set(x, 0, z); isaretY.visible = true; isaretM.visible = false;
      for (let i = 0; i < yolcu.n; i++) { const m = insanlar[i]; m.visible = true; m.userData.x = x + (i % 2 ? 0.7 : -0.7) * (i > 1 ? 1 : 0.5); m.userData.z = z + (i - (yolcu.n - 1) / 2) * 0.75; m.position.set(m.userData.x, 0.2, m.userData.z); }
    } else {
      const [x, z] = rastgeleNokta(...birakUz(bolum)); hedef = { x, z, n: Math.min(ad.n, icerde) }; durum = "tasi"; yolcu = null;
      isaretY.visible = false; isaretM.position.set(x, 0, z); isaretM.visible = true;
      yolcuT = Math.hypot(x - s.x, z - s.z) / 6.2 + 12; yolcuBas = yolcuT;
    }
  }
  function sonrakiAdim() {
    adimI++;
    if (adimI < adimlar.length) { durakKur(); return; }
    O.cal("kazan", 0.6); O.flas && O.flas(); mesaj(T("Bölüm") + " " + bolum + " ✓"); mesajT = 2.2; sure += 15; bolum++; bolumBasla();
  }
  let yolcuBas = 20;
  function yaz() {
    const sn = Math.max(0, Math.ceil(sure));
    const saat = Math.floor(sn / 60) + ":" + String(sn % 60).padStart(2, "0");
    let y = T("Bölüm") + " " + bolum + "  ·  " + saat + "  ·  " + T("Skor") + " " + kazanc;
    if (icerde > 0) y += "  ·  " + icerde + " " + T("yolcu");
    hud(mesajT > 0 ? sonYaz : y);
  }
  function sahne_(dt) {
    const zm = O.zaman(), yagmur=grup.userData.yagmur;
    if(yagmur){const a=yagmur.geometry.attributes.position;
      yagmur.position.set(s.x,0,s.z);yagmur.visible=(O.grafikDuzeyi?.value??0)<3;
      if(yagmur.visible)for(let i=0;i<116;i++){
        const h=((i*11.71-zm*14)%6+6)%6,x=(i*13.71)%22-11,z=(i*23.31)%24-12;
        a.setXYZ(i*2,x,h,z);a.setXYZ(i*2+1,x+.10,h+.41,z+.04);}
      a.needsUpdate=true;}
    taksi.position.set(s.x, s.kaldirim || 0, s.z); taksi.rotation.set(0, s.a, s.sal * 0.05); K.cevre.tekerDondur(taksi.children[0], -s.v * dt);
    trafik.forEach(t => { t.g.position.set(t.x, 0, t.z); t.g.rotation.y = t.ry; });
    const h = durum === "tasi" ? hedef : yolcu; if (h) { ok.visible = true; ok.position.set(s.x, 2.72 + (s.kaldirim || 0), s.z); ok.rotation.y = Math.atan2(h.x - s.x, h.z - s.z); ok.userData.renk.setHex(durum === "tasi" ? BIRAKIS : ALIS); } else ok.visible = false;
    insanlar.forEach((m, i) => { if (m.visible) m.position.y = 0.2 + Math.abs(Math.sin(zm * 3 + i * 0.9)) * 0.2; });
    kamAyarla(kamB, s, 9.5, 7.2, 6, 0.6); O.hPoz.copy(kamB.poz); O.hBak.copy(kamB.bak);
  }
  function trafikKur() {
    trafik.forEach((t, i) => {
      const ekseni = i % 2 === 0, c = YOLLAR[(i * 5 + 1) % 6], sn = ((i >> 1) % 2 ? 1 : -1);
      t.eks = ekseni; t.yon = sn; t.hiz = 5.5 + (i % 3); t.dur = 0;
      const lane = c + (ekseni ? -sn : sn) * 2.6, ilerle = -KENAR + (i * 37 % 172);
      t.x = ekseni ? ilerle : lane; t.z = ekseni ? lane : ilerle; t.ry = ekseni ? (sn > 0 ? PI / 2 : -PI / 2) : (sn > 0 ? 0 : PI);
      // ekseni: x yönünde hareket → lane z ; değilse z yönünde hareket
    });
  }

  return [{
    id: "taksi", ad: "Taksi Şoförü", ikiKisi: false, elSerbest: true, elGerek: true, ayakGerek: true,
    ipucu: "Dik dur: taksi gider, yumruklarınla dön. Mavi ışıktaki yolcuyu al, yeşil ışığa hızla götür. Ellerini kaldır: korna, trafik çekilir. Binalara ve arabalara çarpma",
    ogretici: [
      { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚕💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
      { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
      { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Köşelerde sağa sola dön" },
      { tr: "Mavi ışığın içindeki yolcuyu al", a: PZ.onde, b: PZ.onde, efekt: "🧍🔵", sonuc: "Yeşil ışığa hızlı götür, bahşiş kazan" },
      { tr: "Ellerini kaldır: korna çal", a: PZ.yukari, b: PZ.duz, efekt: "📯🚗", sonuc: "Önündeki trafik çekilir" }
    ],
    kur() {
      grup = grupYap(); dunya(grup); taksi = arabaYap(0xc79a43, true); grup.add(taksi); s = oyuncuYeni(0);
      ok = okYap(); grup.add(ok); isaretY = isaretYap(ALIS, false); isaretM = isaretYap(BIRAKIS, true); grup.add(isaretY, isaretM);
      insanlar = YOLCU_RENK.map(r => { const m = K.cevre.yolcuYap(r); m.visible = false; grup.add(m); return m; }); insan = insanlar[0];
      trafik = []; for (let i = 0; i < 12; i++) { const g = arabaYap(TRAFIK[i % TRAFIK.length], false); grup.add(g); trafik.push({ g, x: 0, z: 0, ry: 0, eks: true, yon: 1, hiz: 6, dur: 0 }); }
    },
    ac() {
      grup.visible = true; O.zeminGoster(false); hudSifirla();
      Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sal: 0, en: { onc: null, e: 0 } });
      s.x = 16; s.z = -8; s.kaldirim = 0; trafikKur();
      O.karakter().kok.visible = false;
      const z = O.Z(); sure = z.kolay ? 180 : z.zor ? 120 : 150; kazanc = 0; teslim = 0; bolum = 1; bitti = false; bitirildi = false; bitisT = 0; mesajT = 0; kornaT = 0; sersem = 0; bolumBasla(); O.fov(64); sahne_(0.016); yaz();
    },
    kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("taksiMotor", 0); },
    bekle(dt) { sahne_(dt); },
    guncelle(dt) {
      if (bitti) { bitisT += dt; sahne_(dt); if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("taksiMotor", 0); O.bitir(kazanc, { baslik: T("Süre doldu!"), satir: T("Bölüm") + " " + bolum + "  ·  " + teslim + " " + T("yolcu") + "  ·  " + T("Skor") + " " + kazanc }); } return 0; }
      sure -= dt; mesajT -= dt; sersem = Math.max(0, sersem - dt); kornaT -= dt;
      surus(s, dt, { vmax: 9.6 * (sersem > 0 ? 0.4 : 1), don: 1.8 });
      // binalar: çarpınca takılmaz, araç sokağa itilir ve burnu sokak boyunca döner
      for (const b of binalar) if (K.kutuKay(s, b.x, b.z, b.w, b.d, dt, 0.83) && Math.abs(s.v) > 2.5 && (!s.carpT || O.zaman() - s.carpT > 0.6)) { s.carpT = O.zaman(); O.cal("aracCarp", 0.4); }
      const kaldirim = BLOKLAR.some(([x, z]) => Math.abs(s.x - x) < 11.75 && Math.abs(s.z - z) < 11.75);
      s.kaldirim = (s.kaldirim || 0) + ((kaldirim ? 0.2 : 0) - (s.kaldirim || 0)) * us(dt, 14);
      K.alanKay(s, KENAR, KENAR, dt);
      // korna
      if (s.elH > 0.78 && s.el > 0.55 && kornaT <= 0) { kornaT = 1.3; O.cal("taksiKorna", 0.75); const fx = Math.sin(s.a), fz = Math.cos(s.a); trafik.forEach(t => { const dx = t.x - s.x, dz = t.z - s.z, ileri = dx * fx + dz * fz, yan = dx * fz - dz * fx; if (ileri > 0 && ileri < 20 && Math.abs(yan) < 6) t.dur = 1.8; }); mesaj("📯"); }
      // trafik
      trafik.forEach(t => {
        if (t.dur > 0) t.dur -= dt; else { K.cevre.tekerDondur(t.g.children[0], -t.hiz * dt); if (t.eks) { t.x += t.yon * t.hiz * dt; if (Math.abs(t.x) > KENAR + 6) t.x = -Math.sign(t.x) * (KENAR + 6); } else { t.z += t.yon * t.hiz * dt; if (Math.abs(t.z) > KENAR + 6) t.z = -Math.sign(t.z) * (KENAR + 6); } }
        if (K.engelKay(s, t.x, t.z, 1.5, dt, 1.0)) { t.dur = 0.8; if (s.v > 3 && (!s.kzT || O.zaman() - s.kzT > 1)) { s.kzT = O.zaman(); O.cal("kaza", 0.5); } }      // arabaya değince yanından kayar, durmaz
      });
      // yolcu / hedef (bölüm adımları)
      if (durum === "bekle") { if (Math.hypot(s.x - yolcu.x, s.z - yolcu.z) < 8.5) { icerde += yolcu.n; O.cal("yolcuBin", 0.75); mesaj("+" + yolcu.n + " " + T("yolcu")); sonrakiAdim(); } }
      else { yolcuT = Math.max(0, yolcuT - dt); if (Math.hypot(s.x - hedef.x, s.z - hedef.z) < 9.0) { const ucret = (30 + Math.round(yolcuT * 3)) * hedef.n; kazanc += ucret; teslim += hedef.n; icerde -= hedef.n; sure += 10; O.cal("kasaPara", 0.75); O.parAt(hedef.x, 0.65, hedef.z, 12, BIRAKIS, 1.4, 0.08); mesaj(T("Skor") + " +" + ucret + "  ·  +0:10"); sonrakiAdim(); } }
      if (Math.abs(s.v) > 1 && Math.random() < dt * 8) O.parAt(s.x - Math.sin(s.a) * 1.9, 0.1, s.z - Math.cos(s.a) * 1.9, 1, 0xc4c6ce, 1, 0.1);
      O.sesDongu("taksiMotor", 0.22, 0.89 + Math.min(0.44,Math.abs(s.v) * 0.034));
      if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud(T("Süre doldu!")); }
      sahne_(dt); if (!bitti) yaz();
      return 0;
    },
    tus() {}, dokun() {},
    poz(P, dt) { girdiOku(s, P, dt || 0.033); },
    onizle() {
      this.ac(); s.x = 14; s.z = -30; s.a = 0.12; s.v = 7; yolcu = { x: 22, z: -4, n: 1 }; isaretY.position.set(22, 0, -4); insanlar.forEach((m, i) => { m.visible = !i; }); insan.position.set(22, 0.2, -4); kazanc = 85; sure = 60; sahne_(0.05); yaz();
    }
  }];
}
