// Interactive Game — yeni araç oyunları (kepçe, gazete, itfaiye, sumo, çim biçme) için ortak yardımcılar.
//   Araç: bacak açma (O.ayakGaz): ayaklar bitişik = durur, sağ ayağı sağa aç = ileri (açtıkça hızlanır), sol ayağı sola aç = geri; ayaklar görünmezse durur. Yürüme oyunları (a.yurume): dört uzvun hızı (O.adimHiz).
//   Kendi giden oyunlar (a.kendi = gaz): sağa sola yatmak yön verir (O.yatis).  Direksiyon: iki yumruğun eğimi.  Kepçe / hortum / pedal: ellerin yüksekliği.
//   Klavye (kamera yokken): 1 kişilik oyunda ok tuşları + A/D, W/S; 2 kişilik oyunda sol oyuncu A/D W/S, sağ oyuncu ok tuşları.
import cevreKur from "./cevre.js";
export default function ortakKur(O) {
  const { THREE, R, PI, birlestir, mPlastik, sinirla, sahne } = O;
  const C = O.cevre || (O.cevre = cevreKur(O));
  const us = (dt, k) => 1 - Math.exp(-dt * k);
  const { BOX, kutu, silL, kureL, koniL } = C;
  const ag = (l, golge = true, m = mPlastik) => { const a = new THREE.Mesh(birlestir(l), m); a.castShadow = golge; a.receiveShadow = true; return a; };
  const grupYap = () => { const g = new THREE.Group(); g.visible = false; sahne.add(g); return g; };
  const sar = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  // ortak detaylı tekerlek, ağaç (yapraklı/çam/palmiye), koni, çit, çalı, kaya, ev, bulut, lamba ve ufuk dekorları cevre.js'den gelir
  const { teker, agacL, camAgacParca: camL, palmiyeParca: palmiyeL, caliL, kayaL, bulutL, evL, lambaL, konL, citYap, ufukDekor } = C;
  // zemin: canvas dokusu
  function zeminYap(boyut, cizim, tekrar = 1, px = 1024) {
    const doku = O.dokuYap(px, px, cizim); doku.wrapS = doku.wrapT = THREE.RepeatWrapping; doku.repeat.set(tekrar, tekrar);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(boyut, boyut), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.95 }));
    m.rotation.x = -PI / 2; m.receiveShadow = true; return m;
  }
  // kolAci(H): kolun dümdüz aşağıdan ne kadar açıldığı (derece); iki koldan küçüğü. Kol görünmezse 0.
  //  saat 6 = 0, saat 4 / 8 = 60, yana düz (3 / 9) = 90, yukarı = 180
  function kolAci(H) {
    const o = H.oran || 1.78, a = h => h && h.g > 0.4 ? Math.atan2(Math.abs(h.x - h.sx) * o, h.y - h.sy) * 180 / PI : 0;
    return Math.min(a(H.sol), a(H.sag));
  }
  // oyuncu durumu + giriş
  const oyuncuYeni = idx => ({ idx, en: { onc: null, e: 0 }, adD: {}, ad: 0, ag: 1, yatH: 0, dirH: 0, elH: 0, el: 0, dir: 0, kamT: 0, a: 0, x: 0, z: 0, v: 0, don: 0, D: O.yeniDurus(), ek: {} });
  // ara: iki kamera karesi arasındaki tazeleme (pozAra); yalnız konumdan okunanlar yenilenir, hız ölçenler yeni kareyi bekler
  function girdiOku(s, H, dt, ara = false) {
    if (!ara) { s.ad = O.adimHiz(s.adD, H, dt); s.ag = O.ayakGaz(s.agD || (s.agD = {}), H, dt); s.salla = Math.max(s.salla || 0, O.altSalla(s.salD || (s.salD = {}), H, dt)); }      // salla: aşağıdan savurma (oyun okuyunca sıfırlar)
    s.yatH = O.yatis(H); s.kamT = 0.6;
    s.kolA = kolAci(H);      // iki kolun aşağıdan açısı (derece, küçük olan): 60 = saat 4 / 8 hizası
    s.kayH = O.yanKayma(H); s.elL = O.elYuk(H, H.sol); s.elR = O.elYuk(H, H.sag);      // yana adım, tek tek el yüksekliği
    const dr = O.direksiyon(H);
    if (dr !== null) {
      s.dirH = dr;
      const w = Math.max(H.tgovde || 0.25, 0.05); s.elH = sinirla(O.kolOlcek(H, ((H.oy - (H.sol.y + H.sag.y) / 2) / w + 0.4) / 0.9), 0, 1);      // eller göğüste: 0.1 • omuzda: 0.45 • başın üstünde: 1
    }
  }
  // bir karelik sürüş: hız (ayak gazı; a.yurume ise yerinde yürüme), dönüş (yumruklar), el yüksekliği (s.el). a: { vmax, don, yurume, yurumeK (yürümede gereken hız oranı), kendi, sabit (gaz sabit: araç kendi gider, yalnız direksiyon) }
  function surus(s, dt, a, iki = false) {
    const kam = O.kameraKontrol(); let gaz, dir;
    if (kam && a.vmax > 0 && !a.yurume && !a.kendi && !a.sabit) O.ayakUyari(!!(s.agD && s.agD.yok));      // bacak açma gazı: ayaklar kadrajda değilse araç durur, uyarı çıkar
    if (kam) { s.kamT -= dt; if (s.kamT > 0) { gaz = a.sabit ? a.sabit : a.kendi ? a.kendi : a.yurume ? Math.min(1, s.ad / (2.4 * (a.yurumeK || 1))) : s.ag; dir = a.kendi ? s.yatH : s.dirH; s.el += (s.elH - s.el) * us(dt, 30); } else { gaz = 0; dir = 0; s.ad *= Math.exp(-dt * 3); } }
    else {
      const t = O.tus, ok = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"], hf = ["a", "d", "w", "s"], K = iki ? (s.idx ? ok : hf) : null;
      const bas = i => K ? !!t[K[i]] : !!(t[ok[i]] || t[hf[i]]);
      dir = (bas(1) ? 1 : 0) - (bas(0) ? 1 : 0); gaz = a.sabit || 0.65;
      if (bas(2)) s.elH = 1; if (bas(3)) s.elH = 0; s.el += (s.elH - s.el) * us(dt, 7);
    }
    if (s.gazZorla) { gaz = Math.max(gaz, s.gazZorla); s.gazZorla = 0; }      // hamle / turbo gibi kısa zorunlu gaz
    s.dir = dir; s.gaz = gaz;
    s.v += (gaz * a.vmax - s.v) * us(dt, 4.2);
    s.don += (dir * a.don - s.don) * us(dt, 24);      // direksiyon elle aynı anda döner
    s.a -= s.don * dt * (0.12 + 0.88 * Math.min(1, Math.abs(s.v) / (a.vmax || 1)));      // dönüş hıza oranlı: yavaş giderken yavaş döner (hassas iş), durunca çok az
    s.x += Math.sin(s.a) * s.v * dt; s.z += Math.cos(s.a) * s.v * dt;
  }
  // kamera: oyuncunun arkasından
  const kamYeni = () => ({ poz: new THREE.Vector3(), bak: new THREE.Vector3() });
  function kamAyarla(k, s, geri, yuk, ileri, bakY = 1.2) { const fx = Math.sin(s.a), fz = Math.cos(s.a); k.poz.set(s.x - fx * geri, yuk, s.z - fz * geri); k.bak.set(s.x + fx * ileri, bakY, s.z + fz * ileri); }
  let sonYazi = ""; const hud = y => { if (y !== sonYazi) { sonYazi = y; O.durumYaz(y); } };
  const hudSifirla = () => { sonYazi = "\u0000"; };
  // poz → karakter: direksiyon tutan kollar (el yüksekliği kolları kaldırır)
  function surucuDurus(k, s, D, ek = 0) {
    O.durusSifir(D);
    D.lKolX = 1.05 + s.el * 1.1 - s.dir * 0.5; D.rKolX = 1.05 + s.el * 1.1 + s.dir * 0.5; D.lDirX = D.rDirX = 0.6; D.lKolZ = -0.15; D.rKolZ = 0.15; D.basY = -s.dir * 0.3; D.govdeY = -s.dir * 0.15;
    if (ek) D.basX = Math.sin(O.zaman() * 30) * 0.2;
    O.durusUygula(k, D);
  }
  const PZ = Object.assign({}, O.PZ, { yana: O.PZ.yanaAlt });      // ortak anlatım pozları; kule/pençe için kollar yana = saat 4-8 hizası
  // ÇARPMA (ortak, bütün araç oyunları; kürek oyunundaki gibi): hiçbir engelde / duvarda / kenarda kilitlenme yok.
  // Araç dışarı itilir, burnu engelin yanına (yola) doğru bükülür, hız çok az düşer ve akıp gider. Kafa kafaya bindirmede de
  // araç bir yana döndürülüp yolu açılır. Dönen değer yalnız sert (önden) değmeyi bildirir: ses / ufak geri bildirim içindir,
  // çağıran oyun hızı kesmez.
  const KAFA_ESIK = 0.82;
  // yolaCevir(s, ix, iz, dt): (ix, iz) = aracın engele doğru gittiği birim yön (engelin içine bakar)
  function yolaCevir(s, ix, iz, dt) {
    const fx = Math.sin(s.a), fz = Math.cos(s.a), yon = s.v < 0 ? -1 : 1, kafa = (fx * ix + fz * iz) * yon;
    if (kafa <= 0) return false;
    let tx = -iz, tz = ix, yan = (tx * fx + tz * fz) * yon;
    if (Math.abs(yan) < 0.08) yan = (s.don || s.dir || 1) * yon;      // tam kafa kafaya: direksiyonun baktığı yana (yoksa bir yana) aç
    if (yan < 0) { tx = -tx; tz = -tz; }
    const mx = tx - ix * 0.45, mz = tz - iz * 0.45;      // gidilecek yön: engel boyunca, biraz da engelden uzağa (yola)
    const hedef = yon > 0 ? Math.atan2(mx, mz) : Math.atan2(-mx, -mz);
    s.a += sar(hedef - s.a) * Math.min(1, (2 + 10 * kafa) * dt);      // burun yola bükülür (kafa kafaya ise hızla)
    if ((s.don || 0) * sar(hedef - s.a) < 0) s.don *= Math.exp(-dt * 10 * kafa);      // engele doğru dönmeyi keser
    const it = Math.abs(s.v) * kafa * dt * 0.8; s.x += tx * it - ix * it * 0.3; s.z += tz * it - iz * it * 0.3;      // yana kaydırarak açar: araç durmaz
    s.v *= Math.exp(-dt * 1.2 * kafa);      // çok az yavaşlar
    return kafa > KAFA_ESIK;
  }
  // engelKay(s, x, z, r, dt, ar): dairesel engel (kaya, koni, trafik arabası…)
  function engelKay(s, x, z, r, dt, ar = 1) {
    const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz) || 0.001, mn = r + ar;
    if (d >= mn) return false;
    s.x = x + dx / d * mn; s.z = z + dz / d * mn;
    return yolaCevir(s, -dx / d, -dz / d, dt);
  }
  // duvarKay(s, nx, nz, dt): duvar / alan sınırı (n = duvara doğru, alanın dışına bakan birim yön). Konumu oyun düzeltir.
  const duvarKay = (s, nx, nz, dt) => yolaCevir(s, nx, nz, dt);
  // kutuKay(s, x, z, w, d, dt, ar): eksene hizalı kutu (bina, blok). Araç en yakın yüzden dışarı itilir, burnu sokak boyunca döner
  function kutuKay(s, x, z, w, d, dt, ar = 1) {
    const hx = w / 2 + ar, hz = d / 2 + ar, dx = s.x - x, dz = s.z - z;
    if (Math.abs(dx) >= hx || Math.abs(dz) >= hz) return false;
    const px = hx - Math.abs(dx), pz = hz - Math.abs(dz);
    if (px < pz) { const sx = Math.sign(dx || 1); s.x += sx * px; return yolaCevir(s, -sx, 0, dt); }
    const sz = Math.sign(dz || 1); s.z += sz * pz; return yolaCevir(s, 0, -sz, dt);
  }
  // alanKay(s, mx, mz, dt): dikdörtgen oyun alanının kenarı (±mx, ±mz); kenarda takılmaz, burnu içeri bükülür
  function alanKay(s, mx, mz = mx, dt) {
    let c = false;
    if (s.x > mx) { s.x = mx; c = yolaCevir(s, 1, 0, dt) || c; } else if (s.x < -mx) { s.x = -mx; c = yolaCevir(s, -1, 0, dt) || c; }
    if (s.z > mz) { s.z = mz; c = yolaCevir(s, 0, 1, dt) || c; } else if (s.z < -mz) { s.z = -mz; c = yolaCevir(s, 0, -1, dt) || c; }
    return c;
  }
  // sinirKay(s, R, dt): daire biçimli oyun alanının kenarı
  function sinirKay(s, R_, dt) { const d = Math.hypot(s.x, s.z); if (d <= R_) return false; s.x *= R_ / d; s.z *= R_ / d; return duvarKay(s, s.x / R_, s.z / R_, dt); }
  return { engelKay, duvarKay, kutuKay, alanKay, sinirKay, yolaCevir, THREE, R, PI, us, kutu, silL, kureL, koniL, ag, grupYap, sar, teker, agacL, camL, palmiyeL, caliL, kayaL, bulutL, evL, lambaL, konL, citYap, ufukDekor, cevre: C, zeminYap, oyuncuYeni, girdiOku, kolAci, surus, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ, BOX };
}
