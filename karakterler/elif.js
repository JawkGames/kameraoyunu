// Karamel — kapak görselindeki engellerden atlayan sıcak buğday tenli, badem ela gözlü kız:
// omuzlarından aşağı dalgalanarak inen gür kestane kahve saç, tepede belirgin altın sarısı saç bandı,
// beyaz papatya çiçekli canlı turuncu yazlık elbise, kıvrık beyaz çorap ve sarı spor ayakkabı.
export default {
  id: "elif", ad: "Karamel", cinsiyet: "kiz",
  ust: "elbise",
  renk: {
    ten: 0xecc097, tenGolge: 0xd49d75, yanak: 0xf59182, dudak: 0xc24842,
    goz: 0x734e22, kirpik: 0x261710, kas: 0x3b2214,
    sac: 0x4b2a17, sacAcik: 0x673d23, sacKoyu: 0x311a0d,
    ust: 0xff9f24, ust2: 0xffffff, yaka: 0xffffff, etekSus: 0xffffff,
    corap: 0xffffff, ayakkabi: 0xffc929, taban: 0xffffff, bagcik: 0xffffff
  },

  sac(B) {
    const { p, kure, simit, R, bas, PI } = B;
    const zs = (x, y) => 0.035 - 0.312 * Math.sqrt(Math.max(0, 1 - (x / 0.322) ** 2 - ((y - 0.075) / 0.302) ** 2));
    const s = [p(B.yarimKure(24), R.sac, 0, 0.075, 0.035, 0.33, 0, 0, 0.322, 0.302, 0.312)];

    for (let i = -2; i <= 2; i++) s.push(p(kure(12), i % 2 ? R.sacAcik : R.sac, i * 0.1, 0.295 - Math.abs(i) * 0.042, 0.165, 0.3, 0, i * 0.3, 0.125, 0.085, 0.135));
    s.push(p(kure(16), R.sac, 0.0, 0.258, -0.148, -0.58, 0, 0, 0.245, 0.078, 0.112));

    // Kapaktaki gibi ortadan-yandan yumuşakça iki yana açılan zarif dalgalı perçemler (kaşlar tam açık)
    const perc = [[-0.21, 0.185, 0.55], [-0.14, 0.215, 0.42], [-0.06, 0.228, 0.25], [0.05, 0.226, -0.25], [0.135, 0.212, -0.42], [0.208, 0.184, -0.55]];
    perc.forEach(([x, y, rz], i) => s.push(p(kure(14), i % 2 ? R.sacAcik : R.sac, x, y, zs(x, y) - 0.020, -0.32, 0, rz, 0.095, 0.058, 0.046)));

    // Yüzü çerçeveleyen gür dalgalı yan tutamlar
    for (const k of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const t = j / 5, w = j % 2 ? 1 : -1;
        const x = k * (0.276 - t * 0.025 + w * 0.018), y = 0.065 - j * 0.11;
        const z = -0.052 - t * 0.075 + (j < 2 ? 0.02 : 0);
        s.push(p(kure(14), j % 2 ? R.sacAcik : R.sac, x, y, z, 0.15, 0, k * w * 0.22, 0.078 - t * 0.010, 0.125, 0.062));
      }
      s.push(p(kure(12), R.sacAcik, k * 0.258, -0.59, -0.128, 0, 0, k * 0.35, 0.046, 0.07, 0.04));
      for (let j = 0; j < 5; j++) {
        const w = j % 2 ? 1 : -1;
        s.push(p(kure(14), R.sac, k * (0.308 + w * 0.015), 0.0 - j * 0.105, 0.07 + j * 0.012, 0, 0, -k * w * 0.2, 0.084, 0.125, 0.088));
      }
    }
    B.ag(s, bas);

    // Önden net görünen canlı altın sarısı saç bandı
    B.ag([
      p(simit(0.340, 0.032, PI * 1.04, 28), 0xffc61a, 0, 0.072, -0.005, 0.22, 0, -0.02 * PI, 1.0, 1.02, 1)
    ], bas, B.M.goz);

    // Arkadaki uzun dalgalı saç kütlesi
    const g = B.orguEkle(B.grup(bas, 0, -0.04, 0.17));
    const a = [p(kure(18), R.sac, 0, -0.08, 0, 0, 0, 0, 0.305, 0.225, 0.135)];
    const sutun = [R.sac, R.sacKoyu, R.sacAcik, R.sac, R.sacKoyu, R.sacAcik];
    for (let r = 0; r < 4; r++) {
      const n = 6, gen = 0.285 - r * 0.014;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) * 2 - 1, w = (r + i) % 2 ? 1 : -1;
        a.push(p(kure(12), sutun[i], u * gen + w * 0.014, -0.14 - r * 0.115, 0.02 + r * 0.015 + (1 - u * u) * 0.04, 0.15, 0, u * 0.2 + w * 0.18, 0.076, 0.132, 0.062));
      }
    }
    for (let i = 0; i < 6; i++) {
      const u = i / 5 * 2 - 1, w = i % 2 ? 1 : -1;
      a.push(p(kure(10), sutun[i], u * 0.225 + w * 0.02, -0.6 - (1 - u * u) * 0.025, 0.09, 0.15, 0, u * 0.3 - w * 0.4, 0.048, 0.072, 0.042));
    }
    B.ag(a, g);
  },

  ekle(B) {
    const { p, kure, simit, R, govde, PI } = B;
    const c = [];
    const cicek = (x, y, z, th, rx, o) => {
      const cs = Math.cos(th), sn = Math.sin(th);
      for (let k = 0; k < 5; k++) {
        const a = k * 2 * PI / 5 + 0.3, dx = Math.cos(a) * o, dy = Math.sin(a) * o;
        c.push(p(kure(8), 0xffffff, x + dx * cs, y + dy, z + dx * sn, rx, -th, a, o * 0.96, o * 0.64, o * 0.36));
      }
      c.push(p(kure(8), 0xff7a1a, x, y, z - 0.004 * cs, rx, -th, 0, o * 0.56, o * 0.56, o * 0.42));
    };
    const gz = (x, y) => -0.186 * Math.sqrt(Math.max(0, 1 - (x / 0.258) ** 2 - ((y - 0.31) / 0.262) ** 2)) - 0.006;
    for (const [x, y] of [[-0.12, 0.36], [0.1, 0.27], [0.03, 0.43], [-0.05, 0.2]]) cicek(x, y, gz(x, y), Math.asin(x / 0.26) * 0.8, 0, 0.019);
    const er = y => y < -0.15 ? 0.352 + (-0.15 - y) * 0.2 : y < -0.05 ? 0.312 + (-0.05 - y) * 0.4 : 0.266 + (0.05 - y) * 0.45;
    for (const [th, y] of [[-0.55, -0.12], [0.05, -0.11], [0.62, -0.13], [-0.27, 0.01], [0.35, 0.02], [-1.0, 0.0], [1.0, -0.03]]) {
      const r = er(y) + 0.008;
      cicek(Math.sin(th) * r, y, -Math.cos(th) * r, th, 0.3, 0.022);
    }
    B.ag(c, govde);
    B.ag([p(simit(0.35, 0.009, PI * 2, 30), 0xffffff, 0, -0.135, 0, PI / 2, 0, 0)], govde);
    for (const diz of [B.K.solDiz, B.K.sagDiz]) B.ag([
      p(B.sil(14), R.corap, 0, -0.27, 0, 0, 0, 0, 0.074, 0.11, 0.074),
      p(simit(0.074, 0.014, PI * 2, 16), R.corap, 0, -0.215, 0, PI / 2, 0, 0)
    ], diz);
  }
};
