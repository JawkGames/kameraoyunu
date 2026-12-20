// Minnoş — kapak görselindeki sevimli Doğu Asyalı kız çocuk: porselen-şeftali açık ten, al yanaklar, çekik badem koyu gözler,
// kaşların üstünde dolgun düz kakül, yanaklarını çerçeveleyen düz şakak tutamları (hime kesim), tepede turuncu tokalı iki büyük yuvarlak topuz (odango),
// arkada omuza inen parlak düz siyah saç. Nane yeşili yakalı mont, kot mavisi etek, beyaz çorap, sarı ayakkabı.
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
const GOVDE = [[0, 0.31, 0, 0.258, 0.262, 0.186], [0, 0.458, 0, 0.296, 0.115, 0.176], [0, 0.1, 0, 0.245, 0.14, 0.18]];
const KABUK = [[0, 0.08, 0.055, 0.322, 0.302, 0.312]];
const KAFA = [[0, 0, 0, 0.3, 0.305, 0.285]];

export default {
  id: "lina", ad: "Minnoş", cinsiyet: "kiz",
  ust: "uzunKol", alt: "etek",
  renk: {
    ten: 0xfce2ce, tenGolge: 0xecb89b, yanak: 0xff8f9b, dudak: 0xd14d56,
    goz: 0x261610, kirpik: 0x120d12, kas: 0x18161d,
    sac: 0x161722, sacAcik: 0x353952, sacKoyu: 0x0b0c12,
    ust: 0x7fd8b8, ust2: 0x56b896, yaka: 0x56b896,
    alt: 0x4676b8, kemer: 0x355d96, etekSus: 0x355d96,
    corap: 0xffffff, ayakkabi: 0xffcc29, taban: 0xffffff, bagcik: 0xffffff
  },
  sac(B) {
    const { p, kure, kapsul, R, bas } = B;
    const s = [p(kure(24), R.sac, 0, 0.08, 0.055, 0, 0, 0, 0.322, 0.302, 0.312)];

    // Dolgun parlak düz kakül (alnın tamamını tatlıca örter, kaşların hemen üstünde temiz hizalı)
    for (let i = -5; i <= 5; i++) {
      const x = i * 0.036;
      const q = yuzey(KAFA, x, 0.188 + Math.abs(x) * 0.025, 0.026);
      s.push(p(kure(14), i === -2 || i === 3 ? R.sacAcik : R.sac, q.x, q.y + 0.008 * Math.sin(i * 1.5), q.z, q.rx * 0.72, q.ry, -x * 0.65 - 0.12, 0.056, 0.10, 0.033));
    }

    // Yanakları çerçeveleyen düz parlak şakak tutamları (kapaktaki Asyalı hime kesim yan perçemler)
    for (const k of [-1, 1]) {
      s.push(
        p(kapsul(0.038, 0.22), R.sac, k * 0.252, 0.035, -0.125, 0.10, k * 0.22, -k * 0.06),
        p(kapsul(0.032, 0.16), R.sacKoyu, k * 0.272, -0.015, -0.075, 0.08, k * 0.15, -k * 0.04),
        p(kure(10), R.sac, k * 0.244, -0.105, -0.135, 0, 0, k * 0.22, 0.034, 0.052, 0.028)
      );
    }

    // Düz saçta yumuşak mavi-gri parlaklık şeridi (melek halkası yansıması)
    for (const k of [-2, -1, 0, 1, 2]) {
      const q = yuzey(KABUK, k * 0.065, 0.285 - Math.abs(k) * 0.012, 0.006);
      s.push(p(kure(10), R.sacAcik, q.x, q.y, q.z, q.rx, q.ry, k * 0.18, 0.044, 0.013, 0.018));
    }

    // Arkada omuza inen düz parlak saç kütlesi
    s.push(p(kure(20), R.sac, 0, -0.10, 0.115, 0, 0, 0, 0.295, 0.315, 0.205));
    for (let i = 0; i <= 12; i++) {
      const a = -1.72 + i * (3.44 / 12);
      const x = Math.sin(a) * 0.285, z = Math.cos(a) * 0.255 + 0.038;
      const boy = 0.31 + Math.cos(a) * 0.03;
      s.push(p(kapsul(0.052, boy), i % 2 ? R.sac : R.sacKoyu, x, -0.155, z, 0.06 * Math.cos(a), 0, -Math.sin(a) * 0.06));
    }

    // Başın üstünde iki dolgun yuvarlak topuz (odango) + diplerinde canlı turuncu halkalar
    const lastik = [];
    for (const k of [-1, 1]) {
      const f = k * 0.50, dx = Math.sin(f), dy = Math.cos(f);
      const tx = dx * 0.22, ty = 0.075 + dy * 0.242;
      const bx = tx + dx * 0.132, by = ty + dy * 0.132, bz = 0.025;
      s.push(
        p(kure(18), R.sac, bx, by, bz, 0, 0, -f, 0.106, 0.100, 0.106),
        p(kure(10), R.sacAcik, bx - k * 0.028, by + 0.026, bz - 0.088, 0.3, 0, f + 0.6, 0.048, 0.015, 0.016)
      );
      const lx = tx + dx * 0.048, ly = ty + dy * 0.048;
      for (let j = 0; j < 10; j++) {
        const a = j / 10 * PI * 2, ca = Math.cos(a) * 0.068, sa = Math.sin(a) * 0.068;
        lastik.push(p(kure(8), j % 2 ? 0xff7b14 : 0xff9d3b, lx + ca * dy, ly - ca * dx, bz + sa, 0, 0, 0, 0.036, 0.032, 0.036));
      }
    }
    B.ag(s, bas);
    B.ag(lastik, bas, B.M.goz);
  },
  ekle(B) {
    const { p, kure, kapsul, simit, yKutu, R, govde } = B;
    const m = [];
    // Kapaktaki gibi katlı sevimli nane yakası + koyu nane ön pat
    for (const k of [-1, 1]) {
      m.push(p(kure(14), R.ust2, k * 0.072, 0.525, -0.132, -0.78, -k * 0.35, -k * 0.22, 0.095, 0.024, 0.072));
    }
    m.push(p(simit(0.218, 0.026, PI * 2, 26), R.ust2, 0, 0.17, 0, PI / 2, 0, 0, 1, 0.74, 1));
    const fer = [];
    for (let y = 0.19; y <= 0.52; y += 0.03) {
      const q = yuzey(GOVDE, 0, y, 0.005);
      m.push(p(yKutu(0.030, 0.034, 0.012, 0.004), R.ust2, q.x, q.y, q.z, q.rx, 0, 0));
      fer.push(p(yKutu(0.009, 0.016, 0.008, 0.002), 0xe6ebf0, q.x, q.y, q.z - 0.005, q.rx, 0, 0));
    }
    const qc = yuzey(GOVDE, 0, 0.48, 0.012);
    fer.push(p(yKutu(0.024, 0.048, 0.012, 0.006), 0xff8218, qc.x + 0.003, qc.y - 0.028, qc.z, qc.rx, 0, 0.05));
    for (const k of [-1, 1]) {
      const q = yuzey(GOVDE, k * 0.125, 0.23, 0.005);
      m.push(p(yKutu(0.098, 0.086, 0.014, 0.012), R.ust2, q.x, q.y, q.z, q.rx, q.ry, 0));
      const q3 = yuzey(GOVDE, k * 0.125, 0.272, 0.013);
      m.push(p(kapsul(0.008, 0.08), R.ust2, q3.x, q3.y, q3.z, q3.rx, q3.ry, PI / 2));
    }
    B.ag(m, govde);
    B.ag(fer, govde, B.M.goz);
  }
};
