// Patlama takımı: oyunların ortak çağrıları (ates, duman, parcaAt, halka, isik, patla) parcacik.js üstünde. Işık her oyunun kendi grubunda durur.
export default function efektYap(O) {
  const { THREE } = O; let L = null;
  const kur = grup => { if (L) return; L = new THREE.PointLight(0xffa050, 0, 22, 1.7); L.userData.dusukKapat = true; grup.add(L); };
  const rs = () => Math.random() - .5;
  const ates = (x, y, z, boy, omur) => { O.par.ates(x, y, z, boy * .8, omur * 1.25); if (Math.random() < .7) O.par.kivilcim(x, y, z, 3, 0xffa040, 3 + boy * 2, .04); };
  const duman = (x, y, z, boy, omur, gec = 0, koyu = .3, renk = null) => O.par.ekle(x, y, z, { tur: 1, renk: renk ?? new THREE.Color(koyu, koyu, koyu * 1.03).getHex(), yog: renk === null ? .72 : .5, boy: boy * .75, buyu: 2.7, sure: omur * 1.9, gec, vx: rs() * boy, vy: (.8 + Math.random() * .9) * boy, vz: rs() * boy, yer: -.12, sur: .9, sek: 0 });
  const parcaAt = (x, y, z, adet, guc, renkler, boy, ince = false) => O.par.enkaz(x, y, z, adet, guc, renkler, boy, ince);
  const halka = (x, y, z, boy) => { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, h = boy * (3.2 + Math.random() * 1.4); O.par.ekle(x + Math.cos(a) * boy * .3, y + .1, z + Math.sin(a) * boy * .3, { tur: 1, renk: 0x9a8b74, yog: .42, boy: boy * .42, buyu: 2.8, sure: .9 + Math.random() * .5, vx: Math.cos(a) * h, vy: .5 + Math.random() * .7, vz: Math.sin(a) * h, yer: .2, sur: 2.6, sek: 0 }); } };
  const isik = (x, y, z, guc) => { if (!L) return; L.position.set(x, y, z); L.intensity = Math.max(L.intensity, guc * 7); };
  // Büyük patlama: iç içe ateş topları, yükselen kara duman sütunu, savrulan enkaz, uzun kıvılcımlar, yerde toz dalgası
  function patla(x, y, z, boy, renkler, yerde, sessiz) {
    for (let i = 0; i < 9; i++) O.par.ates(x + rs() * boy * 1.1, y + Math.random() * boy * .7, z + rs() * boy * 1.1, boy * (.5 + Math.random() * .6), .55 + Math.random() * .45, { gec: i * .018, vy: 1 + Math.random() * 1.4, vx: rs() * boy * 2, vz: rs() * boy * 2 });
    for (let i = 0; i < 10 + boy * 5; i++) duman(x + rs() * boy * 1.3, y + Math.random() * boy * .8, z + rs() * boy * 1.3, boy * (.7 + Math.random() * .7), 1.2 + Math.random() * 1.1, .10 + Math.random() * .3, .10 + Math.random() * .13);
    parcaAt(x, y, z, Math.round(8 + boy * 9), 4.5 + boy * 3.5, renkler || [0x26262a, 0x4c4a42, 0x33302b], .16 * Math.sqrt(boy)); O.par.kivilcim(x, y, z, Math.round(16 + boy * 14), 0xff9a3a, 8 + boy * 4, .06);
    if (yerde) halka(x, .05, z, boy); isik(x, y + .8, z, 9 * boy); if (!sessiz) { O.cal("patlama", Math.min(1, .55 + .3 * boy), .88 + Math.random() * .24); O.sarsinti(Math.min(.55, .12 + .17 * boy)); }
  }
  return { kur, ates, duman, parcaAt, halka, isik, patla, guncelle(dt) { if (L) L.intensity *= Math.exp(-dt * 7); }, sifirla() { if (L) L.intensity = 0; O.par.sifirla(); } };
}
