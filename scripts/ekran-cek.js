// App Store ekran görüntüleri (GitHub Actions çalıştırır, .github/workflows/ekran.yml):
//   iPhone 6.9" yatay = 956x440 CSS px, 3x = 2868x1320 (APP_IPHONE_67). Kamera yok: oyunlar klavyeyle oynar.
//   node scripts/ekran-cek.js <adres> <çıkış klasörü>
// Çekimler: 1P oyun listesi, 2P oyun listesi, CEK listesindeki oyunların içi (geri sayım ve ipucu yazısı bittikten sonra).
const { chromium } = require("playwright-core");
const fs = require("fs"), path = require("path");
const [ADRES = "http://localhost:8080/index.html", CIKIS = "ekran"] = process.argv.slice(2);
const CEK = [      // [oyun id, oyunda bekleme sn]: tarayıcıda WebGL yazılımla çizilir (yavaş), oyun zamanı ilerlesin diye uzun beklenir
  ["kosu", 45], ["uzay", 45], ["tekne", 45], ["kayak", 40], ["itfaiye", 50], ["ziplama", 40], ["tirmanis", 40], ["hokey2", 40], ["kosu2", 45]
];
const KAYIT = { igDil: "en", ig_cocuk1: "poncik", ig_cocuk2: "zipir", ig_dogum: "2014", ig_guvenlik: "1", ig_zSec: "1", ig_ilk: "1", ig_tum: "1", ig_muzik: "0", ig_grafik: "0" };
const bekle = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(CIKIS, { recursive: true });
  const tarayici = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
  const ctx = await tarayici.newContext({ viewport: { width: 956, height: 440 }, deviceScaleFactor: 3, hasTouch: true });
  await ctx.addInitScript(k => { for (const [a, v] of Object.entries(k)) if (localStorage.getItem(a) === null) localStorage.setItem(a, v); }, KAYIT);
  const sayfa = await ctx.newPage();
  sayfa.on("pageerror", e => console.log("SAYFA HATASI:", e.message));
  const ac = async mod => {      // mod: 1 / 2 kişi listesi açık, yükleme ekranı kalkmış
    await ctx.addInitScript(m => localStorage.setItem("ig_mod", m), String(mod));
    await sayfa.goto(ADRES + "?ikonCek", { waitUntil: "load", timeout: 120000 });
    await sayfa.waitForFunction(() => { const y = document.getElementById("yukleme"); return window.ikonCek && (!y || getComputedStyle(y).display === "none" || +getComputedStyle(y).opacity === 0); }, null, { timeout: 180000 }).catch(() => console.log("yükleme ekranı beklenirken süre doldu"));
    await sayfa.addStyleTag({ content: "#surumYazi{display:none!important}" });
    await bekle(6000);
  };
  const cek = async ad => { await sayfa.screenshot({ path: path.join(CIKIS, ad + ".png") }); console.log("çekildi:", ad); };

  await ac(1);
  const liste = await sayfa.evaluate(() => window.ikonCek.magaza());
  console.log("oyunlar:", liste.map(o => o.id + (o.iki ? "(2P)" : "")).join(" "));
  await ac(1); await cek("liste-1p");
  await ac(2); await cek("liste-2p");
  for (const [id, sn] of CEK) {
    if (!liste.some(o => o.id === id)) { console.log("yok:", id); continue; }
    await ac(liste.find(o => o.id === id).iki ? 2 : 1);
    try { await sayfa.evaluate(id => { window.ikonCek.kalite(3); window.oyunTest(id); }, id); } catch (e) { console.log("açılmadı:", id, e.message); continue; }
    await sayfa.keyboard.down("ArrowUp");
    for (let t = 0; t < sn * 2; t++) {      // klavyeyle hafifçe oyna: sağa sola, ara sıra boşluk
      const y = t % 4 < 2 ? "ArrowLeft" : "ArrowRight";
      await sayfa.keyboard.down(y); await bekle(250); await sayfa.keyboard.up(y); await bekle(250);
      if (t % 5 === 4) await sayfa.keyboard.press(" ");
    }
    await sayfa.keyboard.up("ArrowUp");
    await sayfa.evaluate(() => { window.ikonCek.kalite(0); document.getElementById("durum").style.visibility = "hidden"; });      // en yüksek grafik, ipucu yazısı yok
    await bekle(5000);
    console.log(id, JSON.stringify(await sayfa.evaluate(() => window.oyunBilgi())));
    await cek("oyun-" + id);
  }
  await tarayici.close();
})().catch(e => { console.error(e); process.exit(1); });
