// Leblebi — kapak görselindeki gokart süren sevimli sarışın erkek çocuk: hacimli yana taranmış altın sarısı saç,
// mavi gözlerini çevreleyen büyük yuvarlak lacivert gözlük (parıltılı camlı), beyaz gömlek yakalı zümrüt yeşili kazak,
// bej pantolon ve kahverengi spor ayakkabı.
const PI = Math.PI;

function arasi(a, b) {
  const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...v);
  const vx = v[0] / L, vy = v[1] / L, vz = v[2] / L;
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(vz, vy), 0, Math.asin(-vx), L];
}

export default {
  id: "mert", ad: "Leblebi", cinsiyet: "erkek",
  ust: "kazak", alt: "pantolon",
  renk: {
    ten: 0xfadbc2, tenGolge: 0xeab594, yanak: 0xff9f9a, dudak: 0xc95249,
    goz: 0x2c7be0, kirpik: 0x45301c, kas: 0xb58638,
    sac: 0xebc35a, sacAcik: 0xf9de84, sacKoyu: 0xc79a38,
    ust: 0x2f9450, ust2: 0x23783e, yaka: 0xffffff,
    alt: 0xcdb88a, kemer: 0x7a5636,
    corap: 0xeae4d8, ayakkabi: 0x7b4a2b, taban: 0xf5ecd9, bagcik: 0xefe0c2
  },
  sac(B) {
    const { p, kure, kapsul, R, bas } = B;
    const KY = 0.085, KZ = 0.032, SX = 0.316, SY = 0.282, SZ = 0.296;
    const s = [
      p(kure(24), R.sac, 0, KY, KZ, 0, 0, 0, SX, SY, SZ),
      p(kure(20), R.sac, 0.045, 0.235, -0.01, -0.1, 0, -0.22, 0.255, 0.155, 0.265),
      p(kure(18), R.sacAcik, -0.175, 0.205, 0.01, 0, 0, 0.52, 0.135, 0.105, 0.255)
    ];

    // Kapaktaki gibi kabarık, yana taranmış yumuşak sarışın ön ve tepe tutamları
    const tutamlar = [
      [-0.14, 0.235, -0.205, 0.068, 0.125, 0.45],
      [-0.06, 0.265, -0.215, 0.078, 0.145, 0.15],
      [0.03, 0.275, -0.212, 0.082, 0.150, -0.18],
      [0.12, 0.258, -0.195, 0.076, 0.140, -0.45],
      [0.195, 0.222, -0.160, 0.065, 0.120, -0.75],
      [-0.03, 0.325, -0.06, 0.085, 0.14, -0.25],
      [0.08, 0.320, -0.05, 0.085, 0.14, -0.45]
    ];
    tutamlar.forEach(([x, y, z, w, l, rz], k) => {
      s.push(p(B.tutam, k % 2 ? R.sacAcik : R.sac, x, y, z, -0.45, 0, rz, w, l, 0.062));
    });

    for (const k of [-1, 1]) {
      s.push(
        p(kure(10), R.sacKoyu, k * 0.276, 0.065, -0.075, 0, 0, k * 0.15, 0.034, 0.068, 0.044),
        p(B.tutam, R.sac, k * 0.255, 0.185, -0.07, -0.2, 0, -k * 0.85, 0.050, 0.095, 0.042)
      );
    }
    for (let k = -1; k <= 1; k++) s.push(p(kure(10), R.sacKoyu, k * 0.08, -0.15 + Math.abs(k) * 0.015, 0.18 - Math.abs(k) * 0.02, 0.6, 0, 0, 0.058, 0.045, 0.032));
    B.ag(s, bas);
  },
  ekle(B) {
    const { p, kure, kapsul, simit, koni, R, bas, govde } = B;
    // Kapaktaki gibi büyük, net yuvarlak lacivert gözlük çerçevesi + hafif cam parıltısı
    const C = 0x1e2d6b, z = -0.312;
    const g = [];
    for (const k of [-1, 1]) {
      const x = k * 0.109;
      g.push(p(simit(0.088, 0.0125, PI * 2, 26), C, x, -0.014, z));
      g.push(p(kapsul(0.006, 0.034), 0xffffff, x + k * 0.040, 0.032, z - 0.005, 0, 0, -k * 0.68));
      const [mx, my, mz, rx, ry, rz, L] = arasi([k * 0.196, -0.002, z + 0.012], [k * 0.302, 0.022, -0.025]);
      g.push(
        p(kure(8), C, k * 0.197, -0.002, z + 0.006, 0, 0, 0, 0.015),
        p(kapsul(0.0085, L), C, mx, my, mz, rx, ry, rz),
        p(kure(8), C, k * 0.304, 0.010, -0.008, 0, 0, 0, 0.012, 0.028, 0.025)
      );
    }
    g.push(p(simit(0.025, 0.0105, PI, 14), C, 0, -0.006, z + 0.002));
    B.ag(g, bas, B.M.goz);

    // Beyaz gömlek yakası + koyu yeşil örgü kazak yakası
    const y = [p(simit(0.114, 0.026, PI * 2, 22), R.ust2, 0, 0.52, 0.005, PI / 2, 0, 0, 1, 0.95, 1)];
    for (const k of [-1, 1]) y.push(p(koni(12), 0xffffff, k * 0.056, 0.516, -0.162, PI / 4, 0, PI - k * 0.58, 0.056, 0.095, 0.016));
    B.ag(y, govde);
  }
};
