// Haylaz — kapak görselindeki enerjik, hafif çekik koyu gözlü, yukarı-yana savrulmuş uzun sivri siyah saçlı erkek çocuk.
// Beyaz iç yaka ve beyaz bağcıklı kırmızı kapüşonlu sweatshirt, koyu lacivert kot pantolon, siyah-beyaz spor ayakkabı.
export default {
  id: "can", ad: "Haylaz", cinsiyet: "erkek",
  ust: "kapusonlu", alt: "pantolon",
  renk: {
    ten: 0xf7d3b6, tenGolge: 0xe4ad8a, yanak: 0xff9b8a, dudak: 0xc2463e,
    goz: 0x2e1b10, kirpik: 0x16110e, kas: 0x171311,
    sac: 0x18161a, sacAcik: 0x312e36, sacKoyu: 0x0c0b0e,
    ust: 0xdc2e2b, ust2: 0xb82220, yaka: 0xffffff, kemer: 0xb82220,
    alt: 0x294373, corap: 0xffffff, ayakkabi: 0x1e2026, taban: 0xffffff, bagcik: 0xffffff
  },

  sac(B) {
    const { p, kure, lathe, R, bas } = B;
    const sx = 0.312, sy = 0.292, sz = 0.302, cy = 0.075, cz = 0.032;
    const ust = (x, z) => cy + sy * Math.sqrt(Math.max(0, 1 - (x / sx) ** 2 - ((z - cz) / sz) ** 2));
    // Kökten uca yumuşakça yana kıvrılan, üst üste binen saç tutamları.
    const sivri = lathe([[0,-0.38],[0.8,-0.3],[1,-0.1],[0.95,0.1],[0.76,0.31],[0.46,0.51],[0.16,0.68],[0,0.75]], 16);
    const pos = sivri.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = pos.getY(i) + 0.38;
      pos.setX(i, pos.getX(i) - 0.94 * t * t);
    }
    sivri.computeVertexNormals();
    const s = [
      p(B.yarimKure(24), R.sac, 0, cy, cz, 0.32, 0, 0, sx, sy, sz),
      p(kure(18), R.sac, 0, 0.265, -0.01, -0.15, 0, 0, 0.23, 0.095, 0.22),
      p(kure(18), R.sacKoyu, 0, -0.02, 0.115, 0.35, 0, 0, 0.258, 0.168, 0.205)
    ];

    // Kapak görselindeki gibi belirgin sivri uçlu, yukarı ve yana savrulan enerjik siyah diken saçlar
    const tut = [
      [-0.15, -0.16, 0.22, -0.48, 0.26], [-0.05, -0.18, 0.26, -0.52, -0.16], [0.05, -0.18, 0.27, -0.50, -0.32], [0.15, -0.15, 0.22, -0.44, -0.52],
      [-0.20, -0.06, 0.20, -0.22, 0.55], [-0.08, -0.08, 0.27, -0.24, 0.08], [0.03, -0.08, 0.28, -0.26, -0.28], [0.14, -0.07, 0.24, -0.20, -0.55], [0.22, -0.03, 0.18, -0.15, -0.78],
      [-0.14, 0.04, 0.19, 0.05, 0.45], [-0.02, 0.02, 0.23, 0.02, -0.10], [0.09, 0.03, 0.21, 0.04, -0.36], [0.18, 0.05, 0.17, 0.08, -0.62],
      [-0.09, 0.14, 0.16, 0.36, 0.30], [0.05, 0.14, 0.16, 0.38, -0.20], [0.16, 0.14, 0.15, 0.38, -0.50]
    ];
    tut.forEach(([x, z, h, rx, rz], i) => {
      const y = ust(x, z) - 0.02;
      s.push(p(sivri, i % 3 === 1 ? R.sacAcik : R.sac, x, y + h * 0.08, z, rx, 0, rz * 0.54, 0.102, h * 0.71, 0.093));
    });

    // Alnın üstünde hafif yana savrulan kısa sivri ön uçlar
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.056, y = 0.178 - Math.abs(i) * 0.005;
      const z = cz - sz * Math.sqrt(Math.max(0, 1 - (x / sx) ** 2 - ((y - cy) / sy) ** 2)) - 0.008;
      s.push(p(sivri, i % 2 ? R.sacAcik : R.sac, x, y + 0.032, z, -0.30, 0, 0.32 - i * 0.06, 0.073, 0.16, 0.053));
    }

    for (const k of [-1, 1]) {
      s.push(
        p(kure(12), R.sacKoyu, k * 0.286, 0.075, -0.055, 0, k * 0.3, 0, 0.032, 0.068, 0.038),
        p(sivri, R.sac, k * 0.255, 0.20, -0.055, -0.22, 0, -k * 0.92, 0.062, 0.135, 0.048),
        p(sivri, R.sacAcik, k * 0.245, 0.21, 0.07, 0.26, 0, -k * 0.88, 0.058, 0.12, 0.046)
      );
    }
    B.ag(s, bas);
  },

  ekle(B) {
    const { p, kure, simit, kapsul, yKutu, lathe, R, govde, K, PI } = B;
    const g = [];
    // Sweatshirt alt kısmı ve ribana bandı
    g.push(p(lathe([[0.246, 0.0], [0.266, 0.05], [0.274, 0.12], [0.262, 0.2], [0.23, 0.27]], 28), R.ust, 0, 0.0, 0, 0, 0, 0, 1, 1, 0.8));
    g.push(p(simit(0.249, 0.025, PI * 2, 28), R.ust2, 0, 0.005, 0, PI / 2, 0, 0, 1, 0.81, 1));
    // Kapaktaki gibi yakayı saran kırmızı kapüşon yakası + içten görünen beyaz tişört üçgeni
    g.push(
      p(simit(0.112, 0.028, PI * 1.35, 22), R.ust, 0, 0.535, 0.01, PI / 2 + 0.18, 0, -PI * 0.175),
      p(kure(12), 0xffffff, 0, 0.515, -0.148, 0.55, 0, 0, 0.062, 0.042, 0.016)
    );
    // Kanguru cebi
    g.push(p(yKutu(0.25, 0.12, 0.022, 0.012), 0xb3221f, 0, 0.115, -0.214, -0.08, 0, 0));
    g.push(p(kapsul(0.007, 0.14), 0xe8433e, 0, 0.176, -0.222, 0, 0, PI / 2));
    for (const k of [-1, 1]) g.push(p(kapsul(0.008, 0.08), 0x6e1413, k * 0.112, 0.115, -0.226, -0.08, 0, k * 0.45));
    // Kalın beyaz kapüşon bağcıkları
    for (const k of [-1, 1]) {
      g.push(
        p(simit(0.012, 0.0045, PI * 2, 10), 0xeeeeee, k * 0.048, 0.505, -0.165),
        p(kapsul(0.0085, 0.165), 0xffffff, k * 0.050, 0.418, -0.186, 0.15, 0, k * 0.04),
        p(kapsul(0.0115, 0.022), 0xe2e2e2, k * 0.053, 0.33, -0.198, 0.15, 0, 0)
      );
    }
    g.push(p(kure(16), R.ust2, 0, 0.5, 0.168, 0.25, 0, 0, 0.195, 0.125, 0.085));
    B.ag(g, govde);
    for (const diz of [K.solDiz, K.sagDiz]) B.ag([p(simit(0.077, 0.02, PI * 2, 16), 0x58779f, 0, -0.255, 0, PI / 2, 0, 0)], diz);
  }
};
