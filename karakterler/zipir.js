// Zıpır — kapak ve ikon görselindeki başrol oğlan: parlak gök mavisi büyük gözler, neşeli geniş çocuk gülüşü,
// kırmızı beyzbol şapkasının (beyaz daire içinde sarı yıldız armalı) altından alnına ve şakaklarına dökülen dolgun kahverengi saç tutamları,
// sarı tişört, altın düğmeli ve göğüs cepli mavi kot tulum, kıvrık paçalar ve turuncu-beyaz spor ayakkabı.
const PI = Math.PI, PI2 = PI / 2;
const KIRMIZI = 0xe6353f, KIRMIZI_KOYU = 0xbe1f2b, BEYAZ = 0xffffff, YILDIZ = 0xffcf33;
const TULUM = 0x2f6fde, TULUM_KOYU = 0x2252b0, TULUM_ACIK = 0x80b2ff, DIKIS = 0xffba38;

export default {
  id: "zipir", ad: "Zıpır", cinsiyet: "erkek",
  ust: "tisort", alt: "pantolon",
  renk: {
    ten: 0xfdcba6, tenGolge: 0xeba57c, yanak: 0xff9a8b,
    goz: 0x2172d4, kirpik: 0x281810, kas: 0x4e2b12,
    sac: 0x693c1b, sacAcik: 0x865028, sacKoyu: 0x4b2910,
    ust: 0xffca38, ust2: BEYAZ, yaka: 0xe6a919,
    alt: TULUM, kemer: TULUM_KOYU,
    corap: BEYAZ, ayakkabi: 0xff7417, taban: BEYAZ, bagcik: BEYAZ
  },

  sac(B) {
    const { p, kure, koni, R, bas } = B;
    const s = [
      p(kure(24), R.sac, 0, 0.072, 0.036, 0, 0, 0, 0.318, 0.298, 0.308),
      p(kure(16), R.sacKoyu, 0, -0.02, 0.132, 0, 0, 0, 0.272, 0.222, 0.192)
    ];
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * PI * 2;
      s.push(p(kure(10), i % 2 ? R.sacAcik : R.sac, Math.sin(a) * 0.14, 0.30, 0.03 + Math.cos(a) * 0.14, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5, 0.09, 0.07, 0.09));
    }

    // Kapak ve ikondaki gibi şapka siperliğinin altından yana doğru akan dolgun, yumuşak kahverengi tutamlar (kaşların üstünde temiz)
    const per = [[-0.185, 0.168, 0.42], [-0.115, 0.184, 0.32], [-0.04, 0.192, 0.24], [0.035, 0.190, 0.16], [0.108, 0.182, -0.18], [0.178, 0.168, -0.35]];
    per.forEach(([x, y, rz], i) => {
      const z = -0.260 + Math.abs(x) * 0.22;
      s.push(p(B.tutam, i % 2 ? R.sacAcik : R.sac, x, y, z, -2.55, 0, rz, 0.062, 0.105, 0.046));
    });

    // Şakaklarda dolgun yan tutamlar ve favoriler
    for (const k of [-1, 1]) {
      s.push(
        p(kure(12), R.sac, k * 0.286, 0.065, -0.068, 0, 0, k * 0.18, 0.056, 0.112, 0.068),
        p(B.tutam, R.sacAcik, k * 0.282, 0.005, -0.105, 2.85, 0, -k * 0.28, 0.042, 0.092, 0.038),
        p(B.tutam, R.sac, k * 0.298, 0.10, 0.055, 0.3, 0, -k * 2.1, 0.046, 0.09, 0.044)
      );
    }
    for (let i = -2; i <= 2; i++) {
      s.push(p(B.tutam, i % 2 ? R.sacAcik : R.sac, i * 0.07, 0.0, 0.29 - Math.abs(i) * 0.03, -2.5, i * 0.2, i * 0.25, 0.052, 0.105, 0.045));
    }
    B.ag(s, bas);

    // Kırmızı beyzbol şapkası: önü hafif kalkık, kavisli modern siperlik + önde büyük beyaz daire ve sarı yıldız arma
    const kep = B.grup(bas, 0, 0.125, 0.028);
    kep.rotation.x = 0.19;
    const k = [
      p(B.yarimKure(28), KIRMIZI, 0, 0, 0, 0, 0, 0, 0.338, 0.292, 0.334),
      p(B.simit(0.333, 0.015), KIRMIZI_KOYU, 0, 0.005, 0, PI2, 0, 0, 1.015, 1, 1),
      p(kure(12), KIRMIZI, 0, 0.29, 0, 0, 0, 0, 0.042, 0.026, 0.042)
    ];
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 3;
      k.push(p(B.simit(1, 0.016, PI / 2), KIRMIZI_KOYU, 0, 0, 0, 0, a + PI2, 0, 0.34, 0.294, 0.336));
    }
    for (let i = -3; i <= 3; i++) {
      const u = i / 3, kavis = (1 - u * u) * 0.036;
      k.push(
        p(B.yKutu(0.104, 0.026, 0.265 - Math.abs(u) * 0.07, 0.012), KIRMIZI, u * 0.202, 0.004 + kavis, -0.382 + Math.abs(u) * 0.076, -0.10, -u * 0.32, -u * 0.34),
        p(B.yKutu(0.10, 0.010, 0.258 - Math.abs(u) * 0.07, 0.004), KIRMIZI_KOYU, u * 0.202, -0.010 + kavis, -0.380 + Math.abs(u) * 0.076, -0.10, -u * 0.32, -u * 0.34)
      );
    }
    B.kepEkle(B.ag(k, kep));

    const arma = B.grup(kep, 0, 0.158, -0.28); arma.rotation.x = 0.66;
    const ar = [p(kure(18), BEYAZ, 0, 0, 0, 0, 0, 0, 0.094, 0.094, 0.022)];
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * PI * 2 - PI2;
      ar.push(p(koni(6), YILDIZ, Math.cos(a) * 0.034, -Math.sin(a) * 0.034, -0.017, 0, 0, -a - PI2, 0.027, 0.068, 0.013));
    }
    ar.push(p(kure(8), YILDIZ, 0, 0, -0.017, 0, 0, 0, 0.036, 0.036, 0.013));
    B.kepEkle(B.ag(ar, arma, B.M.goz));
  },

  ekle(B) {
    const { p, kure, sil, simit, yKutu, kapsul, govde, K } = B;
    const t = [
      p(B.lathe([[0.195, -0.1], [0.242, -0.035], [0.256, 0.05], [0.258, 0.18], [0.244, 0.265], [0.205, 0.29]], 28), TULUM, 0, 0, 0, 0, 0, 0, 1, 1, 0.84),
      p(yKutu(0.274, 0.22, 0.036, 0.03), TULUM, 0, 0.325, -0.189, 0.1, 0, 0),
      p(yKutu(0.25, 0.2, 0.034, 0.03), TULUM, 0, 0.33, 0.186, -0.1, 0, 0),
      p(yKutu(0.152, 0.108, 0.02, 0.014), TULUM_KOYU, 0, 0.32, -0.208, 0.1, 0, 0),
      p(yKutu(0.156, 0.022, 0.024, 0.008), TULUM, 0, 0.366, -0.211, 0.1, 0, 0)
    ];
    for (const k of [-1, 1]) {
      t.push(p(simit(1, 0.072, PI), TULUM, k * 0.118, 0.418, 0, 0, PI2, 0, 0.184, 0.164, 0.44));
    }
    for (let i = -3; i <= 3; i++) t.push(p(kapsul(0.0035, 0.02), DIKIS, i * 0.034, 0.235, -0.201, 0, 0, PI2));
    for (let i = 0; i < 3; i++) for (const k of [-1, 1]) t.push(p(kapsul(0.0035, 0.018), DIKIS, k * 0.122, 0.27 + i * 0.04, -0.20 - i * 0.003));
    B.ag(t, govde);
    const d = [];
    for (const k of [-1, 1]) d.push(
      p(sil(14), 0, k * 0.106, 0.412, -0.206, PI2 - 0.1, 0, 0, 0.032, 0.022, 0.032),
      p(simit(0.028, 0.005), 0, k * 0.106, 0.412, -0.217, -0.1, 0, 0)
    );
    B.ag(d, govde, B.M.metal);
    for (const diz of [K.solDiz, K.sagDiz]) {
      B.ag([
        p(simit(0.08, 0.026), TULUM_ACIK, 0, -0.262, 0, PI2, 0, 0),
        p(simit(0.083, 0.006), DIKIS, 0, -0.238, 0, PI2, 0, 0)
      ], diz);
    }
  }
};
