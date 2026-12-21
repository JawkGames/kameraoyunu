# Kamera Oyunu | Gerçekçilik turları

Hedef: 25–55 yaş yetişkin için daha inandırıcı kamera kontrollü mini oyunlar. Her tur GitHub'daki son taslak commit'i oku, çalışan oyundan kısa bir teşhis çıkar, en çok görünen işleri tamamla ve kalanları raporla. Oyunun veya sahnelerin hepsini karartma. Karakterler Cemre yeniden karar verene kadar değişmez. Android AAB ve iOS mağaza işlemleri bu turların parçası değildir.

- Ortak nesne/malzeme kütüphanesini (`cevre.js`, `gercekci.js`, `kaplama.js`, `asinma-dokulari.js`) kullan; kopya araç, ağaç ve yol sistemi oluşturma. Varsayılan yaklaşım gerçek ölçek, kontrollü yüzey eskimesi, cihaz bütçesine uygun fiziksel ışık, farklı sahnelere kendi atmosferi. Yeni görsel gerekirse üretim brief'i `gorsel-promptlari.md` dosyasına yazılır; gelen dosyayı oyun içi doğrulamadan sonra bağla.
- Oyun kontrolü, puan, kamera jestleri ve kayıtlar değişmedikçe korunur. Ses lisansını `SESLER.md` dosyasına kaydet. Fiziksel kullanıma ait FPS ve kamera sonuçlarını yalnız gerçek cihaz testiyle bildir.
- `index.html` içindeki web sürümünü her görsel/oynanış turunda ilerlet; taslak önizleme dalına birleştirmeden gönder ve commit'e sabit raw.githack adresini paylaş. [Proje becerileri](.agents/README.md) ile önce/sonra, düşük kalite ve ilgili 1P/2P akışlarını doğrula.

## v0.13 başlangıç teşhisi

1. Taksi: doygun şehir blokları, oyundan kopuk sarı ok ve yüksek şeffaf hedef tüpleri; aynı araç örneğinden gelen genel motor tonu. İlk girişlerden biri; en belirgin görsel/ses önceliği.
2. Gokart: doygun takoz/tribün ve oyuncak gibi tekrarlanan bariyerler; tek pist malzemesi. Yol yüzeyi ve pist mobilyası bir sonraki görünür öncelik. Rakip/oyuncu karakterleri bu tur değişmeyecek.
3. Zıplama, sıcak hava balonu, koşu ve yumuşak darbe efektleri: `trambolin` / `yayZiplama` yay sesi, `balonPatla` pop ve bazı abartılı darbeler hâlâ var; gerçekçi karşılığını geliştirirken oyunun işitsel geri bildirimini kaybetme.
4. Ortak grafik ayarı başlangıçta gölge ve piksel sayısını azaltıyordu; düşük FPS ölçümü sınırlandırılmış simülasyon süresinden geliyordu. Fiziksel Android cihazda 30 FPS doğrulanmadı. Yağmur/ıslak yol, kontrollü ışık taşması, vignette ve ek optik ayarlar bu tur kapsamı dışında.

## v0.16 tam portföy turu

Son GitHub tabanı v0.15 `f1fa084`: Gokart'ın v0.14 ıslak pist/PBR revizyonu ve v0.15 sürücü kararı bu turda korunur. [Her oyun ve mod için revizyon notu](revizyon-v016.md). Bu tur görsel/folyo yenilemesi; avatar model değişimi, yeni motor, oynanış tasarımı veya mağaza sürümü değil.

## v0.24 — Kapaklar oynanabilir sahnenin sanat referansı

[Kapak albümü](kapaklar.html) menüde kalır; kapak karesi arka plan, geometri veya gerçek oyun ekran görüntüsü olarak kullanılmaz. Yeni sahne aynı nesneyi, malzemeyi ve ışık atmosferini gerçek kamera açısından inandırıcı göstermeli. 1P ve 2P arasında aynı varlıklar paylaşılır; oynanış ve fizik parametreleri korunur.

| Kapak | Önceki açık | Oyun içinde bu tur | Sonraki iş |
|---|---|---|---|
| Gokart | Kapalı spor otomobil, yüksek takip kamerası, pist kenarında park dekoru | Açık boru şasi, yan motor, koltuk, gerçek teker silüeti, alçak takip kamerası ve ıslak yarış pisti; kuru seçenek duruyor | Lastik su serpintisi, kenar bariyeri dokusu |
| Denizaltı | Araç donanımı az okunuyor, ışık uzaktan silik, köpekbalığı yüzeyi düz | Araçta basınç tüpleri ve flanşlar, çift ışık huzmesi, daha soğuk derin su ve yaralı köpekbalığına mikro yüzey | Enkazın dış kabuğu, kaya-yosun geçişi ve yakın yüzer parçalar |
| Karanlık Labirent | Düz servis koridoru; setteki maden tüneli hissi eksik | Alçak raylar ve traversler, dokulu ahşap kemerler, gaz lambasının korunduğu yakın aydınlatma; gözcünün palto silüeti | Duvar ve tavanı kaya damarlarıyla, sızıntı ve nemle kır |
| Tank | Dağınık duvar parçaları, kent caddesi profili seçilmiyor | Arenanın dışında kemerli taş cepheler, kırık üst kat, döşeme kirişleri ve moloz | Zemindeki çamur-su ve yakın enkaz yüzeyleri |
| Terk Edilmiş Hastane | Tanınabilir ekipman az, ışık fazla yeşil, gözcü soyut | Başlangıç ve koridorlarda sedye ile buzlu pencere, nötr hastane ışığı, paltolu gözcü | Çatlamış boya, arşiv ve tedavi odası eşyaları |

Takip sırası: Araba ve Motor (kapakla uyumlu araç/pist kimlikleri), diğer tek/çift kişilik modların kapak-oyun eşleştirmesi. Her turda önce sahneyi gerçek girişte aç, aynı kadrajı tekrar çek ve farklı kalite kademelerinde elemanların okunmasını doğrula; fiziksel Android testi yapılmadığı sürece FPS sonucu sayılmaz.


## v0.25 — Sanat referanslarından tam portföy geçişi

Amaç kapakları yeniden boyamak değil, kapaktaki nesne ve ortamı gerçek oyun kamerasından tanınır kılmak. 57 tekli ve 41 çiftli menü girdisinin her biri aşağıdaki görsel geçişe bağlıdır. Kapaklar değiştirilmedi, kontroller/puanlama korunuyor. Gerçek zamanlı sahneler referans illüstrasyonun birebir kopyası değildir.

| Sahne grubu | Oyun kimlikleri |
|---|---|
| Şehir yolu ve pist | `araba`, `araba2`, `motor`, `motor2`, `gokart`, `gokart2` |
| Stüdyo ve boks | `boks`, `dans`, `dans2`, `kirma` |
| Orman, kar, nehir ve saha | `kosu`, `kosu2`, `kus`, `vurus`, `duvar`, `kaleci`, `davul`, `kayak`, `kayak2`, `yuzme`, `yuzme2`, `durkalk`, `durkalk2`, `ip`, `kano`, `kano2` |
| Korku ve açık su | `karanliklabirent`, `karanliklabirent2`, `terkedilmishastane`, `terkedilmishastane2`, `denizalti`, `denizalti2`, `sorf`, `sorf2`, `tekne` |
| Tesisler, arenalar ve parkur | `sovalye`, `dusman`, `dusman2`, `kovboy`, `okcu`, `kungfu`, `sumo`, `sumo2`, `cim`, `cim2`, `saklambac`, `tank` |
| Yapı, salon ve denge oyunları | `bowling`, `bowling2`, `hokey`, `hokey2`, `kule`, `kule2`, `tirmanis`, `tirmanis2`, `ziplama`, `ziplama2`, `pence`, `pence2`, `park`, `park2`, `hafiza`, `hafiza2`, `ipcambazi`, `ip2`, `yilan`, `yilan2` |
| Keşif araçları ve servis | `balon`, `balon2`, `ay`, `ay2`, `uzay`, `uzay2`, `tren`, `tren2`, `ucurtma`, `ucurtma2`, `kepce`, `kepce2`, `gazete`, `itfaiye`, `taksi` |
| Modern görevler | `aglasalinis`, `aglasalinis2`, `helikurtarma`, `helikurtarma2`, `yamac`, `yamac2`, `limanvinci`, `limanvinci2`, `ayirmahatti`, `ayirmahatti2`, `cephebakimi`, `cephebakimi2`, `fenernobeti`, `fenernobeti2`, `pitservisi`, `pitservisi2` |
