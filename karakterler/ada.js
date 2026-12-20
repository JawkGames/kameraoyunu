// Şeker — kapak görselindeki kaya tırmanan tatlı sarışın kız: porselen-pembe açık ten, büyük parlak mavi gözler,
// yumuşak ayrık kaküllü ve uçları içe kıvrılan bal sarısı küt (bob) saç, başın sol üst yanında canlı kırmızı fiyonk toka,
// beyaz bebe yakalı ve karpuz kollu, beyaz puantiyeli gök mavisi elbise, fırfırlı beyaz çorap, kırmızı rugan ayakkabı.
const PI = Math.PI;

function yuzey(cx, cy, cz, a, b, c, x, y, onde = true) {
  const t = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2;
  const z = cz + (onde ? -1 : 1) * c * Math.sqrt(Math.max(0, t));
  let nx = (x - cx) / (a * a), ny = (y - cy) / (b * b), nz = (z - cz) / (c * c);
  const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
  if (onde) return { x, y, z, rx: Math.atan2(ny, -nz), ry: -Math.asin(nx) };
  return { x, y, z, rx: -Math.atan2(ny, nz), ry: PI + Math.asin(nx) };
}

export default {
  id: "ada", ad: "Şeker", cinsiyet: "kiz",
  ust: "elbise",
  renk: {
    ten: 0xfcdbc9, tenGolge: 0xedb39d, yanak: 0xff94a2, dudak: 0xd45059,
    goz: 0x2979de, kirpik: 0x362216, kas: 0xb58336,
    sac: 0xedb947, sacAcik: 0xf7cd65, sacKoyu: 0xd49c35,
    ust: 0x8cc8f5, ust2: 0xffffff, yaka: 0xffffff, etekSus: 0xffffff,
    corap: 0xffffff, ayakkabi: 0xd91e38, taban: 0xffffff, bagcik: 0xd91e38,
    fiyonk: 0xe62238, fiyonkKoyu: 0xa81426, kayis: 0xa31228
  },
  sac(B) {
    const { p, kure, yarimKure, kapsul, R, bas } = B;
    const s = [
      p(kure(24), R.sac, 0, 0.08, 0.038, 0, 0, 0, 0.324, 0.304, 0.314),
      p(kure(16), R.sacAcik, 0, 0.235, 0.02, 0, 0, 0, 0.25, 0.13, 0.24)
    ];
    for (const k of [-1, 1]) s.push(p(yarimKure(20), R.sacKoyu, 0, 0.0, 0.03, 0, k * 0.55 - PI / 2, -PI / 2, 0.24, 0.3, 0.32));

    // Çene hizasında yumuşakça içe kıvrılan ipeksi küt (bob) saç tutamları
    const n = 17, bMax = 2.18;
    for (let i = 0; i < n; i++) {
      const b = -bMax + (2 * bMax * i) / (n - 1), on = Math.abs(b) > 1.82;
      const R0 = 0.296, t = 0.16, boy = on ? 0.31 : 0.39, yc = on ? -0.008 : 0.018;
      const renk = i % 4 === 1 ? R.sacKoyu : i % 4 === 3 ? R.sacAcik : R.sac;
      s.push(p(kapsul(0.058, boy), renk, R0 * Math.sin(b), yc, 0.032 + R0 * Math.cos(b) * 1.02, -t * Math.cos(b), 0, t * Math.sin(b)));
    }
    // Yanak yanında tatlı içe kıvrık ön uçlar
    for (const k of [-1, 1]) {
      s.push(p(kure(12), R.sacAcik, k * 0.258, -0.145, -0.115, 0.1, 0, -k * 0.42, 0.048, 0.078, 0.052));
    }

    // Kapaktaki gibi sert kase kesim yerine yumuşak, hafif aralı doğal bal sarısı kaküller (kaşlar açık)
    const kakul = [[-0.185, 0.188, 0.28], [-0.122, 0.205, 0.16], [-0.058, 0.212, 0.08], [0.008, 0.214, -0.04], [0.072, 0.210, -0.14], [0.135, 0.200, -0.24], [0.190, 0.184, -0.34]];
    kakul.forEach(([x, y, rz], i) => {
      const z = -0.258 + Math.abs(x) * 0.19;
      s.push(p(kure(14), i % 2 ? R.sacAcik : R.sac, x, y, z, 0.40, -x * 0.48, rz, 0.052, 0.084, 0.040));
    });
    B.ag(s, bas);
  },
  ekle(B) {
    const { p, kure, simit, kapsul, R, bas, govde, K } = B;
    // Başın sol üst yanında kapaktaki gibi canlı, dolgun kırmızı fiyonk toka
    const fg = B.grup(bas, -0.215, 0.262, -0.138);
    fg.rotation.set(-0.32, 0.68, 0.32);
    const f = [p(kure(12), R.fiyonk, 0, 0, -0.012, 0, 0, 0, 0.036, 0.040, 0.030)];
    for (const k of [-1, 1]) f.push(
      p(kure(14), R.fiyonk, k * 0.076, 0.008, 0, 0, 0, k * 0.24, 0.082, 0.060, 0.034),
      p(kure(10), R.fiyonkKoyu, k * 0.044, 0.003, -0.014, 0, 0, k * 0.24, 0.034, 0.032, 0.024),
      p(kapsul(0.017, 0.065), R.fiyonk, k * 0.032, -0.065, 0.004, 0, 0, k * 0.42)
    );
    B.ag(f, fg, B.M.goz);

    // Beyaz bebe yaka + puantiyeler
    const g = [];
    for (const k of [-1, 1]) g.push(p(kure(16), R.yaka, k * 0.072, 0.522, -0.132, 0.92, k * 0.34, k * -0.24, 0.10, 0.068, 0.020));
    const dot = (x, y, z, rx, ry, r = 0.021) => g.push(p(kure(8), 0xffffff, x, y, z, rx, ry, 0, r, r, 0.007));
    for (const [x, y] of [[0.12, 0.25], [-0.15, 0.3], [0.18, 0.4], [-0.08, 0.2], [0.05, 0.16], [-0.2, 0.42], [0.21, 0.22]]) {
      const q = yuzey(0, 0.31, 0, 0.258, 0.262, 0.186, x, y); dot(q.x, q.y, q.z - 0.006, q.rx, q.ry);
      const r = yuzey(0, 0.31, 0, 0.258, 0.262, 0.186, -x, y, false); dot(r.x, r.y, r.z + 0.006, r.rx, r.ry);
    }
    const etekR = y => y < -0.15 ? 0.352 + (-0.15 - y) * 0.2 : y < -0.05 ? 0.312 + (-0.05 - y) * 0.4 : 0.266 + (0.05 - y) * 0.45;
    const sira = [[-0.14, 0, 12], [-0.04, 0.26, 12], [0.06, 0, 10]];
    for (const [y, faz, n] of sira) for (let i = 0; i < n; i++) {
      const a = faz + (i / n) * PI * 2, r = etekR(y) + 0.008;
      dot(r * Math.sin(a), y, -r * Math.cos(a), 0, -a, 0.022);
    }
    B.ag(g, govde);

    for (const [diz, k] of [[K.solDiz, -1], [K.sagDiz, 1]]) {
      B.ag([
        p(simit(0.072, 0.016, PI * 2, 18), R.corap, 0, -0.27, 0, PI / 2, 0, 0),
        p(simit(0.082, 0.014, PI, 14), R.kayis, 0, -0.394, -0.07, -0.25, 0, 0),
        p(kure(8), 0xffe7a0, k * 0.084, -0.375, -0.075, 0, 0, 0, 0.014)
      ], diz, B.M.goz);
    }
  }
};
