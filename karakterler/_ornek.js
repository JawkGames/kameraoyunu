// ÖRNEK tanım (oyunda kullanılmaz): yeni çocuk eklerken bu dosyayı kopyala.
export default {
  id: "ornek", ad: "Örnek", cinsiyet: "kiz",
  ust: "tisort", alt: "etek",
  renk: { ten: 0xf6cfae, sac: 0x5b3420, sacAcik: 0x7a4a2c, sacKoyu: 0x3a2012, goz: 0x3d6e3a, ust: 0xffb5d0, yaka: 0xff7fae, alt: 0x7c5cff, kemer: 0x5a3fd6, ayakkabi: 0xff5c8a, bagcik: 0xffffff, corap: 0xffffff },
  sac(B) {
    const { p, kure, kapsul, R, bas } = B;
    const s = [p(kure(24), R.sac, 0, 0.07, 0.035, 0, 0, 0, 0.315, 0.295, 0.305)];
    for (let i = -3; i <= 3; i++) s.push(p(kure(10), i % 2 ? R.sacAcik : R.sac, i * 0.06, 0.2 - Math.abs(i) * 0.012, -0.235 + Math.abs(i) * 0.02, 0.5, 0, i * 0.2, 0.055, 0.07, 0.05));
    B.ag(s, bas);
    for (const k of [-1, 1]) {       // iki at kuyruğu (sallanır)
      const g = B.orguEkle(B.grup(bas, k * 0.27, 0.12, 0.08));
      B.ag([p(kure(12), R.sac, k * 0.04, -0.12, 0, 0, 0, k * 0.3, 0.075, 0.16, 0.075), p(B.simit(0.04, 0.014), R.ust, 0, 0, 0, 0, PI2, 0)], g);
    }
  }
};
const PI2 = Math.PI / 2;
