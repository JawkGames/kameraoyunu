# Çocuk karakterleri — stil rehberi

Oyundaki oyuncu karakterleri **tatlı, çizgi film tarzı ama gerçek çocuklar** (6–9 yaş). Oyuncak, bez bebek, robot ya da kurmalı oyuncak değiller:
dikiş, düğme göz, kurma anahtarı, menteşe, plastik parlaklığı yok. Tanıdık bir film, oyun ya da markanın karakterine benzemezler; isimleri ve görünüşleri özgündür.

## Dosya yapısı
- `cocuk.js` ortak iskeleti, gövdeyi, yüzü (gözler, kaş, burun, ağız, yanak, kulak), elleri, bacakları ve spor ayakkabıyı kurar. **Bu dosyaya dokunma**; ihtiyacın olursa öner.
- Her çocuk `karakterler/<id>.js` dosyasıdır ve `export default { ... }` ile bir **tanım** verir (örnek: `karakterler/_ornek.js`).
- Oyuna eklemek için id, `karakterler/hepsi.js` listesine yazılır.

## Tanım alanları
```js
export default {
  id: "elif", ad: "Karamel", cinsiyet: "kiz",      // "kiz" | "erkek"
  ust: "tisort",      // "tisort" | "uzunKol" | "kazak" | "kapusonlu" | "elbise"   (+ kolsuz: true → askılı)
  alt: "etek",        // "etek" | "pantolon" | "sort" | "tayt"   (ust "elbise" ise alt yok sayılır)
  cil: false,         // true → yanaklarda ve burun üstünde çil
  yuz: { ... },       // isteğe bağlı yüz tipi ayarı: tip ("yuvarlak" | "badem" | "cekik"), gx, gy, egim, agizEn, agizAcik, burunEn... (varsayılanı cocuk.js YUZ_PROFIL'den gelir)
  renk: { ... },      // aşağıdaki renkler, verilmeyen VARSAYILAN'dan gelir
  sac(B) { ... },     // saç: B.ag([...parçalar], B.bas)
  ekle(B) { ... }     // isteğe bağlı: gözlük, şapka, toka, desen, cep, çanta, yazı yerine şekil...
};
```
Renk anahtarları: `ten, tenGolge, yanak, dudak, agizIc, goz (iris), kirpik, kas, cil, sac, sacAcik, sacKoyu, ust, ust2 (manşet/ikinci renk), yaka, alt, kemer, tayt (ten yerine bacakta tayt/çorap rengi), corap, ayakkabi, taban, bagcik, etekSus (etek ucu şeridi)`.

## B (yapım seti)
- Şekiller: `B.kure(seg)` birim küre, `B.sil(seg)` silindir (yarıçap 1, boy 1), `B.koni(seg)` koni (taban yarıçapı 1, boy 1, ucu +y),
  `B.kapsul(r, boy)` (y ekseninde, toplam boy = boy + 2r), `B.simit(r, kalinlik, yay = 2π)` halka (XY düzleminde, yay +x'ten başlar),
  `B.yKutu(g, y, d, köşe)` yuvarlak köşeli kutu, `B.yarimKure(seg)` üst yarım küre (y ≥ 0), `B.lathe([[r, y], ...])` y ekseni etrafında döndürülmüş profil.
- Parça: `B.p(şekil, renk, x, y, z, rx, ry, rz, sx, sy, sz)` (dönüş XYZ sırasıyla radyan; tek ölçek verilirse üç eksen aynı).
- `B.ag(parçalar, ebeveyn, malzeme)` parçaları tek ağa birleştirip ebeveyne takar. Malzemeler: `B.M.dokuma` (kumaş, varsayılan), `B.M.ten`, `B.M.goz` (parlak: göz, gözlük camı, ayakkabı, toka), `B.M.metal` (altın sarısı metal, rengi kendisi), `B.M.kumas`.
- `B.grup(ebeveyn, x, y, z)` yeni eklem noktası; `B.orguEkle(grup)` o grubu sallanan saç yapar (at kuyruğu/örgü; grubun merkezi bağlandığı yer, saç -y yönünde aşağı sarkar).
- `B.kepEkle(ağ)` şapka ağını işaretler (Kovboy oyununda çıkarılır). `B.R` renkler, `B.kiz` kız mı, `B.PI`.
- Eklemler: `B.bas`, `B.govde`, `B.kalca`, `B.K.solOmuz / sagOmuz / solDirsek / sagDirsek / solKalca / sagKalca / solDiz / sagDiz`.
- **Sadece B ile çiz**; THREE'yi doğrudan kullanma (önizleme aracı da oyun da bu seti verir).

## Ölçüler (önü -z yönü, karakterin solu -x)
- Kafa (B.bas merkezi): yarıçap x 0.30, y 0.305, z 0.285; çene/yanak küresi (0, -0.105, -0.045) ölçek (0.235, 0.19, 0.225).
  Yüz yüzeyi yaklaşık: z = -0.285·√(1 - (x/0.3)² - (y/0.305)²). Gözler x ±0.103, y -0.005; kaşlar y ≈ 0.095; ağız y -0.14; kulaklar x ±0.29.
- **Saç kaşları ve gözleri kapatmasın**: ön perçemin alt ucu y ≥ 0.13 (kaşın üstü). Saç kafa küresinden biraz büyük kabuk + üstte kabartma tutamlar.
  Hazır kabuk: `p(kure(24), R.sac, 0, 0.09, 0.05, 0, 0, 0, 0.318, 0.28, 0.31)` alnı y≈0.13'ten yukarı örter, yüzü açık bırakır. (Eski değer 0, 0.07, 0.035 alnı y≈0.10'a kadar örtüyordu, kaşa çok yakın.) Eğik kesik yarım küre de olur: `p(B.yarimKure(24), R.sac, 0, 0.07, 0.035, 0.33, 0, 0, 0.32, 0.3, 0.31)`.
- Gövde (B.govde, kalça hizası y=0): göğüs merkezi y 0.31 (yarıçap 0.255 × 0.255 × 0.185), omuz hattı y 0.455, yaka y 0.55, boyun y 0.6, kafa merkezi y 0.88.
  Göğüs önü z ≈ -0.185. Etek kenarı y -0.2 yarıçap 0.36.
- Kol: omuz (±0.315, 0.47), dirsek omuzdan -0.3, el dirsekten -0.25 (avuç) ve -0.31 (parmaklar). Bacak: kalça (±0.14), diz -0.4, ayak tabanı dizden -0.43 (yer).
- Boy ≈ 2.05 birim. Kafa büyük (çocuk oranı ≈ 3.3 kafa boyu).

## Stil
- Renkler canlı ama doğal: gerçek ten tonları (açık, buğday, esmer, koyu), doğal saç renkleri (siyah, kahve, kumral, sarı, kızıl).
- Kıyafette 2–3 renk + bir küçük ayrıntı (cep, yıldız/kalp baskı, çizgi, fermuar, kapüşon ipi, toka). Fazla süs yok.
- Her çocuk silüetinden tanınsın: saç biçimi en güçlü işaret (atkuyruğu, topuz, afro topları, kıvırcık, dik, kakül, uzun düz...).
- Performans: bir çocuk en çok ~260 parça; küçük parçalarda `kure(8–12)`, büyükte `kure(16–24)`.

## Önizleme (WebGL gerekmez)
```
cd /home/user/tools
node onizle.mjs /home/user/onizleme/x.json /home/user/InteractiveGame/karakterler/<id>.js
python3 -I ciz.py /home/user/onizleme/x.json /home/user/onizleme/<id>.png 600 800          # önden
YON=0.7 POZ=dalga node onizle.mjs ...json ...js && python3 -I ciz.py ...json ...png 600 800 # yandan, el sallarken
YON=3.14 ... # arkadan
```
Çizici basittir (ressam algoritması): iç içe parçalarda küçük titremeler olabilir, oyundaki gerçek ışık/gölge daha güzeldir.
