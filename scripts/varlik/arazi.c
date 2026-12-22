// Yamaç Geçişi'nin arazisi: oyunun yükseklik kuralından başlar, uzak yamaçlara dağ ekler, damla erozyonuyla (su aşındırması) gerçek dere yatakları ve
// moloz konileri açar, sonra gölgelenme (AO) ve su akışını hesaplar. Uçuş hattının çevresi kurala bağlı kalır (çarpışma ile görüntü aynı).
// gcc -O3 -march=native -ffast-math arazi.c -o /tmp/arazi -lm && /tmp/arazi ../../assets/yamac.bin
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
#define H 2                 /* hücre / metre */
#define X0 -150
#define Z0 -80
#define NX 601
#define NZ 921
#define DER 13              /* aşınmanın en çok ineceği derinlik */
static float h[NZ][NX], b[NZ][NX], w[NZ][NX], fl[NZ][NX], ao[NZ][NX];
static unsigned s1 = 88172645; static float rn(void) { s1 ^= s1 << 13; s1 ^= s1 >> 17; s1 ^= s1 << 5; return (s1 & 0xffffff) / 16777216.f; }
static float hs(int x, int y) { unsigned n = x * 374761393u + y * 668265263u; n = (n ^ (n >> 13)) * 1274126177u; return ((n ^ (n >> 16)) & 0xffffff) / 16777216.f; }
static float gur(float x, float y) { int i = floorf(x), j = floorf(y); float f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hs(i, j) * (1 - f) + hs(i + 1, j) * f) * (1 - g) + (hs(i, j + 1) * (1 - f) + hs(i + 1, j + 1) * f) * g; }
static float fbm(float x, float y, int n) { float a = .5f, t = 0; for (int i = 0; i < n; i++) { t += a * gur(x, y); a *= .5f; float q = x * .8f - y * .6f; y = (x * .6f + y * .8f) * 2.03f + 7.1f; x = q * 2.03f + 3.7f; } return t; }
static float sirt(float x, float y, int n) { float a = .5f, t = 0, p = 1; for (int i = 0; i < n; i++) { float r = 1 - fabsf(2 * gur(x, y) - 1); r *= r; t += a * r * p; p = r; a *= .5f; float q = x * .8f - y * .6f; y = (x * .6f + y * .8f) * 2.07f + 5.3f; x = q * 2.07f + 1.9f; } return t; }
static float sm(float a, float c, float x) { x = (x - a) / (c - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
static float vadi(float z) { return 58 - z * .156f - 10.1f; }
static float kural(float x, float z) { float c = sinf(z * .022f) * 5, dx = fabsf(x - c), r = fmaxf(0, dx - 12.5f), rib = 1 + sinf(z * .073f + x * .15f) * .30f + sinf(z * .158f - x * .28f) * .19f; return vadi(z) + fminf(39, powf(r, 1.22f) * .46f * rib) + sinf(z * .6f + x * .41f) * fminf(1.7f, .13f + r * .085f) + sinf(z * .21f + x * .77f) * .59f; }
static float dere(float z) { return sinf(z * .022f) * 5 + sinf(z * .057f) * 2.05f; }
float dereY(float z) { float q = z / 9.f, i = floorf(q), f = q - i; return vadi(0) - .156f * 9 * (i + sm(.70f, 1.f, f)) - .62f; }      /* su yüzü: göletler ve küçük düşüler */
static void erozyon(int n) {
  for (int k = 0; k < n; k++) {
    float x = 14 + rn() * (NX - 30), y = 14 + rn() * (NZ - 30), dx = 0, dy = 0, hiz = 1, su = 1, yuk = 0;
    for (int t = 0; t < 90; t++) {
      int i = x, j = y; float u = x - i, v = y - j, a = h[j][i], c = h[j][i + 1], d = h[j + 1][i], e = h[j + 1][i + 1], gx = (c - a) * (1 - v) + (e - d) * v, gy = (d - a) * (1 - u) + (e - c) * u, h0 = a * (1 - u) * (1 - v) + c * u * (1 - v) + d * (1 - u) * v + e * u * v;
      dx = dx * .06f - gx * .94f; dy = dy * .06f - gy * .94f; float l = sqrtf(dx * dx + dy * dy); if (l < 1e-5f) break; dx /= l; dy /= l; float x2 = x + dx, y2 = y + dy; if (x2 < 1 || y2 < 1 || x2 >= NX - 2 || y2 >= NZ - 2) break;
      int i2 = x2, j2 = y2; float u2 = x2 - i2, v2 = y2 - j2, h1 = h[j2][i2] * (1 - u2) * (1 - v2) + h[j2][i2 + 1] * u2 * (1 - v2) + h[j2 + 1][i2] * (1 - u2) * v2 + h[j2 + 1][i2 + 1] * u2 * v2, dh = h1 - h0, kap = fmaxf(-dh, .012f) * hiz * su * 2.6f; fl[j][i] += su;
      if (yuk > kap || dh > 0) { float q = dh > 0 ? fminf(dh, yuk) : (yuk - kap) * .26f; yuk -= q; h[j][i] += q * (1 - u) * (1 - v); h[j][i + 1] += q * u * (1 - v); h[j + 1][i] += q * (1 - u) * v; h[j + 1][i + 1] += q * u * v; }
      else { float q = fminf((kap - yuk) * .16f, -dh * .8f), al = h[j][i] - (b[j][i] - DER); if (al < 3) q *= al < 0 ? 0 : al / 3; if (i < 12 || j < 12 || i > NX - 13 || j > NZ - 13) q = 0; float R = 2.6f, T = 0, W[7][7]; for (int m = -3; m <= 3; m++) for (int p = -3; p <= 3; p++) { float o = R - sqrtf((i + p - x) * (i + p - x) + (j + m - y) * (j + m - y)); o = o > 0 ? o : 0; if (j + m < 0 || i + p < 0 || j + m >= NZ || i + p >= NX) o = 0; W[m + 3][p + 3] = o; T += o; } for (int m = -3; m <= 3; m++) for (int p = -3; p <= 3; p++) if (W[m + 3][p + 3] > 0) h[j + m][i + p] -= q * W[m + 3][p + 3] / T; yuk += q; }
      hiz = sqrtf(fmaxf(0, hiz * hiz - dh * 3.4f)); su *= .985f; x = x2; y = y2; if (hiz < .02f && dh >= 0) break; }
  }
}
static void kayma(int n, float tan_) { for (int k = 0; k < n; k++) for (int j = 1; j < NZ - 1; j++) for (int i = 1; i < NX - 1; i++) { float mx = 0; int a = 0, c = 0; for (int m = -1; m < 2; m++) for (int p = -1; p < 2; p++) { float d = h[j][i] - h[j + m][i + p]; if (d > mx) { mx = d; a = m; c = p; } } float e = mx - tan_ / H * (a && c ? 1.414f : 1); if (e > 0) { h[j][i] -= e * .24f; h[j + a][i + c] += e * .24f; } } }
int main(int ac, char** av) {
  for (int j = 0; j < NZ; j++) for (int i = 0; i < NX; i++) { float x = X0 + (float)i / H, z = Z0 + (float)j / H, c = sinf(z * .022f) * 5, dx = fabsf(x - c), k = kural(x, z), uz = sm(26, 74, dx), r = fmaxf(0, dx - 12.5f), dg = sirt(x * .011f + 3, z * .011f + 9, 6), t = vadi(z) + fminf(46, powf(r, 1.18f) * .50f * (1 + .5f * (fbm(x * .03f, z * .03f, 3) - .5f)));
    t += sm(34, 118, dx) * (22 + 118 * dg * dg) + sm(14, 30, dx) * (fbm(x * .11f, z * .11f, 5) - .48f) * 9 + (sirt(x * .05f + 11, z * .05f, 5) - .35f) * 15 * sm(16, 40, dx);      /* dağ, kaya çıkıntısı */
    { float y = t * .19f + fbm(x * .02f, z * .02f, 2) * 2.2f, f = y - floorf(y), b2 = (floorf(y) + sm(.12f, .88f, f)) / .19f - (fbm(x * .02f, z * .02f, 2) * 2.2f) / .19f; t += (b2 - t) * .46f * sm(15, 30, dx) * sm(.38f, .55f, fbm(x * .017f + 31, z * .017f, 3)); }      /* yatay kaya tabakaları (basamak) */
    t += (fbm(x * .06f + 5, z * .06f, 4) - .5f) * 3.4f + (fbm(x * .35f, z * .35f, 4) - .47f) * (.8f + 1.0f * sm(12.5f, 26, dx)) - .5f; b[j][i] = h[j][i] = t; (void)k; (void)uz; w[j][i] = sm(9, 30, dx); }
  erozyon(420000); kayma(14, 2.1f); memset(fl, 0, sizeof fl); erozyon(200000); kayma(2, 2.8f);
  // Uçuş hattı: kuraldan sapma sınırlı; dere yatağı oyulur
  for (int j = 0; j < NZ; j++) for (int i = 0; i < NX; i++) { float x = X0 + (float)i / H, z = Z0 + (float)j / H, c = sinf(z * .022f) * 5, dx = fabsf(x - c), k = kural(x, z), v = sm(20, 36, dx), d = h[j][i] - b[j][i], ds = d > .5f ? .5f : d < -1.6f ? -1.6f : d; h[j][i] = b[j][i] + ds + (d - ds) * v; { float us = k + .9f + 500 * sm(26, 60, dx) + 1.6f * sm(11, 6, dx); if (h[j][i] > us) h[j][i] = us + (h[j][i] - us) * .15f; }
    float a = fabsf(x - dere(z)), gen = 2.7f + .8f * sinf(z * .11f) + .5f * sinf(z * .29f), y = dereY(z), yat = y - .85f + .25f * gur(x * 1.3f, z * 1.3f), kiy = y + .16f + .35f * gur(x * .7f, z * .7f), o = sm(gen + 4.2f, gen + .6f, a), i2 = sm(gen + .3f, gen - 1.6f, a), hh = h[j][i] * (1 - o) + kiy * o; h[j][i] = hh * (1 - i2) + yat * i2; }
  // AO: 14 yönde ufuk açısı
  for (int j = 0; j < NZ; j++) for (int i = 0; i < NX; i++) { float T = 0; for (int a = 0; a < 14; a++) { float q = a * 6.2832f / 14 + hs(i, j) * .4f, cx = cosf(q), cz = sinf(q), e = 0; for (float r = 1; r < 64; r *= 1.45f) { int m = j + cz * r + .5f, p = i + cx * r + .5f; if (m < 0 || p < 0 || m >= NZ || p >= NX) break; float t = (h[m][p] - h[j][i]) * H / r; if (t > e) e = t; } T += 1 - e / sqrtf(1 + e * e); } ao[j][i] = T / 14; }
  FILE* f = fopen(av[1], "wb"); int32_t bs[6] = { NX, NZ, X0, Z0, H, 0 }; fwrite(bs, 4, 6, f); float mn = 1e9, mx = -1e9; for (int j = 0; j < NZ; j++) for (int i = 0; i < NX; i++) { if (h[j][i] < mn) mn = h[j][i]; if (h[j][i] > mx) mx = h[j][i]; } fwrite(&mn, 4, 1, f); fwrite(&mx, 4, 1, f);
  static uint16_t q[NZ][NX]; static uint8_t g[NZ][NX][2]; double tf = 0; for (int j = 0; j < NZ; j++) for (int i = 0; i < NX; i++) { q[j][i] = (h[j][i] - mn) / (mx - mn) * 65535 + .5f; g[j][i][0] = ao[j][i] * 255; float L = logf(1 + fl[j][i]) / logf(400); g[j][i][1] = (L > 1 ? 1 : L) * 255; tf += fl[j][i]; }
  fwrite(q, 1, sizeof q, f); fwrite(g, 1, sizeof g, f); fclose(f); printf("yükseklik %.1f .. %.1f  akış ort %.2f\n", mn, mx, tf / NX / NZ); return 0;
}
