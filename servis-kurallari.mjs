// Deterministic simulation. Rendering and device-specific input live in servis-gorevleri.js.
export const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
export const PANO = [[-3.3, 1.05], [0, 1.05], [3.3, 1.05], [-3.3, 3.65], [0, 3.65], [3.3, 3.65]];
export const CEPHE_SIRA = [1, 4, 0, 5, 2, 3];
const GECIS = [
  { yon: 1, uzak: 44, sure: 14, gen: .41 },
  { yon: -1, uzak: 59, sure: 12, gen: .46 },
  { yon: 1, uzak: 74, sure: 13, gen: .49 },
  { yon: -1, uzak: 39, sure: 11.5, gen: .43 },
];
export const PIT_SIRA = [0, 3, 1, 2];
export const PIT_BAS = .55, PIT_SON = .84, PIT_DONGU = 1.3;

export function cepheYeni() {
  return { x: 0, y: 2.35, kir: PANO.map(() => 1), adim: 0, puan: 0, bitti: false };
}
export function cepheAdim(s, g, dt) {
  if (s.bitti) return;
  s.x = sinir(s.x + g.x * dt * 3.9, -4.45, 4.45);
  s.y = sinir(s.y + g.y * dt * 3.2, .45, 4.35);
  const i = CEPHE_SIRA[s.adim], [x, y] = PANO[i];
  if (g.is && Math.abs(s.x-x) < 1.3 && Math.abs(s.y-y) < .94) {
    const once = s.kir[i];
    s.kir[i] = Math.max(0, once - dt / 1.38);
    if (once > 0 && s.kir[i] === 0) {
      s.puan += 100; s.adim++; s.bitti = s.adim === PANO.length;
    }
  }
}

export const fenerYeni = () => ({ aci: 0, gecis: 0, gecisT: 0, kilit: 0, puan: 0, gemi: 0, bitti: false, dogru: false });
export function fenerRota(s) {
  const a = GECIS[Math.min(s.gecis, GECIS.length - 1)];
  const t = sinir(s.gecisT / a.sure, 0, 1);
  return { aci: a.yon * ((t * 2 - 1) * a.gen + Math.sin(t * Math.PI * 2) * .045), uzak: a.uzak + 8 * Math.sin(t * Math.PI), sure: a.sure };
}
export function fenerAdim(s, g, dt) {
  if (s.bitti) return;
  s.aci = sinir(s.aci + g.x * dt * .53, -.58, .58);
  s.gecisT += dt;
  const a = fenerRota(s);
  s.dogru = Math.abs(s.aci - a.aci) < .066;
  s.kilit = sinir(s.kilit + dt * (s.dogru ? 1 : -.84), 0, 2.15);
  if (s.kilit >= 2.15 || s.gecisT >= a.sure) {
    if (s.kilit >= 2.15) { s.gemi++; s.puan += 100 + Math.floor((a.sure - s.gecisT) * 5); }
    s.gecis++; s.gecisT = 0; s.kilit = 0; s.dogru = false;
    s.bitti = s.gecis === GECIS.length;
  }
}

export const pitYeni = () => ({ adim: 0, somun: 0, faz: 0, puan: 0, eski: 0, hata: 0, bekle: 0, bitti: false });
export const pitTaraf = s => (s.adim + s.somun) % 2 === 0 ? -1 : 1;
export function pitAdim(s, g, dt) {
  if (s.bitti) return;
  s.hata = Math.max(0, s.hata - dt);
  if (s.bekle > 0) { s.bekle -= dt; s.eski = g.taraf; return; }
  s.faz = (s.faz + dt) % PIT_DONGU;
  if (g.taraf && g.taraf !== s.eski) {
    if (g.taraf === pitTaraf(s) && s.faz >= PIT_BAS && s.faz <= PIT_SON) {
      s.somun++; s.puan += 25;
      if (s.somun === 3) { s.adim++; s.somun = 0; s.bitti = s.adim === PIT_SIRA.length; s.bekle = .5; }
      s.faz = 0;
    } else { s.hata = .45; s.puan = Math.max(0, s.puan - 3); }
  }
  s.eski = g.taraf;
}
