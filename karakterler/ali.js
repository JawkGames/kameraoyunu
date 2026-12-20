// Pıtır — kapak görselindeki balonda el sallayan tatlı erkek çocuk: buğday ten, sıcak bal-kahve büyük gözler,
// katlı kalın fitilli turuncu örgü berenin (tepesinde kabarık ponponlu) altından taşan dolgun kıvırcık kestane saç tutamları,
// yakalı ve çıtçıtlı parlak sarı yağmurluk, mavi pantolon, koyu yeşil spor ayakkabı.
const PI = Math.PI;

function yuzey(govdeler, x, y, d = 0) {
  let en = null;
  for (const [cx, cy, cz, a, b, c] of govdeler) {
    const t = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2;
    if (t <= 0.01) continue;
    const z = cz - c * Math.sqrt(t);
    if (!en || z < en.z) en = { z, nx: (x - cx) / (a * a), ny: (y - cy) / (b * b), nz: (z - cz) / (c * c) };
  }
  const L = Math.hypot(en.nx, en.ny, en.nz), nx = en.nx / L, ny = en.ny / L, nz = en.nz / L;
  return { x: x + nx * d, y: y + ny * d, z: en.z + nz * d, ry: -Math.atan2(nx, -nz), rx: Math.atan2(ny, Math.hypot(nx, nz)) };
}
const GOVDE = [[0, 0.31, 0, 0.258, 0.262, 0.186], [0, 0.458, 0, 0.296, 0.115, 0.176]];
const KAFA = [[0, 0, 0, 0.3, 0.305, 0.285]];
const PALTO = [[0.278, -0.075], [0.274, -0.03], [0.262, 0.06], [0.25, 0.15], [0.236, 0.225]];
const PALTO_Z = 0.86;
function paltoR(y) {
  for (let i = 0; i < PALTO.length - 1; i++) {
    const [r0, y0] = PALTO[i], [r1, y1] = PALTO[i + 1];
    if (y <= y1) return r0 + (r1 - r0) * Math.max(0, (y - y0) / (y1 - y0));
  }
  return PALTO[PALTO.length - 1][0];
}
function onYuzey(x, y, d = 0) {
  if (y >= 0.225) {
    let en = null;
    for (const [cx, cy, cz, a, b, c] of GOVDE) {
      const t = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2;
      if (t <= 0.01) continue;
      const z = cz - c * Math.sqrt(t);
      if (!en || z < en.z) en = { z, nx: (x - cx) / (a * a), ny: (y - cy) / (b * b), nz: (z - cz) / (c * c) };
    }
    const L = Math.hypot(en.nx, en.ny, en.nz);
    return { x: x + en.nx / L * d, y: y + en.ny / L * d, z: en.z + en.nz / L * d, ry: -Math.atan2(en.nx, -en.nz), rx: Math.atan2(en.ny, Math.hypot(en.nx, en.nz)) };
  }
  const r = paltoR(y), c = r * PALTO_Z, z = -c * Math.sqrt(Math.max(0.02, 1 - (x / r) ** 2));
  const nx = x / (r * r), nz = z / (c * c), L = Math.hypot(nx, nz);
  return { x: x + nx / L * d, y, z: z + nz / L * d, ry: -Math.atan2(nx, -nz), rx: -0.12 };
}
const BT = 0.34, BC = [0, 0.11, 0.055], BSX = 0.318, BSZ = 0.292;
const bere = (x, y, z) => [BC[0] + x, BC[1] + y * Math.cos(BT) - z * Math.sin(BT), BC[2] + y * Math.sin(BT) + z * Math.cos(BT)];

export default {
  id: "ali", ad: "Pıtır", cinsiyet: "erkek",
  ust: "uzunKol", alt: "pantolon",
  renk: {
    ten: 0xe3b48b, tenGolge: 0xcb9367, yanak: 0xf2937c, dudak: 0xb5483d,
    goz: 0x6b4220, kirpik: 0x281a14, kas: 0x664222,
    sac: 0x945c2b, sacAcik: 0xb87c45, sacKoyu: 0x6e411a,
    ust: 0xffcf26, ust2: 0xebad00, yaka: 0xebad00,
    alt: 0x3b6ec0, kemer: 0x2a5496,
    corap: 0xeaeae4, ayakkabi: 0x2c6b44, taban: 0xf5f4ec, bagcik: 0xe2f0e5
  },
  sac(B) {
    const { p, kure, R, bas } = B;
    const s = [
      p(kure(24), R.sac, 0, 0.072, 0.045, 0, 0, 0, 0.314, 0.292, 0.292),
      p(kure(18), R.sac, 0, -0.08, 0.06, 0, 0, 0, 0.285, 0.20, 0.27)
    ];

    // Kapaktaki gibi berenin altından alnına ve şakaklarına taşan dolgun kıvırcık-dalgalı tutamlar (kaşlar açık)
    const bukleOn = [[-0.18, 0.175, 0.050], [-0.12, 0.186, 0.054], [-0.055, 0.190, 0.052], [0.01, 0.192, 0.054], [0.075, 0.188, 0.052], [0.135, 0.182, 0.050], [0.188, 0.172, 0.048]];
    bukleOn.forEach(([x, y, r], i) => {
      const z = -0.258 + Math.abs(x) * 0.20;
      s.push(p(kure(12), i % 2 ? R.sacAcik : R.sac, x, y, z, 0, 0, 0, r * 1.1, r * 0.95, r * 0.85));
    });
    for (const k of [-1, 1]) {
      s.push(
        p(kure(12), R.sac, k * 0.264, 0.105, -0.105, 0, 0, 0, 0.050, 0.056, 0.046),
        p(kure(10), R.sacAcik, k * 0.280, 0.055, -0.065, 0, 0, 0, 0.042, 0.052, 0.042),
        p(B.tutam, R.sac, k * 0.285, 0.0, 0.11, 0.3, 0, PI - k * 0.5, 0.052, 0.13, 0.036)
      );
    }
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.32, x = Math.sin(a) * 0.27, z = Math.cos(a) * 0.29 + 0.04;
      s.push(p(B.tutam, i % 2 ? R.sacAcik : R.sac, x, -0.04, z + 0.015, -0.3 * Math.cos(a), 0, PI + i * 0.12, 0.07, 0.15, 0.04));
    }
    B.ag(s, bas);

    // Dolgun fitilli turuncu örgü bere + tepede kabarık ponpon
    const T = 0xff7a18, TK = 0xe35f08;
    const b = [
      p(B.yarimKure(24), T, BC[0], BC[1], BC[2], BT, 0, 0, BSX, 0.345, BSZ)
    ];
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 6, r = 1.006 / Math.hypot(Math.cos(a) / BSX, Math.sin(a) / BSZ);
      b.push(p(B.simit(1, 0.026, PI, 30), TK, BC[0], BC[1], BC[2], BT, a, 0, r, 0.348, r));
    }
    b.push(p(B.lathe([[0.97, -0.052], [1.04, -0.046], [1.075, -0.012], [1.075, 0.024], [1.04, 0.052], [0.97, 0.058]], 30), T, BC[0], BC[1], BC[2], BT, 0, 0, BSX, 1, BSZ));
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * PI * 2, [x, y, z] = bere(Math.sin(a) * BSX * 1.055, 0.004, -Math.cos(a) * BSZ * 1.055);
      b.push(p(B.kapsul(0.0115, 0.058), TK, x, y, z, BT, 0, 0));
    }
    const [px, py, pz] = bere(0, 0.41, 0);
    const P = 0xff9e3d, PG = 0xffe4bd;
    b.push(p(kure(16), P, px, py, pz, 0, 0, 0, 0.090));
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * PI * 2, e = i % 2 ? 0.35 : -0.25;
      b.push(p(kure(10), i % 2 ? PG : P, px + Math.cos(a) * 0.066 * Math.cos(e), py + Math.sin(e) * 0.066, pz + Math.sin(a) * 0.066 * Math.cos(e), 0, 0, 0, 0.045));
    }
    b.push(p(kure(10), PG, px, py + 0.070, pz, 0, 0, 0, 0.048));
    B.kepEkle(B.ag(b, bas));
  },
  ekle(B) {
    const { p, kure, kapsul, simit, yKutu, lathe, R, govde } = B;
    const m = [
      p(lathe(PALTO, 30), R.ust, 0, 0, 0, 0, 0, 0, 1, 1, PALTO_Z),
      p(simit(0.272, 0.016, PI * 2, 30), R.ust2, 0, -0.068, 0, PI / 2, 0, 0, 1, PALTO_Z, 1),
      p(simit(0.125, 0.052, PI * 2, 20), R.ust, 0, 0.535, 0.06, PI / 2 + 0.45, 0, 0, 1, 1.2, 1),
      p(kure(16), R.ust, 0, 0.43, 0.165, -0.25, 0, 0, 0.17, 0.12, 0.05)
    ];
    // Katlı yağmurluk yaka kanatları
    for (const k of [-1, 1]) m.push(p(kure(14), R.ust2, k * 0.074, 0.525, -0.132, -0.78, -k * 0.34, -k * 0.22, 0.096, 0.024, 0.072));
    for (let y = -0.05; y <= 0.51; y += 0.045) {
      const q = onYuzey(0.012, y, 0.003);
      m.push(p(yKutu(0.05, 0.052, 0.012, 0.006), R.ust2, q.x, q.y, q.z, q.rx, q.ry, 0));
    }
    const cit = [];
    for (const k of [-1, 1]) {
      const q = onYuzey(k * 0.15, 0.08, 0.006);
      m.push(p(yKutu(0.11, 0.05, 0.016, 0.01), R.ust2, q.x, q.y, q.z, q.rx, q.ry, 0));
      const q2 = onYuzey(k * 0.15, 0.0, 0.002);
      m.push(p(kapsul(0.006, 0.1), R.ust2, q2.x, q2.y, q2.z, q2.rx, q2.ry, PI / 2));
      const q3 = onYuzey(k * 0.15, 0.075, 0.016);
      cit.push(p(kure(8), 0xeef0f2, q3.x, q3.y, q3.z, 0, q3.ry, 0, 0.013, 0.013, 0.006));
    }
    for (const y of [0.49, 0.38, 0.27, 0.15, 0.03]) {
      const q = onYuzey(0.012, y, 0.011);
      cit.push(p(simit(0.017, 0.006, PI * 2, 12), 0xeef0f2, q.x, q.y, q.z, q.rx, q.ry, 0));
      cit.push(p(kure(8), 0x8f96a3, q.x, q.y, q.z, q.rx, q.ry, 0, 0.01, 0.01, 0.006));
    }
    B.ag(m, govde);
    B.ag(cit, govde, B.M.goz);
  }
};
