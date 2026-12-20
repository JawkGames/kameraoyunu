// Ponçik — kapak ve ikon görselindeki başrol kız: parlak zümrüt yeşili büyük gözler, çilli al yanaklar, neşeli açık gülüş,
// yumuşak kaküllü kızıl-turuncu saç, başın üst yanında büyük sarı kurdele fiyonk, omuz yanlarında sallanan kalın örgüler ve sarı fiyonklar,
// beyaz bebe yakalı ve tek beyaz düğmeli, karpuz kollu turkuaz elbise, sarı kuşak, pembe-beyaz çizgili tayt, mor spor ayakkabı.
const PI = Math.PI, PI2 = PI / 2;
const SARI = 0xffd23f, SARI_KOYU = 0xe0a91c, BEYAZ = 0xffffff, PEMBE = 0xff62a0;

export default {
  id: "poncik", ad: "Ponçik", cinsiyet: "kiz",
  ust: "elbise",
  cil: true,
  renk: {
    ten: 0xffdac2, tenGolge: 0xefb793, yanak: 0xff9294, cil: 0xd97b52,
    goz: 0x269952, kirpik: 0x361b12, kas: 0xb94c1e,
    sac: 0xf46a25, sacAcik: 0xff8d47, sacKoyu: 0xc94b16,
    ust: 0x16baa6, ust2: BEYAZ, yaka: BEYAZ, etekSus: BEYAZ,
    tayt: PEMBE, corap: BEYAZ,
    ayakkabi: 0x7a3fd1, taban: BEYAZ, bagcik: BEYAZ
  },

  sac(B) {
    const { p, kure, simit, kapsul, yKutu, R, bas } = B;
    const s = [
      p(kure(24), R.sac, 0, 0.075, 0.038, 0, 0, 0, 0.322, 0.302, 0.312),
      p(kure(16), R.sacAcik, 0, 0.23, 0.025, 0, 0, 0, 0.255, 0.138, 0.252),
      p(kure(18), R.sacKoyu, 0, -0.03, 0.125, 0, 0, 0, 0.275, 0.245, 0.205),
      p(kapsul(0.007, 0.2), R.sacKoyu, 0.02, 0.354, 0.04, PI2 + 0.25, 0, 0)
    ];

    // Kapak ve ikondaki gibi yumuşak, dolgun, hafif yandan ayrılmış kızıl kaküller (kaşların üstünde temiz hizalı)
    const kakul = [[-0.19, 0.188, 0.32], [-0.125, 0.206, 0.20], [-0.055, 0.214, 0.10], [0.015, 0.214, -0.04], [0.082, 0.210, -0.16], [0.145, 0.198, -0.28], [0.198, 0.180, -0.38]];
    kakul.forEach(([x, y, rz], i) => {
      const z = -0.258 + Math.abs(x) * 0.20;
      s.push(p(B.tutam, i === 2 || i === 5 ? R.sacAcik : R.sac, x, y + 0.01, z, 0.34, -x * 0.5, rz - 0.18, 0.067, 0.19, 0.05));
    });

    // Yanlarda kulak önünden yumuşakça inen bukle tutamları (üstte çıkıntı yapmadan kubbeyle bütünleşir)
    for (const k of [-1, 1]) {
      s.push(
        p(kure(12), R.sac, k * 0.266, 0.055, -0.105, 0.14, 0, -k * 0.12, 0.062, 0.135, 0.072),
        p(simit(0.032, 0.012, PI * 1.2), R.sacAcik, k * 0.270, -0.045, -0.13, 0.2, k * 0.6, k > 0 ? 0.3 : 1.7)
      );
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * PI * 1.2;
      s.push(p(kure(10), i % 2 ? R.sacAcik : R.sac, Math.sin(a) * 0.248, 0.09, 0.055 + Math.cos(a) * 0.248, 0, -a, Math.sin(a) * 0.22, 0.074, 0.20, 0.095));
    }
    B.ag(s, bas);

    // Kapak ve ikondaki gibi başın üst yanında öne bakan büyük neşeli sarı fiyonk
    const fg = B.grup(bas, -0.115, 0.335, -0.105);
    fg.rotation.set(-0.35, 0.32, 0.30);
    const f = [
      p(kure(14), SARI, -0.095, 0.008, 0, 0, 0.12, 0.32, 0.108, 0.072, 0.048),
      p(kure(14), SARI, 0.095, 0.008, 0, 0, -0.12, -0.32, 0.108, 0.072, 0.048),
      p(kure(8), SARI_KOYU, -0.055, 0.005, -0.018, 0, 0.12, 0.32, 0.045, 0.022, 0.022),
      p(kure(8), SARI_KOYU, 0.055, 0.005, -0.018, 0, -0.12, -0.32, 0.045, 0.022, 0.022),
      p(kure(12), SARI, 0, 0, -0.006, 0, 0, 0, 0.040, 0.040, 0.038),
      p(yKutu(0.040, 0.088, 0.015, 0.006), SARI, -0.038, -0.055, 0.015, 0.35, 0, -0.38),
      p(yKutu(0.040, 0.088, 0.015, 0.006), SARI, 0.038, -0.055, 0.015, 0.35, 0, 0.38)
    ];
    B.ag(f, fg, B.M.goz);

    // İki yanda önden de net görünen dolgun kızıl örgüler ve sarı fiyonklar
    for (const k of [-1, 1]) {
      const g = B.orguEkle(B.grup(bas, k * 0.272, 0.025, 0.045));
      const o = [p(kure(12), R.sac, 0, -0.01, 0, 0, 0, 0, 0.080, 0.075, 0.080)];
      for (let i = 0; i < 5; i++) {
        const y = -0.062 - i * 0.056, r = 0.080 - i * 0.006, x = k * (0.026 + i * 0.014), z = -0.012 * i;
        o.push(
          p(kure(10), i % 2 ? R.sacAcik : R.sac, x - k * 0.015, y, z + 0.008, 0.2, 0, -0.45, r * 0.84, r * 1.08, r * 0.82),
          p(kure(10), i % 2 ? R.sac : R.sacKoyu, x + k * 0.022, y - 0.022, z - 0.008, -0.2, 0, 0.45, r * 0.84, r * 1.08, r * 0.82)
        );
      }
      const yb = -0.35, xb = k * 0.09, zb = -0.055;
      o.push(
        p(B.tutam, R.sac, xb, -0.41, zb, 0, 0, 0, 0.062, 0.095, 0.062),
        p(B.tutam, R.sacAcik, xb - 0.016, -0.405, zb - 0.014, 0.15, 0, 0.2, 0.034, 0.085, 0.034),
        p(B.tutam, R.sacKoyu, xb + 0.016, -0.405, zb + 0.014, -0.15, 0, -0.2, 0.034, 0.085, 0.034)
      );
      B.ag(o, g);
      B.ag([
        p(simit(0.048, 0.015), SARI, k * 0.012, -0.03, 0, PI2, 0, 0),
        p(kure(10), SARI, xb - 0.055, yb, zb - 0.01, 0, 0, 0.42, 0.060, 0.040, 0.030),
        p(kure(10), SARI, xb + 0.055, yb, zb - 0.01, 0, 0, -0.42, 0.060, 0.040, 0.030),
        p(kure(8), SARI_KOYU, xb, yb, zb - 0.014, 0, 0, 0, 0.026, 0.026, 0.026)
      ], g, B.M.goz);
    }
  },

  ekle(B) {
    const { p, kure, sil, simit, yKutu, R, govde, K } = B;
    // Beyaz bebe (Peter Pan) yaka + ön tek beyaz düğme + sarı kuşak + etek ucu beyaz fırfır
    const e = [
      p(kure(16), BEYAZ, -0.072, 0.512, -0.148, -0.85, 0.30, 0.20, 0.106, 0.024, 0.086),
      p(kure(16), BEYAZ, 0.072, 0.512, -0.148, -0.85, -0.30, -0.20, 0.106, 0.024, 0.086),
      p(kure(10), BEYAZ, 0, 0.43, -0.182, 0, 0, 0, 0.018, 0.018, 0.010),
      p(simit(0.24, 0.028), SARI, 0, 0.155, 0, PI2, 0, 0, 1, 0.78, 1),
      p(kure(12), SARI, -0.085, 0.165, 0.2, 0, 0.25, 0.45, 0.09, 0.055, 0.035),
      p(kure(12), SARI, 0.085, 0.165, 0.2, 0, -0.25, -0.45, 0.09, 0.055, 0.035),
      p(kure(10), SARI_KOYU, 0, 0.16, 0.205, 0, 0, 0, 0.03, 0.03, 0.025),
      p(yKutu(0.04, 0.13, 0.014, 0.006), SARI, -0.03, 0.08, 0.2, -0.15, 0, -0.25),
      p(yKutu(0.04, 0.13, 0.014, 0.006), SARI, 0.03, 0.08, 0.2, -0.15, 0, 0.25)
    ];
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * PI * 2;
      e.push(p(kure(8), BEYAZ, Math.sin(a) * 0.354, -0.215, Math.cos(a) * 0.354, 0, 0, 0, 0.044, 0.032, 0.044));
    }
    B.ag(e, govde);

    // Karpuz kolların ucunda minik beyaz fırfır halkası
    for (const omuz of [K.solOmuz, K.sagOmuz]) {
      const fr = [];
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * PI * 2;
        fr.push(p(kure(6), BEYAZ, Math.sin(a) * 0.072, -0.138, Math.cos(a) * 0.072, 0, 0, 0, 0.020, 0.016, 0.020));
      }
      B.ag(fr, omuz);
    }

    // Pembe-beyaz çizgili tayt
    for (const kk of [[K.solKalca, K.solDiz, -1], [K.sagKalca, K.sagDiz, 1]]) {
      B.ag([0.24, 0.32].map(y => p(sil(14), BEYAZ, 0, -y, 0, 0, 0, 0, 0.0855, 0.036, 0.0855)), kk[0]);
      const a = [-0.03, -0.1, -0.17, -0.24].map(y => p(sil(14), BEYAZ, 0, y, 0, 0, 0, 0, 0.069, 0.034, 0.069));
      for (let i = 0; i < 8; i++) {
        const t = i / 8 * PI * 2;
        a.push(p(kure(6), BEYAZ, Math.sin(t) * 0.072, -0.268, Math.cos(t) * 0.072, 0, 0, 0, 0.02));
      }
      B.ag(a, kk[1]);
    }
  }
};
