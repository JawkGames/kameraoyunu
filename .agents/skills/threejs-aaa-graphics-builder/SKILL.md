---
name: threejs-aaa-graphics-builder
description: Kamera Oyunu'nda 3B sahne, araç ve karakter geometrisini, UV ve PBR dokularını, ışığı ve görünür kaliteyi iyileştir. Three.js üzerinde çalışır; geniş görsel iyileştirme veya belirli bir modeli/malzemeyi yeniden tasarlama için kullan.
---

# Kamera Oyunu: Three.js görselleri

[Three.js Game Skills](https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-aaa-graphics-builder) becerisinin bu projeye uyarlanmış sürümü. Önce [atmosferik gerçekçilik](../atmosferik-gercekcilik/SKILL.md) becerisine bak.

1. Normal menüden açılan sahneyi gerçek oyun kamerasıyla gör. En zayıf silüeti, malzemeyi veya derinlik katmanını seç; bütün oyunlara tek renk ve efekt uygulama.
2. Önce biçim ve oranlar, sonra yüzey, sonra aydınlatma, en son parçacık ve optik efektler. Önce bir örneği oyun içinde doğrula. Kit/reçete için [authoring recipes](references/authoring-recipes.md).
3. Var olan Three.js **r160 / WebGL** ve basit JS modülleri kalır. Kaynak sürümünü ve yapılandırmayı kontrol et; örneklerdeki daha yeni API, Vite, TypeScript, Rapier, WebGPU veya efekt zincirini olduğu gibi ekleme. Motor değişimi bu becerinin kapsamı değil. Ortak kodda `O.birlestir`, `O.dokuYap`, `gercekci.js`, `atmosfer.js` ve `asinma-dokulari.js` önce incelenecek yerler.
4. Her fiziksel yüzey için renk, pürüz ve ölçeği ayrı düşün. Numune ve mipmap ölçeğini gerçek kamera mesafesinde doğrula. Low kalite bütçesini aynı senaryo altında [profiler](../threejs-debug-profiler/SKILL.md) ile ölç; bkz. [technical art](references/technical-art.md).
5. Oynanış, temas kutuları, kamera jestleri ve diğer oyunlar kapsam dışıysa koru; var olan dokunmatik kontrol ve HUD okunurluğunu bozma. Sadece gerekli yüzeyleri değiştir.
6. [Playwright](../playwright/SKILL.md) ile önce/sonra aktif oyun kareleri al; malzeme, derinlik ve silüeti [görsel değerlendirme](references/visual-scorecard.md) maddelerine göre kontrol et. “Gerçekçi” demek tek başına yeterli değil; görünen ayrıntıyı ve doğrulanmayan ortamı belirt.

Referanslar tasarım kılavuzudur. Dış görsel/3B hizmetleri, araçları veya kimlik bilgilerini kendiliğinden kurma ya da kullanma.
