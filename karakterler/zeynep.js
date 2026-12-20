// Lokum — kapak görselindeki balonda el sallayan sıcak buğday tenli, badem koyu gözlü kız:
// parlak siyah saç, önden de net görünen büyük altın sarısı yıldız saç tokası, arkada beline inen kalın tek örgü,
// önünde keskin beyaz beş köşeli yıldız baskılı canlı mor tişört, pembe etek, lacivert tayt ve pembe spor ayakkabı.
const PI = Math.PI;

const kabukZ = (x, y) => 0.035 - 0.308 * Math.sqrt(Math.max(0.02, 1 - (x / 0.318) ** 2 - ((y - 0.072) / 0.298) ** 2));

function yildiz(B, renk, cx, cy, cz, ry, r, kalin = 0.3) {
  const { p, koni, kure } = B, s = [p(kure(12), renk, cx, cy, cz, 0, ry, 0, r * 0.42, r * 0.42, r * kalin)];
  for (let k = 0; k < 5; k++) {
    const a = PI / 2 + k * 2 * PI / 5, u = Math.cos(a) * r * 0.48, v = Math.sin(a) * r * 0.48;
    s.push(p(koni(8), renk, cx + u * Math.cos(ry), cy + v, cz - u * Math.sin(ry), 0, ry, a - PI / 2, r * 0.30, r * 0.68, r * kalin * 0.85));
  }
  return s;
}

export default {
  id: "zeynep", ad: "Lokum", cinsiyet: "kiz",
  ust: "uzunKol", alt: "etek",
  renk: {
    ten: 0xe0b086, tenGolge: 0xc79067, yanak: 0xf08880, dudak: 0xba433f,
    goz: 0x362014, kirpik: 0x18100e, kas: 0x1e1410,
    sac: 0x1b161b, sacAcik: 0x39313d, sacKoyu: 0x0c090c,
    ust: 0x884ad9, ust2: 0xb185f2, yaka: 0xb185f2,
    alt: 0xff7eb6, kemer: 0xe65896, etekSus: 0xffffff,
    tayt: 0x242e5c, corap: 0xffffff,
    ayakkabi: 0xff63a2, taban: 0xffffff, bagcik: 0xffffff
  },
  sac(B) {
    const { p, kure, kapsul, simit, R, bas } = B;
    const s = [
      p(kure(24), R.sac, 0, 0.072, 0.035, 0, 0, 0, 0.318, 0.298, 0.308),
      p(kure(20), R.sac, 0, -0.02, 0.088, 0, 0, 0, 0.278, 0.252, 0.258),
      p(kure(12), R.sac, 0, -0.14, 0.238, 0.3, 0, 0, 0.112, 0.092, 0.072)
    ];
    // Şakaklardan yüzü yumuşakça çerçeveleyen parlak yan saçlar
    for (const k of [-1, 1]) s.push(
      p(kure(14), R.sac, k * 0.262, 0.068, 0.04, 0, k * 0.24, k * 0.1, 0.064, 0.155, 0.205),
      p(kapsul(0.032, 0.14), R.sac, k * 0.255, 0.035, -0.105, 0.12, k * 0.2, -k * 0.08),
      p(kure(12), R.sac, k * 0.224, -0.05, 0.16, 0.35, k * 0.5, 0, 0.056, 0.09, 0.13)
    );
    for (const [x, z, ry] of [[-0.1, -0.03, 0.35], [0.05, 0.02, -0.15]]) {
      const yy = 0.072 + 0.298 * Math.sqrt(1 - (x / 0.318) ** 2 - ((z - 0.035) / 0.308) ** 2);
      s.push(p(kure(12), R.sacAcik, x, yy + 0.003, z, 0.1, ry, -x * 0.8, 0.038, 0.007, 0.115));
    }

    // Yandan ayrılmış zarif kavisli perçem (kaşların üstünde temiz)
    s.push(p(kapsul(0.007, 0.16), R.sacKoyu, 0.09, 0.32, -0.10, 1.07, 0, 0));
    const percem = [[0.07, 0.228, 0.82, 0.105, 0.056], [-0.008, 0.208, 0.92, 0.11, 0.058], [-0.088, 0.194, 1.02, 0.105, 0.055], [-0.165, 0.180, 1.12, 0.095, 0.052], [-0.222, 0.166, 1.22, 0.070, 0.044]];
    percem.forEach(([x, y, rz, l, w], i) => s.push(p(kure(14), i === 2 ? R.sacAcik : R.sac, x, y, kabukZ(x, y) - 0.007, -0.38, x * 1.25, rz, w, l, 0.036)));
    for (const [x, y, rz] of [[0.148, 0.216, -0.45], [0.212, 0.182, -0.35]]) s.push(p(kure(12), R.sac, x, y, kabukZ(x, y) - 0.006, -0.35, 0.55, rz, 0.056, 0.076, 0.033));
    B.ag(s, bas);

    // Arkada kalın sallanan tek örgü
    const g = B.orguEkle(B.grup(bas, 0, -0.16, 0.255));
    const o = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const y = -0.035 - i * 0.064, r = 0.080 - i * 0.003, z = 0.01 - i * 0.003, k = i % 2 ? 1 : -1;
      o.push(p(kure(12), i % 2 ? R.sac : R.sacAcik, k * r * 0.32, y, z, 0, 0, k * 0.55, r * 0.80, r * 1.06, r * 0.86));
      o.push(p(kure(10), R.sacKoyu, -k * r * 0.25, y - 0.03, z + 0.004, 0, 0, -k * 0.5, r * 0.56, r * 0.62, r * 0.72));
    }
    const yt = -0.035 - n * 0.064;
    o.push(
      p(simit(0.038, 0.016), 0xffd23c, 0, yt + 0.025, 0, PI / 2, 0, 0, 1, 1, 1.3),
      p(kure(10), R.sac, 0, yt - 0.025, 0, 0, 0, 0, 0.042, 0.052, 0.042),
      p(kure(10), R.sacAcik, 0.008, yt - 0.06, 0, 0, 0, 0.15, 0.03, 0.042, 0.03)
    );
    B.ag(o, g);
  },
  ekle(B) {
    const { bas, govde } = B;
    // Kapaktaki gibi önden de pırıl pırıl görünen büyük altın sarısı yıldız saç tokası
    B.ag(yildiz(B, 0xffd22e, -0.236, 0.195, -0.165, 0.62, 0.115, 0.36), bas, B.M.goz);
    // Göğüste net beş köşeli beyaz yıldız
    B.ag(yildiz(B, 0xffffff, 0, 0.332, -0.186, 0, 0.125, 0.14), govde);
  }
};
