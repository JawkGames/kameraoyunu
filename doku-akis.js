// DOKU AKIŞI: doku ilk çizildiğinde iner (ya da modelin içinden açılır), ekran kartına geçince ana bellekteki kopyası kapanır,
// başka oyuna geçince ekran kartından da atılır; yeniden çizilirse kendiliğinden geri gelir. Böylece bellekte yalnız oynanan oyunun dokuları durur.
// Nasıl: üç.js bir dokuyu her bağlayışında t.version değerine bakar; bu okuma "doku kullanılıyor" demektir (oyun kodunun bir şey yapması gerekmez).
export function dokuAkisKur({ THREE, izle }) {
  const K = new Set(), kapanacak = new Set(), klon = THREE.Texture.prototype.clone; let kare = 1, enBuyuk = 4096;
  // getir(enBuyuk) → Promise<ImageBitmap | HTMLImageElement>; k.durum: 0 yok, 1 geliyor, 2 ana bellekte, 3 yalnız ekran kartında
  function bagla(t, getir, ad = "") { const k = { getir, ad, L: [], yaz: [], durum: 0, son: 0, no: 0, s: 0, w: 1, h: 1, kapat: 0 }; K.add(k); ekle(k, t); return t; }
  function ekle(k, t) {
    let v = 0; k.L.push(t); k.yaz.push(x => { v = x; });
    Object.defineProperty(t, "version", { configurable: true, get() { k.son = kare; if (!k.durum) iste(k); return v; }, set(x) { v = x; } });
    t.clone = function () { const sv = this.source.version, c = klon.call(this); if (k.durum !== 2) this.source.version = sv; delete c.version; c.version = 0; ekle(k, c); if (k.durum === 2) k.yaz.at(-1)(++k.s); else if (k.durum === 3) iste(k); return c; };      // tekrar sayısı farklı kopya: aynı resim, aynı ekran kartı dokusu
    t.onUpdate = () => { if (k.durum === 2 && !k.kapat) { k.kapat = kare + 2; kapanacak.add(k); } };
  }
  function iste(k) {
    k.durum = 1; const no = ++k.no;
    izle(k.getir(enBuyuk).then(i => { if (k.no !== no) { i.close?.(); return; } const s = k.L[0].source; k.w = i.width; k.h = i.height; s.data = i; s.needsUpdate = true; k.durum = 2; k.kapat = 0; k.s++; for (const f of k.yaz) f(k.s); }), k.ad);
  }
  function kapat(k) { const s = k.L[0].source, d = s.data; if (d?.close) { s.data = { width: k.w, height: k.h }; d.close(); } k.durum = 3; k.kapat = 0; }
  function at(k) { const s = k.L[0].source; for (let i = 0; i < k.L.length; i++) { k.L[i].dispose(); k.yaz[i](0); } s.data?.close?.(); s.data = null; k.durum = 0; k.kapat = 0; k.no++; kapanacak.delete(k); }
  return {
    bagla, get kare() { return kare; }, enBuyuk(x) { enBuyuk = x; },
    guncelle() { kare++; for (const k of kapanacak) if (kare > k.kapat) { kapanacak.delete(k); if (k.durum === 2) kapat(k); } },
    birak(yas = 4) { let n = 0; for (const k of K) if (k.durum >= 2 && k.son < kare - yas) { at(k); n++; } return n; },      // son `yas` karede çizilmeyen dokular ekran kartından atılır
    kayip() { for (const k of K) if (k.durum >= 2) at(k); },      // ekran kartı bağlamı yitip geri geldi: hepsi yeniden iner
    bilgi() { let n = 0, b = 0; for (const k of K) if (k.durum >= 2) { n++; b += k.w * k.h * 5.33; } return { n, MB: Math.round(b / 1e6) }; }
  };
}
// WebP başlığından en / boy (küçülterek açmak için)
export function webpBoyut(b) {
  const t = String.fromCharCode(b[12], b[13], b[14], b[15]);
  if (t === "VP8X") return [1 + (b[24] | b[25] << 8 | b[26] << 16), 1 + (b[27] | b[28] << 8 | b[29] << 16)];
  if (t === "VP8 ") return [(b[27] << 8 | b[26]) & 0x3fff, (b[29] << 8 | b[28]) & 0x3fff];
  if (t === "VP8L") return [1 + ((b[22] & 0x3f) << 8 | b[21]), 1 + ((b[24] & 0xf) << 10 | b[23] << 2 | (b[22] & 0xc0) >> 6)];
  return null;
}
