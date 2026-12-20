// Havuç — kapak görselindeki sarı kepçeyi kullanan sevimli çilli erkek çocuk: açık ten, zümrüt yeşili büyük gözler,
// yeşil beyzbol şapkasının altından fışkıran iri kabarık kızıl-turuncu kıvırcık bukleler,
// mavi-beyaz yatay denizci çizgili tişört, kahverengi şort ve kırmızı-beyaz spor ayakkabı.
const PI = Math.PI;

const KC = [0, 0.145, 0.035], KRX = 0.26;
const kepNokta = (x, y, z) => {
  const c = Math.cos(KRX), s = Math.sin(KRX);
  return [KC[0] + x, KC[1] + y * c - z * s, KC[2] + y * s + z * c];
};
const kepYerel = (x, y, z) => {
  const c = Math.cos(KRX), s = Math.sin(KRX), dy = y - KC[1], dz = z - KC[2];
  return [x - KC[0], dy * c + dz * s, -dy * s + dz * c];
};

export default {
  id: "emir", ad: "Havuç", cinsiyet: "erkek",
  ust: "tisort", alt: "sort", cil: true,
  renk: {
    ten: 0xfcdcc6, tenGolge: 0xeeb698, yanak: 0xff988e, dudak: 0xc2483e, cil: 0xcf7c50,
    goz: 0x2c9642, kirpik: 0x452010, kas: 0xb0481c,
    sac: 0xde6124, sacAcik: 0xf5883d, sacKoyu: 0xad4116,
    ust: 0xf9fafd, ust2: 0x2b6dd6, yaka: 0x2b6dd6,
    alt: 0x8a5934, kemer: 0x5e3b22,
    corap: 0xffffff, ayakkabi: 0xe3332d, taban: 0xffffff, bagcik: 0xffffff
  },
  sac(B) {
    const { p, kure, R, bas } = B;
    const renkler = [R.sac, R.sacAcik, R.sac, R.sacKoyu];
    const s = [p(kure(20), R.sac, 0, 0.065, 0.04, 0, 0, 0, 0.312, 0.292, 0.302)];
    const N = 150, ga = PI * (3 - Math.sqrt(5));
    let say = 0;
    for (let i = 0; i < N; i++) {
      const yy = 1 - (i + 0.5) / N * 2, rr = Math.sqrt(1 - yy * yy), a = i * ga;
      let x = Math.cos(a) * rr * 0.318, y = 0.065 + yy * 0.302, z = 0.04 + Math.sin(a) * rr * 0.312;
      if (y < -0.2 || (z < 0.02 && y < 0.155) || (Math.abs(x) > 0.2 && y < 0.03 && z < 0.12) || (y < -0.08 && z < 0.15)) continue;
      const [lx, ly, lz] = kepYerel(x, y, z);
      if (ly > 0.02) { const w = kepNokta(lx * 0.8, ly * 0.8, lz * 0.8); x = w[0]; y = w[1]; z = w[2]; }
      const r = 0.052 + ((i * 7) % 5) * 0.004;
      s.push(p(kure(10), renkler[say++ % 4], x, y, z, 0, 0, 0, r));
    }

    // Kapaktaki gibi şapkanın altından alnı ve şakakları çevreleyen dolgun, zıpzıp kızıl bukleler (kaşların üstünde temiz)
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.062, y = 0.194 - Math.abs(i) * 0.008;
      const z = -0.264 + Math.abs(x) * 0.20;
      s.push(p(kure(12), renkler[(i + 4) % 4], x, y, z, 0, 0, 0, 0.058, 0.054, 0.048));
    }
    // Şakaklarda ve kulak üstünde kabarık yan bukle salkımları
    for (const k of [-1, 1]) {
      s.push(
        p(kure(12), R.sacAcik, k * 0.262, 0.125, -0.125, 0, 0, 0, 0.060),
        p(kure(12), R.sac, k * 0.284, 0.065, -0.072, 0, 0, 0, 0.056),
        p(kure(10), R.sacKoyu, k * 0.278, 0.015, 0.02, 0, 0, 0, 0.052)
      );
    }
    for (const [x, y, z] of [[-0.035, 0.035, -0.31], [0.035, 0.04, -0.31], [0, 0.08, -0.30]]) {
      const w = kepNokta(x, y, z);
      s.push(p(kure(10), R.sacAcik, w[0], w[1], w[2], 0, 0, 0, 0.048));
    }
    B.ag(s, bas);
  },
  ekle(B) {
    const { p, kure, simit, yarimKure, R, bas, govde, K } = B;
    const yesil = 0x2fa855, koyu = 0x1e7d3c;
    const kep = [
      p(yarimKure(22), yesil, KC[0], KC[1], KC[2], KRX, 0, 0, 0.334, 0.26, 0.334),
      p(simit(1, 0.05), koyu, KC[0], KC[1], KC[2], PI / 2 + KRX, 0, 0, 0.336, 0.336, 0.45)
    ];
    const t = kepNokta(0, 0.26, 0);
    kep.push(p(kure(10), koyu, t[0], t[1], t[2], KRX, 0, 0, 0.034, 0.018, 0.034));
    for (let k = 0; k < 6; k++) kep.push(p(simit(1, 0.014, PI / 2), koyu, KC[0], KC[1], KC[2], KRX, k * PI / 3, 0, 0.337, 0.263, 0.337));
    const v = kepNokta(0, -0.012, 0.36);
    kep.push(p(kure(18), yesil, v[0], v[1], v[2], KRX + 0.12, 0, 0, 0.235, 0.022, 0.17));
    const v2 = kepNokta(0, -0.024, 0.36);
    kep.push(p(kure(16), koyu, v2[0], v2[1], v2[2], KRX + 0.12, 0, 0, 0.225, 0.014, 0.16));
    const a = kepNokta(0, 0.03, -0.328);
    kep.push(p(simit(0.072, 0.013, PI), koyu, a[0], a[1], a[2], KRX - 0.25, 0, 0));
    B.kepEkle(B.ag(kep, bas));

    const yariCap = y => {
      const g = Math.max(0, 1 - ((y - 0.31) / 0.262) ** 2), o = Math.max(0, 1 - ((y - 0.458) / 0.115) ** 2);
      const e = y < 0.24 ? 0.268 - Math.max(0, y - 0.11) * 0.24 : 0;
      return [Math.max(0.258 * Math.sqrt(g), 0.292 * Math.sqrt(o), e), Math.max(0.186 * Math.sqrt(g), 0.176 * Math.sqrt(o), e)];
    };
    const cz = [p(B.lathe([[0.27, 0.03], [0.268, 0.11], [0.256, 0.18], [0.236, 0.24]]), R.ust, 0, 0, 0)];
    for (const y of [0.055, 0.13, 0.205, 0.28, 0.355, 0.43]) {
      const [rx, rz] = yariCap(y);
      cz.push(p(simit(1, 0.07), R.ust2, 0, y, 0, PI / 2, 0, 0, rx + 0.003, rz + 0.003, 0.3));
    }
    B.ag(cz, govde);
    for (const omuz of [K.solOmuz, K.sagOmuz]) B.ag([p(simit(0.088, 0.009), R.ust2, omuz === K.solOmuz ? 0.006 : -0.006, -0.095, 0, PI / 2, 0, 0)], omuz);
  }
};
