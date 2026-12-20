# Kamera Oyunu

Kamerayla (vücut hareketiyle) oynanan, yetişkinlere yönelik gerçekçi görselli mini oyun derlemesi. Kod Interactive Game'den alındı.

## Çocuk karakterleri değiştirmek (başka bir yapay zekâya yaptırmak için)

Oyundaki 12 çocuk kodla çizilir; resim ya da 3D dosya gerekmez.

- `cocuk.js`: bütün çocukların ortak gövdesi, yüzü, elleri, ayakkabıları ve hazır kıyafet türleri (tişört, elbise, kazak, kapüşonlu, etek, pantolon, şort, tayt).
- `karakterler/<ad>.js`: her çocuk için tek dosya. Renkler, kıyafet türü, saç ve aksesuarlar burada.
- `karakterler/hepsi.js`: seçim ekranındaki sıra (id, ad, cinsiyet). Yeni çocuk eklemek için dosyayı yazıp buraya bir satır eklemek yeter. Oyun açılışta sadece seçili çocuğun dosyasını yükler, diğerleri seçim ekranı açılırken iner.
- Ekranda görünen adlar (v5.143) dosya adlarından farklıdır; dosya adı (id) kayıtlı seçimler bozulmasın diye aynı kaldı: elif = Karamel, defne = Cimcime, zeynep = Lokum, ada = Şeker, lina = Minnoş, can = Haylaz, mert = Leblebi, emir = Havuç, kerem = Fişek, ali = Pıtır.
- `karakterler/STIL.md`: ölçüler, kurallar ve kullanılabilecek parçalar. Başka bir yapay zekâya bir çocuğu yeniden yaptırırken bu dosyayı, `cocuk.js`'i ve örnek olarak `karakterler/_ornek.js`'i verin, "sadece `karakterler/<ad>.js` dosyasını yaz" deyin.

Bir çocuğun dosyası bozulursa oyun açılmaz kalmaz: o çocuğun yerine Ponçik ya da Zıpır gelir.
