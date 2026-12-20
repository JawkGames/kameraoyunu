// Interactive Game — OYUNCAK TANK SAVAŞI
// Ortada çitle çevrili bir arena. Oyuncak yeşil tankın kapağından belinden yukarısı çıkar. Her yandan yeşil plastik oyuncak askerler ve kurmalı teneke
// robotlar gelir: onları tankla ez; ezilmeyen dev oyuncak robota tank topu at. Kamera tankın arkasından, tank döndükçe birlikte döner (FPS gibi).
//   Dönmek: iki yumruğu direksiyon gibi tutup çevirmek (araba oyunuyla aynı okuma).
//   Gitmek: tank hep orta hızla ileri gider.
//   Ateş: tekme atmak (sağ ya da sol ayak).
// Düşmanlar, mermiler ve efektler tek veri tabanlı sistemle havuzdan yönetilir (oyun sırasında yeni nesne yok).
import efektYap from "./efekt.js";
export default function tankKur(O, Y) {
  const { Z, THREE, R, PI, p, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, mCam, mParlak, mMetal, mCelik, rast, sinirla, yaklas } = O;
  const { Pz, us, sar, ag, grupYap, kalp } = Y;
  const T = s => O.t(s);
  const FX = efektYap(O);
  const ARENA = 30, OL = 2.6;      // arena yarıçapı, tank ölçeği
  const TANK_EN = 0.62 * OL, TANK_BOY = 0.78 * OL;      // ezme kutusu (yarı genişlik / yarı uzunluk)

  // Paylaşılan yüzey dokusu: koyu astar, ince çizikler ve aşınmış boya.
  const boyaDoku = O.dokuYap(256, 256, (c, w, h) => {
    c.fillStyle = "#eeede6";
    c.fillRect(0, 0, w, h);
    // Kenarlarda da devam eden soluk toz ve oksit lekeleri.
    for (let i = 0; i < 36; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 9 + Math.random() * 26;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        const cx = x + dx, cy = y + dy;
        const boya = c.createRadialGradient(cx, cy, 0, cx, cy, r);
        boya.addColorStop(0, "rgba(75,67,49,.34)");
        boya.addColorStop(1, "rgba(75,67,49,0)");
        c.fillStyle = boya; c.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
    }
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      c.fillStyle = i % 5 ? "rgba(53,45,35,.12)" : "rgba(255,255,245,.65)";
      c.fillRect(x, y, 1 + Math.random() * 2, 1);
      if (i % 32 === 0) {
        c.strokeStyle = "rgba(62,53,43,.25)";
        c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.random() * 15, y + 3); c.stroke();
      }
    }
  }, 0.15, 0.15);
  const mTank = new THREE.MeshStandardMaterial({ vertexColors: true, map: boyaDoku, roughness: 0.7, metalness: 0.32 });
  const mTeneke = new THREE.MeshStandardMaterial({ vertexColors: true, map: boyaDoku, roughness: 0.45, metalness: 0.64 });
  const mAsker = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  // ---------------------------------- DÜŞMAN TÜRLERİ (tek tablo) ----------------------------------
  //  ezilir: tank üstünden geçince ölür mü; can: kaç top mermisi; hasar: tanka değince kaç can götürür
  const TUR = {
    asker: { ezilir: true, can: 1, hiz: 1.6, ol: 1.0, r: 0.5, hasar: 1, puan: 10, oran: 0.58 },      // yürüyen piyade
    robot: { ezilir: true, can: 1, hiz: 2.8, ol: 0.9, r: 0.5, hasar: 1, puan: 15, oran: 0.28 },      // kurmalı teneke robot: hızlı, tıkır tıkır yürür
    dev: { ezilir: false, can: 3, hiz: 0.95, ol: 2.1, r: 1.25, hasar: 2, puan: 60, oran: 0.14 }      // dev oyuncak robot: ezilmez, 3 top ister
  };
  const ILK_SIRA = ["asker", "asker", "robot", "asker", "dev"];

  // 5 köşeli kabartmalı 3D yıldız yardımcısı
  function yildizEkle(l, rnk, x, y, z, r, kal, rx = 0, ry = 0, rz = 0) {
    for (let i = 0; i < 5; i++) {
      const a = i * PI * 2 / 5;
      const sx = Math.sin(a) * r * 0.48, sy = Math.cos(a) * r * 0.48;
      if (Math.abs(rx - PI / 2) < 0.1) l.push(p(koni(4), rnk, x + sx, y, z + sy, rx, 0, -a, r * 0.32, r * 0.72, kal));
      else l.push(p(koni(4), rnk, x + sx * Math.cos(ry), y + sy, z - sx * Math.sin(ry), rx, ry, rz - a, r * 0.32, r * 0.72, kal));
    }
    l.push(p(kure(14), rnk, x, y, z, 0, 0, 0, r * 0.36, Math.abs(rx - PI / 2) < 0.1 ? kal : r * 0.36, Math.abs(rx - PI / 2) < 0.1 ? r * 0.36 : kal));
  }

  // ---------------------------------- MODELLER (sinema-kalite oyuncak 3D) ----------------------------------
  function tankYap() {
    // gerçekçi askeri tank: mat zeytin yeşili, oyuncak sarı/kırmızı şeritler yerine koyu zeytin ve pas tonları
    const g = new THREE.Group(), YS = 0x687052, KY = 0x424a38, AC = 0x979477, PAL = 0x24222c, TEK = 0x5c6673;
    const ekle = (parcalar, hedef, mat = mTank, golge = true) => {
      const a = new THREE.Mesh(O.birlestir(parcalar, mat === mTank || mat === mTeneke), mat); a.castShadow = golge; a.receiveShadow = true; hedef.add(a); return a;
    };

    // 1) Parlak boyalı ana zırhlı gövde + eğimli plakalar + yan zırh etekleri + gerçek 5 köşeli yıldız
    const boya = [
      p(yKutu(0.86, 0.25, 1.26, 0.065), YS, 0, 0.36, 0),
      p(yKutu(0.8, 0.15, 0.4, 0.05), YS, 0, 0.31, 0.69, -0.46, 0, 0),          // ön eğimli zırh
      p(yKutu(0.76, 0.15, 0.3, 0.05), YS, 0, 0.32, -0.67, 0.42, 0, 0),         // arka eğimli zırh
      p(yKutu(0.7, 0.05, 0.92, 0.02), KY, 0, 0.495, -0.04),                    // üst güverte
      // Sürücü periskop kalkanı + ön gövde makineli tüfek yuvası
      p(yKutu(0.22, 0.08, 0.14, 0.025), KY, -0.17, 0.47, 0.56),
      p(kure(18), KY, 0.18, 0.39, 0.72, 0, 0, 0, 0.075),
      // Sarı-siyah tampon şeritleri + ön beyaz şerit
      p(yKutu(0.56, 0.022, 0.085, 0.01), KY, 0, 0.503, 0.45),
      p(yKutu(0.18, 0.05, 0.06, 0.012), KY, -0.34, 0.29, 0.85),
      p(yKutu(0.18, 0.05, 0.06, 0.012), KY, 0.34, 0.29, 0.85),
      // Kamuflaj benekleri
      ...([[-0.22, 0.3, 0.13], [0.24, -0.22, 0.16], [0.06, -0.5, 0.1], [-0.26, -0.32, 0.09], [0.25, 0.22, 0.09]]
        .map(([x, z, r]) => p(kure(18), AC, x, 0.495, z, 0, 0, 0, r, 0.022, r * 1.25))),
      // Yan çamurluk etekleri (side skirts) + segment çizgileri
      ...[-1, 1].flatMap(s => [
        p(yKutu(0.32, 0.045, 1.5, 0.016), YS, s * 0.48, 0.335, 0),
        p(yKutu(0.048, 0.14, 1.4, 0.014), KY, s * 0.63, 0.27, 0),
        ...[-0.42, -0.14, 0.14, 0.42].map(z => p(yKutu(0.058, 0.135, 0.02, 0.006), 0x1e4518, s * 0.635, 0.27, z))
      ])
    ];
    yildizEkle(boya, R.beyaz, 0, 0.51, 0.27, 0.115, 0.015, PI / 2);
    // 1b) Ek zırh detayları: güverte perçin sıraları, çamurluk parlak kenarları, lastik paçalıklar (mud flap), yan numara plakası, arka çarpma şeritleri
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) boya.push(p(kure(12), AC, s * 0.385, 0.522, -0.46 + i * 0.115, 0, 0, 0, 0.016, 0.012, 0.016));
      for (let i = 0; i < 6; i++) boya.push(p(kure(12), AC, s * 0.43, 0.405, -0.55 + i * 0.22, 0, 0, 0, 0.014, 0.014, 0.014));
      boya.push(
        p(yKutu(0.3, 0.012, 1.48, 0.005), AC, s * 0.48, 0.362, 0),
        p(yKutu(0.3, 0.12, 0.016, 0.006), KY, s * 0.5, 0.22, -0.79, 0.1, 0, 0),
        p(yKutu(0.3, 0.12, 0.016, 0.006), KY, s * 0.5, 0.22, 0.79, -0.1, 0, 0),
        p(yKutu(0.012, 0.075, 0.2, 0.004), R.beyaz, s * 0.646, 0.3, 0.52),
        p(yKutu(0.014, 0.02, 0.2, 0.004), 0x4f4636, s * 0.648, 0.3, 0.52)
      );
    }
    boya.push(
      p(yKutu(0.5, 0.02, 0.07, 0.006), KY, 0, 0.38, -0.82, 0.42, 0, 0),
      p(yKutu(0.5, 0.02, 0.05, 0.006), R.beyaz, 0, 0.345, -0.78, 0.42, 0, 0)
    );
    ekle(boya, g, mTank);

    // 2) Gövde mat/plastik aksesuarları: palet yuvaları, motor ızgarası, kürek, mühimmat sandığı, yakıt bidonu, branda rulosu, çekme halatı
    const plastik = [
      ...[-0.18, -0.06, 0.06, 0.18].map(x => p(yKutu(0.085, 0.032, 0.3, 0.008), 0x222630, x, 0.522, -0.44)),
      // Ahşap mühimmat sandığı (metal kuşaklı) + kırmızı yakıt bidonu + sarılı branda rulosu
      p(yKutu(0.25, 0.11, 0.18, 0.02), 0xb87e42, -0.23, 0.555, -0.32),
      p(yKutu(0.26, 0.024, 0.19, 0.008), 0x6e4420, -0.23, 0.555, -0.32),
      p(yKutu(0.14, 0.15, 0.12, 0.025), 0x4f4636, 0.24, 0.575, -0.33),
      p(yKutu(0.11, 0.02, 0.04, 0.006), 0x4f4636, 0.24, 0.66, -0.33),          // bidon taşıma sapı
      p(sil(14), KY, 0.27, 0.66, -0.33, 0, 0, 0, 0.022, 0.03, 0.022),
      p(sil(24), 0xd4be92, 0, 0.555, -0.63, 0, 0, PI / 2, 0.065, 0.46, 0.065),
      p(simit(0.067, 0.013, PI * 2, 19), 0x6e4426, -0.15, 0.555, -0.63, 0, PI / 2, 0),
      p(simit(0.067, 0.013, PI * 2, 19), 0x6e4426, 0.15, 0.555, -0.63, 0, PI / 2, 0),
      // Sol çamurluk üstü kürek (ahşap sap) + ön zırhta yedek palet baklaları
      p(sil(10), 0xa86c33, -0.52, 0.375, 0.15, PI / 2, 0, 0, 0.014, 0.42, 0.014),
      p(yKutu(0.2, 0.032, 0.11, 0.008), PAL, 0, 0.34, 0.82, -0.46, 0, 0),
      // Sağ çamurluk üstü sarılı çekme halatı
      p(simit(0.085, 0.018, PI * 2, 22), 0x8f7a5a, 0.52, 0.37, 0.18, PI / 2, 0, 0),
      ...[-1, 1].map(s => p(yKutu(0.24, 0.26, 1.46, 0.11), PAL, s * 0.48, 0.17, 0))
    ];
    // Çamurluk aletleri: alet sandıkları, yangın tüpü, zeytin yeşili yedek bidonlar, ön zırhta ikinci sıra palet baklaları, tahrik çarkı koruma plakaları
    for (const s of [-1, 1]) {
      plastik.push(
        p(yKutu(0.14, 0.09, 0.3, 0.015), 0x3b6e28, s * 0.54, 0.41, -0.38),
        p(yKutu(0.15, 0.014, 0.31, 0.005), 0x1e4518, s * 0.54, 0.46, -0.38),
        p(yKutu(0.03, 0.03, 0.05, 0.008), 0x9aa3b2, s * 0.54, 0.42, -0.21)
      );
    }
    plastik.push(
      p(sil(14), 0x4f4636, 0.56, 0.43, 0.5, PI / 2, 0, 0, 0.03, 0.16, 0.03),
      p(sil(10), 0x22202a, 0.56, 0.43, 0.59, PI / 2, 0, 0, 0.012, 0.03, 0.012),
      p(yKutu(0.1, 0.13, 0.05, 0.012), 0x5c7d42, -0.57, 0.46, -0.53),
      p(yKutu(0.1, 0.13, 0.05, 0.012), 0x5c7d42, -0.57, 0.46, -0.6),
      p(yKutu(0.2, 0.032, 0.11, 0.008), PAL, 0, 0.385, 0.74, -0.46, 0, 0),
      p(yKutu(0.2, 0.032, 0.11, 0.008), PAL, 0, 0.43, 0.66, -0.46, 0, 0)
    );
    for (let i = -4; i <= 4; i++) {
      plastik.push(p(simit(0.063, 0.004, PI * 2, 24), 0x96866b, i * 0.046, 0.555, -0.63, 0, PI / 2, 0));
    }
    ekle(plastik, g, mTank);

    // 3) Dönen gerçekçi yol tekerlekleri + ön/arka dişli tahrik çarkları
    const tekerGeo = O.birlestir([
      p(sil(16), 0x1d1b24, 0, 0, 0, 0, 0, PI / 2, 0.095, 0.052, 0.095),        // kauçuk lastik çemberi
      p(sil(24), TEK, 0, 0, 0, 0, 0, PI / 2, 0.072, 0.062, 0.072),             // metal jant
      p(sil(18), 0x3b404d, 0.025, 0, 0, 0, 0, PI / 2, 0.032, 0.04, 0.032),
      ...[0, 1, 2, 3, 4].map(i => p(kure(12), 0x9aa3b2, 0.035, Math.sin(i * 1.256) * 0.05, Math.cos(i * 1.256) * 0.05, 0, 0, 0, 0.012))
    ], true);
    const tekerler = [];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const tm = new THREE.Mesh(tekerGeo, mTank);
        tm.position.set(s * 0.56, 0.14, -0.55 + i * 0.22);
        if (s < 0) tm.scale.x = -1;
        tm.castShadow = true; g.add(tm); tekerler.push(tm);
      }
      for (const z of [-0.7, 0.7]) {
        const tm = new THREE.Mesh(tekerGeo, mTank);
        tm.position.set(s * 0.56, 0.205, z); tm.scale.set(s * 0.88, 0.88, 0.88);
        tm.castShadow = true; g.add(tm); tekerler.push(tm);
      }
    }

    // 4) Çelik & cam detayları: ön gövde makineli namlusu, kürek ucu, far çerçeveleri, çekme halkaları, ikiz egzoz, perçinler
    ekle([
      p(sil(14), 0, 0.18, 0.39, 0.83, PI / 2, 0, 0, 0.016, 0.2, 0.016),         // ön gövde MG
      p(yKutu(0.08, 0.016, 0.12, 0.006), 0, -0.52, 0.375, 0.4),                // kürek ucu
      ...[-1, 1].flatMap(s => [
        p(simit(0.06, 0.014, PI * 2, 19), 0, s * 0.29, 0.425, 0.7),
        p(simit(0.048, 0.013, PI * 2, 19), 0, s * 0.26, 0.28, 0.84, PI / 2, 0, 0),
        p(sil(18), 0, s * 0.32, 0.48, -0.69, 0.3, 0, 0, 0.044, 0.24, 0.044),
        p(simit(0.046, 0.01, PI * 2, 16), 0, s * 0.32, 0.59, -0.72, PI / 2 + 0.3, 0, 0)
      ]),
      ...[-1, 1].flatMap(s => [-0.55, -0.28, 0, 0.28, 0.55].map(z => p(kure(12), 0, s * 0.64, 0.295, z, 0, 0, 0, 0.017))),
      // Çekme kancası halkaları, far koruma kafesleri, anten yayı ve hortum kelepçeleri
      ...[-1, 1].flatMap(s => [
        p(simit(0.036, 0.009, PI * 2, 16), 0, s * 0.2, 0.25, 0.9),
        p(simit(0.07, 0.007, PI * 2, 19), 0, s * 0.29, 0.425, 0.74),
        p(simit(0.07, 0.007, PI, 19), 0, s * 0.29, 0.425, 0.74, 0, PI / 2, 0),
        p(sil(14), 0, s * 0.43, 0.44, -0.02, PI / 2, 0, 0, 0.012, 1.1, 0.012),
        ...[-0.4, 0.4].map(z => p(yKutu(0.03, 0.04, 0.03, 0.008), 0, s * 0.43, 0.44, z))
      ])
    ], g, mCelik);

    // Sürücü periskop camı
    ekle([p(yKutu(0.16, 0.036, 0.04, 0.008), 0x76e0ff, -0.17, 0.475, 0.625)], g, mCam, false);

    // Parlayan ön farlar ve arka stop lambaları
    ekle([
      p(kure(18), 0xfff5b8, -0.29, 0.425, 0.7, 0, 0, 0, 0.052),
      p(kure(18), 0xfff5b8, 0.29, 0.425, 0.7, 0, 0, 0, 0.052),
      p(yKutu(0.085, 0.042, 0.032, 0.01), 0xff4252, -0.32, 0.38, -0.75),
      p(yKutu(0.085, 0.042, 0.032, 0.01), 0xff4252, 0.32, 0.38, -0.75)
    ], g, mParlak, false);

    // 5) Akan palet dişleri
    const paletler = [-1, 1].map(s => {
      const pl = new THREE.Group(); pl.position.x = s * 0.48;
      for (let i = 0; i < 13; i++) {
        const m = new THREE.Mesh(O.birlestir([p(yKutu(0.255, 0.025, 0.056, 0.006), 0x1a1820, 0, 0, 0)], true), mTank);
        m.position.set(0, 0.308, -0.62 + i * 0.105); pl.add(m);
      }
      g.add(pl); return pl;
    });

    // 6) Süper detaylı kule (taret + koaksiyel MG + zafer şeritli namlu + çift odalı namlu freni + yedek teker + sis havanları + kafes sepet + periskop + dalgalanan flama)
    const kule = new THREE.Group(); kule.position.set(0, 0.5, -0.06); g.add(kule);
    ekle([
      p(kure(22), YS, 0, 0.075, 0, 0, 0, 0, 0.4, 0.19, 0.46),
      p(sil(22), KY, 0, 0, 0, 0, 0, 0, 0.38, 0.06, 0.38),
      // Komutan kapağı + açık kapak kalkanı + kilit mandalı + komutan periskopu
      p(simit(0.15, 0.03, PI * 2, 28), KY, 0, 0.22, -0.04, PI / 2, 0, 0),
      p(yKutu(0.28, 0.032, 0.24, 0.012), KY, 0, 0.295, 0.21, 1.15, 0, 0),
      p(yKutu(0.1, 0.07, 0.08, 0.015), KY, 0.18, 0.22, 0.16),
      // Namlu zırh kalkanı (mantlet) + kademeli namlu + zafer şeritleri + fume extractor + çift odalı namlu freni
      p(yKutu(0.26, 0.17, 0.17, 0.048), KY, 0, 0.08, 0.4),
      p(sil(16), 0x3b6e28, 0, 0.08, 0.74, PI / 2, 0, 0, 0.048, 0.68, 0.048),
      p(sil(16), YS, 0, 0.08, 0.66, PI / 2, 0, 0, 0.068, 0.19, 0.068),
      p(sil(24), R.beyaz, 0, 0.08, 0.84, PI / 2, 0, 0, 0.051, 0.025, 0.051),
      p(sil(24), KY, 0, 0.08, 0.89, PI / 2, 0, 0, 0.051, 0.025, 0.051),
      p(yKutu(0.125, 0.105, 0.155, 0.022), 0x2a4f1c, 0, 0.08, 1.09),
      p(yKutu(0.135, 0.04, 0.035, 0.008), 0x1a1822, 0, 0.08, 1.06),
      p(yKutu(0.135, 0.04, 0.035, 0.008), 0x1a1822, 0, 0.08, 1.12),
      p(sil(18), 0x18161f, 0, 0.08, 1.175, PI / 2, 0, 0, 0.036, 0.02, 0.036),
      // Arka kule sepeti + içinde renkli malzeme rulosu & kutu + yan yedek tekerlek
      p(yKutu(0.42, 0.12, 0.16, 0.025), KY, 0, 0.08, -0.46),
      p(sil(18), 0x55594a, -0.09, 0.15, -0.47, 0, 0, PI / 2, 0.042, 0.18, 0.042),
      p(yKutu(0.12, 0.09, 0.1, 0.015), 0xb87e42, 0.1, 0.15, -0.47),
      p(sil(24), 0x1d1b24, -0.39, 0.09, -0.18, 0, 0, PI / 2, 0.085, 0.045, 0.085),
      p(sil(18), TEK, -0.4, 0.09, -0.18, 0, 0, PI / 2, 0.055, 0.05, 0.055),
      // Anten direği
      p(sil(10), 0x2d2a33, -0.27, 0.42, -0.25, 0, 0, 0, 0.012, 0.58, 0.012),
      // Kule gövdesi: kaynak dikişi halkası, perçin sırası, yan numara plakaları, yük/taşıma kulpları, yükleyici kapağı, projektör
      p(simit(0.375, 0.008, PI * 2, 44), KY, 0, 0.14, 0, PI / 2, 0, 0, 1, 1.15, 1),
      p(simit(0.39, 0.01, PI * 2, 44), KY, 0, 0.0, 0, PI / 2, 0, 0, 1, 1.18, 1),
      ...Array.from({ length: 16 }, (_, i) => p(kure(12), AC, Math.sin(i / 16 * PI * 2) * 0.37, 0.045, Math.cos(i / 16 * PI * 2) * 0.43, 0, 0, 0, 0.014, 0.014, 0.014)),
      p(yKutu(0.012, 0.1, 0.16, 0.004), R.beyaz, 0.353, 0.1, -0.2),
      p(yKutu(0.012, 0.1, 0.16, 0.004), R.beyaz, -0.353, 0.1, -0.2),
      p(yKutu(0.014, 0.02, 0.16, 0.004), 0x4f4636, 0.355, 0.07, -0.2),
      p(yKutu(0.014, 0.02, 0.16, 0.004), 0x4f4636, -0.355, 0.07, -0.2),
      p(simit(0.075, 0.018, PI * 2, 22), KY, -0.25, 0.2, -0.2, PI / 2, 0, 0.1),
      p(sil(24), 0x2d5a1c, -0.25, 0.205, -0.2, 0, 0, 0, 0.068, 0.018, 0.068),
      p(yKutu(0.05, 0.02, 0.016, 0.006), 0x9aa3b2, -0.25, 0.225, -0.2),
      p(yKutu(0.04, 0.06, 0.04, 0.008), KY, -0.2, 0.225, 0.18),
      p(sil(18), 0x3b404d, -0.2, 0.255, 0.22, PI / 2, 0, 0, 0.05, 0.09, 0.05),
      p(sil(24), R.beyaz, 0, 0.08, 0.77, PI / 2, 0, 0, 0.051, 0.012, 0.051),
      p(sil(24), R.beyaz, 0, 0.08, 0.8, PI / 2, 0, 0, 0.051, 0.012, 0.051),
      p(sil(24), R.beyaz, 0, 0.08, 0.83, PI / 2, 0, 0, 0.051, 0.012, 0.051)
    ], kule, mTank);

    // Kule çelik detayları: koaksiyel MG, 3'lü sis havanları, namlu bileziği, kule tutamakları
    ekle([
      p(sil(14), 0, 0.11, 0.08, 0.54, PI / 2, 0, 0, 0.015, 0.22, 0.015),         // koaksiyel MG
      p(simit(0.052, 0.01, PI * 2, 19), 0, 0, 0.08, 0.98),
      ...[-1, 1].flatMap(s => [-0.04, 0.02, 0.08].map((dz, i) => p(sil(14), 0, s * 0.35, 0.125 + i * 0.018, 0.16 + dz, 0.5, s * 0.35, 0, 0.022, 0.12, 0.022)))
    ], kule, mCelik);

    // Komutan periskop camı
    ekle([
      p(yKutu(0.08, 0.032, 0.03, 0.006), 0x76e0ff, 0.18, 0.23, 0.2),
      p(sil(18), 0xfff2a8, -0.2, 0.255, 0.268, PI / 2, 0, 0, 0.042, 0.01, 0.042),      // projektör camı
      ...Array.from({ length: 6 }, (_, i) => { const a = i * PI / 3 + 0.5; return p(yKutu(0.034, 0.024, 0.012, 0.004), 0x76e0ff, Math.sin(a) * 0.15, 0.25, -0.04 + Math.cos(a) * 0.15, 0, a, 0); })      // kupola periskopları
    ], kule, mCam, false);

    // Kule iki yanda kabartmalı altın 5 köşeli yıldızlar
    const yld = [];
    yildizEkle(yld, 0, 0.398, 0.085, 0.02, 0.09, 0.014, 0, -PI / 2);
    yildizEkle(yld, 0, -0.398, 0.085, 0.02, 0.09, 0.014, 0, PI / 2);
    ekle(yld, kule, mMetal);

    // Dalgalanan kule flaması (iki şeritli)
    const bayrak = new THREE.Mesh(O.birlestir([
      p(yKutu(0.2, 0.12, 0.01, 0.004), 0x4f4636, 0.1, 0, 0),
      p(yKutu(0.2, 0.028, 0.012, 0.003), KY, 0.1, 0, 0)
    ], true), mTank);
    bayrak.position.set(-0.27, 0.65, -0.25); kule.add(bayrak);

    // Arka güverte: ısı kalkanı, havalandırma kanatları ve çekme halkaları.
    const arka = [p(yKutu(0.52, 0.16, 0.09, 0.025), PAL, 0, 0.32, -0.8)];
    for (let i = -4; i <= 4; i++) arka.push(p(yKutu(0.026, 0.12, 0.04, 0.006), TEK, i * 0.052, 0.32, -0.86, -0.18));
    for (const x of [-0.31, 0.31]) arka.push(p(simit(0.052, 0.012, PI * 2, 18), TEK, x, 0.25, -0.8));
    ekle(arka, g, mTeneke);
    g.scale.setScalar(OL);
    return { g, kule, paletler, tekerler, bayrak };
  }

  // Düşman modelleri: 3 farklı klasik yeşil plastik asker pozu (tüfekli / bazukalı / telsizli komutan),
  // akordeon uzuvlu kurmalı teneke robot ve jetpack'li-roket podlu dev süper oyuncak robot
  let askerSayac = 0;
  function dusmanYap(tur) {
    const g = new THREE.Group();
    const uzuv = (x, y, parcalar, mat = mPlastik) => {
      const e = new THREE.Group(); e.position.set(x, y, 0);
      const m = new THREE.Mesh(O.birlestir(parcalar, mat === mTank || mat === mTeneke), mat); m.castShadow = true; e.add(m); g.add(e); return e;
    };
    let kollar, bacaklar, anahtar = null, vizor = null;

    if (tur === "asker") {
      // ORİJİNAL KLASİK YEŞİL PLASTİK OYUNCAK ASKER — 3 ikonik figür çeşidi: 0=tüfekli, 1=bazukalı, 2=telsizli/dürbünlü komutan
      const tip = askerSayac++ % 3;
      const YS = 0x737459, KY = 0x45483a, AC = 0x928366;
      const l = [
        // Üniforma ceketi, düğme patı, cepler, omuz apoletleri, çapraz kayış, yaka
        p(yKutu(0.36, 0.45, 0.23, 0.075), YS, 0, 0.84, 0),
        p(yKutu(0.04, 0.38, 0.03, 0.008), AC, 0, 0.84, 0.115),
        p(yKutu(0.11, 0.1, 0.04, 0.014), AC, -0.095, 0.91, 0.115),
        p(yKutu(0.11, 0.1, 0.04, 0.014), AC, 0.095, 0.91, 0.115),
        p(yKutu(0.1, 0.03, 0.05, 0.008), KY, -0.15, 1.06, 0, 0, 0, 0.18),       // omuz apoleti
        p(yKutu(0.1, 0.03, 0.05, 0.008), KY, 0.15, 1.06, 0, 0, 0, -0.18),
        p(yKutu(0.41, 0.055, 0.06, 0.015), KY, 0, 0.86, 0.11, 0, 0, 0.72),
        p(yKutu(0.41, 0.055, 0.06, 0.015), KY, 0, 0.86, -0.11, 0, 0, -0.72),
        p(simit(0.11, 0.028, PI * 2, 22), AC, 0, 1.065, 0, PI / 2, 0, 0),
        // Palaska kemeri, toka, matara, fişek kılıfı ve el bombası
        p(yKutu(0.395, 0.078, 0.265, 0.02), KY, 0, 0.63, 0),
        p(yKutu(0.082, 0.088, 0.05, 0.012), AC, 0, 0.63, 0.132),
        p(kure(18), KY, -0.215, 0.61, -0.03, 0, 0, 0, 0.065, 0.085, 0.055),
        p(yKutu(0.08, 0.1, 0.06, 0.015), KY, 0.215, 0.62, 0.04),
        p(kure(14), AC, -0.14, 0.61, 0.135, 0, 0, 0, 0.04, 0.052, 0.04),          // kemerde plastik el bombası
        // Baş + boyun + kalıp yüz kabartmaları (burun, kaş, çene, kulaklar)
        p(sil(18), YS, 0, 1.095, 0, 0, 0, 0, 0.075, 0.1, 0.075),
        p(kure(24), 0xbb9277, 0, 1.2, 0.01, 0, 0, 0, 0.145, 0.165, 0.15),
        p(kure(16), 0xb48c71, 0, 1.195, 0.155, 0, 0, 0, 0.028, 0.038, 0.03),
        p(yKutu(0.135, 0.024, 0.032, 0.008), KY, 0, 1.24, 0.14),
        p(yKutu(0.075, 0.02, 0.022, 0.006), KY, 0, 1.135, 0.14),
        p(kure(12), YS, -0.14, 1.19, 0.01, 0, 0, 0, 0.026, 0.04, 0.02),
        p(kure(12), YS, 0.14, 1.19, 0.01, 0, 0, 0, 0.026, 0.04, 0.02),
        // İkonik M1 geniş kenarlı asker miğferi + çapraz file şeritleri + miğfer bandı + çene kayışı
        p(kure(18), KY, 0, 1.29, -0.01, 0, 0, 0, 0.205, 0.148, 0.218),
        p(sil(20), KY, 0, 1.255, -0.005, 0.06, 0, 0, 0.238, 0.028, 0.248),
        p(simit(0.202, 0.018, PI * 2, 28), AC, 0, 1.295, -0.01, PI / 2, 0, 0),
        p(simit(0.198, 0.01, PI, 22), AC, 0, 1.295, -0.01, 0, 0, 0),
        p(simit(0.198, 0.01, PI, 22), AC, 0, 1.295, -0.01, 0, PI / 2, 0),
        p(kapsul(0.012, 0.11), KY, -0.14, 1.18, 0.04, 0, 0, 0.22),
        p(kapsul(0.012, 0.11), KY, 0.14, 1.18, 0.04, 0, 0, -0.22),
        // Ek kalıp detayları: ceket düğmeleri, cep düğmeleri, yaka rütbe yamaları, miğfer arması, kemerde süngü + ikinci fişeklik, tabanda kabartma numara
        ...[0.96, 0.88, 0.8, 0.72].map(y => p(kure(12), KY, 0, y, 0.135, 0, 0, 0, 0.016, 0.016, 0.01)),
        p(kure(12), KY, -0.095, 0.935, 0.14, 0, 0, 0, 0.014, 0.014, 0.01),
        p(kure(12), KY, 0.095, 0.935, 0.14, 0, 0, 0, 0.014, 0.014, 0.01),
        p(yKutu(0.05, 0.04, 0.012, 0.004), AC, -0.08, 1.03, 0.118),
        p(yKutu(0.05, 0.04, 0.012, 0.004), AC, 0.08, 1.03, 0.118),
        p(kure(12), AC, 0, 1.335, 0.205, 0, 0, 0, 0.03, 0.03, 0.012),
        p(yKutu(0.06, 0.09, 0.05, 0.012), KY, 0.14, 0.62, 0.15),
        p(yKutu(0.024, 0.15, 0.012, 0.004), 0x9aa3b2, -0.27, 0.56, 0.06),
        p(yKutu(0.1, 0.012, 0.06, 0.004), AC, 0, 0.07, 0.21)
      ];
      // Sırt teçhizatı: komutan telsiz+uzun anten, diğerleri sırt çantası+uyku tulumu+kürek
      if (tip === 2) {
        l.push(
          p(yKutu(0.28, 0.38, 0.15, 0.035), KY, 0, 0.87, -0.19),
          p(sil(14), AC, 0.1, 1.38, -0.2, 0, 0, -0.08, 0.014, 0.72, 0.014),       // uzun telsiz anteni
          p(kure(12), AC, 0.13, 1.74, -0.2, 0, 0, 0, 0.026)
        );
      } else {
        l.push(
          p(yKutu(0.28, 0.32, 0.14, 0.045), KY, 0, 0.85, -0.18),
          p(yKutu(0.26, 0.07, 0.15, 0.02), AC, 0, 0.97, -0.18),
          p(sil(20), AC, 0, 1.05, -0.19, 0, 0, PI / 2, 0.062, 0.3, 0.062),
          p(yKutu(0.11, 0.14, 0.03, 0.01), AC, 0, 0.78, -0.26)                   // katlanır kürek
        );
      }
      // Botlu & paçalı hücum bacakları
      bacaklar = [
        uzuv(-0.1, 0.6, [
          p(kapsul(0.074, 0.26), YS, 0, -0.15, 0.04, -0.25, 0, 0),
          p(simit(0.068, 0.018, PI * 2, 16), AC, 0, -0.28, 0.04, PI / 2, 0, 0),
          p(kapsul(0.065, 0.24), KY, 0, -0.37, 0.03, 0.18, 0, 0),
          p(yKutu(0.115, 0.095, 0.21, 0.03), KY, 0, -0.5, 0.08),
          p(yKutu(0.12, 0.028, 0.225, 0.01), 0x2a3a18, 0, -0.555, 0.08),
          p(kure(14), YS, 0, -0.27, 0.075, 0, 0, 0, 0.07, 0.06, 0.05)
        ], mAsker),
        uzuv(0.1, 0.6, [
          p(kapsul(0.074, 0.26), YS, 0, -0.15, -0.05, 0.25, 0, 0),
          p(simit(0.068, 0.018, PI * 2, 16), AC, 0, -0.28, -0.07, PI / 2, 0, 0),
          p(kapsul(0.065, 0.24), KY, 0, -0.37, -0.08, -0.15, 0, 0),
          p(yKutu(0.115, 0.095, 0.21, 0.03), KY, 0, -0.5, -0.04),
          p(yKutu(0.12, 0.028, 0.225, 0.01), 0x2a3a18, 0, -0.555, -0.04),
          p(kure(14), YS, 0, -0.27, -0.015, 0, 0, 0, 0.07, 0.06, 0.05)
        ], mAsker)
      ];
      // Silah/ekipman pozu
      if (tip === 1) {
        // Bazukalı asker: omzunda büyük plastik bazuka tüpü!
        kollar = [
          uzuv(-0.21, 0.99, [p(kapsul(0.058, 0.24), YS, 0, -0.15, 0.06, -0.3, 0, 0.35), p(kure(14), AC, 0.1, -0.28, 0.15, 0, 0, 0, 0.055)], mAsker),
          uzuv(0.21, 0.99, [
            p(kapsul(0.058, 0.22), YS, 0, -0.14, 0.04, -0.25, 0, -0.1),
            p(kure(14), AC, -0.02, -0.26, 0.1, 0, 0, 0, 0.055),
            p(sil(20), KY, 0.02, -0.22, 0.06, PI / 2, 0, 0, 0.068, 1.05, 0.068), // bazuka tüpü
            p(koni(12), AC, 0.02, -0.22, -0.5, -PI / 2, 0, 0, 0.095, 0.16, 0.095),
            p(simit(0.072, 0.015, PI * 2, 19), AC, 0.02, -0.22, 0.56),
            p(yKutu(0.03, 0.09, 0.04, 0.008), AC, 0.02, -0.13, 0.32)             // nişangâh
          ], mAsker)
        ];
        kollar.forEach(k => { k.rotation.x = -1.38; });
      } else if (tip === 2) {
        // Komutan asker: bir eliyle "ileri!" işareti, diğer elinde tabanca
        kollar = [
          uzuv(-0.21, 0.99, [p(kapsul(0.058, 0.26), YS, 0, -0.16, 0, 0, 0, 0.15), p(kure(14), AC, 0.04, -0.32, 0, 0, 0, 0, 0.056)], mAsker),
          uzuv(0.21, 0.99, [
            p(kapsul(0.058, 0.24), YS, 0, -0.15, 0.02),
            p(kure(14), AC, 0, -0.29, 0.04, 0, 0, 0, 0.055),
            p(yKutu(0.042, 0.07, 0.22, 0.01), KY, 0, -0.29, 0.15),               // tabanca namlusu
            p(yKutu(0.038, 0.1, 0.05, 0.01), AC, 0, -0.35, 0.07, 0.25, 0, 0)
          ], mAsker)
        ];
        kollar[0].rotation.x = -2.35; kollar[1].rotation.x = -1.1;
      } else {
        // Klasik tüfekli hücum askeri (dipçik, gövde, şarjör, uzun namlu, arpacık, süngü)
        kollar = [
          uzuv(-0.21, 0.99, [p(kapsul(0.058, 0.22), YS, 0, -0.14, 0.04, -0.3, 0, 0.2), p(kure(14), AC, 0.07, -0.28, 0.12, 0, 0, 0, 0.055)], mAsker),
          uzuv(0.21, 0.99, [
            p(kapsul(0.058, 0.22), YS, 0, -0.14, 0.02, -0.2, 0, -0.15),
            p(kure(14), AC, -0.05, -0.27, 0.08, 0, 0, 0, 0.055),
            p(yKutu(0.05, 0.095, 0.22, 0.015), KY, -0.06, -0.3, -0.06, 0.1, 0, 0),
            p(yKutu(0.055, 0.085, 0.34, 0.015), KY, -0.06, -0.28, 0.18),
            p(yKutu(0.036, 0.12, 0.065, 0.01), AC, -0.06, -0.36, 0.22, 0.25, 0, 0),
            p(sil(14), AC, -0.06, -0.26, 0.52, PI / 2, 0, 0, 0.022, 0.38, 0.022),
            p(yKutu(0.018, 0.055, 0.02, 0.005), AC, -0.06, -0.22, 0.66),
            p(koni(4), AC, -0.06, -0.295, 0.72, PI / 2, 0, 0, 0.024, 0.16, 0.012)
          ], mAsker)
        ];
        kollar.forEach(k => { k.rotation.x = -1.15; });
      }
      const govde = new THREE.Mesh(O.birlestir(l), mAsker); govde.castShadow = true; g.add(govde);
      return { g, govde, kollar, bacaklar, bar: null, anahtar: null, vizor: null };
    }

    // KURMALI TENEKE ROBOT (robot) veya DEV OYUNCAK SÜPER ROBOT (dev)
    const dev = tur === "dev", GV = dev ? 0x485769 : 0x93918a, KY = dev ? 0x303842 : 0x52585a, VZ = dev ? 0xff3044 : 0x5be8ff;
    const l = [
      p(yKutu(0.56, 0.54, 0.4, 0.065), GV, 0, 0.85, 0),
      p(yKutu(0.58, 0.09, 0.42, 0.025), KY, 0, 0.59, 0),
      p(yKutu(0.38, 0.24, 0.045, 0.02), KY, 0, 0.89, 0.2),
      p(sil(18), KY, 0, 1.14, 0, 0, 0, 0, 0.095, 0.12, 0.095),
      // Baş + vida başı kulaklar + hoparlör ağız ızgarası + anten
      p(yKutu(0.44, 0.35, 0.38, 0.065), GV, 0, 1.34, 0),
      p(yKutu(0.36, 0.12, 0.035, 0.03), 0x171b26, 0, 1.37, 0.19),
      ...[-0.08, -0.03, 0.02, 0.07].map(x => p(yKutu(0.022, 0.06, 0.025, 0.006), KY, x, 1.24, 0.195)),
      p(sil(20), KY, -0.25, 1.34, 0, 0, 0, PI / 2, 0.075, 0.06, 0.075),
      p(sil(20), KY, 0.25, 1.34, 0, 0, 0, PI / 2, 0.075, 0.06, 0.075),
      p(sil(14), KY, 0, 1.58, 0, 0, 0, 0.0, 0.018, 0.2, 0.018),
      // Teneke kalıp detayları: göğüs perçinleri, kontrol kadranları, baş yan havalandırma çizgileri, kaş kapakları, anten sarmalı, karın şeridi, omuz cıvataları
      ...[-1, 1].flatMap(s => [
        p(kure(12), 0x9aa3b2, s * 0.25, 0.62, 0.205, 0, 0, 0, 0.022, 0.022, 0.012),
        p(kure(12), 0x9aa3b2, s * 0.25, 1.08, 0.205, 0, 0, 0, 0.022, 0.022, 0.012),
        p(sil(20), dev ? R.sari : R.beyaz, s * 0.12, 1.04, 0.21, PI / 2, 0, 0, 0.042, 0.016, 0.042),
        p(yKutu(0.014, 0.012, 0.016, 0.004), 0x171b26, s * 0.12, 1.04, 0.222),
        ...[1.28, 1.33, 1.38].map(y => p(yKutu(0.012, 0.014, 0.12, 0.004), KY, s * 0.222, y, 0.0)),
        p(yKutu(0.12, 0.02, 0.03, 0.006), KY, s * 0.09, 1.43, 0.2, 0, 0, s * 0.18),
        p(kure(12), 0x9aa3b2, s * 0.3, 1.34, 0, 0, 0, 0, 0.025, 0.025, 0.025)
      ]),
      ...[1.5, 1.545, 1.59].map(y => p(simit(0.032, 0.009, PI * 2, 12), KY, 0, y, 0, PI / 2, 0, 0)),
      p(yKutu(0.585, 0.045, 0.425, 0.015), dev ? R.sari : R.kirmizi, 0, 0.66, 0),
      p(kure(12), 0x9aa3b2, 0, 1.52, 0.17, 0, 0, 0, 0.018, 0.018, 0.018)
    ];
    const parlakP = [
      p(kure(14), dev ? R.sari : R.kirmizi, 0, 1.7, 0, 0, 0, 0, 0.055),
      p(kure(14), R.kirmizi, -0.11, 0.94, 0.225, 0, 0, 0, 0.036),
      p(kure(14), R.sari, 0, 0.94, 0.225, 0, 0, 0, 0.036),
      p(kure(14), R.yesil, 0.11, 0.94, 0.225, 0, 0, 0, 0.036)
    ];
    if (dev) {
      // Dev Süper Oyuncak Robot: omuz zırhları + 3'lü mini roket podları + sırt jetpack'i + altın V-taç + tarayıcı kırmızı vizör + enerji reaktörü
      l.push(
        p(yKutu(0.24, 0.18, 0.46, 0.045), 0x89574a, -0.39, 1.12, 0),
        p(yKutu(0.24, 0.18, 0.46, 0.045), 0x89574a, 0.39, 1.12, 0),
        ...[-1, 1].flatMap(s => [-0.05, 0, 0.05].map(dx => p(koni(8), 0xb6a370, s * 0.39 + dx, 1.25, 0.16, PI / 2, 0, 0, 0.032, 0.12, 0.032))),
        p(koni(6), 0xb6a370, -0.17, 1.59, 0.05, 0, 0, 0.4, 0.065, 0.2, 0.065),
        p(koni(6), 0xb6a370, 0.17, 1.59, 0.05, 0, 0, -0.4, 0.065, 0.2, 0.065),
        p(simit(0.12, 0.028, PI * 2, 25), 0xb6a370, 0, 0.82, 0.22),
        // Sırt jetpack ikiz iticileri
        p(sil(20), KY, -0.14, 0.9, -0.27, 0, 0, 0, 0.1, 0.38, 0.1),
        p(sil(20), KY, 0.14, 0.9, -0.27, 0, 0, 0, 0.1, 0.38, 0.1),
        // Omuz dikenleri, miğfer sırt yüzgeci, yanak plakaları, jetpack kelepçeleri, göğüs zırh plakaları
        p(koni(6), 0xc9ccd6, -0.53, 1.12, 0, 0, 0, PI / 2, 0.07, 0.2, 0.07),
        p(koni(6), 0xc9ccd6, 0.53, 1.12, 0, 0, 0, -PI / 2, 0.07, 0.2, 0.07),
        p(yKutu(0.05, 0.2, 0.3, 0.02), 0x89574a, 0, 1.6, -0.02),
        p(yKutu(0.04, 0.2, 0.3, 0.015), KY, -0.23, 1.3, 0.02),
        p(yKutu(0.04, 0.2, 0.3, 0.015), KY, 0.23, 1.3, 0.02),
        p(simit(0.105, 0.016, PI * 2, 19), 0xb6a370, -0.14, 1.0, -0.27, PI / 2, 0, 0),
        p(simit(0.105, 0.016, PI * 2, 19), 0xb6a370, 0.14, 1.0, -0.27, PI / 2, 0, 0),
        p(yKutu(0.2, 0.2, 0.05, 0.02), 0x89574a, -0.17, 0.98, 0.21),
        p(yKutu(0.2, 0.2, 0.05, 0.02), 0x89574a, 0.17, 0.98, 0.21)
      );
      parlakP.push(
        p(kure(18), 0xffae2b, 0, 0.82, 0.22, 0, 0, 0, 0.09, 0.09, 0.032),
        p(koni(8), 0x5be8ff, -0.14, 0.65, -0.27, PI, 0, 0, 0.075, 0.18, 0.075),
        p(koni(8), 0x5be8ff, 0.14, 0.65, -0.27, PI, 0, 0, 0.075, 0.18, 0.075)
      );
      // Kayan kırmızı tarayıcı göz ışığı (Cylon/Mecha efekti!)
      vizor = new THREE.Mesh(O.birlestir([p(kure(14), VZ, 0, 0, 0, 0, 0, 0, 0.065, 0.045, 0.03)]), mParlak);
      vizor.position.set(0, 1.37, 0.21); g.add(vizor);
    } else {
      // Teneke robot: göğüs cam paneli, çift parlayan göz, dönen altın kurma anahtarı
      parlakP.push(
        p(kure(14), VZ, -0.09, 1.37, 0.205, 0, 0, 0, 0.045),
        p(kure(14), VZ, 0.09, 1.37, 0.205, 0, 0, 0, 0.045)
      );
      g.add(new THREE.Mesh(O.birlestir([p(yKutu(0.32, 0.12, 0.02, 0.01), 0x7ce3ff, 0, 0.84, 0.225)]), mCam));
      anahtar = new THREE.Mesh(O.birlestir([
        p(sil(14), 0, 0, 0, -0.075, PI / 2, 0, 0, 0.024, 0.15, 0.024),
        p(simit(0.09, 0.024, PI * 2, 22), 0, -0.09, 0, -0.16),
        p(simit(0.09, 0.024, PI * 2, 22), 0, 0.09, 0, -0.16)
      ]), mMetal);
      anahtar.position.set(0, 0.86, -0.21); anahtar.castShadow = true; g.add(anahtar);
    }

    // Akordeon/boğumlu kollar ve dizlikli bacaklar
    kollar = [-1, 1].map(s_ => uzuv(s_ * (dev ? 0.37 : 0.33), 1.0, [
      p(kure(18), KY, 0, 0, 0, 0, 0, 0, dev ? 0.1 : 0.072),
      p(sil(18), KY, 0, -0.15, 0, 0, 0, 0, dev ? 0.075 : 0.055, 0.28, dev ? 0.075 : 0.055),
      ...[-0.08, -0.16, -0.24].map(yy => p(simit(dev ? 0.08 : 0.06, 0.016, PI * 2, 19), GV, 0, yy, 0, PI / 2, 0, 0)),
      dev
        ? p(yKutu(0.25, 0.23, 0.25, 0.05), 0x89574a, 0, -0.36, 0)
        : p(simit(0.082, 0.026, PI * 1.45, 22), 0x89574a, 0, -0.35, 0, 0, PI / 2, -0.8),
      ...(dev ? [-0.07, 0, 0.07].map(x => p(kure(12), 0x11141c, x, -0.4, 0.13, 0, 0, 0, 0.045)) : [p(kure(12), 0x9aa3b2, 0, -0.04, 0.07, 0, 0, 0, 0.02)])
    ], dev ? mTank : mTeneke));
    bacaklar = [-1, 1].map(s_ => uzuv(s_ * 0.145, 0.58, [
      p(sil(18), KY, 0, -0.19, 0, 0, 0, 0, dev ? 0.092 : 0.072, 0.36, dev ? 0.092 : 0.072),
      p(simit(dev ? 0.098 : 0.078, 0.018, PI * 2, 19), 0xb6a370, 0, -0.19, 0, PI / 2, 0, 0),
      p(yKutu(dev ? 0.23 : 0.17, 0.11, dev ? 0.32 : 0.26, 0.035), dev ? 0x89574a : GV, 0, -0.4, 0.04),
      p(kure(14), 0x9aa3b2, 0, -0.19, 0.08, 0, 0, 0, dev ? 0.07 : 0.055, dev ? 0.07 : 0.055, 0.03),      // diz cıvatası
      p(yKutu(dev ? 0.2 : 0.14, 0.03, dev ? 0.1 : 0.08, 0.01), KY, 0, -0.455, 0.19)      // ayak parmak kapağı
    ], dev ? mTank : mTeneke));
    kollar.forEach(k => { k.rotation.x = -0.9; });

    const govde = new THREE.Mesh(O.birlestir(l, true), dev ? mTank : mTeneke); govde.castShadow = true; g.add(govde);
    g.add(new THREE.Mesh(O.birlestir(parlakP), mParlak));

    let bar = null;      // can çubuğu (sadece dev)
    if (dev) {
      bar = new THREE.Group(); bar.position.y = 2.15;
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.11), new THREE.MeshBasicMaterial({ color: 0x222222, depthWrite: false }));
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.89, 0.075), new THREE.MeshBasicMaterial({ color: 0xff4756, depthWrite: false }));
      b.position.z = 0.001; a.renderOrder = 2; b.renderOrder = 3; bar.add(a, b); bar.dolu = b; g.add(bar);      // derinlik yazmadıkları için gökten sonra çizilir
    }
    return { g, govde, kollar, bacaklar, bar, anahtar, vizor };
  }

  function mermiGeo() {
    return O.birlestir([
      p(sil(20), 0xd9a13a, 0, 0, 0, PI / 2, 0, 0, 0.095, 0.34, 0.095),
      p(koni(12), 0xcbd3e0, 0, 0, 0.24, PI / 2, 0, 0, 0.095, 0.18, 0.095),
      p(simit(0.096, 0.015, PI * 2, 19), R.kirmizi, 0, 0, 0.12),
      p(sil(18), 0x6e4426, 0, 0, -0.19, PI / 2, 0, 0, 0.075, 0.06, 0.075)
    ]);
  }

  // ---------------------------------- OYUN ----------------------------------
  function tank() {
    let grup, tk, dusmanlar = [], mermiler = [], flamalar = [], radar = null, degirmen = null, uzakBalon = null;
    let can, skor, ezilen, sure, sayac, ilk, bitti, yukleT, hasarT, egzozT = 0;
    const S = { x: 0, z: 0, yon: 0, hiz: 0, donus: 0, adim: 0, iler: 0, geri: 0 };      // tank: konum, yön (rad, +z ileri), hız
    const G = { dir: 0, adim: 0, onc: null, tekOnc: null, tekV: 0, tekHazir: true, gor: false };      // kamera girdisi
    const tmp = new THREE.Vector3();
    const ileri = (a = S.yon) => [Math.sin(a), Math.cos(a)];

    const izAralik = 0.105 * OL, izKapasite = 4096;
    const izMatris = new THREE.Matrix4(), izKalan = [0, 0];
    let izler, izSira = 0;

    function izKur() {
      const geo = new THREE.PlaneGeometry(0.255 * OL, izAralik);
      geo.rotateX(-PI / 2);
      const doku = O.dokuYap(64, 32, c => {
        c.fillStyle = "rgba(69,52,31,.15)";
        c.fillRect(1, 0, 62, 32);
        c.strokeStyle = "rgba(65,48,30,.48)";
        c.lineWidth = 7;
        c.beginPath(); c.moveTo(2, 9); c.lineTo(31, 19); c.lineTo(62, 9); c.stroke();
      });
      izler = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({
        map: doku, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1
      }), izKapasite);
      izler.count = 0; izler.frustumCulled = false;
      izler.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      grup.add(izler);
    }

    function izBirak(x0, z0, yon0) {
      // Her paletin temas noktasının gerçek yol uzunluğunu ayrı ölç.
      for (let i = 0; i < 2; i++) {
        const yan = (i ? 1 : -1) * 0.48 * OL;
        const x = x0 + Math.cos(yon0) * yan, z = z0 - Math.sin(yon0) * yan;
        const dx = S.x + Math.cos(S.yon) * yan - x, dz = S.z - Math.sin(S.yon) * yan - z;
        const yol = Math.hypot(dx, dz);
        for (let adim = izAralik - izKalan[i]; adim <= yol; adim += izAralik) {
          const t = adim / yol;
          izMatris.makeRotationY(yon0 + (S.yon - yon0) * t).setPosition(x + dx * t, 0.014, z + dz * t);
          izler.setMatrixAt(izSira, izMatris);
          izSira = (izSira + 1) % izKapasite;
          izler.count = Math.min(izler.count + 1, izKapasite);
          izler.instanceMatrix.needsUpdate = true;
        }
        izKalan[i] = (izKalan[i] + yol) % izAralik;
      }
    }

    // ---------------- düşmanlar ----------------
    function dusmanAl(tur) {
      let e = dusmanlar.find(d => d.tur === tur && !d.aktif);
      if (!e) { const m = dusmanYap(tur); grup.add(m.g); e = { tur, ...m, aktif: false }; dusmanlar.push(e); }
      return e;
    }
    function dusmanGonder() {
      const zor = Math.min(1, sure * Z().rampa / 300), aktifSay = dusmanlar.filter(d => d.aktif && d.durum === "gel").length;
      if (aktifSay >= 4 + Math.round(zor * 8)) return;
      let tur = ilk < ILK_SIRA.length ? ILK_SIRA[ilk++] : null;
      if (!tur) { let r = Math.random(); for (const t in TUR) { r -= TUR[t].oran; if (r <= 0) { tur = t; break; } } tur = tur || "asker"; }
      // çoğunlukla tankın sağından ve solundan, bazen önünden; arena kenarından girer
      const yan = Math.random(), aci = S.yon + (yan < 0.4 ? PI / 2 : yan < 0.8 ? -PI / 2 : 0) + (Math.random() - 0.5) * 0.9;
      const e = dusmanAl(tur), TR_ = TUR[tur];
      Object.assign(e, { aktif: true, durum: "gel", can: TR_.can, x: Math.sin(aci) * (ARENA - 1), z: Math.cos(aci) * (ARENA - 1), t: Math.random() * 6, faz: Math.random() * 6, vurT: 0, ezT: 0, itX: 0, itZ: 0,
        hiz: TR_.hiz * Z().hiz * (0.85 + 0.35 * zor) * (0.85 + Math.random() * 0.3) });
      e.g.visible = true; e.g.scale.setScalar(TR_.ol); e.g.rotation.set(0, 0, 0); if (e.bar) { e.bar.dolu.scale.x = 1; e.bar.dolu.position.x = 0; }
    }
    const kapatD = e => { e.aktif = false; e.g.visible = false; };
    const skorYaz = () => { O.solYaz(String(skor)); O.sagYaz(kalp(can)); };
    // tankın yerel çerçevesinde nokta: (yan, ileri)
    function tankYerel(x, z) { const dx = x - S.x, dz = z - S.z, [fx, fz] = ileri(); return [dx * fz - dz * fx, dx * fx + dz * fz]; }
    const PARCA = { asker: [0x4e7f2b, 0x436f24, 0x5d9237], robot: [0xbcc6d4, 0x768296, 0xffcf3a, R.kirmizi], dev: [0x355496, 0x1f325e, R.kirmizi, R.sari] };
    function ezildi(e) {      // oyuncak ezilmesi: yassılaşır, plastik / teneke parçalar ve yıldızlar saçılır
      e.durum = "ez"; e.ezT = 0; ezilen++; skor += TUR[e.tur].puan; skorYaz();
      O.cal("oyuncakEz", 0.8, 0.9 + Math.random() * 0.25); O.sarsinti(0.06);
      FX.parcaAt(e.x, 0.6, e.z, 12, 4.2, PARCA[e.tur], 0.11); if (e.tur === "robot") O.cal("teneke", 0.7, 0.9 + Math.random() * 0.2); O.parAt(e.x, 1, e.z, 10, 0xffe066, 4, 0.1);
    }
    function oldu(e, buyuk) {
      e.durum = "uc"; e.ezT = 0; skor += TUR[e.tur].puan; ezilen++; skorYaz();
      const [fx, fz] = [e.x - S.x, e.z - S.z], n = Math.hypot(fx, fz) || 1; e.itX = fx / n * 9; e.itZ = fz / n * 9; e.vy = 8;
      FX.parcaAt(e.x, 1, e.z, buyuk ? 22 : 12, 5.2, PARCA[e.tur], buyuk ? 0.17 : 0.11);
      if (buyuk) O.durumYaz("💥 " + T("Dev yıkıldı!") + " +" + TUR.dev.puan);
    }
    function hasarAl(n, e) {
      if (hasarT > 0 || bitti) return;
      can -= n; hasarT = 1.1; O.flas(); O.sarsinti(0.35); O.cal("metalCarp", 0.85, 0.85); skorYaz();
      if (e) { const [fx, fz] = [S.x - e.x, S.z - e.z], d = Math.hypot(fx, fz) || 1; S.x += fx / d * (e.tur === "dev" ? 1.6 : 0.4); S.z += fz / d * (e.tur === "dev" ? 1.6 : 0.4); }
      if (can <= 0) { bitti = true; O.cal("kaybet"); FX.patla(S.x, 1.5, S.z, 2.2, [0x687052, 0x24222c, R.sari], true);
        setTimeout(() => { if (grup.visible) O.bitir(skor, { baslik: "Oyuncaklar tankı sardı!", satir: "🪖 " + ezilen }); }, 1300); }
    }
    function dusmanGuncelle(e, dt) {
      const TR_ = TUR[e.tur]; e.t += dt;
      if (e.durum === "gel") {
        const dx = S.x - e.x, dz = S.z - e.z, d = Math.hypot(dx, dz) || 1, [yan, onu] = tankYerel(e.x, e.z);
        const temas = Math.abs(yan) < TANK_EN + TR_.r && Math.abs(onu) < TANK_BOY + TR_.r;
        if (temas) {
          if (TR_.ezilir && Math.abs(S.hiz) > 0.6) { ezildi(e); return; }      // tank üstünden geçti
          e.vurT -= dt; if (e.vurT <= 0) { e.vurT = 1.2; hasarAl(TR_.hasar, e); }      // tanka yapışıp vuruyor
        } else {
          e.x += dx / d * e.hiz * dt; e.z += dz / d * e.hiz * dt;
          for (const o of dusmanlar) if (o !== e && o.aktif && o.durum === "gel") {      // birbirinin içine girmesinler
            const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), r = (TR_.r + TUR[o.tur].r) * 0.9;
            if (od < r && od > 1e-3) { e.x += ox / od * (r - od) * 0.5; e.z += oz / od * (r - od) * 0.5; }
          }
        }
        const s = Math.sin(e.t * (4 + e.hiz * 2) + e.faz);
        e.bacaklar[0].rotation.x = s * 0.52; e.bacaklar[1].rotation.x = -s * 0.52;
        e.kollar[0].rotation.x = -0.9 - s * 0.38; e.kollar[1].rotation.x = -0.9 + s * 0.38;
        if (e.anahtar) e.anahtar.rotation.z += dt * 7.5;
        if (e.vizor) e.vizor.position.x = Math.sin(e.t * 4.5 + e.faz) * 0.11;
        e.g.position.set(e.x, Math.abs(s) * 0.05 * TR_.ol, e.z);
        e.g.rotation.set(0, Math.atan2(dx, dz), s * 0.035);
      } else if (e.durum === "ez") {
        e.ezT += dt; e.g.scale.set(TR_.ol * (1 + e.ezT * 1.5), TR_.ol * Math.max(0.06, 1 - e.ezT * 6), TR_.ol * (1 + e.ezT * 1.5));
        if (e.ezT > 0.6) { FX.duman(e.x, 0.2, e.z, 0.5, 0.7, 0, 0.5, 0xb59a6a); kapatD(e); }
      } else if (e.durum === "uc") {      // top mermisiyle havaya uçar, dönerek düşer
        e.ezT += dt; e.vy -= 18 * dt; e.x += e.itX * dt; e.z += e.itZ * dt; const y = Math.max(0, e.g.position.y + e.vy * dt);
        e.g.position.set(e.x, y, e.z); e.g.rotation.x += dt * 9; e.g.rotation.z += dt * 6;
        if (e.ezT > 1.4 || (y <= 0 && e.ezT > 0.3)) { FX.duman(e.x, 0.3, e.z, 0.7, 0.8, 0, 0.5, 0xb59a6a); kapatD(e); }
      }
      if (e.bar) e.bar.lookAt(O.kamera.position);
    }

    // ---------------- tank topu ----------------
    function ates() {
      if (yukleT > 0 || bitti) return; yukleT = 1.0;
      const [fx, fz] = ileri(); tk.kule.updateMatrixWorld(true); tk.kule.localToWorld(tmp.set(0, 0.08, 1.22));
      let m = mermiler.find(q => !q.aktif); if (!m) m = mermiler[0];
      Object.assign(m, { aktif: true, x: tmp.x, y: tmp.y, z: tmp.z, vx: fx * 30, vz: fz * 30, vy: 0.6, t: 0 }); m.m.visible = true; m.m.rotation.set(0, S.yon, 0);
      FX.ates(tmp.x, tmp.y, tmp.z, 0.82, 0.2); FX.duman(tmp.x, tmp.y, tmp.z, 0.65, 0.9, 0, 0.5); FX.isik(tmp.x, tmp.y, tmp.z, 6);
      O.cal("tankAtes", 0.75, 0.95 + Math.random() * 0.1); O.sarsinti(0.18); S.geri = 0.28;
    }
    function mermiGuncelle(m, dt) {
      m.t += dt; m.vy -= 4 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.m.position.set(m.x, m.y, m.z);
      if (Math.random() < 0.6) FX.duman(m.x, m.y, m.z, 0.18, 0.45, 0, 0.75);
      let vurdu = null;
      for (const e of dusmanlar) if (e.aktif && e.durum === "gel" && Math.hypot(e.x - m.x, e.z - m.z) < TUR[e.tur].r + 0.35 && m.y < 2.2 * TUR[e.tur].ol) { vurdu = e; break; }
      if (vurdu || m.y < 0.15 || m.t > 1.6 || Math.hypot(m.x, m.z) > ARENA + 4) {
        m.aktif = false; m.m.visible = false;
        FX.patla(m.x, Math.max(0.4, m.y), m.z, 1.25, [0x8a8f9a, 0xb59a6a, R.turuncu], true, true); O.cal("patlama", 0.85, 0.9 + Math.random() * 0.2); O.sarsinti(0.15);
        for (const e of dusmanlar) {      // patlama alanı: küçükleri uçurur, deve yalnız tam isabet sayar
          if (!e.aktif || e.durum !== "gel") continue;
          const d = Math.hypot(e.x - m.x, e.z - m.z);
          if (e.tur === "dev") { if (e === vurdu) { e.can--; e.bar.dolu.scale.x = Math.max(0.001, e.can / TUR.dev.can); e.bar.dolu.position.x = -0.44 * (1 - e.can / TUR.dev.can); if (e.can <= 0) oldu(e, true); else { O.cal("metalCarp", 0.75, 0.8); const [fx, fz] = ileri(); e.x += fx * 1.2; e.z += fz * 1.2; } } }
          else if (d < 3.2) oldu(e, false);
        }
      }
    }

    // ---------------- giriş (kamera) ----------------
    // Direksiyon: iki bileğin eğimi (araba oyunu gibi). Yürüme: diz ve ayak bileklerinin (kalçaya göre) hareket hızı.
    // Ateş: burnun omuzlara göre her yöne hızlı hareketi (kafa çevirme / eğme).
    function girdiOku(H, dt) {
      G.dir = O.direksiyon(H) ?? 0; G.ag = O.ayakGaz(G.agD || (G.agD = {}), H, dt);      // ortak araç girişi
      // yürüme enerjisi: diz / ayak noktalarının kalçaya göre hızı (gövde kayması çıkarılır)
      const w = Math.max(H.tgovde || 0.25, 0.05), nok = [H.dizSol, H.dizSag, H.ayakSol, H.ayakSag], v = nok.map(h => h.g > 0.4 ? (h.y - H.kalcaY) / w : null);
      if (G.onc && dt > 0) {
        let top = 0, say = 0;
        for (let i = 0; i < 4; i++) if (v[i] !== null && G.onc[i] !== null) { top += Math.abs(v[i] - G.onc[i]) / Math.max(dt, 0.02); say++; }
        const e = say ? top / say : 0; G.adim += (e - G.adim) * (e > G.adim ? 0.35 : 0.12);
      }
      G.onc = v;
      // Tekme: bir ayak bileği hızla yukarı kalkıp diğer ayaktan belirgin yükselince top atar (sağ ya da sol ayak)
      if (H.ayakSol.g > 0.4 && H.ayakSag.g > 0.4) {
        const yL = (H.kalcaY - H.ayakSol.y) / w, yR = (H.kalcaY - H.ayakSag.y) / w;      // + : ayak yukarıda (kalçaya yakın)
        if (G.tekOnc) {
          const d = Math.max(dt, 0.02), vL = (yL - G.tekOnc[0]) / d, vR = (yR - G.tekOnc[1]) / d, fark = Math.abs(yL - yR), v = Math.max(vL, vR);
          G.tekV += (v - G.tekV) * 0.6;
          if (G.tekHazir && G.tekV > 2.0 / O.has() && fark > 0.28 / O.has()) { G.tekHazir = false; ates(); }
          if (!G.tekHazir && fark < 0.15) G.tekHazir = true;      // ayak yere inince tekrar hazır
        }
        G.tekOnc = [yL, yR];
      }
    }

    // ---------------- sahne ----------------
    function sahne_(dt) {
      const k = O.karakter(), zm = O.zaman();
      tk.g.position.set(S.x, Math.abs(S.hiz) > 0.3 ? Math.sin(zm * 24) * 0.018 : 0, S.z);
      tk.g.rotation.y = S.yon;
      S.geri = Math.max(0, (S.geri || 0) - dt); tk.kule.position.z = -0.06 - S.geri * 0.32;
      tk.bayrak.rotation.y = Math.sin(zm * 5 + S.hiz) * 0.35;

      tk.paletler.forEach(pl => pl.children.forEach((m, j) => { m.position.z = -0.62 + (((j * 0.105 + S.iler) % 1.365) + 1.365) % 1.365; }));
      for (const tm of tk.tekerler) tm.rotation.x += S.hiz * dt * 1.65;
      // Giderken arka egzozlardan duman + paletlerden kum tozu
      if (Math.abs(S.hiz) > 1.2) {
        egzozT -= dt;
        if (egzozT <= 0) {
          egzozT = 0.2;
          const [fx, fz] = ileri(), rx = -fz, rz = fx;
          FX.duman(S.x - fx * 1.9, 1.5, S.z - fz * 1.9, 0.26, 0.55, 0, 0.72);
          FX.duman(S.x - fx * 1.7 + rx * 1.2, 0.2, S.z - fz * 1.7 + rz * 1.2, 0.22 + Math.abs(S.hiz) * 0.055, 0.65, 0, 0.52, 0xa6977b);
          FX.duman(S.x - fx * 1.7 - rx * 1.2, 0.2, S.z - fz * 1.7 - rz * 1.2, 0.22 + Math.abs(S.hiz) * 0.055, 0.65, 0, 0.52, 0xa6977b);
        }
      }
      // Çevre animasyonları: kale flamaları, radar, yel değirmeni, uzak sıcak hava balonu
      for (let i = 0; i < flamalar.length; i++) flamalar[i].rotation.y = Math.sin(zm * 3.2 + i * 1.1) * 0.32;
      if (radar) radar.rotation.y += dt * 0.85;
      if (degirmen) degirmen.rotation.z -= dt * 0.9;
      if (uzakBalon) { uzakBalon.position.y = 19 + Math.sin(zm * 0.55) * 1.6; uzakBalon.rotation.y += dt * 0.18; }
      // oyuncak kapaktan çıkmış: kollar direksiyonu tutar gibi dönüşe göre, baş ileri bakar
      const Dd = O.D; O.durusSifir(Dd);
      Dd.lKolX = 1.1 - G.dir * 0.5; Dd.rKolX = 1.1 + G.dir * 0.5; Dd.lDirX = Dd.rDirX = 0.6; Dd.lKolZ = -0.15; Dd.rKolZ = 0.15; Dd.basY = -G.dir * 0.3; Dd.govdeY = -G.dir * 0.15;
      if (hasarT > 0) Dd.basX = Math.sin(zm * 30) * 0.2;
      O.durusUygula(k, Dd);
      FX.guncelle(dt);
      // kamera tankın arkasından, tank döndükçe birlikte döner (FPS gibi)
      const [fx, fz] = ileri();
      O.hPoz.set(S.x - fx * 7.5, 5.2, S.z - fz * 7.5); O.hBak.set(S.x + fx * 9, 1.6, S.z + fz * 9);
    }

    function araziKur() {
      const doku = O.dokuYap(1024, 1024, (c, w, h) => {      // toprak-kum arena: katmanlı ton, ışık-gölgeli çakıllar, çatlaklar, çim tutamları
        const g0 = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7); g0.addColorStop(0, "#ab9c80"); g0.addColorStop(1, "#8e816b"); c.fillStyle = g0; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "226,196,140" : "160,118,70"},${0.05 + Math.random() * 0.08})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 12 + Math.random() * 40, Math.random() * 3, 0, 7); c.fill(); }      // geniş ton lekeleri
        for (let i = 0; i < 38000; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "244,218,166" : "128,90,50"},${0.07 + Math.random() * 0.16})`; c.fillRect(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 1.5, 1.5 + Math.random() * 1.5); }      // kum taneleri
        for (let i = 0; i < 26; i++) { c.strokeStyle = "rgba(110,78,44,.28)"; c.lineWidth = 1.2; c.beginPath(); let x = Math.random() * w, y = Math.random() * h; c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (Math.random() - 0.5) * 30; y += (Math.random() - 0.5) * 30; c.lineTo(x, y); } c.stroke(); }      // ince çatlaklar
        for (let i = 0; i < 260; i++) {      // çakıllar: gölge + taş + parlak üst
          const x = Math.random() * w, y = Math.random() * h, r = 2 + Math.random() * 4.5, t = 120 + Math.random() * 60;
          c.fillStyle = "rgba(70,50,30,.35)"; c.beginPath(); c.ellipse(x + 1.5, y + 1.5, r, r * 0.75, 0, 0, 7); c.fill();
          c.fillStyle = `rgb(${t},${t * 0.86 | 0},${t * 0.7 | 0})`; c.beginPath(); c.ellipse(x, y, r, r * 0.75, 0, 0, 7); c.fill();
          c.fillStyle = "rgba(255,240,210,.45)"; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.28, 0, 0, 7); c.fill();
        }
        for (let i = 0; i < 90; i++) {      // çim tutamları: koyu taban + tek tek yaprak çizgileri
          const x = Math.random() * w, y = Math.random() * h, n = 6 + (Math.random() * 8 | 0);
          c.fillStyle = "rgba(80,130,58,.35)"; c.beginPath(); c.ellipse(x, y, 10, 6, 0, 0, 7); c.fill();
          for (let j = 0; j < n; j++) { const a = -PI / 2 + (Math.random() - 0.5) * 1.6, l = 6 + Math.random() * 10; c.strokeStyle = Math.random() > 0.5 ? "rgba(98,168,70,.85)" : "rgba(132,196,90,.85)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + (Math.random() - 0.5) * 8, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
        }
      }, 20, 20);
      const zemin = new THREE.Mesh(new THREE.PlaneGeometry(360, 360),
        new THREE.MeshStandardMaterial({ map: doku, roughness: 0.95, envMapIntensity: 0.2 }));
      zemin.rotation.x = -PI / 2;
      zemin.receiveShadow = true;
      grup.add(zemin);

    }

    function sahneKur() {
      grup = grupYap(); araziKur(); izKur(); FX.kur(grup, { duman: 85, parca: 130, ates: 20 });
      tk = tankYap(); tk.g.traverse(m => { if (m.isMesh) m.castShadow = true; }); grup.add(tk.g);
      const mg = mermiGeo();
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(mg, mBoya); m.visible = false; grup.add(m); mermiler.push({ m, aktif: false }); }

      // DİORAMA SEVİYESİNDE OYUNCAK SAVAŞ ARENASI VE ÇEVRE
      const l = [], parlakL = [], kaba = [], RENK = [0x995e48, 0xbda16d, 0x647982, 0x758064, 0xab815f, 0x777875];

      // Döküm beton çevre bariyerleri: geniş ayak, dar kapak ve gömme derzler.
      const beton = [0x9c998b, 0xaba596, 0x96978b, 0xa5a395];
      for (let i = 0; i < 72; i++) {
        const a = i / 72 * PI * 2, x = Math.sin(a) * (ARENA + 1.05), z = Math.cos(a) * (ARENA + 1.05);
        l.push(
          p(yKutu(2.64, 0.34, 0.9, 0.055), 0x77786e, x, 0.17, z, 0, a, 0),
          p(yKutu(2.61, 1.04, 0.52, 0.055), beton[i % 4], x, 0.79, z, 0, a, 0),
          p(yKutu(2.64, 0.09, 0.56, 0.02), 0xbcb7a6, x, 1.32, z, 0, a, 0)
        );
      }

      // 3) 6 detaylı oyuncak kale kulesi (balkonlu, ışıklı pencereli, dalgalanan flamalı) + 6 kafesli projektör kulesi
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * PI * 2 + 0.26, x = Math.sin(a) * (ARENA + 3.6), z = Math.cos(a) * (ARENA + 3.6);
        l.push(
          p(sil(18), 0x8b92a3, x, 0.38, z, 0, 0, 0, 1.56, 0.76, 1.56),
          p(sil(18), 0xc4cad6, x, 2.7, z, 0, 0, 0, 1.32, 4.9, 1.32),
          p(sil(18), 0x8b92a3, x, 5.15, z, 0, 0, 0, 1.55, 0.28, 1.55),
          p(sil(24), 0x556367, x, 5.78, z, 0, 0, 0, 1.39, 0.93, 1.39),
          p(sil(24), 0x85847b, x, 6.32, z, 0, 0, 0, 1.57, 0.18, 1.57),
          p(yKutu(0.46, 0.66, 0.16, 0.08), 0x4b5563, x - Math.sin(a) * 1.28, 3.25, z - Math.cos(a) * 1.28, 0, a, 0),
          p(sil(8), 0x4b5563, x, 7.35, z, 0, 0, 0, 0.055, 1.4, 0.055),
          p(kure(8), R.sari, x, 8.05, z, 0, 0, 0, 0.12)
        );
        parlakL.push(p(yKutu(0.32, 0.5, 0.08, 0.05), 0xffe485, x - Math.sin(a) * 1.33, 3.25, z - Math.cos(a) * 1.33, 0, a, 0));
        const fl = new THREE.Mesh(O.birlestir([p(koni(3), RENK[(i + 3) % 6], 0.48, 0, 0, 0, 0, -PI / 2, 0.26, 0.96, 0.04)]), mPlastik);
        fl.position.set(x, 7.75, z); grup.add(fl); flamalar.push(fl);

        // Stadyum projektör direği (çift ayak + 3'lü parlayan lamba)
        const pa = a + 0.52, px = Math.sin(pa) * (ARENA + 2.35), pz = Math.cos(pa) * (ARENA + 2.35);
        l.push(
          p(sil(10), 0x6b7280, px, 0.25, pz, 0, 0, 0, 0.36, 0.5, 0.36),
          p(sil(8), 0x9aa0ab, px + Math.cos(pa) * 0.14, 4.4, pz - Math.sin(pa) * 0.14, 0, 0, 0, 0.08, 8.4, 0.08),
          p(sil(8), 0x9aa0ab, px - Math.cos(pa) * 0.14, 4.4, pz + Math.sin(pa) * 0.14, 0, 0, 0, 0.08, 8.4, 0.08),
          p(yKutu(1.75, 0.65, 0.44, 0.08), 0x3b404d, px, 8.65, pz, 0, pa, 0)
        );
        for (const ox of [-0.52, 0, 0.52]) {
          parlakL.push(p(yKutu(0.42, 0.42, 0.1, 0.04), 0xfff6c2, px - Math.sin(pa) * 0.21 + Math.cos(pa) * ox, 8.65, pz - Math.cos(pa) * 0.21 - Math.sin(pa) * ox, 0, pa, 0));
        }
      }

      // 4) Arena kenarı aksesuarları: kum torbası siperleri, yıldızlı mühimmat sandıkları, variller, çizgili bariyerler
      const sandik = (x, z, s, ry) => O.cevre.kasaL(l, x, z, s, ry);
      const varil = (x, z, renk) => O.cevre.varilL(l, x, z, renk);
      const kumTorba = (x, z, ry) => {
        for (let r = 0; r < 2; r++) for (let k = -1; k <= 1; k++) {
          const dx = Math.cos(ry) * (k * 0.52 + (r ? 0.2 : 0)), dz = -Math.sin(ry) * (k * 0.52 + (r ? 0.2 : 0));
          l.push(p(kure(10), r ? 0xd9c296 : 0xc7ad7f, x + dx, 0.18 + r * 0.28, z + dz, 0, ry, 0, 0.34, 0.18, 0.22));
        }
      };
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * PI * 2 + 0.14, r = ARENA - 1.5;
        if (i % 3 === 0) {
          kumTorba(Math.sin(a) * r, Math.cos(a) * r, a);
          varil(Math.sin(a + 0.08) * (r + 0.3), Math.cos(a + 0.08) * (r + 0.3), [R.kirmizi, R.mavi, R.sari][i % 3]);
        } else if (i % 3 === 1) {
          sandik(Math.sin(a) * r, Math.cos(a) * r, 0.9, a + 0.3);
          sandik(Math.sin(a + 0.06) * (r - 0.1), Math.cos(a + 0.06) * (r - 0.1), 0.65, a - 0.2);
        } else {
          const bx = Math.sin(a) * r, bz = Math.cos(a) * r;
          l.push(
            p(yKutu(1.9, 0.24, 0.14, 0.03), R.kirmizi, bx, 0.65, bz, 0, a, 0),
            p(yKutu(0.45, 0.25, 0.16, 0.02), R.beyaz, bx, 0.65, bz, 0, a, 0),
            p(sil(8), 0x4b5563, bx + Math.cos(a) * 0.72, 0.38, bz - Math.sin(a) * 0.72, 0, 0, 0, 0.06, 0.76, 0.06),
            p(sil(8), 0x4b5563, bx - Math.cos(a) * 0.72, 0.38, bz + Math.sin(a) * 0.72, 0, 0, 0, 0.06, 0.76, 0.06)
          );
        }
      }

      // 5) Arena dışında askeri komuta çadırları, ahşap gözetleme kulesi, park halinde oyuncak askeri kamyonlar ve dönen radar
      for (let i = 0; i < 4; i++) {
        const a = i * PI / 2 + 0.65, cx = Math.sin(a) * (ARENA + 7.5), cz = Math.cos(a) * (ARENA + 7.5);
        l.push(
          p(yKutu(4.4, 1.85, 3.3, 0.1), 0x5c7d42, cx, 0.92, cz, 0, a, 0),
          p(koni(4), 0x486631, cx, 2.6, cz, 0, a + PI / 4, 0, 3.55, 1.75, 2.9),
          p(yKutu(1.15, 1.4, 0.12, 0.06), 0x262922, cx - Math.sin(a) * 1.62, 0.7, cz - Math.cos(a) * 1.62, 0, a, 0),
          p(yKutu(0.55, 0.55, 0.08, 0.02), R.beyaz, cx, 2.45, cz, 0, a, 0)
        );
      }
      // Park halinde 2 oyuncak askeri kamyon (brandalı, tekerlekli, farlı)
      for (const a of [1.75, 4.85]) {
        const kx = Math.sin(a) * (ARENA + 7.8), kz = Math.cos(a) * (ARENA + 7.8), ka = a + PI / 2;
        const cs = Math.cos(ka), sn = Math.sin(ka);
        const kpt = (lx, ly, lz) => [kx + lx * cs + lz * sn, ly, kz - lx * sn + lz * cs];
        l.push(
          p(yKutu(1.9, 1.0, 4.2, 0.12), 0x4e7f2b, ...kpt(0, 0.95, 0), 0, ka, 0),
          p(yKutu(1.85, 1.15, 1.4, 0.14), 0x436f24, ...kpt(0, 1.65, 1.15), 0, ka, 0),
          p(yKutu(1.95, 1.5, 2.5, 0.25), 0xd4be92, ...kpt(0, 1.85, -0.75), 0, ka, 0)
        );
        for (const sx of [-0.95, 0.95]) for (const sz of [-1.25, 1.25]) {
          l.push(p(sil(12), 0x22202a, ...kpt(sx, 0.45, sz), 0, ka, PI / 2, 0.45, 0.34, 0.45));
        }
        parlakL.push(
          p(kure(8), 0xfff5b8, ...kpt(-0.6, 1.05, 2.12), 0, 0, 0, 0.14),
          p(kure(8), 0xfff5b8, ...kpt(0.6, 1.05, 2.12), 0, 0, 0, 0.14)
        );
      }
      // Ahşap gözetleme kulesi
      const gx = Math.sin(3.3) * (ARENA + 7.2), gz = Math.cos(3.3) * (ARENA + 7.2);
      for (const sx of [-0.95, 0.95]) for (const sz of [-0.95, 0.95]) {
        l.push(p(sil(8), 0x855226, gx + sx, 2.4, gz + sz, 0, 0, 0, 0.12, 4.8, 0.12));
      }
      l.push(
        p(yKutu(2.4, 0.22, 2.4, 0.04), 0xb87e42, gx, 4.8, gz),
        p(yKutu(2.4, 0.16, 0.12, 0.03), 0x855226, gx, 5.5, gz + 1.1),
        p(yKutu(2.4, 0.16, 0.12, 0.03), 0x855226, gx, 5.5, gz - 1.1),
        p(koni(4), 0x486631, gx, 6.7, gz, 0, PI / 4, 0, 2.1, 1.1, 2.1)
      );
      // Dönen radar kulesi
      const rX = Math.sin(0.95) * (ARENA + 6.5), rZ = Math.cos(0.95) * (ARENA + 6.5);
      l.push(p(sil(12), 0x6b7280, rX, 1.5, rZ, 0, 0, 0, 0.55, 3.0, 0.55));
      radar = new THREE.Mesh(O.birlestir([
        p(kure(14), 0xdce4f0, 0, 0.25, 0.2, -0.35, 0, 0, 1.3, 1.3, 0.28),
        p(sil(8), R.kirmizi, 0, 0.25, 0.55, PI / 2 - 0.35, 0, 0, 0.06, 0.65, 0.06),
        p(kure(8), R.sari, 0, 0.45, 0.85, 0, 0, 0, 0.14)
      ]), mCelik);
      radar.position.set(rX, 3.25, rZ); radar.castShadow = true; grup.add(radar);

      // 6) Dış dünya: ışıklı pencereli oyuncak şehir + dönen yel değirmeni + ağaç/kaya kuşağı + uzak sıcak hava balonu
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * PI * 2 + (i % 2) * 0.08, r = ARENA + 14 + (i % 3) * 8, w = 3.2 + (i % 3) * 1.2, h = 3.4 + (i % 4) * 1.6, d = 3.0 + (i % 2) * 1.0;
        const hx = Math.sin(a) * r, hz = Math.cos(a) * r;
        O.cevre.evL(kaba, hx, hz, w, h, d, [0xd1c8b4, 0xbab6a5, 0xb5bbba, 0xc4b5a0][i % 4], RENK[i % 6], a + PI);
      }
      // Dönen yel değirmeni (uzak tepede)
      const dx = Math.sin(2.55) * (ARENA + 18), dz = Math.cos(2.55) * (ARENA + 18);
      kaba.push(p(sil(14), 0xfff0d2, dx, 4.2, dz, 0, 0, 0, 1.8, 8.4, 1.8), p(koni(14), R.kirmizi, dx, 9.6, dz, 0, 0, 0, 2.1, 2.6, 2.1));
      degirmen = new THREE.Mesh(O.birlestir([
        p(kure(10), 0x855226, 0, 0, 0, 0, 0, 0, 0.45),
        ...[0, 1, 2, 3].map(i => p(yKutu(0.75, 4.4, 0.14, 0.04), R.beyaz, Math.sin(i * PI / 2) * 2.2, Math.cos(i * PI / 2) * 2.2, 0, 0, 0, -i * PI / 2))
      ]), mPlastik);
      degirmen.position.set(dx - Math.sin(2.55) * 1.9, 7.6, dz - Math.cos(2.55) * 1.9);
      degirmen.rotation.y = 2.55; grup.add(degirmen);

      // Uzakta süzülen renkli oyuncak sıcak hava balonu
      uzakBalon = new THREE.Mesh(O.birlestir([
        p(kure(16), R.kirmizi, 0, 1.8, 0, 0, 0, 0, 2.2, 2.5, 2.2),
        p(simit(2.22, 0.16, PI * 2, 20), R.sari, 0, 1.8, 0, PI / 2, 0, 0),
        p(simit(2.22, 0.14, PI * 2, 20), R.mavi, 0, 2.6, 0, PI / 2, 0, 0),
        p(yKutu(1.1, 0.9, 1.1, 0.12), 0xa8743c, 0, -1.6, 0)
      ]), mPlastik);
      uzakBalon.position.set(-26, 19, 44); grup.add(uzakBalon);

      const koru = [];
      for (let i = 0; i < 32; i++) {
        const a = i * 2.39996, r = ARENA + 12 + (i % 5) * 3.8;
        const x = Math.sin(a) * r, z = Math.cos(a) * r;
        O.cevre.yaprakAgacParca(koru, x, z, 1 + (i % 4) * 0.22);
        if (i % 4 === 0) O.cevre.kayaL(koru, x + 2.3, z, 1.2);
      }
      grup.add(ag(koru, true, O.cevre.dogal));
      // Flamalar ve yol kenarı bitki örtüsü.
      for (let i = 0; i < 6; i++) {
        const a0 = i / 6 * PI * 2 + 0.26 + 0.085, a1 = (i + 1) / 6 * PI * 2 + 0.26 - 0.085;
        for (let k = 0; k < 10; k++) {
          const t = (k + 0.5) / 10, a = a0 + (a1 - a0) * t, rr = ARENA + 3.6, y = 6.7 - Math.sin(t * PI) * 1.4;
          l.push(p(koni(3), RENK[(i * 3 + k) % 6], Math.sin(a) * rr, y, Math.cos(a) * rr, PI, a, 0, 0.3, 0.6, 0.3));
        }
      }
      // Dış servis yolunda istiflenmiş kasalar ve yakıt bidonları.
      for (let i = 0; i < 8; i++) {
        const a = i * PI / 4 + 0.3, r = ARENA + 8.6;
        const x = Math.sin(a) * r, z = Math.cos(a) * r;
        sandik(x, z, 1.15, a);
        varil(x + 1.4, z, RENK[i % 6]);
      }
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * PI * 2, rr = 8 + Math.random() * (ARENA - 11), tx = Math.sin(a) * rr, tz = Math.cos(a) * rr, s = 0.35 + Math.random() * 0.3;
        for (let k = 0; k < 3; k++) kaba.push(p(koni(4), [0x5caa55, 0x6ebd62, 0x4f9a48][k], tx + (k - 1) * 0.1 * s, 0.17 * s, tz + (k % 2) * 0.08 * s, 0, k, (k - 1) * 0.22, 0.05 * s, 0.34 * s, 0.05 * s));
        if (i % 4 === 0) kaba.push(p(kure(6), [0xffd24a, 0xff6f91, 0xffffff][i % 3], tx, 0.36 * s, tz, 0, 0, 0, 0.05 * s));
      }

      grup.add(ag(l), ag(kaba, false), new THREE.Mesh(O.birlestir(parlakL), mParlak));
    }

    return {
      id: "tank", ad: "Tank Savaşı", elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "Tank kendi gider, direksiyonu çevirerek yön ver. Tekme at: top atar! Askerleri ve robotları ez, dev robota ateş et",
      ogretici: [
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: Pz("direL"), b: Pz("direR"), efekt: "🎡↪️", sonuc: "Tank sağa sola döner" },
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: Pz("onde", { al: -0.08, ar: -0.08 }), b: Pz("onde", { al: -0.08, ar: 0.42 }), efekt: "🚜➡️", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: Pz("onde", { al: -0.08, ar: -0.08 }), b: Pz("onde", { al: 0.42, ar: -0.08 }), efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Tekme at", a: { yan: true, kol: 0.3 }, b: { yan: true, kol: -0.4, bacak: 1.4, egim: -0.15 }, efekt: "🦵💥", sonuc: "Tank topu atar" },
        { tr: "Askerleri ve robotları ez, dev robota top at", a: Pz("onde"), b: Pz("onde"), efekt: "🪖🤖🚜💣", sonuc: "Tanka yapışan düşman can götürür" }
      ],
      kur() { sahneKur(); },
      ac() {
        grup.visible = true; FX.sifirla();
        izSira = 0; izler.count = 0; izKalan.fill(0);
        O.zeminGoster(false);
        const k = O.karakter(); O.karakterTak(k, tk.kule, 0, -0.22, -0.04, 0.42, PI);      // kapaktan belinden yukarısı çıkar
        dusmanlar.forEach(kapatD); mermiler.forEach(m => { m.aktif = false; m.m.visible = false; });
        Object.assign(S, { x: 0, z: -6, yon: 0, hiz: 0, donus: 0, iler: 0, geri: 0 }); Object.assign(G, { dir: 0, adim: 0, onc: null, tekOnc: null, tekV: 0, tekHazir: true });
        can = Z().kolay ? 8 : 6; skor = 0; ezilen = 0; sure = 0; sayac = 2; ilk = 0; bitti = false; yukleT = 0; hasarT = 0; egzozT = 0;
        skorYaz(); O.fov(62); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); O.sesDongu("tankPalet", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt; yukleT -= dt; hasarT -= dt;
        let dir = G.dir, gaz = 0.55 * (G.ag ?? 0);      // bacak açma: sağ ayak sağa = ileri, sol ayak sola = geri, bitişik = durur
        if (O.kameraKontrol() && !bitti) O.ayakUyari(!!(G.agD && G.agD.yok));
        if (!O.kameraKontrol()) { dir = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); gaz = O.tus.ArrowDown ? 0.2 : 0.55; if (O.isaretci.basili) dir = sinirla((O.isaretci.x - 0.5) * 3, -1, 1); }
        if (bitti) { dir = 0; gaz = 0; }
        const x0 = S.x, z0 = S.z, yon0 = S.yon;
        S.donus += (dir * 1.5 - S.donus) * us(dt, 6); S.yon -= S.donus * dt;      // direksiyon sağa → tank sağa döner
        S.hiz += (gaz * 7.5 - S.hiz) * us(dt, 3);
        const [fx, fz] = ileri(); S.x += fx * S.hiz * dt; S.z += fz * S.hiz * dt; S.iler += S.hiz * dt / OL;
        const r = Math.hypot(S.x, S.z), sinir = ARENA - TANK_BOY - 1.5; if (r > sinir) { S.x *= sinir / r; S.z *= sinir / r; S.hiz *= 0.5; }
        izBirak(x0, z0, yon0);
        O.sesDongu("arabaMotor", 0.2, 0.55 + Math.abs(S.hiz) * 0.06);
        O.sesDongu("tankPalet", Math.abs(S.hiz) > 0.35 ? 0.22 : 0, 0.8 + Math.abs(S.hiz) * 0.05);
        if (!bitti) { sayac -= dt; if (sayac <= 0) { dusmanGonder(); const zor = Math.min(1, sure * Z().rampa / 300); sayac = (2.6 - 1.5 * zor) / Z().yogun; } }
        for (const e of dusmanlar) if (e.aktif) dusmanGuncelle(e, dt);
        for (const m of mermiler) if (m.aktif) mermiGuncelle(m, dt);
        sahne_(dt);
        return 0;
      },
      tus(k) { if (k === " ") ates(); },
      dokun() { if (!O.kameraKontrol()) ates(); },
      poz(P, dt) { girdiOku(P, dt || 0.033); },
      onizle() {
        this.ac(); S.yon = 0.3; G.dir = 0.4;
        for (const [tur, x, z] of [["asker", -4, 4], ["robot", 5, 6], ["dev", 1, 12], ["asker", -7, 9], ["asker", 7, 1], ["robot", -2, 8]]) {
          const e = dusmanAl(tur); Object.assign(e, { aktif: true, durum: "gel", can: TUR[tur].can, x, z: z - 6, t: Math.random() * 3, faz: 0, vurT: 1, hiz: 0 }); e.g.visible = true; e.g.scale.setScalar(TUR[tur].ol);
          dusmanGuncelle(e, 0.016);
        }
        yukleT = 0; ates(); for (const m of mermiler) if (m.aktif) { m.x += m.vx * 0.15; m.z += m.vz * 0.15; m.m.position.set(m.x, m.y, m.z); }
        for (let i = 0; i < 20; i++) sahne_(0.05);
      }
    };
  }
  return [tank()];
}
