# Kamera Oyunu | Görsel üretim kuyruğu

**İlk paket: şehir içi asfalt, cephe ve yarış pisti.** Bunlar üretim girdisi; henüz oyuna eklenmiş görseller değil. İlk olarak 1–3 numaralı yüzeyler yeterli. Karakter üretimi yok.

## Tekrarlanan PBR yüzeyler

Her yüzey için **aynı yüzey örneğinden, piksel hizası birebir aynı üç ayrı PNG**: `_basecolor` (sRGB, gölgesiz), `_normal` (tangent-space OpenGL +Y), `_roughness` (gri, beyaz mat). Albedo, normal ve roughness'ı ayrı ayrı tahmin ettirip deseni değiştirtme. Önizleme ışığı istenirse soldan üstten 45°; bu ışık veri haritalarına pişmeyecek. Kenarları 2×2 döşeyince çizgi görünmemeli. Üretim 2048×2048, oyunda daha küçük türevleri kullanılacak. Tekrarın fark edilmemesi için büyük tek bir leke, bant veya ortada büyük çukur olmasın.

### 1. `sehir_asfalt` | Eski şehir asfaltı

> Photorealistic AAA game texture, physically based PBR, 2048×2048 seamless tileable square. Camera perfectly perpendicular to a flat street, ninety-degree orthographic top-down scan, no lens distortion. Medium-dark charcoal bitumen with restrained blue-gray stone aggregate at realistic 2–9 mm scale; fine hairline wear, slightly polished wheel channels diffused into irregular small patches, matte grit and subtle age, no road marking, oil puddle or trash. Flat neutral diffuse lighting for texture capture; if showing an extra preview only, soft light from upper left at 45 degrees. Return separately aligned unlit base color (no baked shadows/reflection), OpenGL +Y normal (fine aggregate, no exaggerated depth), and grayscale roughness (asphalt mostly matte with slightly smoother compressed aggregate and no glossy black spots). Perfect wrap on all four borders.

### 2. `sehir_beton` | Kent cephesi

> Photorealistic AAA game texture, physically based PBR, 2048×2048 seamless tileable square. Orthographic straight-on scan of warm-gray urban cast concrete, plane perpendicular to camera. Delicate formwork traces and capillary pores, patchy light mineral deposits, restrained dirt in shallow joins, occasional irregular hairline weathering, muted warm gray and sand undertone. No windows, labels, graffiti, cast shadows, repeated large seams, or strong color bands. Flat diffuse lighting on maps; optional upper-left 45-degree light only on a separate preview. Return three pixel-aligned images: unlit sRGB base color, fine OpenGL +Y normal, grayscale roughness. Repeat in both axes without a seam or visible border.

### 3. `pist_asfalt` | Pist zemini

> Photorealistic AAA game texture, physically based PBR, 2048×2048 square, seamless tileable on four borders. Orthographic top-down straight 90° scan of gray racetrack tarmac, tightly packed 2–6 mm gray basalt chips with scattered subtle dark rubber deposits. Keep skid wear low-contrast, broken and diffuse rather than one piece of tire art; no curbs, paint, text, drainage grates, pebbles larger than an inch or baked lighting. Optional preview soft grazing light from top left at 45 degrees separate from the maps. Aligned unlit base color, OpenGL +Y normal and grayscale roughness: rubber traces a little smoother but never wet-plastic. Preserve realistic microstructure and variation at short and long viewing distances.

### 4. `servis_celik` | Boyalı dış mekân çeliği

> Photorealistic AAA game texture, PBR, 2048×2048 seamless square. Orthographic straight-on viewing angle, aged anthracite powder-coated steel, fine micro-dimples with sparse dull silver scuffs and tiny rust freckles; surface is mostly intact, no grid of bolts, no folds or text. Scan under evenly diffuse light; optional extra preview shows a soft upper-left 45-degree grazing light only. Output four pixel-aligned maps separately: unlit base color, tangent-space OpenGL +Y normal, roughness, and metalness (paint dielectric, exposed bare steel conductive, rust dielectric). No baked AO, highlights, or shadows on any map.

## 9 parçalık kent/pist prop sayfası

> A single 3072×3072 PNG containing **nine separate photorealistic AAA game asset references**, a precisely aligned 3×3 layout, one prop per cell with generous even empty margins. Real alpha transparency everywhere outside the objects: no opaque background, checkerboard, platform, drop shadow, writing, branding, people, or text. Keep a consistent orthographic three-quarter front-left view, neutral eye angle slightly elevated (about 20°), and soft daylight from the upper left at 45°. Physically based PBR material response, credible real dimensions and restrained wear, separately readable silhouettes, no cartoon bevels. Row 1: galvanized U-shaped safety bollard (brushed steel, chips at base); compact urban bus-stop post (dark enamel frame, empty glass inset); rubber curb wheel stop (abrasion on top and dusty bolt recesses). Row 2: rectangular cast-iron storm drain (pebbled texture, light rust in slots); park/pit cast-concrete barrier (mineral bleeds, chipped corners and dirty base); gray roadside service cabinet (paint scuffs at hinge and oxidized lock, blank face). Row 3: unbranded stacked black racing tires with simple steel base (rubber grime, nuanced sidewall); anodized aluminum pit-wall post (painted blank insert, rubbed edges); roadside folded-metal lamp arm and fixture (aged matte alloy and slightly opaque glass). No object touches another or its cell border. Use full-frame cutouts, not objects on stylistic icon plates. These are art references, not 3D meshes.

**Bağlama:** Yüzey setlerini aynı isimle ver. Uygun yüzeyde tek ortak malzeme olarak `cevre.js` / `kaplama.js` üzerinden bağlanacak. Sayfa referansında önce alfa ve kesim payı, PBR'de önce harita hizası ve 2×2 döşeme doğrulanır. PBR veri haritalarında alfa gerekmiyor; yalnız nesne sayfasında gerçek alfa şart.

## v0.14 durum notu (Gokart)

- **Prosedürel geçici doku olarak bağlananlar (`asinma-dokulari.js` -> `pbrSeti`):** `pistAsfalt` (sRGB albedo + OpenGL +Y normal + doğrusal roughness), `pistBeton` (sRGB albedo + OpenGL +Y normal + doğrusal roughness), `servisCelik` (sRGB albedo + OpenGL +Y normal + doğrusal roughness + metalness). Üçü de dikişsiz 256×256 piksel hizalı geçici setlerdir.
- **Henüz üretilmeyen (eksik) harici PNG dosyaları:** `pist_asfalt_{basecolor,normal,roughness}.png`, `sehir_beton_{basecolor,normal,roughness}.png`, `servis_celik_{basecolor,normal,roughness,metalness}.png` (2048×2048) ve 9 parçalık gerçek alfa şeffaflıklı kent/pist prop sayfası (3072×3072 PNG). Yukarıdaki promptlar bu eksikler için geçerlidir.

## v0.16 sonrası: hâlâ prosedürel kalan yüzeyler

Aşağıdaki satırları yukarıdaki PBR teslim şartlarıyla birlikte kullan. Her biri **photorealistic, AAA game texture, PBR**, 2048×2048, ortografik 90° poz, eşit difüz tarama, soldan üstten 45° ışık yalnız ayrı önizlemede. Dikişsiz ve piksel hizalı basecolor, +Y normal, roughness; metal yüzeyde metalness ayrıca.

| Dosya kökü | Üretim ayrıntısı |
| --- | --- |
| `denizaltı_govde` | Used deep-sea research submersible exterior coating, diffuse graphite green enamel over pressure-hull steel. Fine longitudinal abrasion, pin-sized pitting and restrained brown oxidation at exposed chips; no rivet grid, labels, glare, shadows or large centered stain. |
| `iskele_beton` | Salt-worn dock concrete with gray shell aggregate, hairline fractures, darkened capillaries and subtle off-white mineral bloom; no large shapes, horizon, water reflection or signs. |
| `kayalik_katman` | Dull cold shale with thin irregular bent strata, chipped laminae and sparse embedded pale granules; normal depth restrained, sections cross tile edges without jumps. No directional cast shadow, snow, moss or repeating major cracks. |
| `endustri_zemin` | Worn hangar utility floor, mottled cast concrete with shallow dust, polished traffic patches, scuffed aggregate, chalky repairs and no paint markings, floodwater or baking; microsurface varies without repeated large oil stains. |
| `spor_kaucuk` | Dark indoor athletic rubber with realistic fine granules, subdued compressed areas and scattered abrasion, no line markings, shoe print, hard shadow or speckle in neon colors. |

### Derin deniz servis nesneleri: 9 parçalı başvuru sayfası
> Photorealistic AAA game asset references, physically based PBR materials, one 3072×3072 PNG sheet, 3×3 equal cells with generous margins. True transparent alpha outside and between each isolated object; no backing color, no checkerboard, no letter, no platform, no person, no baked contact shadow. Consistent orthographic front-left three-quarter view from 20 degrees above and soft upper-left 45-degree lighting. Real-world proportions, restrained wear, non-cartoon silhouettes. Row 1: silt-dusted steel mooring ring, dented graphite utility case, chipped cast-iron drain flange. Row 2: weathered pressure-lamp housing with opaque gasket, oxidized bronze service elbow, faded oxide-red navigation float with chipped enamel. Row 3: dark gray basalt fragment with layered break, black corrugated rubber hose with chafed ridges, scuffed stainless utility crate with blank side plates. Separate every silhouette. No toy finish, saturated yellow, neon edges, trademarks or decorative sparkle. Reference for mesh production, not a substitute for an in-game 3D model.

## v0.17 için harici üretim kuyruğu

Aşağıdaki görseller henüz oyuna bağlanmış değil; mevcut sahnelerde ortak prosedürel malzemeler kullanılır. Her yüzey için 2048×2048 **seamless tileable, photorealistic AAA game texture, physically based PBR**, düz karşıdan ortografik 90° tarama, yaygın nötr ışık; sol-üst 45° aydınlatma yalnız önizlemede. Ayrı ve aynı örneğe hizalı sRGB basecolor, OpenGL +Y normal ve doğrusal roughness; metaller için metalness. Büyük yamalar, yazı veya pişmiş gölge yok.

- `tunel_isli_beton`: wet industrial concrete, faint mineral stains, small pores, layered soot close to shallow relief; no repeating prominent diagonal marks.
- `klinik_eski_seramik`: pale muted green glazed hospital wall tile, slightly uneven pale gray grout, a few chipped corners and water marks; square world-space tile sizes predictable, glossy areas locally dulled by cleaning and age.
- `cati_zift_membran`: dark gray bitumen roof membrane with fine aggregate, shallow compressed wrinkles, broken patches of dull tar and subtle dark seams; no roof edge or large standing water.
- `liman_tuzlu_celik`: salt-worn industrial coated steel in faded oxide red or cool blue gray; fine flecking and scratches exposing bare metal, restrained runoff stains; separate conductive bare steel from matte dielectric paint/rust.

### Yeni görevler: 9 nesnelik şeffaf referans sayfası
> One photorealistic AAA physically based game reference sheet, 3072×3072 PNG with real per-pixel alpha. Strict 3×3 layout; exactly nine separate objects, centered with generous empty alpha margin. No opaque background, checkerboard, stage, contact shadow, text, branding, characters, or visual marks outside silhouettes. Common orthographic three-quarter front-left view from 20° above, soft upper-left side light at 45°, physically credible proportions and controlled wear. Row 1: soot-stained industrial service vent with chipped coating; folded hospital privacy curtain on a short stainless bracket with faded pale moss linen; worn roof HVAC unit with patinated screws and dusty grille. Row 2: sand-gray maritime search float with aged foam and rope; scuffed dark fabric rescue winch sling with canvas abrasion and metal clasp; oxidized gantry hook block with lifting paint worn at corners. Row 3: dented blue-gray warehouse sorting bin with abraded corners; facade squeegee made of dull aluminum and worn rubber with no labels; old coastal beacon lens in brass housing, subtly green glass and salt haze. Separation and readable silhouettes, no cut-off shapes and no toy colors. Concept sheet only, not in-engine mesh output.
