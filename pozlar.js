// Interactive Game — Dans Pisti ve Şekil Duvarı'nın ortak poz tablosu (kollar + bacaklar).
// Kol açıları ekran düzleminde: 0 = aşağı, - ekranın solu (senin sol kolun), ±2,95 yukarı. L / R: [üst kol, ön kol] mutlak açı.
// B: bacak hedefleri 0..1 — yL / yR ayak yana açık, kL / kR diz yukarı (tek ayak üstünde), c çömelme. B yoksa bacağa bakılmaz.
const kis = (v, a, b) => v < a ? a : v > b ? b : v;
const sar = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const BEL_L = [-0.8, 0.9], BEL_R = [0.8, -0.9];
export const POZLAR = [
  { ad: "Eller yukarı", L: [-2.95, -2.95], R: [2.95, 2.95] }, { ad: "Kollar yana", L: [-1.57, -1.57], R: [1.57, 1.57] }, { ad: "V yap", L: [-2.3, -2.3], R: [2.3, 2.3] },
  { ad: "Sol yukarı, sağ yana", L: [-2.95, -2.95], R: [1.57, 1.57] }, { ad: "Sağ yukarı, sol yana", L: [-1.57, -1.57], R: [2.95, 2.95] },
  { ad: "Pazı göster", L: [-1.57, -3.07], R: [1.57, 3.07] }, { ad: "Disko sol", L: [-2.3, -2.3], R: [0.7, 0.7] }, { ad: "Disko sağ", L: [-0.7, -0.7], R: [2.3, 2.3] },
  { ad: "Sol el yukarı", L: [-2.95, -2.95], R: [0.15, 0.15] }, { ad: "Sağ el yukarı", L: [-0.15, -0.15], R: [2.95, 2.95] },
  { ad: "Kaktüs", L: [-1.57, -3.0], R: [1.57, 3.0] }, { ad: "Uçak", L: [-1.15, -1.15], R: [2.0, 2.0] }, { ad: "Eller belde", L: BEL_L, R: BEL_R },
  { ad: "Selam", L: [-1.57, -3.0], R: [0.15, 0.15] }, { ad: "Yarım kaktüs", L: [-0.15, -0.15], R: [1.57, 3.0] }, { ad: "Şimşek", L: [-2.6, -1.0], R: [0.9, 2.4] },
  // Bacaklı pozlar (zorluk arttıkça daha sık gelir)
  { ad: "Sol ayak yana", L: BEL_L, R: BEL_R, B: { yL: 1 } }, { ad: "Sağ ayak yana", L: BEL_L, R: BEL_R, B: { yR: 1 } },
  { ad: "Yıldız", L: [-2.3, -2.3], R: [2.3, 2.3], B: { yL: 1, yR: 1 } },
  { ad: "Flamingo sol", L: [-1.57, -1.57], R: [1.57, 1.57], B: { kL: 1 } }, { ad: "Flamingo sağ", L: [-1.57, -1.57], R: [1.57, 1.57], B: { kR: 1 } },
  { ad: "Çömel, kollar yukarı", L: [-2.95, -2.95], R: [2.95, 2.95], B: { c: 1 } },
  { ad: "Sol kol ve sol ayak yana", L: [-1.57, -1.57], R: [0.15, 0.15], B: { yL: 1 } }, { ad: "Sağ kol ve sağ ayak yana", L: [-0.15, -0.15], R: [1.57, 1.57], B: { yR: 1 } }];
const ayakGerek = pz => !!(pz.B && (pz.B.yL || pz.B.yR || pz.B.kL || pz.B.kR));
// Dans ayıcığı ön kolu üst kola göre açıyla çizer: aynı pozların göreli kopyası
export const POZ_GORELI = POZLAR.map(pz => ({ ad: pz.ad, B: pz.B, L: [pz.L[0], sar(pz.L[1] - pz.L[0])], R: [pz.R[0], sar(pz.R[1] - pz.R[0])] }));
const ANAH = ["yL", "yR", "kL", "kR", "c"];
export const bacakYeni = () => ({ gor: false, gorT: -1e9, yL: 0, yR: 0, kL: 0, kR: 0, c: 0 });
// Oyuncunun bacakları: ayak kalçadan ne kadar yana açık, bir ayak diğerinden ne kadar yukarıda, omuzlar ne kadar alçaldı (çömelme)
export function bacakOlc(H, m) {
  const sl = H.ayakSol, sg = H.ayakSag, gen = H.tgen || 0.2, gv = H.tgovde || 0.25;
  m.c = H.var === false ? 0 : kis(((H.oy - H.ty) / gv - 0.12) / 0.3, 0, 1);
  m.gor = H.var !== false && sl.g > 0.35 && sg.g > 0.35;
  if (!m.gor) { m.yL = m.yR = m.kL = m.kR = 0; return m; }
  m.gorT = performance.now();
  const yan = a => kis((Math.abs(a.x - H.kalcaX) / gen - 0.6) / 0.5, 0, 1);
  m.yL = yan(sl); m.yR = yan(sg);
  m.kL = kis(((sg.y - sl.y) / gv - 0.2) / 0.35, 0, 1); m.kR = kis(((sl.y - sg.y) / gv - 0.2) / 0.35, 0, 1);
  return m;
}
export const ayakGordu = m => performance.now() - m.gorT < 6000;
// Bacak farkı (kol hatasına eklenir): %30'a kadar eksik serbest; ayak gereken pozda ayaklar görünmüyorsa poz tutmamış sayılır
export function bacakHata(pz, m) {
  if (!pz || !pz.B) return 0;
  if (ayakGerek(pz) && !m.gor) return 0.7;
  let e = 0; for (const k of ANAH) e = Math.max(e, Math.abs(m[k] - (pz.B[k] || 0)) - 0.3);
  return e;
}
// Yeni poz: oran olasılıkla bacaklı poz (ayaklar son 6 sn içinde görünmediyse sadece çömelme, daha seyrek), yoksa sadece kollu poz
export function pozSec(liste, son, oran, ayakOk) {
  const bacakli = Math.random() < oran * (ayakOk ? 1 : 0.25), aday = [];      // ayak görünmüyorsa tek bacaksız poz (çömelme) seyrek gelsin
  for (let i = 0; i < liste.length; i++) if (i !== son && (bacakli ? (liste[i].B && (ayakOk || !ayakGerek(liste[i]))) : !liste[i].B)) aday.push(i);
  if (!aday.length) for (let i = 0; i < liste.length; i++) if (i !== son && !liste[i].B) aday.push(i);
  return aday[Math.floor(Math.random() * aday.length)];
}
export function bacakYumusat(g, h, s) { for (const k of ANAH) g[k] += (((h && h[k]) || 0) - g[k]) * s; }
// Oyuncağın bacakları: bize dönükse ekranın solundaki bacak oyuncağın sağ bacağıdır (ayna)
export function bacakYaz(k, Dd, b, bize) {
  const y = 0.6, d = 1.3, dz = 1.4;
  if (bize) { k.sagKalca.rotation.z = y * b.yL; k.solKalca.rotation.z = -y * b.yR; Dd.rUst += d * b.kL; Dd.rAlt -= dz * b.kL; Dd.lUst += d * b.kR; Dd.lAlt -= dz * b.kR; }
  else { k.solKalca.rotation.z = -y * b.yL; k.sagKalca.rotation.z = y * b.yR; Dd.lUst += d * b.kL; Dd.lAlt -= dz * b.kL; Dd.rUst += d * b.kR; Dd.rAlt -= dz * b.kR; }
  Dd.lUst += b.c; Dd.rUst += b.c; Dd.lAlt -= 1.7 * b.c; Dd.rAlt -= 1.7 * b.c; Dd.kalcaY -= 0.3 * b.c;
}
export function bacakSifirla(k) { if (k) { k.solKalca.rotation.z = 0; k.sagKalca.rotation.z = 0; } }
