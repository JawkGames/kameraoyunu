// Fişek — kapak görselindeki dalga sörfü yapan atletik esmer erkek çocuk: kırmızı spor alın bandının üstünde yükselen
// gür kıvırcık siyah saç bukleleri (high-top curl), sıcak koyu kahve gözler, geniş özgüvenli gülüş,
// mavi-beyaz şeritli ve turuncu basketbol amblemli sarı kolsuz forma, yanları beyaz şeritli mavi şort, beyaz-kırmızı spor ayakkabı.
const PI = Math.PI;

function yuzey(cx, cy, cz, a, b, c, x, y) {
  const z = cz - c * Math.sqrt(Math.max(0, 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2));
  let nx = (x - cx) / (a * a), ny = (y - cy) / (b * b), nz = (z - cz) / (c * c);
  const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
  return { x, y, z, rx: Math.atan2(ny, -nz), ry: -Math.asin(nx) };
}

export default {
  id: "kerem", ad: "Fişek", cinsiyet: "erkek",
  ust: "tisort", kolsuz: true, alt: "sort",
  renk: {
    ten: 0xa46740, tenGolge: 0x824c2a, yanak: 0xc46b55, dudak: 0x8c392f, agizIc: 0x5c1a22,
    goz: 0x3b2212, kirpik: 0x170f0a, kas: 0x1a120d,
    sac: 0x211914, sacAcik: 0x382b22, sacKoyu: 0x120d0a,
    ust: 0xffc629, ust2: 0x1d5ec4, yaka: 0x1d5ec4, alt: 0x2262d1, kemer: 0x1949a6,
    corap: 0xffffff, ayakkabi: 0xf7f7f7, taban: 0xd92828, bagcik: 0xd92828,
    bant: 0xe62929, bantKoyu: 0xb51c1c, top: 0xf2791f, topCizgi: 0x381e12
  },
  sac(B) {
    const { p, kure, lathe, R, bas } = B;
    // Kapaktaki gibi kırmızı bandın üstünde kabarık yükselen kıvırcık high-top tacı
    const cx = 0, cy = 0.115, cz = 0.042, a = 0.322, b = 0.315, c = 0.308;
    const s = [
      p(kure(24), R.sac, cx, cy, cz, 0, 0, 0, a, b, c),
      p(kure(18), R.sac, 0, 0.25, 0.01, 0, 0, 0, 0.285, 0.185, 0.275)
    ];
    const bantY = z => 0.178 + 0.18 * (z - 0.03);
    const N = 280;
    let say = 0;
    for (let i = 0; i < N && say < 155; i++) {
      const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), f = i * 2.39996;
      const ux = r * Math.cos(f), uz = r * Math.sin(f);
      // Üst kısımda daha kabarık high-top silüeti
      const ustKabar = y > 0.2 ? 1.06 : 1.0;
      const wx = cx + a * ux * ustKabar, wy = cy + b * y * (y > 0 ? 1.06 : 0.92), wz = cz + c * uz * ustKabar;
      if (Math.abs(wy - bantY(wz)) < 0.034) continue;
      if (wz < -0.06 && wy < bantY(wz)) continue;
      if (Math.abs(wx) > 0.22 && wy < 0.07 && wz < 0.12) continue;
      if (wy < -0.09) continue;
      const rr = (y > 0.25 ? 0.044 : 0.032) + (i % 4) * 0.004;
      s.push(p(kure(8), i % 4 === 0 ? R.sacAcik : i % 3 === 0 ? R.sacKoyu : R.sac, wx, wy, wz, 0, 0, 0, rr));
      say++;
    }
    B.ag(s, bas);

    // Kırmızı spor ter bandı
    const bant = lathe([[0.302, -0.034], [0.318, -0.028], [0.326, 0], [0.318, 0.028], [0.302, 0.034]], 32);
    const serit = lathe([[0.3275, -0.006], [0.3285, 0], [0.3275, 0.006]], 32);
    B.ag([
      p(bant, R.bant, 0, 0.178, 0.03, -0.18, 0, 0, 1, 1, 0.985),
      p(serit, R.bantKoyu, 0, 0.178, 0.03, -0.18, 0, 0, 1, 1, 0.985)
    ], bas, B.M.kumas);
  },
  ekle(B) {
    const { p, kure, simit, kapsul, R, govde, K } = B;
    const g = [];
    for (const k of [-1, 1]) {
      const bas_ = k > 0 ? -0.95 : PI - 0.95;
      g.push(p(simit(0.260, 0.011, 1.9, 24), R.ust2, 0, 0.31, 0, 0, 0, bas_, 1, 1, 2.6));
      g.push(p(simit(0.2605, 0.006, 1.9, 24), 0xffffff, 0, 0.31, 0, 0, 0, bas_, 1, 1, 0.9));
    }
    const q = yuzey(0, 0.31, 0, 0.258, 0.262, 0.186, 0, 0.345);
    const amb = B.grup(govde, q.x, q.y, q.z - 0.004);
    amb.rotation.set(q.rx, q.ry, 0);
    B.ag([
      p(kure(16), R.top, 0, 0, 0, 0, 0, 0, 0.065, 0.065, 0.013),
      p(kapsul(0.0045, 0.115), R.topCizgi, 0, 0, -0.011),
      p(kapsul(0.0045, 0.115), R.topCizgi, 0, 0, -0.011, 0, 0, PI / 2),
      p(simit(0.052, 0.0045, PI * 0.7, 14), R.topCizgi, -0.070, 0, -0.011, 0, 0, -PI * 0.35),
      p(simit(0.052, 0.0045, PI * 0.7, 14), R.topCizgi, 0.070, 0, -0.011, 0, 0, PI * 0.65)
    ], amb, B.M.dokuma);

    g.push(p(B.lathe([[0.25, 0.015], [0.258, 0.03], [0.262, 0.1], [0.258, 0.17], [0.248, 0.23], [0.236, 0.27]], 28), R.ust, 0, 0, 0, 0, 0, 0, 1, 1, 0.8));
    g.push(p(simit(0.253, 0.013, PI * 2, 28), R.ust2, 0, 0.022, 0, PI / 2, 0, 0, 1, 0.8, 1));
    B.ag(g, govde);

    for (const [omuz, k] of [[K.solOmuz, -1], [K.sagOmuz, 1]]) {
      B.ag([p(simit(0.096, 0.012, PI * 2, 20), R.ust2, k * 0.018, -0.028, 0, 0, PI / 2, 0)], omuz);
    }
    for (const [ust, k] of [[K.solKalca, -1], [K.sagKalca, 1]]) B.ag([
      p(kapsul(0.012, 0.15), 0xffffff, k * 0.093, -0.075, 0),
      p(simit(0.094, 0.009, PI * 2, 18), 0xffffff, 0, -0.165, 0, PI / 2, 0, 0)
    ], ust);
    for (const [diz, k] of [[K.solDiz, -1], [K.sagDiz, 1]]) B.ag([
      p(kure(10), R.taban, 0, -0.355, 0.075, 0, 0, 0, 0.045, 0.03, 0.025),
      p(kure(10), R.taban, k * 0.075, -0.372, -0.05, 0.25, 0, 0, 0.008, 0.02, 0.075),
      p(B.simit(0.071, 0.014, PI * 2, 16), R.corap, 0, -0.29, 0.01, PI / 2, 0, 0)
    ], diz, B.M.goz);
  }
};
