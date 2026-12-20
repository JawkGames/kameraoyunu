// Gerçek çizim aralığını örnekler. Simülasyonun dt sınırı/oyun hızı bundan bağımsızdır.
export function kareButcesiKur({ enIyi = 0, enDusuk = 3 } = {}) {
  let sure, kare, gec, dusuk, iyi, bekle;
  function sifirla(ara = 0) {
    sure = kare = gec = dusuk = iyi = 0;
    bekle = ara;
  }
  sifirla();
  function olc(dt, kademe, etkin = true) {
    if (!etkin) { sifirla(); return kademe; }
    if (!Number.isFinite(dt) || dt <= 0) return kademe;
    const ornek = Math.min(dt, .5); // yalnız bir uzun takılma tüm pencereye hükmetmesin
    if (bekle > 0) { bekle -= ornek; return kademe; }
    sure += ornek;
    kare++;
    if (ornek > .0345) gec++;
    if (sure < 1.2) return kademe;
    const fps = kare / sure, gecPayi = gec / kare;
    sure = kare = gec = 0;
    dusuk = fps < 31 && gecPayi > .32 ? dusuk + 1 : 0;
    iyi = fps >= 55 && gecPayi < .025 ? iyi + 1 : 0;
    if (kademe < enDusuk && (dusuk >= 2 || (fps < 25 && gecPayi > .68))) {
      const adim = fps < 23 ? 2 : 1;
      sifirla(.8);
      return Math.min(enDusuk, kademe + adim);
    }
    if (kademe > enIyi && iyi >= 8) {
      sifirla(2.4);
      return kademe - 1;
    }
    return kademe;
  }
  return { olc, sifirla };
}

// Yalnız opt-in prosedürel çevre haritalarını küçült. Atlaslar, HUD, HDR ve fizik kuralları etkilenmez.
export function dokuButcesiKur(yuzeyOlcekle) {
  const dokular = new Map();
  let kademe = 0;
  const carpan = [1, 1, .5, .25];
  function uygula(doku, kayit) {
    const oran = carpan[kademe];
    if (kayit.oran === oran) return;
    const tam = kayit.tam;
    if (!kayit.surumler.has(oran)) kayit.surumler.set(oran, yuzeyOlcekle(tam, Math.max(1, Math.round(tam.width*oran)), Math.max(1, Math.round(tam.height*oran))));
    const sonraki = kayit.surumler.get(oran);
    if (sonraki !== doku.image) {
      // r160 aynı GPU nesnesinin boyutu değiştirilemez; bir sonraki çizim yüklemeyi yeniden yapar.
      doku.dispose();
      doku.image = sonraki;
      doku.needsUpdate = true;
    }
    kayit.oran = oran;
  }
  function kaydet(doku) {
    if (!dokular.has(doku)) dokular.set(doku, { tam: doku.image, surumler: new Map([[1,doku.image]]), oran: 1 });
    uygula(doku, dokular.get(doku));
    return doku;
  }
  function ayarla(yeni) {
    kademe = yeni;
    for (const [doku,kayit] of dokular) uygula(doku,kayit);
  }
  return { kaydet, ayarla };
}
