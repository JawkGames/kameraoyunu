---
name: playwright
description: Kamera Oyunu'nu gerçek tarayıcıda aç, normal menü/dokunmatik kontrolleri dene, WebGL oyun karelerini ve sayfa hatalarını doğrula; 1P/2P, mobil Low ve modlar arası geçiş için kullan.
---

# Kamera Oyunu: Playwright oyun testi

[OpenAI Playwright CLI](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright) akışını [Game Studio Playtest](https://github.com/openai/plugins/blob/9eb71b6f05d57134d5f7ec35875f9e6bf0338eb4/plugins/game-studio/skills/game-playtest/SKILL.md) yaklaşımıyla birleştirir. Projenin normal paketlerine ek bağımlılık veya global ayar gerektirmez.

1. Değişen her davranış için küçük bir tablo: normal akış, görsel olarak doğrulanacak an, düşük kalite, ilgili bir ters senaryo. Kamera varsa gerçek mobil/masaüstü kamera girişi ile sentetik poz ya da dokunmatiği ayrı işaretle.
2. Yerel checkout kökünden `python3 -m http.server 8080 --bind 127.0.0.1` ile sun veya CI önizlemesini aç. Normal giriş `index.html`; CDN ve mobil paket yollarını birbirine karıştırma.
3. Ortamda bulunan Playwright (ör. Python/Node bağlantısı veya onaylı CLI) ya da izin verilen tarayıcı aracını kullan. [CLI komutları](references/cli.md) ve [iş akışları](references/workflows.md) referanstır; ortamdaki izinleri gevşetme, global yapılandırmayı değiştirme, otomatik olarak en yeni CLI'ı kurma. Kullanılabilir Playwright yoksa onaylı tarayıcı kontrolüyle çalış ve hangi yöntem kullanıldığını yaz.
4. Üretim menüsünde mod kartını tıkla, başlangıcı ve HUD’ı doğrula, gerçek kullanıcı girdisiyle oyna. Etkileşimden sonra yeniden gözlemle. Varsa temsili bir kare, önemli olay anı ve sahneden çıkıp başka oyuna girince alınan kareyi denetle. Canvas testini DOM kontrolüyle sınırlama.
5. Görsel karşılaştırma için aynı viewport, oyun süresi ve kamera açısı kullan. Düşük kaliteyi `?kalite=2` ile ayrıca aç. `window.oyunTest(id)` mevcut yardımcı olup normal menü tıklamasının yerine geçmez; yalnız ayrı, deterministik sahne testi için kullan. Kamera izni veya fiziksel donanım yoksa bunu belirt.
6. Yakalandıysa sayfa/GLSL hatalarını ve kaynak 404’lerini yaz. `node --test scripts/tests/*.mjs`, `node scripts/dil-kontrol.js` ve `node scripts/hareket-dene.js` tarayıcı kontrolünü tamamlar, onun yerine geçmez.
