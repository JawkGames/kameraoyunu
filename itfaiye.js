// Interactive Game — İTFAİYE (1 kişi)
// İki bölüm döngüsü:
//   YOL: itfaiye şeritli yolda gider (dik dur: gaz, yumruklar: direksiyon, gokart gibi döner). Yoldan çıkılmaz; kenara değmek bir şey yapmaz,
//        kenar aracı yola geri iter ve burnunu yolun yönüne çevirir (ters dönülmez). Yanan binaya varınca araç kendiliğinden durur, sahne değişir.
//   YANGIN: itfaiye park etmiş, karakter arkası bize dönük hortumu tutar (kovboy duruşu). Elin kamerada nerede ise su orada (ayna); su bitmez.
//        Süre bitmeden bütün pencerelerdeki yangınları söndür: yol devam eder, sıradaki bina daha yüksek / daha geniş (evler üst üste, yan yana).
//        Yangın gittikçe hızlı büyür ve yayılır; süre biterse bina yanar, oyun biter.
import ortakKur from "./yeniOrtak.js";
export default function itfaiyeKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sinirla } = O;
  const { us, kutu, silL, kureL, ag, grupYap, agacL, caliL, ufukDekor, zeminYap, oyuncuYeni, girdiOku, surus, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const YOLW = 5.4, KENAR = YOLW - 1.35, ARA = 20, SLOT_N = 8, EV_X = 15.5;      // yol yarı genişliği, aracın kenar sınırı, ev aralığı
  const PAL = [...K.cevre.EV_RENK, [0xcdbfa8, 0x4f3a30]];      // gerçek cephe / kiremit tonları (ortak)
  const BW = 7.2, FH = 3.0, BD = 6.2;      // apartman bloğu: en, kat yüksekliği, derinlik (her katta iki pencere)
  const BINA = [[1, 3], [1, 4], [2, 4], [2, 5], [3, 5], [3, 6], [4, 6], [4, 7], [4, 8]];      // bina sırası: [yan yana blok, kat]
  const MAX_PEN = 4 * 8 * 2, PX = 0, PZ_ = 2.2;
  const binaOlc = sv => BINA[Math.min(sv, BINA.length - 1)];

  // Apartman: evL evlerinin cephe dili (tahta kaplama çizgileri, çerçeveli pencere, kepenk, denizlik) ile kat kat, blok blok; en üstte evL'in çatısı
  function binaGeo(B, F, ofs) {
    const l = [], cam = [], pen = [], ton = new THREE.Color();
    const kursun = 0x70695b, cerceve = 0xd9d0b8, kaplama = 0x9c8d79, f = BD / 2;
    for (let b = 0; b < B; b++) {
      const [renk, cati] = PAL[(b + ofs) % PAL.length], cx = (b - (B - 1) / 2) * BW;
      kutu(l, kaplama, cx, 0.13, 0, BW + 0.16, 0.26, BD + 0.16);
      for (let k = 0; k < F; k++) {
        const y0 = 0.26 + k * FH;
        kutu(l, renk, cx, y0 + FH / 2, 0, BW - 0.03, FH, BD);
        for (let j = 0; j < 4; j++) {
          const y = y0 + (j + 1) * FH / 5, r = ton.set(renk).multiplyScalar(j % 3 ? 0.87 : 0.79).getHex();
          kutu(l, r, cx, y, f + 0.011, BW - 0.03, 0.033, 0.025);
          for (const sx of [-1, 1]) kutu(l, r, cx + sx * (BW / 2 - 0.005), y, 0, 0.026, 0.033, BD);
        }
        kutu(l, ton.set(renk).multiplyScalar(0.7).getHex(), cx, y0 + FH - 0.05, 0, BW + 0.06, 0.16, BD + 0.14);      // kat silmesi
        for (const sx of [-1, 1]) {
          const wx = cx + sx * BW * 0.25, wy = y0 + FH * 0.55, en = 1.35, yuk = 1.4;
          kutu(l, kursun, wx, wy, f + 0.025, en + 0.12, yuk + 0.11, 0.12);
          kutu(cam, 0x759ca7, wx, wy, f + 0.101, en, yuk, 0.035);
          kutu(l, cerceve, wx, wy, f + 0.13, 0.043, yuk + 0.02, 0.027);
          kutu(l, cerceve, wx, wy, f + 0.131, en, 0.041, 0.029);
          kutu(l, 0xa3947e, wx, wy - yuk / 2 - 0.09, f + 0.12, en + 0.18, 0.13, 0.31);
          for (const s of [-1, 1]) kutu(l, kaplama, wx + s * en * 0.69, wy, f + 0.055, en * 0.28, yuk + 0.17, 0.08);
          if (k > 0 && (k + b + (sx > 0 ? 1 : 0)) % 3 === 0) {      // yer yer saksılı balkon korkuluğu
            kutu(l, 0x5b5f66, wx, wy - yuk / 2 - 0.02, f + 0.55, en + 0.5, 0.06, 0.07);
            for (let i = 0; i < 6; i++) kutu(l, 0x5b5f66, wx - (en + 0.4) / 2 + i * (en + 0.4) / 5, wy - yuk / 2 - 0.3, f + 0.55, 0.04, 0.56, 0.04);
            kureL(l, R.yesil, wx + 0.4, wy - yuk / 2 + 0.12, f + 0.45, 0.22, 0.16, 0.16, 8);
          }
          pen.push({ x: wx, y: wy, b, k, i: pen.length });
        }
        if (k === 0) {      // giriş kapısı ve basamak
          kutu(l, kursun, cx, 1.36, f + 0.035, 1.43, 2.33, 0.13);
          for (let i = -2; i <= 2; i++) kutu(l, ton.set(0x6d503b).multiplyScalar(0.84 + ((i + 4) % 3) * 0.08).getHex(), cx + i * 0.26, 1.33, f + 0.108, 0.25, 2.2, 0.045);
          kutu(l, 0xbba47e, cx + 0.38, 1.3, f + 0.156, 0.085, 0.088, 0.075);
          kutu(l, 0xb1a392, cx, 0.11, f + 0.25, 1.62, 0.22, 0.58);
        }
      }
      // çatı: evL'in çatısı (alınlık, kiremit, mahya, baca) en üst katın üstüne; evin duvarı / kapısı / penceresi alınmaz
      const gt = [], h = F * FH + 0.02, taban = h + 0.24;
      K.cevre.evL(gt, cx, 0, BW, h, BD, renk, cati, 0, { cam: [] });
      for (const q of gt) if (q.y >= taban - 0.08) l.push(q);
    }
    for (const q of pen) for (const r of pen) if (q !== r && ((r.k === q.k && Math.abs(r.x - q.x) < BW * 0.6) || (Math.abs(r.x - q.x) < 0.1 && Math.abs(r.k - q.k) === 1))) (q.kom || (q.kom = [])).push(r.i);      // komşu pencereler (yangın yayılır)
    return { geo: [ag(l).geometry, ag(cam, false, O.mCam).geometry], pen, W: B * BW, H: 0.26 + F * FH + 2.4 };
  }
  function itfaiyeYap() {
    const g = new THREE.Group(), l = [], cam = [], par = [], KIR = 0x9a1b1a, KROM = 0xb9bcc0;      // gerçek itfaiye kırmızısı, krom
    kutu(l, KIR, 0, 0.9, -0.5, 2.1, 0.9, 4.3); l.push(p(O.govde([{ z: 1.35, w: 1.05, h: 0.68, y: 1.12 }, { z: 1.8, w: 1.06, h: 0.7, y: 1.14 }, { z: 2.6, w: 1.05, h: 0.68, y: 1.12 }, { z: 2.9, w: 1.0, h: 0.58, y: 1.06 }], { n: 6, adim: 12, seg: 32 }), KIR, 0, 0, 0));      // yuvarlatılmış kabin
    kutu(l, KROM, 0, 1.0, 2.88, 1.7, 0.4, 0.08); kutu(l, R.gri, 0, 0.42, 0.0, 1.9, 0.2, 5.3);
    kutu(l, 0xd9d8d2, 1.06, 1.0, -0.5, 0.05, 0.22, 4.3); kutu(l, 0xd9d8d2, -1.06, 1.0, -0.5, 0.05, 0.22, 4.3); kutu(l, 0xd9d8d2, 0, 1.62, 2.1, 2.1, 0.14, 1.5); kutu(l, R.beyaz, 0, 1.46, -2.65, 2.1, 0.5, 0.06);
    for (const sx of [-1, 1]) { kutu(l, R.gri, sx * 1.07, 0.85, -0.5, 0.06, 0.55, 3.8); for (let i = 0; i < 3; i++) kutu(l, R.gri, sx * 1.1, 0.85, -1.9 + i * 1.4, 0.04, 0.5, 0.9); kutu(l, R.siyah, sx * 0.9, 1.65, 2.3, 0.07, 0.8, 0.07); }
    for (const sx of [-1, 1]) for (const z of [2.1, -1.3, -2.2]) K.cevre.tekerTak(g, sx * 1.1, 0.62, z, 0.62, 0.42, 0xb9bcc0);
    for (const sx of [-1, 1]) kureL(l, 0xfff6c0, sx * 0.7, 1.05, 2.9, 0.17, 0.17, 0.07, 8);
    kutu(l, R.gri, 0.6, 2.2, -0.5, 0.1, 0.1, 3.6); kutu(l, R.gri, -0.6, 2.2, -0.5, 0.1, 0.1, 3.6); for (let i = 0; i < 6; i++) kutu(l, R.gri, 0, 2.2, -2.1 + i * 0.64, 1.2, 0.07, 0.07);      // üstte merdiven
    silL(l, R.beyaz, 0, 1.95, 0.4, 0.34, 0.5, 0, 0, 12); silL(l, KIR, 0, 2.28, 0.4, 0.28, 0.2, 0, 0, 12); silL(l, R.gri, 0, 2.5, 0.75, 0.13, 0.9, PI / 2 - 0.25, 0, 10);      // su topu
    kutu(l, R.siyah, 0, 0.45, 0.8, 0.3, 0.4, 0.2);
    kutu(cam, 0x6e8590, 0, 1.47, 2.9, 1.7, 0.52, 0.04);
    kutu(par, 0x4fa8ff, -0.4, 1.78, 2.1, 0.5, 0.18, 0.3); kutu(par, 0xff3040, 0.4, 1.78, 2.1, 0.5, 0.18, 0.3);
    silL(l, R.siyah, 0.5, 1.4, -2.55, 0.34, 0.18, PI / 2, 0, 14); silL(l, KIR, 0.5, 1.4, -2.56, 0.22, 0.2, PI / 2, 0, 14);      // hortum makarası
    for (const yan of [-1, 1]) {
      kutu(l, 0x861816, yan * 1.14, 1.04, -0.67, 0.072, 0.91, 3.33);
      kutu(cam, 0x5d7480, yan * 1.065, 1.45, 2.29, 0.04, 0.46, 0.68);
      kutu(l, KROM, yan * 1.185, 0.62, 1.93, 0.22, 0.11, 0.93);
      kutu(l, 0xd9d8d2, yan * 0.67, 0.92, -2.7, 0.13, 0.82, 0.045, 0, 0, yan * -0.55);
      kutu(par, 0xff2b42, yan * 0.87, 1.16, -2.7, 0.17, 0.24, 0.06);
      for (let i = 0; i < 3; i++) {
        const z = -1.82 + i * 1.14;
        kutu(l, 0x46494c, yan * 1.18, 1.035, z, 0.07, 0.66, 0.88);
        for (let j = 0; j < 6; j++) kutu(l, KROM, yan * 1.22, 0.77 + j * 0.098, z, 0.04, 0.047, 0.81);
      }
    }
    for (let i = 0; i < 17; i++) silL(l, 0x222737, 0.5, 1.4, -2.66 - i * 0.006, 0.326 - i * 0.007, 0.014, PI / 2, 0, 24);
    for (const yan of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const y = 0.63 + j * 0.29;
        kutu(l, KROM, yan * 0.94, y, -2.76, 0.24, 0.048, 0.10);
      }
      K.cevre.boruL(l, KROM, yan * 0.94, 0.59, -2.76, yan * 0.94, 1.62, -2.76, 0.034);
      K.cevre.boruL(l, KROM, yan * 0.65, 1.73, -0.45, yan * 0.65, 1.73, -2.35, 0.064);
      for (let i = 0; i < 8; i++) kureL(l, KROM, yan * 1.139, 0.649, -2.11 + i * 0.375, 0.020, 0.025, 0.025, 8);
    }
    for (let i = 0; i < 5; i++) {
      silL(l, i % 2 ? 0x8a7a50 : KROM, -0.46 + 0.105 * i, 1.37, -2.714, 0.069, 0.075, PI / 2, 0, 12);
    }
    for(let j=0;j<11;j++)kutu(l,0x32353a,0,.795+j*.034,2.931,1.39,.014,.015);
    for(const x of [-.76,.76]){
      kutu(l,0xc4c4bf,x,1.043,2.936,.42,.23,.032);
      kutu(par,0xffe4ae,x,1.047,2.956,.337,.136,.014);
    }
    kutu(l,0x262b30,0,1.874,2.10,1.34,.038,.29);
    for(const x of [-1,1])for(let j=0;j<4;j++)kutu(par,x>0?0xd5242c:0x398af8,x*(.135+j*.127),1.91,2.10,.109,.065,.22);
    K.cevre.arkaDonanim(l, 0.0, 0.86, -2.68, 2.03, 0xc07a1c);
    g.add(K.cevre.kaportaAg(l), ag(cam, false, O.mCam), ag(par, false, O.mParlak));
    return g;
  }
  const evGeo = (renk, cati) => K.cevre.bahceliEvGeo(renk, cati, { en: 6.6, yuk: 4.4, cit: -5.2, patika: -4.3, patikaEn: 1.8, kapi: 0x805744 });      // ortak bahçeli ev
  function alevMatYap() {
      const alevDoku = O.dokuYap(128, 192, (c, w, h) => {
        // Overlapping turbulent, translucent tongues, rather than a single hard vector outline.
        for (let k = 0; k < 23; k++) {
          const t = k / 22, sx = 18 + 90 * ((k * 0.618 + .23) % 1), base = h - 13 - 25 * t;
          const tip = 11 + 103 * ((k * .417 + .2) % 1), dx = 13 * Math.sin(k * 3.17), wide = 7 + 17 * ((k * .299) % 1);
          const boya = c.createLinearGradient(0, base, 0, tip);
          boya.addColorStop(0, "rgba(226,87,22,0)");
          boya.addColorStop(.16, "rgba(255,201,93,.54)");
          boya.addColorStop(.38, "rgba(250,146,48,.46)");
          boya.addColorStop(.64, "rgba(237,83,24,.36)");
          boya.addColorStop(1, "rgba(166,52,22,0)");
          c.fillStyle = boya; c.shadowColor = "rgba(240,98,43,.32)"; c.shadowBlur = 4;
          c.beginPath(); c.moveTo(sx - wide, base);
          c.bezierCurveTo(sx - wide * 1.2, base - 39, sx + dx - 17, tip + 22, sx + dx + 3, tip);
          c.bezierCurveTo(sx + dx - 5, tip + 34, sx + wide, base - 43, sx + wide, base - 7);
          c.quadraticCurveTo(sx, base + 10, sx - wide, base); c.fill();
        }
      });
      return new THREE.SpriteMaterial({ map: alevDoku, transparent: true, depthWrite: false, toneMapped: false });
  }
  function alevYap(mat) {      // iki katmanlı alev (dış + iç sprite)
    const f = new THREE.Group(), dis = new THREE.Sprite(mat), ic = new THREE.Sprite(mat);
    dis.position.set(-0.14, 1.12, 0); dis.scale.set(1.82, 2.71, 1); ic.position.set(0.47, 0.85, 0.11); ic.scale.set(1.29, 1.9, 1);
    f.add(dis, ic); f.visible = false; return f;
  }

  function oyun() {
    let grupYol, grupYan, s, trk, trk2, zemin, evler = [], sokakM = [], hedefG, hedefM = [], hedefAlev = [], bina, binaM, binaC, yanEv = [];
    let pAlev = [], pIsik = [], damlalar = [], imlec, nozul, kenarT = 0, durum, durT, sv, hedefZ, kalan, skor, soondu, kurtarilan, bitirildi, kamT, zb, facadeZ, alarmCaldi;
    const geo = {}, ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), uc = new THREE.Vector3();
    const NIS = { ax: 0, ay: 0.1, hx: 0, hy: 0.1, gor: false, x: 0, y: 4 };      // nişan (NDC) + facade üzerindeki vuruş noktası
    // ---------------- YOL ----------------
    function yolKur(g) {
      zemin = zeminYap(400, (c, w, h) => {      // dikey şerit: çim | kaldırım | asfalt (X: 120 birim; Z döngüsü ARA)
        const U = 120, px = x => (x + U / 2) / U * w;
        c.fillStyle = "#7d9270"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 2500; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(58,84,55,.36)" : "rgba(165,174,117,.25)"; c.fillRect(Math.random() * w, Math.random() * h, 1.5, 2); }
        for (const t of [-1, 1]) {
          const a = Math.min(px(t * YOLW), px(t * (YOLW + 2.6))), b = Math.max(px(t * YOLW), px(t * (YOLW + 2.6)));
          c.fillStyle = "#c4b9a7"; c.fillRect(a, 0, b - a, h); c.fillStyle = "#a29888"; for (let i = 0; i < 12; i++) c.fillRect(a, h * i / 12, b - a, 1.5);
        }
        c.fillStyle = "#565b64"; c.fillRect(px(-YOLW), 0, px(YOLW) - px(-YOLW), h);
        for (let i = 0; i < 3000; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.12)"; c.fillRect(px(-YOLW) + Math.random() * (px(YOLW) - px(-YOLW)), Math.random() * h, 1.5, 1.5); }
        for (const t of [-1, 1]) { c.fillStyle = "#3e4546"; c.fillRect(px(t * YOLW) - 1.2, 0, 2.4, h); c.fillStyle = "#eeeeee"; c.fillRect(px(t * (YOLW - 0.45)) - 0.9, 0, 1.8, h); }
        c.fillStyle = "#b9a471"; c.fillRect(px(-0.13), h * 0.1, px(0.13) - px(-0.13), h * 0.45);
      }, 1, 512);
      zemin.material.map.repeat.set(1, 400 / ARA); zemin.geometry.dispose(); zemin.geometry = new THREE.PlaneGeometry(120, 400); g.add(zemin);
      geo.ev = PAL.map(([r, c]) => evGeo(r, c));
      for (let k = 0; k < SLOT_N; k++) for (const t of [1, -1]) {
        const e = { taraf: t, g: new THREE.Group(), z: 0 };
        e.m = new THREE.Mesh(geo.ev[0][0], K.cevre.dogal); e.m.castShadow = e.m.receiveShadow = true; e.cam = new THREE.Mesh(geo.ev[0][1], O.mCam);
        e.g.add(e.m, e.cam); e.g.rotation.y = t > 0 ? 0 : PI; e.g.position.x = t * EV_X; g.add(e.g); evler.push(e);
      }
      const sk = [];
      for (const sx of [-1, 1]) {
        K.cevre.lambaL(sk, sx * (YOLW + 1.1), 0, 4.4);
        agacL(sk, sx * (YOLW + 2.2), ARA / 2, 0.85); caliL(sk, sx * (YOLW + 4.3), ARA / 4, 0.9);
        kutu(sk, 0x6a6961, sx * (YOLW + 1.8), 0.35, ARA / 3, 1.28, 0.7, 0.56);
        kutu(sk, 0x424844, sx * (YOLW + 1.501), 0.37, ARA / 3, 0.047, 0.43, 0.41);
        kutu(sk, 0x887a61, sx * (YOLW + 1.8), 0.738, ARA / 3, 1.38, 0.086, 0.64);
      }
      geo.sokak = ag(sk).geometry;
      for (let k = 0; k < SLOT_N; k++) { const m = new THREE.Mesh(geo.sokak, K.cevre.dogal); m.castShadow = true; g.add(m); sokakM.push(m); }
      hedefG = new THREE.Group(); hedefG.rotation.y = -PI / 2; g.add(hedefG);      // yolda görünen yanan bina (cephesi yola, -x)
      hedefM = [new THREE.Mesh(geo.ev[0][0], K.cevre.dogal), new THREE.Mesh(geo.ev[0][1], O.mCam)]; hedefM[0].castShadow = hedefM[0].receiveShadow = true; hedefG.add(...hedefM);
      for (let i = 0; i < 8; i++) { const f = alevYap(geo.alevMat); hedefG.add(f); hedefAlev.push(f); }
    }
    function evDoldur(e, z) {
      e.z = z; e.g.position.z = z; const v = Math.floor(Math.random() * PAL.length); e.m.geometry = geo.ev[v][0]; e.cam.geometry = geo.ev[v][1];
      e.g.visible = !(e.taraf > 0 && Math.abs(z - hedefZ) < bina.W / 2 + 6);      // yanan binanın yerinde ev olmaz
    }
    function yolBasla() {      // yeni yol bölümü: sıradaki bina kurulur, yolun ilerisine konur
      durum = "yol"; durT = 0; alarmCaldi = false;
      const [B, F] = binaOlc(sv);
      if (bina) bina.geo.forEach(g => g.dispose());
      bina = binaGeo(B, F, sv); bina.pen.forEach(q => { q.int = 0; q.islak = 0; });
      hedefZ = s.z + Math.min(260, 150 + sv * 15);
      hedefM[0].geometry = bina.geo[0]; hedefM[1].geometry = bina.geo[1]; hedefG.position.set(YOLW + 3.2 + BD / 2, 0, hedefZ);
      const sec = bina.pen.slice().sort(() => Math.random() - 0.5).slice(0, hedefAlev.length);
      hedefAlev.forEach((f, i) => { const q = sec[i]; f.visible = !!q; if (q) { f.position.set(q.x, q.y - 0.5, BD / 2 + 0.3); f.userData.s = 0.75 + Math.random() * 0.35; } });
      for (const e of evler) evDoldur(e, e.z);
      grupYol.visible = true; grupYan.visible = false; O.karakter().kok.visible = false; if (nozul) nozul.removeFromParent();
      O.sesDongu("suSikma", 0); O.fov(62);
    }
    function yolGuncelle(dt) {
      if (durum === "yol") {
        if (s.ag < 0) s.ag = 0;      // yolda geri gidilmez
        surus(s, dt, { vmax: 13, don: 1.8 });
        s.a = sinirla(s.a, -1.0, 1.0);      // ters dönülmez: burun hep yolun yönüne yakın
        const tas = Math.abs(s.x) - (KENAR - 0.6), yon = Math.sign(s.x);
        if (tas > 0) {      // kenar aracı yola geri iter, burnunu yola çevirir (çarpma cezası yok)
          s.x -= yon * tas * 5 * dt; if (Math.sign(s.a) === yon) s.a *= Math.exp(-dt * 4 * (0.5 + tas));
          if (Math.abs(s.x) > KENAR) { s.x = yon * KENAR; if (kenarT <= 0) { O.cal("duvarCarp", 0.22, 1.1); kenarT = 0.9; } }
        }
        if (s.z > hedefZ - 13) { durum = "dur"; durT = 0; }
      } else {      // yanan binanın önünde kendiliğinden durur
        durT += dt; s.v *= Math.exp(-dt * 2.4); s.a *= Math.exp(-dt * 3); s.x += (KENAR * 0.5 - s.x) * us(dt, 1.6);
        s.x += Math.sin(s.a) * s.v * dt; s.z += Math.cos(s.a) * s.v * dt;
        if (durT > 1.7) yanginBasla();
      }
      kenarT -= dt;
      if (!alarmCaldi && hedefZ - s.z < 120) { alarmCaldi = true; O.cal("yanginAlarm", 0.4); }
      if (hedefZ - s.z < 170 && Math.random() < dt * 6) O.parAt(hedefG.position.x - 1 + (Math.random() - 0.5) * 3, bina.H - 1.5, hedefZ + (Math.random() - 0.5) * bina.W * 0.7, 1, 0x4a4a4a, 1.6, 0.45);
      for (const e of evler) if (e.z < s.z - 30) evDoldur(e, e.z + SLOT_N * ARA);
      for (const m of sokakM) if (m.position.z < s.z - 30) m.position.z += SLOT_N * ARA;
      O.sesDongu("arabaMotor", 0.28, 0.55 + Math.abs(s.v) * 0.05);
      hud("🏢 " + (sv + 1) + "   🚒 " + Math.max(0, Math.ceil(hedefZ - s.z)) + " m   ⭐ " + skor);
    }
    function yolSahne(dt) {
      const zm = O.zaman();
      trk.position.set(s.x, Math.abs(s.v) > 0.5 ? Math.sin(zm * 20) * 0.012 : 0, s.z); trk.rotation.y = s.a; K.cevre.tekerDondur(trk, s.v * dt);
      zemin.position.z = Math.floor(s.z / ARA) * ARA + 150;
      for (const f of hedefAlev) if (f.visible) { const k = f.userData.s * (1 + Math.sin(zm * 13 + f.position.x) * 0.15); f.scale.set(k, k * (1 + Math.sin(zm * 9 + f.position.y) * 0.12), k); }
      O.hPoz.set(s.x * 0.55, 6.4, s.z - 10.5); O.hBak.set(s.x * 0.75 + Math.sin(s.a) * 3, 1.8, s.z + 9);
    }
    // ---------------- YANGIN ----------------
    function yanKur(g) {
      g.add(zeminYap(200, (c, w, h) => {      // kaldırım taşı
        c.fillStyle = "#bdb4a5"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(110,100,88,.45)"; c.lineWidth = 2;
        for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(0, i * h / 16); c.lineTo(w, i * h / 16); c.stroke(); for (let j = 0; j < 16; j++) { const x = (j + (i % 2) * 0.5) * w / 16; c.beginPath(); c.moveTo(x, i * h / 16); c.lineTo(x, (i + 1) * h / 16); c.stroke(); } }
        for (let i = 0; i < 4000; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.08)"; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      }, 24, 256));
      const yol = zeminYap(1, (c, w, h) => { c.fillStyle = "#565b64"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.12)"; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } c.fillStyle = "#eeeeee"; c.fillRect(0, h * 0.04, w, h * 0.03); c.fillRect(0, h * 0.93, w, h * 0.03); }, 1, 256);
      yol.scale.set(140, 11, 1); yol.position.set(0, 0.02, 2.2);
      K.cevre.kaplama.uygula(yol.material, "asfalt"); yol.material.roughness=.37; yol.material.envMapIntensity=.54; g.add(yol);
      const saha = [];
      // Taş meydandaki servis oluğu ve hortum/kaldırım koruyucusu görseldir; oyun alanı değişmez.
      kutu(saha, 0x333938, 0, 0.028, -3.35, 32, 0.03, 0.26);
      for (let i = -19; i < 20; i++) kutu(saha, 0x72786e, i * .75, 0.046, -3.35, 0.049, 0.012, 0.19);
      for (const x of [-6.9, -6.4, 4.55, 5.05]) {
        kutu(saha, 0x474844, x, .061, -2.62, 0.48, 0.09, 1.45);
        kutu(saha, 0xb99558, x, .112, -2.62, 0.15, 0.014, 1.42);
      }
      g.add(ag(saha, false));
      trk2 = itfaiyeYap(); trk2.position.set(-4.3, 0, 0.8); trk2.rotation.y = PI + 0.12; g.add(trk2);
      const hl = []; let a = [-3.9, 0.55, 3.55];      // yerde yatan sarı hortum: araçtan oyuncuya
      for (const b of [[-3.2, 0.08, 3.9], [-2.1, 0.08, 3.6], [-1.2, 0.08, 3.1], [-0.4, 0.08, 2.6], [0.05, 0.9, 2.3]]) { K.cevre.boruL(hl, 0xc19952, ...a, ...b, 0.07); a = b; }
      g.add(ag(hl));
      const uf = new THREE.Group(); ufukDekor(uf, 78, "sehir"); g.add(uf);
      for (const t of [-1, 1]) { const m = new THREE.Mesh(geo.ev[t > 0 ? 3 : 1][0], K.cevre.dogal), c = new THREE.Mesh(geo.ev[t > 0 ? 3 : 1][1], O.mCam); const e = new THREE.Group(); e.add(m, c); e.rotation.y = PI / 2; m.castShadow = m.receiveShadow = true; g.add(e); yanEv.push(e); }
      const ag_ = []; for (const [x, z] of [[-10, 0], [10, -1], [-14, -6], [14, -7]]) agacL(ag_, x, z, 1.2); g.add(ag(ag_));
      binaM = new THREE.Mesh(geo.ev[0][0], K.cevre.dogal); binaM.castShadow = binaM.receiveShadow = true; binaC = new THREE.Mesh(geo.ev[0][1], O.mCam); g.add(binaM, binaC);
      const isikGeo = new THREE.PlaneGeometry(1.35, 1.4);
      for (let i = 0; i < MAX_PEN; i++) {
        const f = alevYap(geo.alevMat); g.add(f); pAlev.push(f);
        const m = new THREE.Mesh(isikGeo, new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.visible = false; g.add(m); pIsik.push(m);
      }
      // Nişan alanının sınırı değişmez; dört küçük köşe ve orta nokta görüşü kapatmaz.
      const isaret = O.dokuYap(128, 128, (c) => {
        c.lineWidth = 3; c.strokeStyle = "#b5d8da"; c.lineCap = "square";
        for (const x of [12, 116]) for (const y of [12, 116]) {
          c.beginPath(); c.moveTo(x + (x < 64 ? 22 : -22), y); c.lineTo(x, y); c.lineTo(x, y + (y < 64 ? 22 : -22)); c.stroke();
        }
        c.fillStyle = "#d7eeee"; c.fillRect(62, 62, 4, 4);
      });
      imlec = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 2.55), new THREE.MeshBasicMaterial({ map: isaret, transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false })); g.add(imlec);
      const gm = new THREE.SphereGeometry(1, 6, 5), mm = new THREE.MeshBasicMaterial({ color: 0xb9d7e2, transparent: true, opacity: 0.62, depthWrite: false });
      for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(gm, mm); m.visible = false; g.add(m); damlalar.push({ m, t: -1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }); }
      const nl = []; silL(nl, R.kirmizi, 0, -0.42, 0, 0.06, 0.34, 0, 0, 10); silL(nl, 0xd8b04a, 0, -0.66, 0, 0.045, 0.16, 0, 0, 10); silL(nl, 0x2b2833, 0, -0.76, 0, 0.035, 0.05, 0, 0, 8);
      nozul = ag(nl);
    }
    function yanginBasla(onizleme) {
      durum = "yangin"; durT = 0; O.fov(55); if (!onizleme) { O.flas(); O.kamHiz(60); kamT = 0.2; }
      grupYol.visible = false; grupYan.visible = true;
      const k = O.karakter(); O.karakterTak(k, grupYan, PX, 0, PZ_, 1, 0); k.sagDirsek.add(nozul); nozul.rotation.set(0, 0, 0);
      // binayı ekrana sığacak uzaklığa koy (yükseklik ve en)
      const asp = Math.max(0.6, O.kamera.aspect || 1.6), tn = Math.tan(27.5 * PI / 180);
      const D = Math.max(15, bina.H * 1.12, bina.W * 0.6 / (tn * asp));
      facadeZ = PZ_ + 3.4 - D; zb = facadeZ - BD / 2;
      binaM.geometry = bina.geo[0]; binaC.geometry = bina.geo[1]; binaM.position.set(0, 0, zb); binaC.position.set(0, 0, zb);
      yanEv.forEach((e, i) => { e.position.set((i ? 1 : -1) * (bina.W / 2 + 7), 0, zb + 1); });
      const n = bina.pen.length, zr = O.Z();
      bina.pen.forEach((q, i) => { q.int = 0; q.islak = 0; q.f = pAlev[i]; q.l = pIsik[i]; q.f.position.set(q.x, q.y - 0.5, facadeZ + 0.35); q.l.position.set(q.x, q.y, facadeZ + 0.16); q.f.userData.s = 0.8 + Math.random() * 0.3; });
      for (let i = n; i < MAX_PEN; i++) { pAlev[i].visible = false; pIsik[i].visible = false; }
      const ilk = Math.min(n, Math.ceil(n * 0.4) + sv); bina.pen.slice().sort(() => Math.random() - 0.5).slice(0, ilk).forEach(q => { q.int = 0.35 + Math.random() * 0.4; });
      kalan = (18 + n * 1.7) * (zr.kolay ? 1.35 : zr.zor ? 0.88 : 1);
      NIS.x = 0; NIS.y = bina.H * 0.4;
      if (!onizleme) { O.sesDongu("arabaMotor", 0); O.cal("yanginAlarm", 0.55); }
    }
    // Nişan: elin kamera görüntüsündeki yeri (ayna) → ekran; iki el görünüyorsa ortası (hortum iki elle tutulur)
    const KAZANC = 1.3;
    function nisanOku(P) {
      const hs = O.has(); let sx = 0, sy = 0, n = 0;
      for (const h of [P.sol, P.sag]) { if (h.g <= 0.3) continue; const ux = h.x + (h.x - h.ex) * 0.35, uy = h.y + (h.y - h.ey) * 0.35; sx += ux; sy += uy; n++; }
      NIS.gor = n > 0; if (!n) return;
      NIS.hx = sinirla((sx / n * 2 - 1) * KAZANC * hs, -1, 1); NIS.hy = sinirla(-(sy / n * 2 - 1) * KAZANC * hs, -1, 1);
    }
    function damlaAt(dt, hx, hy, hz) {
      let n = Math.round(dt * 120); nozul.updateWorldMatrix(true, false); nozul.localToWorld(uc.set(0, -0.8, 0)); grupYan.worldToLocal(uc);
      for (const d of damlalar) {
        if (d.t >= 0) continue; if (n-- <= 0) break;
        const tx = hx + (Math.random() - 0.5) * 0.7, ty = hy + (Math.random() - 0.5) * 0.7, tz = hz;
        const dist = Math.hypot(tx - uc.x, ty - uc.y, tz - uc.z), tf = Math.max(0.35, dist / 24);
        d.t = 0; d.x = uc.x; d.y = uc.y; d.z = uc.z; d.vx = (tx - d.x) / tf; d.vz = (tz - d.z) / tf; d.vy = (ty - d.y) / tf + 5.5 * tf; d.hz = tz; d.m.visible = true;
      }
    }
    const yEksen = new THREE.Vector3(0, 1, 0), suYon = new THREE.Vector3();
    function damlaGuncelle(dt) {
      for (const d of damlalar) {
        if (d.t < 0) continue; d.t += dt; d.vy -= 11 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.m.position.set(d.x, d.y, d.z); const cap = 0.061 * (1 + d.t * 1.8); d.m.scale.set(cap, cap * 2.9, cap); d.m.quaternion.setFromUnitVectors(yEksen, suYon.set(d.vx, d.vy, d.vz).normalize());
        if (d.z <= d.hz + 0.1 || d.y < 0.05 || d.t > 3) { d.t = -1; d.m.visible = false; if (Math.random() < 0.12) O.parAt(d.x, Math.max(0.1, d.y), d.z + 0.2, 1, 0xd8efff, 1.6, 0.08); }
      }
    }
    function yanginGuncelle(dt) {
      const zr = O.Z(), kam = O.kameraKontrol();
      if (!kam) { NIS.hx = O.isaretci.x * 2 - 1; NIS.hy = -(O.isaretci.y * 2 - 1); NIS.gor = true; }
      const yu = us(dt, 12); NIS.ax += (NIS.hx - NIS.ax) * yu; NIS.ay += (NIS.hy - NIS.ay) * yu;
      ndc.set(NIS.ax, NIS.ay); ray.setFromCamera(ndc, O.kamera);
      const r = ray.ray, tt = r.direction.z < -0.01 ? (facadeZ - r.origin.z) / r.direction.z : 30;
      r.at(tt, tmp); grupYan.worldToLocal(tmp); NIS.x = sinirla(tmp.x, -bina.W / 2 - 2, bina.W / 2 + 2); NIS.y = sinirla(tmp.y, 0.3, bina.H + 1);
      imlec.position.set(NIS.x, NIS.y, facadeZ + 0.45); imlec.visible = NIS.gor || !kam;
      if (durum === "yangin") {
        durT += dt; kalan -= dt;
        const sv_ = Math.min(sv, 12), buyu = (0.04 + 0.011 * sv_) * zr.hiz, yay = (0.07 + 0.032 * sv_) * zr.yogun, guc = zr.kolay ? 1.9 : zr.zor ? 1.25 : 1.5;
        const RX = zr.kolay ? 2.1 : 1.7, RY = zr.kolay ? 1.9 : 1.6, siki = NIS.gor || !kam;
        if (siki) damlaAt(dt, NIS.x, NIS.y, facadeZ);
        O.sesDongu("suSikma", siki ? 0.34 : 0, 1.05);
        let yanan = 0;
        for (const q of bina.pen) {
          if (q.islak > 0) q.islak -= dt;
          if (q.int <= 0) continue;
          q.int = Math.min(1, q.int + dt * buyu);
          if (q.int > 0.6 && q.kom && Math.random() < dt * yay) { const c = bina.pen[q.kom[Math.floor(Math.random() * q.kom.length)]]; if (c.int <= 0 && c.islak <= 0) c.int = 0.15; }
          if (siki && Math.abs(q.x - NIS.x) < RX && Math.abs(q.y - NIS.y) < RY) {
            q.int -= dt * guc; if (Math.random() < 0.35) O.parAt(q.x, q.y + 0.4, facadeZ + 0.5, 1, 0xe6f4ff, 2.5, 0.16);
            if (q.int <= 0) { q.int = 0; q.islak = 2.5; soondu++; skor += 10; O.cal("atesSondu", 0.55, 1 + Math.random() * 0.2); O.parAt(q.x, q.y, facadeZ + 0.5, 12, 0xe6f4ff, 4, 0.16); }
          }
          if (q.int > 0) { yanan++; if (Math.random() < dt * (1 + q.int * 3)) O.parAt(q.x, q.y + 1.3, facadeZ + 0.3, 1, 0x4a4a4a, 1.4, 0.3); }
        }
        if (!yanan) {      // bina kurtarıldı
          const bonus = 50 * (sv + 1) + Math.floor(kalan) * 5; skor += bonus; kurtarilan++; durum = "basari"; durT = 0;
          O.cal("kazan", 0.6); O.parAt(0, bina.H * 0.6, facadeZ + 1, 30, 0xffe066, 7, 0.14); O.durumYaz("✅ 🏢 +" + bonus);
        } else if (kalan <= 0) {      // süre bitti: bina yanar, oyun biter
          durum = "yandi"; durT = 0; bina.pen.forEach(q => { q.int = 1; });
          O.cal("binaYandi", 0.85); O.sarsinti(0.4); O.parAt(0, bina.H * 0.5, facadeZ + 1, 40, 0x333333, 7, 0.35); O.sesDongu("suSikma", 0);
        } else hud("⏱ " + Math.ceil(kalan) + "   🔥 " + yanan + "   ⭐ " + skor);
      } else if (durum === "basari") {
        durT += dt; O.sesDongu("suSikma", 0);
        if (durT > 2.3) { sv++; hudSifirla(); s.v = 0; yolBasla(); O.flas(); O.kamHiz(60); kamT = 0.2; }
      } else if (durum === "yandi") {
        durT += dt; if (Math.random() < dt * 14) O.parAt((Math.random() - 0.5) * bina.W, bina.H * Math.random(), facadeZ + 0.5, 1, 0x3a3a3a, 2, 0.45);
        if (durT > 2.6 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); O.sesDongu("suSikma", 0); O.bitir(skor, { baslik: T("Bina yandı!"), satir: "🏢 " + kurtarilan + "  •  🔥 " + soondu + " " + T("yangın söndürüldü") }); }
      }
      damlaGuncelle(dt);
    }
    function yanSahne(dt) {
      const zm = O.zaman();
      for (const q of bina.pen) {
        const v = q.int > 0.02; q.f.visible = v; q.l.visible = v;
        if (v) { const k = q.f.userData.s * (0.35 + q.int * 0.85) * (1 + Math.sin(zm * 13 + q.i * 2) * 0.16); q.f.scale.set(k, k * (1 + Math.sin(zm * 9 + q.i) * 0.12), k); q.l.material.opacity = 0.35 + q.int * 0.5 + Math.sin(zm * 17 + q.i) * 0.08; }
      }
      imlec.scale.setScalar(1 + Math.sin(zm * 8) * 0.06);
      // karakter hortumu iki eliyle nişana doğrultur (kovboy duruşu: sırtı bize dönük)
      const k = O.karakter(), Dd = O.D; O.durusSifir(Dd);
      tmp.set(NIS.x, NIS.y + 1.5, facadeZ); grupYan.localToWorld(tmp);
      for (const sag of [false, true]) {
        k[sag ? "sagOmuz" : "solOmuz"].getWorldPosition(tmp2); const dd = tmp2.subVectors(tmp, tmp2).normalize();
        const z = Math.asin(sinirla(dd.x, -1, 1)), x = Math.atan2(-dd.z, -dd.y) + Math.sin(zm * 30) * 0.01;
        if (sag) { Dd.rKolX = x; Dd.rKolZ = z - 0.12; } else { Dd.lKolX = x; Dd.lKolZ = z + 0.12; }
      }
      Dd.lUst = 0.08; Dd.rUst = -0.08; O.durusUygula(k, Dd);
      O.hPoz.set(PX, 3.3, PZ_ + 3.4); O.hBak.set(0, bina.H * 0.42, facadeZ);
    }
    function sahne_(dt) {
      if (kamT > 0 && (kamT -= dt) <= 0) O.kamHiz(4);
      if (grupYan.visible) yanSahne(dt); else yolSahne(dt);
    }
    return {
      id: "itfaiye", ad: "Yangın Söndür", elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "Sağ ayağını sağa aç: itfaiye yolda gider, yumruklarınla dön. Yanan binaya varınca durur: elinle nişan al, su fışkırır. Süre bitmeden bütün yangınları söndür",
      ogretici: [
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: PZ.direL, b: PZ.direR, efekt: "🚒↪️", sonuc: "Yol kenarına çarpmak bir şey yapmaz" },
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚒💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Yanan binaya varınca itfaiye kendiliğinden durur", a: PZ.bacKapa, b: PZ.bacKapa, efekt: "🚒🏢🔥", sonuc: "" },
        { tr: "Elinle nişan al: su o yere fışkırır", a: PZ.onde, b: { lu: -2.2, ll: -2.4, ru: 2.2, rl: 2.4 }, efekt: "🙌💦🔥", sonuc: "" },
        { tr: "Süre bitmeden bütün pencereleri söndür", a: { lu: -1.6, ll: -1.8, ru: 1.6, rl: 1.8 }, b: { lu: -2.4, ll: -2.6, ru: 2.4, rl: 2.6 }, efekt: "🏢💦✅", sonuc: "Her yeni bina daha büyük" }
      ],
      kur() {
        grupYol = grupYap(); grupYan = grupYap(); geo.alevMat = alevMatYap();
        yolKur(grupYol); trk = itfaiyeYap(); grupYol.add(trk); yanKur(grupYan); s = oyuncuYeni(0);
      },
      ac() {
        O.oyuncular().forEach(k => { k.kok.visible = false; }); O.zeminGoster(false); hudSifirla();
        Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, en: { onc: null, e: 0 } });
        for (const d of damlalar) { d.t = -1; d.m.visible = false; }
        sv = 0; skor = 0; soondu = 0; kurtarilan = 0; bitirildi = false; kamT = 0; kenarT = 0; hedefZ = 1e9;
        bina = bina || binaGeo(1, 3, 0);
        evler.forEach((e, i) => { const k = Math.floor(i / 2); evDoldur(e, k * ARA + (e.taraf > 0 ? 0 : ARA / 2) - 24); });
        sokakM.forEach((m, k) => { m.position.z = k * ARA - 14; });
        yolBasla(); O.fov(62); sahne_(0.016);
      },
      kapat() { grupYol.visible = false; grupYan.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); O.sesDongu("suSikma", 0); if (nozul) nozul.removeFromParent(); O.kamHiz(4); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (durum === "yol" || durum === "dur") yolGuncelle(dt); else yanginGuncelle(dt);
        sahne_(dt);
        return 0;
      },
      tus() {}, dokun(x, y) { if (O.kameraKontrol()) return; NIS.hx = x * 2 - 1; NIS.hy = -(y * 2 - 1); },
      poz(P, dt) { if (grupYan.visible) nisanOku(P); else girdiOku(s, P, dt || 0.033); },
      onizle() {
        this.ac(); s.z = hedefZ - 14; yanginBasla(true);
        bina.pen.forEach((q, i) => { q.int = i % 3 ? 0.4 + (i % 4) * 0.15 : 0; });
        const q = bina.pen[1]; NIS.ax = NIS.hx = 0.25; NIS.ay = NIS.hy = 0.2; NIS.gor = true;
        for (let i = 0; i < 20; i++) { damlaAt(0.05, q.x, q.y, facadeZ); damlaGuncelle(0.05); }
        NIS.x = q.x; NIS.y = q.y; imlec.position.set(q.x, q.y, facadeZ + 0.45); yanSahne(0.05);
      }
    };
  }
  return [oyun()];
}
