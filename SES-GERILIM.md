# Gerilim sahnelerinin sesleri

Bu sesler Kamera Oyunu için sıfırdan oluşturuldu; kaydedilmiş veya üçüncü taraf örnek kullanılmadı. Üretmek için `python scripts/gerilim-ses.py`; NumPy ve FFmpeg sadece üretim sırasında gerekir. Oyun hazırlanmış mono 32 kHz Ogg/MP3 dosyalarını kullanır. Üretici, döngü içinde sürekli dolaşan filtreli hava/su katmanları ve kısa, fiziksel rezonanslar kullanır.

| Anahtar | Süre | Doku |
|---|---:|---|
| `gerilimLabirent` | 13,25 sn | Dar geçitte düşük hava basıncı, karanlık boru boşluğu, seyrek yankılı damla |
| `gerilimHastane` | 12,60 sn | Havalandırma, düşük şebeke uğultusu ve gevşek metal menfez |
| `gerilimCati` | 14,00 sn | Kesik çatı rüzgârı, gerilmiş kablo/hava ve uzaktaki şehir gövdesi |
| `gerilimLiman` | 14,75 sn | Yana vuran su, uzaktan makine uğultusu, kısa çelik gıcırtı |
| `gerilimFener` | 15,20 sn | Sisli kıyıda boğuk su ve hava; işaret sesi döngünün içine gömülü değil |
| `gerilimMetalTik` | 0,23 sn | Kısa mekanik mandal / metal temas |
| `gerilimFenerSinyal` | 0,92 sn | Tek, düşük ve sönümlenen deniz işareti |
| `gerilimYanki` | 0,53 sn | Ahşap/boru gövdeli kısa gerilim vurgusu ve kapalı alan yankısı |

`GERILIM_SES_YOL` mevcut ses tablosuna eklenir. Sahneler `gerilimAmbiyans(O, tür)` ile `labirent`, `hastane`, `cati`, `liman` veya `fener` ortamını seçebilir. Her oyun karesinde `guncelle(0..1)` mevcut `O.sesDongu`'na gider; sahne kapanınca `kapat()` çağrılır. Üç kısa efekt mevcut `O.cal` üzerinden isteğe bağlıdır. Bu modül kendi ses oynatıcısını, müzik sistemini veya ses tercihini açmaz; ortak üç konumlu ses düğmesi geçerlidir.
