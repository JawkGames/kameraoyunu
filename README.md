# Kamera Oyunu

Kamerayla (vücut hareketiyle) oynanan, yetişkinlere yönelik gerçekçi görselli mini oyun derlemesi. Kod Interactive Game'den alındı.

[Gerçekçilik turları ve performans hedefi](gercekcilik-yol-haritasi.md) · [Görsel üretim promptları](gorsel-promptlari.md)

## Karakterleri değiştirmek

Atlas (eski kayıt kimliği `zipir`) ilk oyuncunun varsayılan karakteri. Gövdesi ve kıyafetleri kodla oluşturulan 3B yüzeylerden, yüzü özgün bir doku atlasından oluşur. Mevcut kol, dirsek, kalça, diz ve baş eklemlerini kullanır; kamera kontrolleri değişmez. Diğer karakterlerin modelleri bu turda değişmedi.

Karakter tanımları:

- `cocuk.js`: bütün çocukların ortak gövdesi, yüzü, elleri, ayakkabıları ve hazır kıyafet türleri (tişört, elbise, kazak, kapüşonlu, etek, pantolon, şort, tayt).
- `karakterler/<ad>.js`: her çocuk için tek dosya. Renkler, kıyafet türü, saç ve aksesuarlar burada.
- `karakterler/hepsi.js`: seçim ekranındaki sıra (id, ad, cinsiyet). Yeni çocuk eklemek için dosyayı yazıp buraya bir satır eklemek yeter. Oyun açılışta sadece seçili çocuğun dosyasını yükler, diğerleri seçim ekranı açılırken iner.
- Ekranda görünen adlar (v5.143) dosya adlarından farklıdır; dosya adı (id) kayıtlı seçimler bozulmasın diye aynı kaldı: elif = Karamel, defne = Cimcime, zeynep = Lokum, ada = Şeker, lina = Minnoş, can = Haylaz, mert = Leblebi, emir = Havuç, kerem = Fişek, ali = Pıtır.
- `karakterler/STIL.md`: ölçüler, kurallar ve kullanılabilecek parçalar. Başka bir yapay zekâya bir çocuğu yeniden yaptırırken bu dosyayı, `cocuk.js`'i ve örnek olarak `karakterler/_ornek.js`'i verin, "sadece `karakterler/<ad>.js` dosyasını yaz" deyin.

Bir çocuğun dosyası bozulursa oyun açılmaz kalmaz: o çocuğun yerine Ponçik ya da Zıpır gelir.
