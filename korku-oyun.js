// Labirent Yarışı (2 kişi) ve Terk Edilmiş Hastane (1 / 2 kişi). Kurallar gece-korku.js'te (plan, durum, adım); görünen dünya galeri-sahne.js / hastane-sahne.js'te.
// İki kişilikte iki oyuncu AYNI dünyada yürür; her görüntüden önce kamOnce(i) o oyuncunun fenerini, eşyasını, kapısını, gözcüsünü ve rakibini kurar.
import { korkuPlan, korkuDurum, korkuAdim } from "./gece-korku.js";
import galeriSahne from "./galeri-sahne.js";
import hastaneSahne from "./hastane-sahne.js";

const kis = (v, a, b) => Math.min(b, Math.max(a, v)), yum = (a, b, x) => { const k = kis((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

export default function korkuOyun(O) {
  const { THREE } = O, T = s => O.t(s), EKSEN = ["G", "D", "K", "B"], v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), dunyalar = new Map();
  const dunya = (klinik, plan) => { let d = dunyalar.get(klinik); if (!d) dunyalar.set(klinik, d = (klinik ? hastaneSahne : galeriSahne)(O, plan)); return d; };

  const KUMAS = `{ vec3 c = diffuseColor.rgb; float t = max( c.r, max( c.g, c.b ) ), d = t - min( c.r, min( c.g, c.b ) ); diffuseColor.rgb = mix( c, mix( vec3( dot( c, vec3( .3, .5, .2 ) ) ), c, .85 ) * .50, smoothstep( .28, .55, d ) ); }`;      // doygun kumaş fener ışığında neon gibi parlamasın
  // Rakip: kendi feneriyle koridorda yürüyen insan (yalnız öbür oyuncunun görüntüsünde)
  function rakipYap(ad, ust) {
    const I = O.insan.yap(ad, { es: O.insan.ES.rb, boy: 1.78, malz: m => O.V.ek(m, "fenerKumas", { boya: KUMAS }) }), g = new THREE.Group(), fen = new THREE.Group(), f = O.V.kopya("elFeneri2"), P = {}; f.rotation.x = -Math.PI / 2; fen.add(f); g.add(I.kok); g.visible = false; ust.add(g); I.tuttur("R", fen, { tut: [0, .03, 0] });
    const isik = O.korku.P.parilti(g, [-.24, 1.20, .62], 0xffe6b8, .75); let faz = 0, hz = 0;
    return { g, guncelle(s, dt) {
      const h = s.adimHiz || 0; hz += (h - hz) * kis(dt * 6, 0, 1); faz += dt * (hz > .15 ? (.55 + hz * .22) : 0); const t = O.zaman(), a = O.insan.adim(P, faz, hz + .01, { gen: .10 }); g.position.set(s.x, 0, s.z); g.rotation.y = s.a;
      P.elR = { p: [-.25, 1.17 + .014 * Math.sin(a.tek * 2), .46], dirsek: [-.7, -.8, -.3], b: [0, .05, 1], k: [.9, .1, .3] }; P.elL = { p: [.27, .90 + .03 * Math.sin(t), .10 - .22 * Math.sin(a.tek) * Math.min(1, hz)], dirsek: [.5, -.4, -1] }; I.poz(P);
    }, bakan(b, s) {      // b: bakan oyuncu; fenerin camı yalnız önden parlar
      const dx = b.x - s.x, dz = b.z - s.z, k = kis(((dx * Math.sin(s.a) + dz * Math.cos(s.a)) / (Math.hypot(dx, dz) || 1) + .05) / .6, 0, 1); isik.material.opacity = s.son ? 0 : .95 * k * k * (3 - 2 * k);
    } };
  }

  function oyun(klinik, iki) {
    const id = (klinik ? "terkedilmishastane" : "karanliklabirent") + (iki ? "2" : ""), plan = korkuPlan(klinik), num = plan.koli.length, KM = O.korku;
    let W = null, ks = [], sonYazi = "", sonKur = false, dtS = 1 / 60, rakip = []; const kam = [0, 1].slice(0, iki ? 2 : 1).map(() => ({ poz: new THREE.Vector3(), bak: new THREE.Vector3() }));
    const gorev = klinik ? "Üç kaydı incele ve danışmaya dön. Koşmak gürültü yapar." : "Üç sigortayı al, acil çıkışı aç ve gölgeden uzak dur.";
    const isim = klinik ? (iki ? "Hastaneden Çıkış" : "Terk Edilmiş Hastane") : (iki ? "Labirent Yarışı" : "Karanlık Labirent");
    const poz = (s, H, dt, ara) => { if (!H?.var || !H.sol || !H.sag) return; if (!ara) s.ad = O.adimHiz(s.adD, H, dt); s.egim = O.yatis(H); s.kam = .36; };
    const tusBas = (ok, hf, i) => i === 0 && iki ? !!(O.tus[hf] || O.tus[hf.toUpperCase()]) : i === 1 ? !!O.tus[ok] : !!(O.tus[ok] || O.tus[hf] || O.tus[hf.toUpperCase()]);
    function kumanda(s, i, dt) {
      const g = Number(tusBas("ArrowUp", "w", i)) - Number(tusBas("ArrowDown", "s", i)), don = Number(tusBas("ArrowLeft", "a", i)) - Number(tusBas("ArrowRight", "d", i));      // +Z'ye bakarken pozitif dünya açısı ekranda sola döner
      const hizli = klinik && (iki ? (i === 0 ? O.tus.q : O.tus.End) : !!O.tus.Shift); if (g || don) return [g, don, hizli];
      if (O.kameraKontrol()) { s.kam = Math.max(0, s.kam - dt); return s.kam > 0 ? [kis((s.ad - .12) / 1.30, 0, 1), -s.egim, s.ad > 1.86] : [0, 0, false]; }
      const q = O.isaretci; if (q?.basili && (!iki || Number(q.x >= .5) === i)) { const x = iki ? (q.x * 2) % 1 : q.x, d = x < .35 ? .81 : x > .65 ? -.81 : 0; return [d ? 0 : q.y > .77 ? -.60 : 1, d, klinik && q.y < .25]; }
      return [0, 0, false];
    }
    function yaz() {
      const h = s => ((s.son === "cikis" ? "✓ " : s.son ? "✕ " : "") + (klinik ? T("Kayıt") : T("Sigorta")) + " " + s.top + "/" + num + " · " + ("♡".repeat(s.can)));
      O.solYaz(h(ks[0])); if (iki) O.sagYaz(h(ks[1])); else O.sagYaz(EKSEN[((Math.round(ks[0].a / (Math.PI / 2)) % 4) + 4) % 4]); O.sureBar(Math.max(...ks.map(s => s.sure / s.tam)));
      const s = ks[0], w = s.tam - s.sure < 4 ? T(klinik ? "Üç kayıt. Dosyanın yanında dur." : "Üç sigorta. Sonra acil çıkış.") : iki ? (klinik ? T("Yavaş ilerle • Evrak başında dur") : T("İlk çıkan kazanır")) : s.top === num ? T(klinik ? "Danışmaya dön" : "Acil çıkışı bul") : s.alT > .03 ? T("Dosya inceleniyor") + " " + Math.floor(100 * s.alT) + "%" : klinik && s.gurultu > .46 ? T("Duyuldu! Dur ve bekle.") : "";
      if (w !== sonYazi) { sonYazi = w; O.durumYaz(w); }
    }
    const yaratikVar = s => klinik ? s.av.uyan < 2 : s.top > 0;
    // Oyuncunun fenerinin yeri ve yönü: adımla hafifçe sallanır, yaratık yaklaşınca kekeler
    function fener(s, i) {
      const h = s.fen ||= { uz: 4, guc: 0, ort: new THREE.Vector3(), y: 0, p: 0 }, t = O.zaman(), k = Math.min(1, (s.adimHiz || 0) / 2.4), sw = Math.sin(s.iz * 7.14); h.y = .030 * Math.sin(t * .9) + .022 * k * Math.sin(s.iz * 3.57); h.p = -.055 + .016 * Math.sin(t * 1.3) + .020 * k * sw - .10 * yum(3.9, 4.2, s.gec);
      const a = s.a, fx = Math.sin(a), fz = Math.cos(a), y = 1.34 + .012 * k * sw, dy = klinik ? .22 : .30, il = Math.max(.1, Math.min(.62, W.mekan.isin(s.x, 1.5, s.z, v1.set(fx, 0, fz), 1.2) - .22)); v2.set(s.x + fx * il + fz * dy, y, s.z + fz * il - fx * dy); if (!plan.acik(Math.round(v2.x / 2.65), Math.round(v2.z / 2.65))) v2.set(s.x + fx * il * .5, y, s.z + fz * il * .5); const yaw = a + h.y;
      const av = s.av, d = Math.hypot(av.x - s.x, av.z - s.z), ya = yaratikVar(s) ? yum(7, 1.5, d) : 0, titre = (s.gec > 3.4 ? .35 + .3 * Math.random() : 1) * (1 - ya * .45 * Math.max(0, Math.sin(t * 31) * Math.sin(t * 13.7)));
      let yakin = 99; for (const o of [...ks.filter(q => q !== s), ...(klinik && yaratikVar(s) ? [av] : [])]) { const dx = o.x - s.x, dz = o.z - s.z, m = Math.hypot(dx, dz); if (m > .3 && (dx * fx + dz * fz) / m > .9) yakin = Math.min(yakin, m * .85 + .3); }      // önündeki kişi ışıkta patlamasın
      KM.fener.koy(v2, v1.set(Math.sin(yaw) * Math.cos(h.p), Math.sin(h.p), Math.cos(yaw) * Math.cos(h.p)), { I: klinik ? 150 : 165, mekan: W.mekan, dt: dtS, titre, hal: h, yakin }); W.mekan.lambalar({ x: s.x, y: 1.6, z: s.z }); W.mekan.ortam(s.x, 1.4, s.z, v1); h.ort.lerp(v1, .12); KM.fener.ortam(h.ort);
    }
    function goruntu(dt) {
      dtS = dt || 1 / 60;
      ks.forEach((s, i) => {
        const a = s.a, fx = Math.sin(a), fz = Math.cos(a), y = 1.62 + Math.sin(s.iz * 7.14) * Math.min(.024, (s.adimHiz || 0) * .009); kam[i].poz.set(s.x, y, s.z); kam[i].bak.set(s.x + fx * 8, y - .22, s.z + fz * 8); W.adim(i, s, dt || 0);
        const av = s.av, Y = W.yaratik(i), d = Math.hypot(av.x - s.x, av.z - s.z); Y.g.visible = yaratikVar(s); if (Y.g.visible) { Y.g.position.set(av.x, 0, av.z); Y.g.rotation.y = av.a; Y.canlandir(av.adim, av.yol.length ? 1 : .15, d < 1.7 ? "saldir" : klinik && s.gurultu > .47 ? "duydu" : "yuru", dt || 1 / 60); }
        rakip[i]?.guncelle(s, dt || 1 / 60);
      });
      O.hPoz.copy(kam[0].poz); O.hBak.copy(kam[0].bak); if (iki) { const p = kam[0].poz, q = kam[1].poz; O.ikiTakip({ x: p.x, z: p.z }, { x: q.x, z: q.z }, { hep: true, bol: true, kameralar: kam, y: 1.63, geri: 0, ileri: 6 }); }
    }
    function bak(i) {
      const s = ks[i]; if (!s || !W) return; W.mekan.goster(s.x, s.z); W.bak(i, s); fener(s, i); for (let j = 0; j < ks.length; j++) W.yaratik(j).goster(j === i && yaratikVar(s)); rakip.forEach((r, j) => { r.g.visible = j !== i; if (j !== i) r.bakan(s, ks[j]); }); if (i) O.cizer.shadowMap.needsUpdate = true;
    }
    function bitir(k) {
      if (sonKur) return; sonKur = true; const s = ks[k < 0 ? 0 : k], mesaj = s.son === "cikis" ? T(klinik ? "Kayıtlar kurtarıldı" : "Acil çıkışa ulaştın") : s.son === "yakalandi" ? T("Gölge yolunu kesti") : T("Süre doldu!"), puan = s.top * 100 + (s.son === "cikis" ? 350 + Math.floor(s.sure) : 0);
      O.cal(s.son === "cikis" ? "basari" : "sureBitti", .51, .83); O.tehlike(0); O.bitir(puan, { baslik: iki ? (k < 0 ? T("Berabere") : T(k === 0 ? "Sol oyuncu kazandı" : "Sağ oyuncu kazandı")) : mesaj, satir: iki ? ks.map(x => x.top + "/" + num).join("  •  ") : puan + " " + T("puan") });
    }
    return {
      id, esi: iki ? id.slice(0, -1) : undefined, ad: isim, ikiKisi: iki, elSerbest: true, ayakGerek: true, amac: gorev,
      ipucu: gorev + " Yerinde yürü, yana eğilerek dön. Klavye: " + (iki ? "WASD / oklar." : "oklar veya WASD.") + (klinik ? " İncelemek için dosyanın yanında dur." : ""),
      ogretici: [
        { tr: "Yerinde yürü", a: O.PZ.duz, b: O.PZ.bacSag, efekt: "↑", sonuc: "Koridorda ileri ilerlersin" },
        { tr: "Sağa ya da sola eğil", a: O.PZ.duz, b: O.PZ.direL, efekt: "↶", sonuc: "Bakış yönün değişir" },
        { tr: klinik ? "Dosyanın yanında kıpırdamadan dur" : "Parlayan sigorta kutusuna yaklaş", a: O.PZ.duz, b: O.PZ.duz, efekt: klinik ? "▤" : "⊡", sonuc: klinik ? "Sayı tamamlandığında danışmaya dön" : "Üçü tamamlandığında acil çıkışı bul" }
      ],
      kur() { W = dunya(klinik, plan); plan.engel = W.engel || []; for (let i = 0; i < (iki ? 2 : 1); i++) W.yaratik(i); if (iki) rakip = [0, 1].map(i => rakipYap(["insanIsci", "insanKirmizi"][i], W.g)); },
      ac() {
        W.g.visible = true; W.mekan.ac(); W.ac?.(); KM.fener.ac(W.g, { yog: klinik ? .0085 : .0105 }); O.zeminGoster(false); O.oyuncular().forEach(x => { x.kok.visible = false; });
        sonKur = false; sonYazi = "\0"; ks = kam.map(() => korkuDurum(plan, O.Z().kolay, O.Z().zor)); if (iki) { ks[0].x -= .32; ks[1].x += .32; } O.fov(69); O.kamHiz(12); goruntu(0); yaz();
      },
      kapat() { W.g.visible = false; W.kapat?.(); KM.fener.kapat(); rakip.forEach(r => { r.g.visible = false; }); O.zeminGoster(true); O.oyuncular().forEach(x => { x.kok.visible = true; }); O.tehlike(0); O.sureBar(null); O.kamHiz(4); },
      bekle(dt) { goruntu(dt || 1 / 60); }, tus() { }, dokun() { }, kamOnce: i => bak(Math.max(0, i)),
      fpsPoz(i) { const h = ks[i]?.fen; return h ? { tutus: klinik ? "fener2" : "lamba", fener: [h.y, h.p], isik: Math.min(1, h.guc / 36) } : null; },
      pozAra: true, poz(P, dt, ara) { if (!ks.length) return; (iki ? O.ikiP() : [P]).forEach((H, i) => poz(ks[i], H, dt || .033, ara)); },
      guncelle(dt) {
        if (sonKur) return 0;
        ks.forEach((s, i) => {
          if (s.son) return; korkuAdim(plan, s, dt, ...kumanda(s, i, dt));
          if (s.olay === "adim" && (!iki || i === 0)) O.cal("adim", klinik ? .19 + s.gurultu * .16 : .22, .76); if (s.olay === "bul") { O.cal(klinik ? "kapiAc" : "salterTak", .42, 1.1); s.gurultu = kis(s.gurultu + .4, 0, 1); } if (s.olay === "yakalandi") { O.cal("duvarCarp", .42, .72); if (!iki) O.sarsinti(.13); W.yakalandi?.(i, s); }
        });
        O.tehlike(!iki ? Math.max(0, (ks[0].gec - 3.85) * 1.3) : 0); goruntu(dt); yaz();
        const k = ks.findIndex(s => s.son === "cikis"); if (k >= 0) bitir(k); else if (ks.every(s => s.son)) bitir(!iki ? 0 : ks[0].top === ks[1].top ? -1 : ks[0].top > ks[1].top ? 0 : 1); return 0;
      },
      onizle() { this.ac(); }, denet: () => ({ s: ks[0], ks, W })
    };
  }
  return [oyun(false, true), oyun(true, false), oyun(true, true)];
}
