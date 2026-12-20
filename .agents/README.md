# Kamera Oyunu becerileri

Bu dizindeki beceriler repoyla birlikte taşınır; oyun kodu, derleme ve Codex'in genel ayarları değişmez.

| İş | Çalıştırılacak beceri |
|---|---|
| Olgun görsel yön, derinlik, sahneye özel malzeme | [Atmosferik gerçekçilik](skills/atmosferik-gercekcilik/SKILL.md) |
| Geometri, PBR, UV, ışık ve görsel kalite | [Three.js Graphics Builder](skills/threejs-aaa-graphics-builder/SKILL.md) |
| Render hatası, düşük kalite, GPU ve mobil bütçesi | [Three.js Debug Profiler](skills/threejs-debug-profiler/SKILL.md) |
| Gerçek oynanış, menü ve kare kanıtı | [Playwright](skills/playwright/SKILL.md) |

Seçilen Three.js becerileri [Three.js Game Skills](https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9) kaynaklıdır. Tarayıcı akışı [OpenAI Playwright](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright) ve [Game Studio Playtest](https://github.com/openai/plugins/tree/9eb71b6f05d57134d5f7ec35875f9e6bf0338eb4/plugins/game-studio/skills/game-playtest) kaynaklarıyla uyarlanmıştır. Kaynak ve gerekli lisans dosyaları ilgili beceride bulunur.

Mevcut motor: vanilla JavaScript, Three.js **r160/WebGL**, mobilde Capacitor. Yeni motor veya yeniden proje iskeleti kullanma. Paket içindeki örnekleri sürüme ve ortamın izinlerine göre değerlendir. Bu depo için normal varsayılan: görsel değişimde önce atmosfer/graphics, gerektiğinde profiler, ardından gerçek oyun girişinden Playwright. Araç ve beceri olarak ayrı kurulum isteyen Unity, Godot, Phaser, Blender, yeni oyun üreticileri ve güncel WebGPU/TSL akışları bu kuruluma dahil değildir.
