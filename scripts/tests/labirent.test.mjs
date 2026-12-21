import test from 'node:test';
import assert from 'node:assert/strict';
import { labirentDurum, labirentAdim, yolAra } from '../../labirent.js';

const H = 2.65, hucre = s => [Math.round(s.x / H), Math.round(s.z / H)];

test('görev zinciri: her adım bir sonrakinin yolunu açar, sırayı atlamak mümkün değil', () => {
  const s = labirentDurum(false, false, () => 0.3);
  const yol = c => yolAra(s, hucre(s), c).length;
  assert.equal(yol([6, 3]), 0, 'kapı kapalıyken kol bölgesine geçilmez');
  s.kapi1 = 1; assert(yol([6, 3]) > 0); assert.equal(yol([1, 4]), 0, 'köprüsüz uçurum geçilmez');
  s.kopru = 1; assert(yol([1, 4]) > 0); assert.equal(yol([9, 5]), 0, 'ikinci kapı kapalı');
  s.kapi2 = 1; assert(yol([9, 5]) > 0); assert.equal(yol([5, 7]), 0, 'kepenk kapalı');
  s.kepenk = 1; assert(yol([5, 7]) > 0); assert(yol([13, 7]) > 0); assert.equal(yol([3, 10]), 0, 'buhar geçilmez');
  s.buhar = 0; assert(yol([3, 10]) > 0); assert.equal(yol([8, 9]), 0, 'çıkış kapısı kilitli');
  s.cikisKapi = 1; assert(yol([8, 9]) > 0);
});

test('kapalı kapı yürüyüşü durdurur, gölge uyanınca yaklaşır ve ışıkta yavaşlar', () => {
  const s = labirentDurum();
  for (let i = 0; i < 240; i++) labirentAdim(s, 1 / 60, 1, 0);
  assert(s.x / H < 3.6, 'kapının önünde durur');
  const yavas = (isik) => {
    const q = labirentDurum(); q.kapi1 = 1; q.av.aktif = true; q.av.bekle = 0; q.av.isikta = isik;
    q.x = 8 * H; q.z = 1 * H; const x0 = q.av.x;
    for (let i = 0; i < 60; i++) { q.av.isikta = isik; labirentAdim(q, 1 / 60, 0, 0); }
    return q.av.x - x0;
  };
  const karanlik = yavas(false), aydinlik = yavas(true);
  assert(karanlik > 0.8, 'gölge oyuncuya gelir');
  assert(aydinlik < karanlik * 0.4, 'ışıkta yavaşlar');
});

test('yakalanınca can gider ve son kontrol noktasına dönülür', () => {
  const s = labirentDurum(); s.kapi1 = 1; s.kontrol = [6, 1];
  s.av.aktif = true; s.av.bekle = 0; s.x = 3 * H; s.z = H; s.av.x = 3 * H + 0.3; s.av.z = H;
  labirentAdim(s, 1 / 60, 0, 0);
  assert.equal(s.can, 2); assert.deepEqual(hucre(s), [6, 1]); assert(s.av.bekle > 0);
});
