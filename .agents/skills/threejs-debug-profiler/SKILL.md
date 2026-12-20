---
name: threejs-debug-profiler
description: Kamera Oyunu'nda Three.js/WebGL performansını ölç ve render, GPU, malzeme, shader, yükleme, mobil ve sahneler arası durum hatalarını teşhis et. Yeni grafik üretimi için değil, ölçümlü iyileştirme ve hata onarımı için.
---

# Kamera Oyunu: Three.js profil ve hata ayıklama

[Three.js Game Skills profiler](https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-debug-profiler) bu projeye uyarlandı. Belirsiz hatada [debug playbook](references/debug-playbook.md) triage sırasını kullan; kapsamı dört adımda sabitle:

1. Aynı commit, oyun, kamera, kalite, çözünürlük ve giriş yöntemi ile hatayı önce üret. Web’de normal menüyle başla; shader hatalarını, sayfa hatalarını, gerekli varlıkların yüklenmesini ve siyah canvas’ı ayrı kontrol et.
2. Three.js r160 WebGL ölçümleri: `renderer.info.render.calls/triangles` ve `renderer.info.memory`; yenileme süresi için CPU/GPU ayrımını yap. Split ekran ve gölge/efekt geçişlerinde tek bir `render()` sayacını tam kare toplamı sanma. Önce/sonra aynı render yolu ve aynı yöntemle ölç. Yazılımsal renderer FPS’ini telefon FPS’i olarak bildirme.
3. İlgili tek nedene müdahale et: örneğin yinelenen geometri, fazla ışık/şeffaf katman, UV paraziti, yeni texture yükü veya ayarın sahne çıkışında sıfırlanmaması. Çizim/oynanış için gerekli sinyalleri ve jestleri koru. Üretim koduna geçici teşhis erişimi ekleme.
4. [Playwright](../playwright/SKILL.md) ile düşük kalite, varsa 2P ve başka oyuna dönüşü tekrar dene. Değişen ölçü, hata ve kalan donanım sınırını raporla.
