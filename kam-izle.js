// KAMERA İZLEYİCİ: oyunun istediği kamera yerini (hPoz / hBak) GECİKMESİZ izler. Eskiden kamera hedefe saniyede 4 kat hızla yaklaşıyordu;
// bu, oyuncunun her hareketini ekranda ~250 ms geciktiriyordu. Artık sürekli harekette gecikme sıfırdır.
// Oyun kamerayı bir anda başka yere koyarsa (yeniden doğma, bitiş görüntüsü, bölüm başı) aradaki fark saklanır ve sönerek kapanır: görüntü kesilmez.
//   izle(poz, bak, dt, hiz): her karede; hiz > 0 → arkadan takip kamerası (1 / hiz sn yumuşak izler), 0 → doğrudan
//   kur(poz, bak): kamerayı oraya koyar (oyun açılışı)
const SONME = 5, ESIK = .5, ESIK_ACI = .06;      // sönme hızı (1/sn) • sıçrama sayılan sapma (m) • bakış noktasında uzaklığın payı
const kanal = () => ({ o: [0, 0, 0], v: [0, 0, 0], f: [0, 0, 0] });
export class KamIz {
  constructor(poz, bak) { this.poz = poz; this.bak = bak; this.p = kanal(); this.b = kanal(); this.yeni = true; }
  kur(hp, hb) { this.yeni = false; for (const [k, h, c] of [[this.p, hp, this.poz], [this.b, hb, this.bak]]) { k.o[0] = h.x; k.o[1] = h.y; k.o[2] = h.z; k.v.fill(0); k.f.fill(0); c.x = h.x; c.y = h.y; c.z = h.z; } }
  izle(hp, hb, dt, hiz = 0) {
    if (this.yeni) return this.kur(hp, hb);
    const uz = Math.hypot(hp.x - hb.x, hp.y - hb.y, hp.z - hb.z), s = Math.exp(-dt * SONME), y = hiz > 0 ? 1 - Math.exp(-dt * hiz) : 1;
    this.#adim(this.p, hp, this.poz, ESIK, dt, s, y); this.#adim(this.b, hb, this.bak, Math.max(ESIK, uz * ESIK_ACI), dt, s, y);
  }
  #adim(k, h, c, esik, dt, s, y) {
    const t = Math.max(dt, 1e-3), dx = h.x - k.o[0], dy = h.y - k.o[1], dz = h.z - k.o[2], bx = k.v[0] * t, by = k.v[1] * t, bz = k.v[2] * t;      // beklenen adım: önceki hızla sürseydi
    if (Math.hypot(dx - bx, dy - by, dz - bz) > esik + Math.hypot(bx, by, bz) * .6) { k.f[0] -= dx - bx; k.f[1] -= dy - by; k.f[2] -= dz - bz; k.v.fill(0); }
    else { k.v[0] = dx / t; k.v[1] = dy / t; k.v[2] = dz / t; }
    k.o[0] = h.x; k.o[1] = h.y; k.o[2] = h.z; k.f[0] *= s; k.f[1] *= s; k.f[2] *= s;
    c.x += (h.x + k.f[0] - c.x) * y; c.y += (h.y + k.f[1] - c.y) * y; c.z += (h.z + k.f[2] - c.z) * y;
  }
}
