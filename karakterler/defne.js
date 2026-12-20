// Cimcime — kapak ve ikon görselindeki sıcak esmer tenli, büyük kehribar-kahve gözlü, neşeli kız.
// Başının iki yanında yukarıda pembe-sarı çift lastik tokalı iki büyük kabarık kıvırcık afro topuz ve alnında tatlı bukleler.
// Karpuz kollu nane yeşili tişört (önünde dolgun pembe kalp), beyaz kenar şeritli turuncu şort, uzun beyaz çorap ve mor spor ayakkabı.
const PI = Math.PI;

function yonle(dx, dy, dz) {
  const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
  return [Math.atan2(-dy, dz), Math.asin(dx)];
}
function noktalar(n) {
  const a = [], g = PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), t = g * i; a.push([Math.cos(t) * r, y, Math.sin(t) * r]); }
  return a;
}

export default {
  id: "defne", ad: "Cimcime", cinsiyet: "kiz",
  ust: "tisort", alt: "sort",
  renk: {
    ten: 0x8e5638, tenGolge: 0x6b3d24, yanak: 0xc96258, dudak: 0x943b38, agizIc: 0x5c1822,
    goz: 0x472814, kirpik: 0x140c09, kas: 0x19100b,
    sac: 0x221814, sacAcik: 0x473329, sacKoyu: 0x110b09,
    ust: 0x84e3c2, yaka: 0x60c9a6, alt: 0xff8224, kemer: 0xffffff,
    tayt: 0xfafafa, corap: 0xfafafa, ayakkabi: 0x8549d6, taban: 0xffffff, bagcik: 0xffffff
  },
  sac(B) {
    const { p, kure, simit, R, bas } = B;
    const renk3 = i => [R.sac, R.sacAcik, R.sacKoyu][i % 3];
    const KY = 0.09, KZ = 0.048, SX = 0.320, SY = 0.284, SZ = 0.312;
    const s = [p(kure(24), R.sac, 0, KY, KZ, 0, 0, 0, SX, SY, SZ)];

    // Kafa üzerinde dolgun kıvırcık bukle dokusu
    let i = 0;
    for (const [nx, ny, nz] of noktalar(64)) {
      const x = nx * SX, y = KY + ny * SY, z = KZ + nz * SZ;
      if ((z < 0.02 && y < 0.175) || (Math.abs(x) > 0.2 && y < 0.06) || y < -0.16) continue;
      s.push(p(kure(8), renk3(i++), x * 1.015, y, z * 1.015, 0, 0, 0, 0.036, 0.032, 0.036));
    }

    // Alın çizgisinde ve şakaklarda kapaktaki gibi sevimli kıvrık bukleler (baby hairs)
    for (let k = -5; k <= 5; k++) {
      const x = k * 0.042, y = 0.184 + Math.abs(k) * 0.005 + (k % 2 ? 0.010 : 0);
      const q = 1 - (x / SX) ** 2 - ((y - KY) / SY) ** 2;
      const z = KZ - SZ * Math.sqrt(Math.max(0, q)) - 0.008;
      s.push(p(kure(8), renk3(k + 6), x, y, z, 0, 0, 0, 0.036, 0.034, 0.030));
    }
    for (const k of [-1, 1]) {
      s.push(
        p(simit(0.026, 0.007, PI * 1.25, 14), R.sac, k * 0.15, 0.168, -0.244, 0.2, -k * 0.4, k > 0 ? 0.2 : 1.9),
        p(kure(8), R.sacAcik, k * 0.264, 0.105, -0.122, 0, 0, 0, 0.035, 0.042, 0.032)
      );
    }

    // İki büyük, bulut gibi kabarık kıvırcık afro topuz + çift renkli (pembe & sarı) lastik tokalar
    for (const k of [-1, 1]) {
      const d = [k * 0.63, 0.77, 0.06], dl = Math.hypot(...d); d[0] /= dl; d[1] /= dl; d[2] /= dl;
      let t = 0.2;
      while (((t * d[0]) / SX) ** 2 + ((t * d[1] - KY) / SY) ** 2 + ((t * d[2] - KZ) / SZ) ** 2 < 1) t += 0.005;
      const tx = d[0] * (t + 0.01), ty = d[1] * (t + 0.01), tz = d[2] * (t + 0.01);
      const r = 0.162, cx = tx + d[0] * r * 0.84, cy = ty + d[1] * r * 0.84, cz = tz + d[2] * r * 0.84;
      s.push(p(kure(18), R.sac, cx, cy, cz, 0, 0, 0, r, r * 0.96, r));
      let j = 0;
      for (const [nx, ny, nz] of noktalar(34)) {
        if (nx * d[0] + ny * d[1] + nz * d[2] < -0.58) continue;
        s.push(p(kure(8), renk3(j++ + (k > 0 ? 1 : 0)), cx + nx * r * 0.94, cy + ny * r * 0.91, cz + nz * r * 0.94, 0, 0, 0, 0.058, 0.055, 0.058));
      }
      const [rx, ry] = yonle(...d);
      B.ag([
        p(simit(0.064, 0.022, PI * 2, 18), 0xff4f9a, tx, ty, tz, rx, ry, 0),
        p(simit(0.068, 0.020, PI * 2, 18), 0xffd23a, tx + d[0] * 0.024, ty + d[1] * 0.024, tz + d[2] * 0.024, rx, ry, 0)
      ], bas, B.M.goz);
    }
    B.ag(s, bas);
  },
  ekle(B) {
    const { p, kure, koni, kapsul, simit, govde, K } = B;
    // Göğüste dolgun pembe kalp
    B.ag([
      p(kure(14), 0xff5fa0, -0.030, 0.340, -0.184, 0, 0, 0, 0.038, 0.036, 0.014),
      p(kure(14), 0xff5fa0, 0.030, 0.340, -0.184, 0, 0, 0, 0.038, 0.036, 0.014),
      p(koni(16), 0xff5fa0, 0, 0.302, -0.182, 0, 0, PI, 0.062, 0.064, 0.014)
    ], govde);
    // Kapaktaki gibi beyaz kenar şeritli turuncu şort ve mor çizgili uzun beyaz çorap
    for (const [ub, k] of [[K.solKalca, -1], [K.sagKalca, 1]]) B.ag([
      p(simit(0.095, 0.015, PI * 2, 18), 0xffffff, 0, -0.168, 0, PI / 2, 0, 0),
      p(kapsul(0.011, 0.14), 0xffffff, k * 0.093, -0.08, 0)
    ], ub);
    for (const diz of [K.solDiz, K.sagDiz]) B.ag([
      p(simit(0.069, 0.013, PI * 2, 16), 0x9b6cf2, 0, -0.04, 0, PI / 2, 0, 0)
    ], diz);
  }
};
