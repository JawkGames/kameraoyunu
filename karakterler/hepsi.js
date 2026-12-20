// Interactive Game — seçim ekranındaki tüm çocuklar, ekrandaki sırayla.
// Burada sadece ad ve cinsiyet var; çocuğun kendi dosyası (karakterler/<id>.js) gerektiğinde yüklenir:
// açılışta sadece seçili çocuk(lar), seçim ekranı açılırken de hepsi.
// Yeni çocuk eklemek için dosyasını yazıp buraya bir satır ekleyin (id = dosya adı).
export const LISTE = [
  { id: "poncik", ad: "Ponçik", cinsiyet: "kiz" },
  { id: "zipir", ad: "Zıpır", cinsiyet: "erkek" },
  { id: "elif", ad: "Karamel", cinsiyet: "kiz" },
  { id: "can", ad: "Haylaz", cinsiyet: "erkek" },
  { id: "defne", ad: "Cimcime", cinsiyet: "kiz" },
  { id: "mert", ad: "Leblebi", cinsiyet: "erkek" },
  { id: "zeynep", ad: "Lokum", cinsiyet: "kiz" },
  { id: "emir", ad: "Havuç", cinsiyet: "erkek" },
  { id: "ada", ad: "Şeker", cinsiyet: "kiz" },
  { id: "kerem", ad: "Fişek", cinsiyet: "erkek" },
  { id: "lina", ad: "Minnoş", cinsiyet: "kiz" },
  { id: "ali", ad: "Pıtır", cinsiyet: "erkek" }
];
export const yukle = id => import("./" + id + ".js").then(m => m.default);
