// OYUN SESLERİ: hangi oyunda hangi müzik, hangi ortam sesi, hangi başlama sesi. Dosya listesi ses-liste.js (scripts/ses-kayit.py üretir; hepsi gerçek kayıt).
import { SES_YOL } from "./ses-liste.js";
export { SES_YOL };
const kok = o => o?.esi || String(o?.id ?? "").replace(/2$/, "");      // iki kişilik sürüm eşinin satırını kullanır
export const MUZIK = Object.freeze(Object.fromEntries(Object.entries(SES_YOL).filter(([a]) => a.startsWith("muzik"))));
export const MENU_LISTE = Object.freeze(["muzikMenu", "muzikSavas", "muzikSakin"]);      // ana sayfada sırayla
// Oyun → müzik (null: müzik yok, sahnenin kendi sesi); satırı olmayan oyun "muzikOyun" çalar
const OYUN_MUZIK = { sovalye: "muzikSavas", tank: "muzikSavas", boks: "muzikDavul", kosu: "muzikDavul", araba: "muzikYaris", motor: "muzikYaris", gokart: "muzikYaris", bowling: null, hokey: null, kano: null, denizalti: null, kepce: null, ipcambazi: "muzikSakin", kayak: "muzikSakin", karanliklabirent: null, terkedilmishastane: null, aglasalinis: "muzikOyun", yamac: "muzikSakin" };
export const oyunMuzigi = o => { const m = OYUN_MUZIK[kok(o)]; return m === undefined ? "muzikOyun" : m; };
// Oyun → [ortam döngüsü, düzey]
const ORTAM = { sovalye: ["ortamKale", .55], boks: ["ortamBoks", .7], kosu: ["ortamOrman", .7], tank: ["ortamSavas", .5], kepce: ["ortamSantiye", .6], kano: ["ortamNehir", .8], hokey: ["ortamBar", .7], bowling: ["ortamBowling", .8], ipcambazi: ["ortamCati", .8], aglasalinis: ["ortamCati", .7], yamac: ["ortamDag", .7], denizalti: ["ortamDeniz", .7], karanliklabirent: ["ortamLabirent", .8], terkedilmishastane: ["ortamHastane", .8] };
export const oyunOrtami = o => ORTAM[kok(o)] || null;
const BASLA = { karanliklabirent: "gerilimYanki", terkedilmishastane: "gerilimYanki", araba: "dudukUzun", motor: "dudukUzun", gokart: "dudukUzun", sovalye: "kilicSavur", kosu: "dinoIsir" };
export const baslaSesi = o => o?.baslaSes || BASLA[kok(o)] || "dudukKisa";
