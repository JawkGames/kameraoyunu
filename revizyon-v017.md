# v0.17 · Hareketle oynanan 10 yeni görev

Başlangıç: v0.16, `0559190b2af113265c408da527ae5915549e0cc5`. Eski oyunlar ve karakter seçimi korunur. Yeni görevler menüde **Yeni görev** etiketli. Her oyun, bağımsız tek kişilik ve iki kişilik sürümle gelir. Kamera hareketleri mevcut poz algılayıcısını kullanır; masaüstünde kamera olmadan klavyeyle oynanabilir.

| Görev | Hedef | Kontrolün özü |
| --- | --- | --- |
| Karanlık Labirent | Bakım tünellerinde üç sigortayı topla ve acil çıkışa var | Yerinde yürü, yana eğilerek dön |
| Terk Edilmiş Hastane | Üç dosyayı incele ve resepsiyona dön; koşu sesi tehlikeyi yaklaştırır | Dosyanın yanında durup incele, sessiz ilerle |
| Ağla Salınış | Çatı kancalarına tutun, ivmeyi koruyarak boşlukları aş | Eller yukarı tutun, indirince bırak, yana eğilerek hizalan |
| Helikopter Kurtarma | Kazazedelerin üstünde konumlan, irtifayı sabitleyip vinci kullan | Yumruklarla yön, iki elle irtifa, kollar yana açılınca vinç |
| Yamaç Geçişi | Kaya geçidindeki kapılardan geç, irtifa ve hızını koru | Yana eğilerek dön, eller yukarı fren, aşağı dalış |
| Liman Vinci | Konteynerleri doğru yuvalara indir | Yana eğilerek vinci taşı, el yüksekliği ile yükü indir/kaldır |
| Ayırma Hattı | Kolileri etiketlerine göre doğru kanala gönder | Eğilerek kanalı seç, onay bölgesindeyken elleri kaldır |
| Cephe Bakımı | İşaretli altı cam paneli temizle | Yana yönel, sol elle yüksekliği, sağ elle temizliği ayarla |
| Deniz Feneri Nöbeti | Sis içinden geçen dört tekneyi ışıkla bul ve takip et | Gövdeni yana yatırarak feneri döndür, hedef üzerinde tut |
| Pit Servisi | Dört tekerdeki servisi zamanlama penceresinde tamamla | Göstergenin istediği eli doğru anda kaldır ve indir |

## Uygulama ve geri dönüş

- Her oyun ailesi kendi modülünde, oyun durumu sahne görselliğinden ayrıldığı yerlerde deterministik sınanabilir. Ortak atmosfer, kamera, grafik kademeleri, puan/yıldız ve üç konumlu ses düğmesi mevcut altyapıyı kullanır.
- 20 sahne, galeride değil ilk oyun girişinde yüklenir. İki oyuncu girdileri ayrıdır; Liman Vinci ve Ayırma Hattı ortak sabit kamera, diğer yeni çift oyunculu modlar bölünmüş ekran kullanır. Kapakların 10 özgün simgesi ve çift oyuncu işareti mevcut vektör kart altyapısındadır.
- Beş özgün çevre döngüsü ve üç işaret sesi: [ses kaynakları](SES-GERILIM.md).
- Görseller prosedürel PBR, kapaklar vektör. Harici fotogrametri varlığı veya gerçek telefon FPS’i iddiası yok. Ek üretilecek malzeme ve nesne brief’leri [görsel kuyruğunda](gorsel-promptlari.md).
- Bu değişiklik tarayıcı önizlemesi. Fiziksel telefon kamerası, iOS/Android mağaza derlemesi ve onaylanmış 30 FPS ayrı kontrol gerektirir. Türkçe temel; yeni metinler için İngilizce geri dönüş kademeli, diğer dillerin tamamı çevrilmiş değildir.

## Kontrolü tekrar çalıştırma

```sh
node --test scripts/tests/*.test.mjs scripts/ses-kontrol.test.cjs
node scripts/dil-kontrol.js
node scripts/hareket-dene.js
python scripts/qa-portfoy.py --quality 2 --ids all --out /tmp/kamera-v017
python scripts/qa-portfoy.py --quality 2 --phone --viewport 844x390 --ids "" --tour karanliklabirent,fenernobeti2 --out /tmp/kamera-v017-mobil
```

Sahne kontrolü oyun açılıyor mu, WebGL çizim yapıyor mu, eksik dosya var mı sorularını ölçer. Mobil önizleme sayaç, ses modu ve menüden oyuna giriş/dönüşü de dener. Etkileşim doğrulamasında korku görevleri normal/zor simülasyonda bitirildi; hava, vinç/ayırma ve servis görevlerinde klavye ya da Chromium dokunma girdileriyle hedef ve puan akışları sınandı. Tarayıcı taklidi ve sentetik poz, fiziksel kamerayla karıştırılmamalı.
