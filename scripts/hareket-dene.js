// Hareket algılama denemesi (kamerasız): index.html'deki ortak algılayıcıları (adimHiz, ayakGaz, direksiyon, yatis, yanKayma, elYuk, altSalla)
// sahte bir "kukla" pozuyla çalıştırır. Kukla, kameranın gördüğü noktaları (omuz, bilek, kalça, diz, ayak bileği) gerçekçi ölçülerde,
// kamera titremesiyle (MediaPipe gürültüsü) üretir. Her senaryonun beklenen aralığı yazılıdır; dışına çıkan HATA verir.
// Kullanım: node scripts/hareket-dene.js        (ayrıntı için: node scripts/hareket-dene.js -v)
"use strict";
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const bas = html.indexOf("const EN_OLU"), son = html.indexOf("return d.e;\n}", html.indexOf("function adimHiz(")) + 13;
if (bas < 0 || son < 13) { console.error("HATA: algılayıcı kodu index.html'de bulunamadı"); process.exit(1); }
const A = new Function("sinirla", "hasDeger", html.slice(bas, son) + "\nreturn { hareketEnerji, direksiyon, egilmeGaz, ayakGaz, yanKayma, elYuk, altSalla, yatis, adimHiz };")(
  (v, a, b) => Math.min(b, Math.max(a, v)), 1);
const AYRINTI = process.argv.includes("-v");

// ---- kukla: 16:9 kamera, oyuncu boyu ekranın ~%75'i, omuz genişliği ekran eninin ~%10'u ----
const ORAN = 16 / 9, OMUZ = 0.1, GOVDE = 0.23;
let tohum = 7; const rast = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647) * 2 - 1;
const nokta = (x, y, g = 0.95) => ({ x, y, z: 0, g });
// s: { gurultu, sway, zipla, adim: { genlik (ekran boyuna göre diz/ayak kalkışı), hz, sol, sag }, kol: { genlik, hz, sol, sag },
//      egim (rad: gövde yatışı), dir (rad: yumruk çizgisi), yumruk (eller göğüste), ayakKalk (sol ayak bileği kalkışı), ayakYok, kay (yana kayma),
//      acL / acR (sol / sağ ayak bileğinin dışa açılması, ekran enine göre; diz yarısı kadar), dar (iki ayağı birbirine yaklaştırma) }
function kukla(t, s) {
  const n = () => rast() * (s.gurultu ?? 0.003);
  const eg = s.egim || 0, bx = 0.5 + (s.sway ? Math.sin(t * PI2 * 0.5) * s.sway : 0) + (s.kay || 0) + Math.sin(eg) * GOVDE / ORAN,      // yana yatınca omuzlar kalçanın yanına kayar
    by = s.zipla ? -Math.abs(Math.sin(t * PI2 * 1)) * s.zipla : 0;
  const a = s.adim || {}, k = s.kol || {};
  const faz = t * PI2 * (a.hz || 1), kaz = t * PI2 * (k.hz || 1);
  const kalkL = a.sol ? Math.max(0, Math.sin(faz)) * a.genlik : 0, kalkR = a.sag ? Math.max(0, -Math.sin(faz)) * a.genlik : 0;
  const kolL = k.sol ? Math.sin(kaz) * k.genlik : 0, kolR = k.sag ? -Math.sin(kaz) * k.genlik : 0;
  const omY = 0.32 + by, kaY = omY + GOVDE, kx = bx - Math.sin(eg) * GOVDE / ORAN;
  const sL = nokta(bx - OMUZ / 2 + n(), omY - Math.tan(eg) * OMUZ / 2 * ORAN + n());      // gövde yatınca bir omuz alçalır
  const sR = nokta(bx + OMUZ / 2 + n(), omY + Math.tan(eg) * OMUZ / 2 * ORAN + n());
  let wL, wR;
  if (s.yumruk) {      // direksiyon: yumruklar göğüs önünde, çizgi s.dir açısıyla eğik
    const d = s.dir || 0, cx = bx, cy = omY + 0.1, r = OMUZ * 0.6;
    wL = nokta(cx - Math.cos(d) * r + n(), cy - Math.sin(d) * r * ORAN + n()); wR = nokta(cx + Math.cos(d) * r + n(), cy + Math.sin(d) * r * ORAN + n());
  } else { wL = nokta(bx - OMUZ * 0.7 + n(), kaY - kolL + n()); wR = nokta(bx + OMUZ * 0.7 + n(), kaY - kolR + n()); }
  const H = { oran: ORAN, gen: OMUZ, govde: GOVDE, tgen: OMUZ, tgovde: GOVDE, tx: 0.5, ty: 0.32, ox: bx, oy: omY,
    sol: Object.assign(wL, { sx: sL.x, sy: sL.y, ex: 0, ey: 0 }), sag: Object.assign(wR, { sx: sR.x, sy: sR.y, ex: 0, ey: 0 }),
    kalcaX: kx + n(), kalcaY: kaY + n(), kalcaG: 0.9,
    dizSol: nokta(kx - 0.03 + (s.dar || 0) / 2 - (s.acL || 0) / 2 + n(), kaY + 0.17 - kalkL * 0.8 + n(), s.dizYok ? 0.1 : 0.95), dizSag: nokta(kx + 0.03 - (s.dar || 0) / 2 + (s.acR || 0) / 2 + n(), kaY + 0.17 - kalkR * 0.8 + n(), s.dizYok ? 0.1 : 0.95),
    ayakSol: nokta(kx - 0.03 + (s.dar || 0) - (s.acL || 0) + n(), kaY + 0.33 - kalkL - (t > 2 ? s.ayakKalk || 0 : 0) + n(), s.ayakYok ? 0.1 : 0.9),
    ayakSag: nokta(kx + 0.03 - (s.dar || 0) + (s.acR || 0) + n(), kaY + 0.33 - kalkR + n(), s.ayakYok ? 0.1 : 0.9) };
  return H;
}
const PI2 = Math.PI * 2, DT = 1 / 30;
function olc(s, fn, sn = 8, isin = 3) {      // isin saniye ısınma, sonra ortalama
  const d = { e: 0 }; let top = 0, say = 0, en = -9, ek = 9;
  for (let i = 0; i < sn / DT; i++) { const v = fn(d, kukla(i * DT, s), DT); if (i * DT >= isin) { top += v; say++; en = Math.max(en, v); ek = Math.min(ek, v); } }
  return { ort: top / say, en, ek };
}
let hata = 0;
function bak(ad, v, alt, ust, ek = "") {
  const ok = v >= alt && v <= ust; if (!ok) hata++;
  if (!ok || AYRINTI) console.log((ok ? "  ok  " : "HATA  ") + ad.padEnd(52) + v.toFixed(2).padStart(6) + "   beklenen " + alt + "…" + ust + (ek ? "   " + ek : ""));
}
const TAM = 2.4;      // adimHiz ≈ 2.4 = tam hız (yeniOrtak.js surus, gazete)
const hiz = s => olc(s, A.adimHiz).ort / TAM;
const tum = (g, hz, kg = g, khz = hz) => ({ adim: { genlik: g, hz, sol: 1, sag: 1 }, kol: { genlik: kg, hz: khz, sol: 1, sag: 1 } });

console.log("Hareket algılama denemesi (kukla)");
// --- Eforlu yarışlar: uzuv kuralı ---
bak("Hiç kıpırdamıyor (kamera titremesi var)", hiz({}), 0, 0.03);
bak("Kıpırdamıyor, titreme çok (0.006)", hiz({ gurultu: 0.006 }), 0, 0.12);
const kip = g => olc({ gurultu: g }, A.hareketEnerji).en;
bak("Kırmızı ışık: duran oyuncu yakalanmaz (en yüksek enerji)", kip(0.004), 0, 1.0, "zor eşik 1.1");
bak("Kırmızı ışık: normal yürüyen yakalanır (adım, en düşük; eşik 0.4)", olc(tum(0.06, 1, 0.04), A.adimHiz).ek, 0.4, 9, "oyunlar2.js durkalk adimSinir");
bak("Kırmızı ışık: titreyen duran yakalanmaz (adım, en yüksek)", olc({ gurultu: 0.004 }, A.adimHiz).en, 0, 0.3, "zor eşik 0.3");
bak("Gövde sallanıyor, uzuvlar duruyor", hiz({ sway: 0.03 }), 0, 0.05);
bak("Yerinde zıplıyor (bütün vücut)", hiz({ zipla: 0.05 }), 0, 0.12);
const yavas = hiz(tum(0.03, 0.8, 0.02)), normal = hiz(tum(0.06, 1, 0.04)), hizli = hiz(tum(0.1, 1.6, 0.07)), cok = hiz(tum(0.14, 2.2, 0.1));
bak("Yavaş yürüyor (4 uzuv)", yavas, 0.03, 0.35);
bak("Normal yürüyor (4 uzuv)", normal, 0.2, 0.7);
bak("Hızlı koşuyor (4 uzuv)", hizli, 0.65, 1.2);
bak("Çok hızlı koşuyor (4 uzuv): üst sınır", cok, 0.9, 1.34, "üst sınır 3.2/2.4 = 1.33");
const yari = hiz({ adim: { genlik: 0.1, hz: 1.6, sol: 1, sag: 0 }, kol: { genlik: 0.07, hz: 1.6, sol: 0, sag: 1 } });
bak("Yarı uzuv (sağ kol + sol bacak) / 4 uzuv", yari / hizli, 0.38, 0.62);
const bacak = hiz({ adim: { genlik: 0.1, hz: 1.6, sol: 1, sag: 1 } });
bak("Sadece bacaklar / 4 uzuv", bacak / hizli, 0.3, 0.62, "kollar direksiyondaki oyunlarda ×2 (yurumeK 0.5)");
bak("Sadece bacaklar ×2 (direksiyonlu yürüme oyunları)", Math.min(1, bacak * 2), 0.5, 1, "hızlı yürüyüşte yarıdan çok, koşunca tam");
bak("Tek kol çılgınca sallanıyor (en çok 1/4)", hiz({ kol: { genlik: 0.25, hz: 3, sol: 1, sag: 0 } }), 0.15, 0.4);
const dizle = hiz(Object.assign(tum(0.1, 1.6, 0.07), { ayakYok: true }));
bak("Ayaklar kadrajda yok, dizle koşuyor / ayaklı", dizle / hizli, 0.6, 1.25);
bak("Hızlanınca hız artar (yavaş < normal < hızlı)", +(yavas < normal && normal < hizli && hizli <= cok), 1, 1);

// --- Araç gazı: bacak açma (ayakGaz) ---  omuz genişliği 0.1; normal duruşta ayak bilekleri arası 0.06 (omzun %60'ı)
const gaz = s => olc(s, A.ayakGaz, 6, 4).ort;
bak("Ayaklar bitişik (hazır ol): durur", Math.abs(gaz({ dar: 0.02 })), 0, 0.05);
bak("Normal duruş: yavaş", gaz({}), 0, 0.35);
bak("Yarım vücut (ayak yok, diz var) normal duruş: durur", Math.abs(gaz({ ayakYok: true })), 0, 0.05);
bak("Yarım vücut: sağ bacak açık, ileri", olc({ ayakYok: true, acR: 0 }, (d, H, dt) => { d.t = (d.t || 0) + dt; if (d.t > 2) H.dizSag.x += 0.035; return A.ayakGaz(d, H, dt); }, 6, 4).ort, 0.6, 1.01);
bak("Yarım vücut: sol bacak açık, geri", olc({ ayakYok: true }, (d, H, dt) => { d.t = (d.t || 0) + dt; if (d.t > 2) H.dizSol.x -= 0.035; return A.ayakGaz(d, H, dt); }, 6, 4).ort, -0.56, -0.25);
bak("Sağ ayağı biraz sağa açtı: yavaş (v5.153 kademeli)", gaz({ acR: 0.012 }), 0.03, 0.3);
bak("Sağ ayağı yarım adım sağa açtı: orta hız (v5.153 yarı tepki)", gaz({ acR: 0.035 }), 0.3, 0.7);
bak("Sağ ayağı bir adım sağa açtı: tam hız ileri", gaz({ acR: 0.07 }), 0.9, 1);
bak("Sol ayağı sola açtı: geri gider", gaz({ acL: 0.07 }), -0.56, -0.4);
bak("İki ayak birden açık: ileri", gaz({ acL: 0.04, acR: 0.04 }), 0.6, 1);
bak("Ayaklar ve dizler kadrajda değil: durur", gaz({ ayakYok: true, dizYok: true, acR: 0.07 }), 0, 0.01);
bak("Bitişik dururken yerinde yürüme: kıpırdamaz", Math.abs(gaz(Object.assign(tum(0.06, 1, 0.04), { dar: 0.02 }))), 0, 0.15);

// --- Direksiyon (yumruklar) ---
const dir = a => olc({ yumruk: 1, dir: a }, (d, H) => A.direksiyon(H) ?? 0, 3, 1).ort;
bak("Direksiyon düz: 0", Math.abs(dir(0)), 0, 0.05);
bak("Direksiyon 5° (titreme payı): ölü bölge", Math.abs(dir(5 * Math.PI / 180)), 0, 0.12);
bak("Direksiyon 20° sağa (hassasiyet yarı, v5.136)", dir(20 * Math.PI / 180), 0.08, 0.3);
bak("Direksiyon 35° sağa", dir(35 * Math.PI / 180), 0.25, 0.55);
bak("Direksiyon 70° sağa: tam", dir(70 * Math.PI / 180), 0.85, 1);
bak("Direksiyon 20° sola", dir(-20 * Math.PI / 180), -0.3, -0.08);

// --- Gövde yatışı (kayak, motor, sörf, zıplama, cambaz) ---
const yat = a => olc({ egim: a }, (d, H) => A.yatis(H), 3, 1).ort;
bak("Dik: yatış 0", Math.abs(yat(0)), 0, 0.05);
bak("Hafif yatış 4°: ölü bölge", Math.abs(yat(4 * Math.PI / 180)), 0, 0.12);
bak("Yatış 12°", yat(12 * Math.PI / 180), 0.25, 0.85);
bak("Yatış 20°: tama yakın", yat(20 * Math.PI / 180), 0.7, 1);

// --- Yana adım (pençe, bowling) ---
const kay = k => olc({ kay: k }, (d, H) => A.yanKayma(H), 3, 1).ort;
bak("Yerinde: yana kayma 0", Math.abs(kay(0)), 0, 0.06);
bak("Bir adım yana (omuz genişliği kadar)", kay(OMUZ), 0.75, 1);

// --- El yüksekliği (eller yukarı: balon, denizaltı, turbo…) ---
const H0 = kukla(0, { gurultu: 0 });
bak("Eller aşağıda: elYuk < 0", A.elYuk(H0, H0.sol), -1, -0.2);
const Hu = kukla(0, { gurultu: 0, kol: { genlik: 0.42, hz: 0.25, sol: 1, sag: 1 } });      // t=0'da sin 0: elleri elle yukarı al
Hu.sol.y = Hu.sag.y = Hu.oy - GOVDE * 0.45;
bak("Eller başın üstünde: elYuk ≈ 1", A.elYuk(Hu, Hu.sol), 0.85, 1.2);

console.log(hata ? "\n" + hata + " HATA" : "Tamam: tüm hareket senaryoları beklenen aralıkta");
process.exit(hata ? 1 : 0);
