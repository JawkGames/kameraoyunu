// Gerilim sahnelerinde her kare mevcut oyun ses yolunu besler. Ayrı AudioContext,
// zamanlayıcı, ses ayarı veya yeniden yükleme yoktur.
const YOL = "assets/ses/oyunlar/";
export const GERILIM_SES_YOL = Object.freeze({
  gerilimLabirent: YOL + "gerilimLabirent.ogg",
  gerilimHastane: YOL + "gerilimHastane.ogg",
  gerilimCati: YOL + "gerilimCati.ogg",
  gerilimLiman: YOL + "gerilimLiman.ogg",
  gerilimFener: YOL + "gerilimFener.ogg",
  gerilimMetalTik: YOL + "gerilimMetalTik.mp3",
  gerilimFenerSinyal: YOL + "gerilimFenerSinyal.mp3",
  gerilimYanki: YOL + "gerilimYanki.mp3",
});

const CEVRE = Object.freeze({
  labirent: ["gerilimLabirent", .24, .08],
  hastane: ["gerilimHastane", .23, .065],
  cati: ["gerilimCati", .25, .11],
  liman: ["gerilimLiman", .24, .095],
  fener: ["gerilimFener", .24, .09],
});

/** Sahne açıkken guncelle(), kapanışta kapat(). Yoğunluk yalnız ses düzeyini değiştirir. */
export function gerilimAmbiyans(O, ad) {
  if (!Object.prototype.hasOwnProperty.call(CEVRE, ad)) throw new RangeError("Bilinmeyen gerilim ortamı: " + ad);
  const [kimlik, taban, pay] = CEVRE[ad];
  let basladi = false;
  return {
    guncelle(yogunluk = 0) {
      basladi = true;
      const k = Number.isFinite(yogunluk) ? Math.max(0, Math.min(1, yogunluk)) : 0;
      O.sesDongu(kimlik, taban + pay * k, 1);
    },
    kapat() {
      if (!basladi) return;
      basladi = false;
      O.sesDongu(kimlik, 0, 1);
    },
  };
}
