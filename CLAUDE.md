# Kamera Oyunu (kameraoyunu) – çalışma notları

Interactive Game'in (JawkGames/InteractiveGame v5.187) kodundan kopyalandı (2026-12-20). Fark: **yetişkinler için, gerçekçi görsel**; hiçbir şey çizgi film / oyuncak gibi olmayacak.

## Gerçekçi görsel kuralları (v0.01'den itibaren)
- Renkler: `R` paleti (index.html) gerçekçi kırık tonlar; oyuncak doygunluk güçlendirmesi (tonlama eki) kaldırıldı. Yeni nesnede parlak/doygun renk kullanma.
- Işık: gerçek gök fotoğrafı HDR `assets/hdr/gunduz.hdr` (Poly Haven "Quarry 01", CC0, three.js deposundan) `gercekci.js` `hdrYukle` ile ortam ışığı/yansıma olur (parlaklık çarpanı 2.2). Gökler (`atmosfer.js` `TEMALAR`) ve ışık renkleri (`isikRenkleri`) gerçekçi.
- `mPlastik` artık mat doğal yüzey (roughness 0.74).
- Arabalar: tek model sistemi `gercekci.js` `gercekAracKur` (kesitlerden örülen kaporta, koyu cam, kauçuk lastik, alaşım jant, LED stop). `MODEL` tablosu: spor, sedan (taksi/ralli/kart/kulup bunlara bağlı); yeni model = yeni satır. Yarış, park, taksi, gokart ve yol trafiği bunu kullanır (`C.arabaYap`, `C.trafikAraba`, tek çizim çağrılı `C.arabaGeo`). Doygun renk verilse de `gercekRenk` araba boyasına çeker; oyuncu renkleri malzemeyle güncellenir (`boyaGuncelle`).
- Kapalı arabada (`userData.kapaliArac`) sürücü karakteri gösterilmez (`karakterTak`).
- Yol oyunları (araba/motor 1P-2P): ortak gerçekçi asfalt + beton bordür `oyunlar.js` `gercekYol`, çim `gercekci.js` `gercekCimDoku`.
- v0.02 ortak havuz: `birlestir` (index.html) her parçada **gerçekçi renk süzgeci** uygular (l < 0.75 ve s > 0.6 olan doygun renk doğal tona çekilir; ışık/beyaz ve oyuncu renkleri hariç) ve kaynak geometride `userData.ton` varsa pişmiş tonu (`color` niteliği) renkle çarpar. cevre.js: `tonla` / `puruzle` ile pürüzlü yaprak kümesi (`tacGeo`), kaya (`tasGeo`), bulut (`bulutGeo`), dişli sarkık çam katı (`camKatGeo`); ağaç/çalı/palmiye doğal renk, oyuncak meyve ve çiçek yok; evlerde koyu cam, binalarda koyu cam + beton; gerçek sokak lambası; ahşap çit (`citYap` renk parametreleri yok sayılır); turuncu-beyaz gerçek trafik konisi; tekerlek koyu kauçuk + çelik jant (`jantRengi` doygun jantı griye çeker); `kaportaAg`, `mBoya` metalik vernikli boya; `mCam` koyu füme (color çarpanı). Motor ve yoldaki kamyon gerçekçi.
- v0.03 oyunlara özel araçlar: oyuncak şerit ve süsleri gerçek renklere çevrildi (şekiller aynı). Kepçe/damperli kamyon iş makinesi sarısı + çelik kova; itfaiye koyu kırmızı + krom + reflektif beyaz; buharlı lokomotif siyah kazan + pirinç (kabin oyuncu renginde); vagon koyu şasi; tekne lacivert şerit; uzay gemisi gri zırh, UFO metal; dozer palet çelik; traktör çelik biçme tablası; Ay aracı altın folyo tonları; tank koyu zeytin; balon kumaşı mat (`mKumas`).
- Henüz gerçekçi olmayanlar (sonraki adımlar): çocuk karakterler (cocuk.js, kullanıcı: şimdilik kalsın), elmas/kalp toplama nesneleri, oyunlara özel araçların oranları/şekilleri (renk ve süsleri gerçekçi, gövdeler hâlâ eski kutu yapısında), tank oyunundaki plastik asker ve robot düşmanlar, gazete bisikleti.

## Yer tutucular (gerçek kimlik yok)
- Paket `com.jawk.kameraoyunu`, ad "Kamera Oyunu" (scripts/hazirla.js, ios-imza.py, ios.yml, PLAY_URL): yer tutucu.
- AdMob: reklam birimleri boş (`REKLAM_KIMLIK`, Google test reklamı gelir), uygulama kimlikleri Google test kimliği (hazirla.js).
- Mağaza metinleri/görselleri (magaza/) kopyalanmadı; uygulama simgesi (android-res, ios-res) hâlâ Interactive Game'inki.

## Interactive Game'den gelen motor notları

Kamerayla (MediaPipe poz) oynanan 3D oyuncak mini oyun derlemesi (1P / 2P). Three.js, ES modülleri; ortak motor `O` (index.html).

## Çalışma kuralları
- AAB / APK / iOS derlemesi (`mobil` / `ios` dalına gönderim) kullanıcıya sormadan yapılmaz.
- Her zaman `main` dalında çalış. `ios` dalına dokunma; kullanıcı "iOS gönder" deyince `ios = main` yapılır.
- iOS gönderim (v5.168, `ios.yml` + `scripts/asc-gonder.py`): `ios` dalına gönderim = derle + App Store Connect'e yükle + **yayın için incelemeye gönder** (TestFlight değil, onaylanınca kendiliğinden yayına çıkar). Sürüm: düzenlenebilir App Store sürümü varsa onun numarası, son sürüm yayındaysa yeni sürüm açılır (1.0 → 1.1, "Yenilikler" yazısı doldurulur). Bir sürüm Apple'da incelemedeyken yeni gönderim durur. İlk satın alma ürünü (tum_oyunlar, ilk non-consumable) API ile eklenemiyor (FIRST_NON_CONSUMABLE_MUST_BE_SUBMITTED_ON_VERSION): App Store Connect web sayfasında sürüme elle eklenip gönderilmeli; ürün bir kez onaylandıktan sonra bu sorun kalmaz.
- Her değişiklikte `index.html` içindeki `const SURUM` artırılır.
- Gönderimden sonra kullanıcıya commit'e sabit test linki verilir: `https://raw.githack.com/JawkGames/kameraoyunu/<commit>/index.html`
- Yeni oyun modülü `scripts/hazirla.js` listesine eklenir.
- Kontrol: tüm js için `node --check`, `node scripts/dil-kontrol.js`, hareket algılama kukla testi `node scripts/hareket-dene.js` (sahte poz verisiyle 37 senaryo; hız/yatış/direksiyon değeri değişince çalıştır).

## Hareket kuralı (eforlu yarışlar)
- `O.adimHiz`: dört uzvun (iki kol, iki bacak) her biri hıza kendi payını katar; yarı uzuv = yarı hız, en yüksek hız aşılmaz, titreme hız vermez.
- Uzuv başına hız `O.uzuvHiz(d, H, dt, kol)` (v5.150): Oyuncak Koşusu, Dinozordan Kaç, Kırmızı Işık (`"sira"`, en çok 3) ve Yüzme (`"hepsi"`: her kol ayrı, en çok 4). Durum nesnesi oyuncu başına, `O.uzuvSifirla(d)`. Kırmızı ışıkta ölü bölge + daha yüksek yakalanma sınırı: titreme yakalatmaz.
- Oyuncak Koşusu (v5.149): adimHiz kullanmaz. Her uzuv ayrı tam hız verir, toplanır: sol bacak 0..1 + sağ bacak 0..1 (ayak/diz hareketi, yerden kesilme; dikey tam, yana yarım) + kollar 0..1 yalnız sırayla sağa sola açınca. `kosOran` en çok 3 (eski en yüksek hızın 3 katı). Dümdüz duran durur. İki kolu birden açmak / iki ayakla sıçramak zıplamadır. Bacaklar görünmezse omuz zıplaması iki bacak sayılır.
- Cambaz (v5.150, ip.js): cambaz hangi yana düşüyorsa oyuncu TERS yana yatar; salınım yarı hızda (`dts`); ters yatış 3 kat güçlü toplar.
- Kepçe (v5.151, kepce.js): kepçe BAŞLA: baş dik = kepçe havada, başını eğ = iner (yığın yanında kum alır), dolu kepçe yalnız kamyonun yanında başı eğince dökülür (kilitlenir, `blopAt` sümük gibi topaklar). `KAPASITE` 3. Boş kepçenin ağzı kolları izler. Sürüş bacak açma + yumruk direksiyon.
- Tırmanış duruşu (v5.166, tirmanis.js `tirmanDurus`): dağa yalnız parmak uçları (`PARMAK_GIR` kadar gömülü), diz ucu ve ayak ucu değer (sayısal çözüm, `DIZ_UC`/`AYAK_UC`); gövde/etek/kafa duvardan `PAY` uzak (her çocuğun öne çıkan noktaları `onNoktalar` ile bir kez bulunur, kök z buna göre ayarlanır); kollar iki kemik IK, dirsek dışa-aşağı-geri; yukarıdaki bacak kalçadan daha çok açılır (`solKalca/sagKalca.rotation.z`, `kapat`ta sıfırlanır).
- Tırmanış (v5.152, tirmanis.js): el kaldırıp KANAT GİBİ indirmek = bir basamak yukarı + o yana `YAN` kadar (sağ el sağa, sol el sola); tutamak yok, duvar tek parça. Taş: tırmanıcının olduğu yerde yumuşak parıltı + ışık sütunu (`UYARI` ≈ eskinin 2 katı) sonra düşer, yana kaçmak gerekir. Zirvede damalı şerit + dalgalanan damalı bayrak. Tırmanıcı büyük (`BOY` 1), yüzü duvara dönük, kollar oyuncuyu aynen yapar, bacaklar kendiliğinden. Görsel kuralı: düz yuvarlak/kare işaret yerine yumuşak, saydam, bulanık parıltı (CanvasTexture + AdditiveBlending).
- Seçim ekranı (v5.150): sıradaki çocuk sağda durur (sağ ok / sağ el / sağa dokunma onu ortaya getirir).
- Kollar direksiyon / gidon tutan oyunlarda (`yurumeK: 0.5`, gazete) iki bacak tek başına tam hız verir.
- Araç gazı bacak açmadır (`O.ayakGaz`, v5.135): ayaklar bitişik = durur, sağ ayağı sağa açtıkça ileri hızlanır, sol ayağı sola açınca geri gider (yavaş). Ayaklar kadrajda değilse araç durur ve "Ayaklarını göster" uyarısı çıkar (`O.ayakUyari`); eski yönteme düşülmez. Sonsuz yolda (itfaiye) geri gidilmez. v5.136: `BAC_TAM` 0.4 (aynı açıklık ≈ 2 kat hız). Direksiyon hassasiyeti `DIR_HAS = 0.5` ile yarıya indi (ayardaki 1 = eski 0.5).
- Çarpma (v5.137, `yeniOrtak.js` `yolaCevir`): hiçbir araç oyununda kilitlenme yok (kürek oyunundaki gibi). `engelKay` (daire), `kutuKay` (bina/kutu), `alanKay` (dikdörtgen alan), `sinirKay` (daire alan), `duvarKay`: araç dışarı itilir, burnu engel boyunca yola bükülür, hız çok az düşer; kafa kafaya da bir yana açılır. Dönen `true` yalnız ses içindir, çağıran oyun hızı kesmez.
- Direksiyon dönüşü hıza oranlı (`surus`): dönüş hızı × (0.12 + 0.88 × hız/vmax); yavaş giderken yavaş döner.
- Taksi (v5.137): bölüm sistemi `BOLUM` tablosu (`aN` al / `bN` bırak, en çok 4 yolcu); 1. bölüm 1 yolcu 2-3 sokak öteye. Yolcu sabırsızlanıp gitmez; süre 180/150/120, teslimde +10, bölümde +15 sn.
- Balık avı (v5.138, tekne.js): ağ hep açık, tekne sabit hızda kendi gider (`surus` `sabit: 1`, ayak gerekmez), yalnız direksiyon. Bölüm: `TUR_HEDEF` (6, +3) balığı `TUR_SURE` içinde topla; hız çok az artar (`TUR_HIZ`).

- v5.153: Araç gazı `BAC_TAM` 0.7 + `BAC_EGRI` 1.7 (tepki yarıya indi, önce yavaş artar). Kepçe araçları %25 yavaş (`VKEP`).
- Jestler (v5.153): çarpı menüde/oyunda 1 sn, bitiş ekranında 0.5 sn tutulmalı; oyundan çarpıyla çıkınca `jest.carpiKilit` kollar açılana kadar yeni çarpıyı yok sayar. Öğretici 1 sn, reklam 0.5 sn. Bitiş ekranı: taç = tekrar, iki kol yukarı = öğretici (`bitisOgretici`), çarpı = menü.
- Kollar yana (v5.153, `kolAci`/`s.kolA`, `PZ.yana`): saat 4-8 yeterli (> 48°). Kule ve pençe bunu kullanır.
- Süre çubuğu (v5.153): `O.sureBar(oran)` (null gizler). Park: her park yerinde süre baştan (120 − 10×park, en az 60), %80 içeride + az eğik kabul.
- Kepçe (v5.153): 1P bölüm N = N kamyon; dolu kamyon döküm alanına gidip döker. 2P "Kepçe Yarışı": iki kepçe, ortada kum tepesi, köşelerde bölgeler, ok yol gösterir, 2 dk.
- Hafıza (v5.153, "Maymun Hafızası"): maymun hareket yapar (sol/sağ kol, 4. turdan sonra sol/sağ ayak), yanında ışık + nota; süre yok, hata = bitiş.
- İp cambazı (v5.153): kendiliğinden yürür; rüzgâr yavaş yatırır, ters yatış ortalar (öbür yana geçmez), oyuncu dik durunca sıradaki; aynı yana peş peşe yok; ip her bölüm uzar; tahta sopa + metal boncuk.
- Pençe (v5.153): oyuncaklar sağa sola yayılır; 1P tur hedefi + süre (hedef artar, süre azalır); 2P 3 tur, süresiz.
- Tren 2P (v5.153): süresiz; lokomotifi rakibin vagonuna çarpan kaybeder. Yılan (v5.153, yilan.js "Kobra"/"Kobra Düellosu"): çim haritası boş, sürekli tüp gövde; 2P tren mantığı.
- Hokey (v5.153, "Masa Hokeyi"): masa hokeyi; tokmak yalnız yatışla sağa sola, kollar yukarı = ileri atılır (kalkış hızı = vuruş gücü), kollar havada = ileride bekler; disk değme noktasına göre seker; 2P bölünmüş ekran.
- Çim (v5.153): bank kalktı, süre 2 kat. Bulut zıplama (v5.153): `YAVAS` 0.55 zaman ölçeği. Tırmanış (v5.153): sırt çantası yok, yay hareketiyle yumuşak geçiş.

- v5.154: Göktaşı Vur (uzay.js) dikey nişancı: gemi kendi uçar + kendi ateş eder, yatış oranında yana kayar (dik = durur); düşman yukarıdan (göktaşı, büyük göktaşı, uçan daire); güçler: ikili, çapraz, hızlı atış, can (vurulunca son güç gider); can bitince biter, bölüm yok. 2P aynı ekran, çok puan kazanır.
- v5.154: kilit paneli ekran ortasında kare kart (büyük nabızlı "reklam izle 12 saat" düğmesi). Menüde "arkanda biri var" uyarısı yok; menü jestleri kişi başı (2P'de iki kişinin jesti ayrı sayılır); sağ/sol üst tutunca 0.5 sn'de bir satır kayar. `O.araSayim(kalan)`: bölüm arası 3-2-1.
- v5.154: İp cambazı bölüm arası 3-2-1, yatma %50 sık + bölümle artar. Hokey her tur diski bir oyuncuya atar. Yılan/kule/hokey/pençe/tren: çocuk gizli, yalnız araç. Denizaltı pervanesi döner. Yüzme parkuru 150 m, Dinozordan Kaç 360 m, hız tavanı %25 düşük; Kırmızı ışık tavanı 1.5. Kepçe: baş jesti yok (kuma daldır = al, hedefin yanından geç = dök), ok ucu sarı yatay. Saklambaç: saklanma 60 sn, tepki 1.5 kat, ölçüm yazısı ezilmez, 2P oyunda herkesin çarpısı sayılır, cam z-çakışması giderildi. Taksi yolcu alma 8.5, bırakma 9. Pençe tutma yarıçapı yarı. Bulut kamera yakın, bulut geniş.

- v5.155: Test Modu (🧪, test.js) kaldırıldı. Ay Gezgini çocuk gizli. Uzay gemisi yeni model (doygun renk), bizim mermi sarı-beyaz ince lazer, düşman mermisi kırmızı parlayan top. Kart resimleri (`assets/ikon`) `?ikonCek` ile yeniden çekildi; kaleci / bulut / cambaz / uzay / kobra onizle kamerası kart için yakın. Karakter başına kart resmi yok (yalnız kız/erkek + 2P).

- v5.167: Uygulama simgesi yeni kare görsel (yazılı). Android adaptif simge: ön katman görselin tamamı, yazı güvenli bölgede (33dp) kalacak ölçekte; arka katman yükleme görselinin bulanık hâli (`mipmap-*/ic_launcher_arka.png`, `mipmap-anydpi-v26/*.xml`). Yükleme ekranı `assets/kapak.webp` (16:9) her oranda tamamı görünür (contain), boşluğu aynı görselin bulanık hâli doldurur.

- v5.168: Ana ekran üst rozetlerinde (🪑'ün yanında) jest yardımı: çarpı = karakter seç, 2/1 kişi kol kaldırma, taç = seç, sağ/sol = değiştir. ❓ Menü hareketlerine karakter seçimi adımları eklendi. Zorluk seçilince (`#zPanel`) menü hareketleri kendiliğinden açılır, son sayfa 9 sn gösterilince kapanır (`ogreticiGoster(..., {otoKapat: true})`).

- v5.169: Kayan çevre (cevre.js `kayanSerit(uret, boy, malzeme)` + `seritKaydir(adim)`, ana döngü her karede çağırır): yolun yanındaki ev/ağaç şeritleri dünya adımıyla akar, oyuncuyla birlikte kaymaz (koşu ufku, kayak ufku `kayakUfku`). Yeni yan süs şeridi = `kayanSerit` ile kur.
- Dinozordan Kaç 2P (v5.169, oyunlar2.js `kosuIkili`): 1P kurallarının aynısı (`O.KOSU` sabitleri, aynı zıplama/eğilme yardımı ve eşikleri), 5 şerit (`O.kosuYol(true, 5)`); çarpışma yok. İkisi aynı şeride gelince sonra gelen öndekinin omzuna çıkar (`ustI`, `s.ust`), şeritler ayrılınca iner; omuzdaki alçak engelden etkilenmez. (v5.170'te değişti, aşağıya bak.)
- Kayak 2P (v5.169): eğilince (çömelme, `comelOku`) kayakçı eğilir ve hızlanır (`ikili.js` `comelHiz`).
- v5.170 (2P ileri giden oyunlar): kimseye ayrı alan yok, ikisi de bütün alanda serbest. `ikili.js` (kayak, araba, motor) birbirini itme kaldırıldı (yan yana gelince içinden geçer). Sörf 2P tek ortak geniş pist (`ALAN` = 2×`SERIT`), ortak engel kaynağı `ort` (iki kat sık engel, 2×`SLOT`), tek ortak su (geride kalana göre).
- Dinozordan Kaç 2P (v5.170): ikisi de 5 şeridin hepsinde; yatınca bir şerit kayar, yatık durdukça `AKMA_SN`'de bir şerit daha (dik = kalır). Omuza çıkma: aynı şerit + aynı hiza. Engele değen (omuzda ya da altta fark etmez; eğilen köprüden kurtulur) vurulur ve `GERI` (2) birim geri düşer, sersemlik bitince `YETIS` hızıyla yetişir. 3 kez vurulan kaybeder, oyun hemen biter (aynı anda ikisi: puan).
- v5.171: Saklambaç hapşu oku kepçedeki gibi yatay düz ok (sarı üçgen uç). Saklambaç kamerada dönüş yatış açısı kadar (`YAT_DON` tam yatış = 90°, `s.yatRef` referans, `YAT_HIS` titreme payı): yatık bekleyince dönmeye devam etmez, dikleşince geri dönmez, yeniden yatınca yine döner (klavye eskisi gibi sürekli).
- Dinozordan Kaç 2P omuz (v5.171, `EL_EL`): omuzdaki ile taşıyan el ele tutuşur (omuzdakinin kolları yana öne aşağı, taşıyanınki yana öne yukarı; gövde eğimi kol X'inden düşülür).
- Bulut Zıplama (v5.171, ziplama.js `ziplaDurus`): çocuğun altındaki kırmızı/mavi kaide kalktı; sekerken çömelir (`INIS`), yükselirken kollar yukarı dizler toplu, inerken kollar yana; çocuk %15 büyük (`BOY`). Düşen oyuncu her iki modda da alttaki bulutlara iner (v5.164'ten beri, oyun düşmeyle bitmez).
- Reklam (v5.169, `reklamAyari`): her yaşta `maxAdContentRating: "General"` (Aile politikası); çocuk/yaş etiketleri ve yaş sorusu aynen.

- Performans (v5.174): grafik kademeleri `KALITE` tablosunda (index.html): çözünürlük (`pr`, `piksel`), gölge haritası (`golge`), kapanan malzeme katmanları (`kapat`: Medium'da sheen + iridescence, Low'da + clearcoat; `malzemeKalite(kok)` asıl değeri `userData.ekAsil`'de tutar, `kaliteUygula` ve `modGec` çağırır), patlama ışığı (`fxIsik`, ışıkta `userData.dusukKapat`). Low: 0.9 MP, gölge yok, MSAA kapalı (bir sonraki açılışta). Kare sınırı 60 (`KARE_ARA`, yüksek Hz ekranlarda iş iki katına çıkmaz). Gizli oyunlar `sahne.updateMatrixWorld` içinde 30 kare sonra uyur (dünya matrisi hesaplanmaz). Gök küresi (390) opaklardan sonra çizilir (`renderOrder 1`); derinlik yazmayan opak nesneye `renderOrder` ≥ 2 ver. Yeni pahalı efekt eklerken kademeye bağla. Hareket algılama (v5.175, `kisiHedef`): 1 kişilikte 2, 2 kişilikte (ve iki panelli seçimde) 3 kişi aranır; worker `kare` mesajındaki `kisi` ile `setOptions({numPoses})`.

## Anlatım ekranı
- `ogreticiGoster(başlık, adımlar, {amac, iki, basla})`: oyun başlamadan, geri sayımdan önce; amaç cümlesi (`AMAC`) + adım kartları (oyuncunun karakteriyle, 2P'de kız + erkek), 4'ten fazla adım sayfalara bölünür.

## Çeviri kuralı (AAB öncesi)
- **AAB'den önce kullanıcının onayladığı Türkçe anlatımlar diğer dillere çevrilmeden AAB alınmaz.** Kullanıcının bir Türkçe anlatımı onayladığını görünce "diğer dillere çevireyim mi?" diye sor.
- Çeviri bekleyen yazı yok (v5.153: yeni yazılar 14 dile çevrildi). Yeni Türkçe anlatım eklenince EN sözlüğünün sonuna ve tüm `dil/*.js` dizilerinin sonuna aynı sırayla eklenir.

## Oyuncu çocuklar ve seçim ekranı (v5.139)
- Oyuncular `cocuk.js` (ortak gövde, yüz, kıyafet) + `karakterler/<id>.js` tanımlarıyla çizilen 12 çocuktur; liste `karakterler/hepsi.js`. Kurallar ve ölçüler `karakterler/STIL.md`.
- Görünen adlar `hepsi.js`'teki `ad` alanındadır (Ponçik/Zıpır tarzı: Karamel, Cimcime, Lokum, Şeker, Minnoş, Haylaz, Leblebi, Havuç, Fişek, Pıtır). `id` ve dosya adları eski kalır (localStorage `ig_cocuk1/2` bu id'leri tutar).
- `KARAKTER.kiz` yuvası = Player 1, `KARAKTER.erkek` yuvası = Player 2 (adlar eski koddan); `K.tip` çocuğun cinsiyeti. Seçim değişince aynı K `kit.giydir` ile yeniden giydirilir. Seçimler localStorage `ig_cocuk1` / `ig_cocuk2`.
- Seçim ekranı (`secimAc`, `secimCiz`): açılışta, 2 Player'a geçince, hub'daki P1/P2 kafalarına dokununca ve menüde çarpı jestiyle açılır. Oda ayrı sahnedir (`secimOdaKur`).
- Bekçi, robot ve boks rakibi hâlâ eski `karakterYap` ile çizilir.
- Yükleme sırası (v5.140): modülün en başında sadece seçili P1/P2 çocuğunun dosyası beklenir (top-level await). Hiç seçim yapılmamışsa (`ig_cocuk1` yok) yükleme ekranı bütün çocuklar inip kopyaları derlenene kadar sürer, sonra seçim ekranı açılır; seçilmişse doğrudan oyunlar ekranı. Oyunlar ekranından 2 sn sonra `arkaYukle` oyunların `kur()`unu boş zamanda tek tek çalıştırır (reklamla açılmış oyunlar önce); eklenen parçalar gizlenir, `modGec` açarken geri getirir (`o.arkaGizli`). Kafa portreleri localStorage `ig_foto_<id>` (SURUM'a bağlı).
- Açılış hata kutusu dosya adını ve satırı da yazar.
- Kamera düğmesi (v5.178, menü 📷 `#kameraAc`): açık değilse açar (menü jestleri), açıksa `kamerayiKapat()` (akış durur, küçük görüntü gizlenir, model bellekte kalır); açıkken düğme `.secili`. Oyun başlarken kamera yine kendiliğinden açılır. `kameraNesil`: kapatıp açınca eski kare döngüsü ikinci kez çalışmaz.

- v5.179: Oyunlar listesinde rozet satırı (`#hubBilgi`, Toplam skor vb.) alta kayar (flex-wrap, iki satır), yandan taşmaz. Anlatım figürü (`figur`, index.html) cinsiyetsiz çöp adam robot: yuvarlak beyaz kafa + anten, kutu gövde, eklem noktaları; renk oyuncuya göre (1P turuncu, 2P mavi, `OG_RENK`). Poz alanları: lu/ll/ru/rl kollar, al/ar ayak açma, kl/kr diz kaldırma, cok çömelme, x adım, y zıplama, egim yatış, bas baş eğme, dk direksiyon, yan (yan duruş: bacak, kol). Tek ortak poz tablosu `OG_PZ` = `O.PZ` (oyunlar2.js ve yeniOrtak.js bunu kullanır; yeniOrtak'ta `yana` = `yanaAlt` saat 4-8). Yeni anlatım adımı yazınca poz yazıyla aynı hareketi göstermeli.
- v5.180: `#hubBilgi` açılır kapanır: kapalıyken (varsayılan) yalnız Toplam skor, yıldız, Günün görevi + ❓ düğmesi; ❓ açar (seri, 🪑 ve jest yardımı `.ek` rozetleri görünür), ✖ kapatır. Durum localStorage `ig_hubAc`.
- v5.181: Saklambaç üst yazısındaki "X ekrana bakmasın" yalnız saklanma evresinde görünür; arama evresinde yok.

- App Store görselleri (v5.184): `magaza/ios/0*.png` (2868x1320, iPhone 6.9" yatay): 1P ve 2P oyun listesi + oyun içleri, anlatım ekranı yok. Yeniden çekmek: Actions → "App Store Ekran Görüntülerini Çek" (`ekran.yml`, `scripts/ekran-cek.js`: 956x440 @3x, kamerasız, `?ikonCek` + `ikonCek.magaza()` örnek rekor, oynarken `ikonCek.kalite(3)`, çekerken en yüksek grafik ve ipucu gizli); sonuç `ekran` dalına gelir, seçilenler `magaza/ios`'a elle konur. `ios` gönderimi (`asc-gonder.py gonder`) derlemeyi bağladıktan sonra bu görselleri sürüme yükler (`asc-yukle.py gorseller`), sonra incelemeye gönderir.
- App Store açıklaması (v5.185): tek kaynak `magaza/ios-aciklama.json` (dil kodu → metin; en-US, tr). `ios` gönderimi her sürümde yazar; elle: Actions → "App Store Açıklamasını Güncelle" (`aciklama-ios.yml`, `scripts/asc-aciklama.py`): sürüm incelemede bekliyorsa geri çeker, açıklamayı yazar, aynı derlemeyle yeniden incelemeye gönderir. Dosyada olmayan dillerin açıklaması olduğu gibi kalır.
- App Store ülke ve dil (v5.186): Actions → "App Store Ülke ve Dil" (`ulke-dil-ios.yml`, `scripts/asc-ulke-dil.py`). `ulke`: uygulama ve tum_oyunlar satın alması Çin anakarası (CHN, oyun lisansı ister) dışında tüm ülkelerde açılır, dil durumu yazdırılır; incelemedeki sürümü etkilemez.

- v5.187: iOS derlemesi `runs-on: xcode-27` (GitHub'ın Xcode 27 / macOS 27 makinesi, en yeni kararlı Xcode 27.x seçilir); `Xcode 27 (iOS 27 SDK) denetimi` adımı Xcode 27'den eskiyse derlemeyi durdurur. Apple Nisan 2027'den sonra iOS 27 SDK ister (ITMS-90725).
