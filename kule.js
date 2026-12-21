// Interactive Game — KULE USTASI (1 kişi) ve KULE DÜELLOSU (2 kişi)
// Vinçteki blok sağa sola kayar. Ellerini kaldırınca blok düşer: kulenin tam üstüne oturt, taşan kısım kesilir.
// Mükemmel oturtursan blok büyür. Blok tamamen kaçarsa kule biter. 2 kişi: iki kule yarışır, daha yüksek olan kazanır.
import ortakKur from "./yeniOrtak.js";
import { sporAg, sporMat } from "./spor-dokulari.js";
export default function kuleKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, bulutL, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, BY = 0.8, BD = 4, W0 = 4.2, YAYIL = 5.6, HAVUZ = 80;
  // Fizik zarfına dokunmadan istifi gerçekçi kereste paketi olarak çiz.
  const kasa=[];
  for(let j=-1;j<=1;j++){
    const z=j*.332,t=[0xdfc3a4,0xe9d0ad,0xe4c8a9][j+1];
    kasa.push(p(O.yKutu(.995,.64,.311,.018),t,0,.17,z));
    for(const x of [-.31,.31])kasa.push(p(O.yKutu(.18,.33,.283,.012),0xad8c6a,x,-.315,z));
  }
  const kutuG=birlestir(kasa,true);
  const blokMat=sporMat(O,"ceviz",{roughness:.84,bumpScale:.019});

  function vincYap() {
    const l = [];
    l.push(p(O.yKutu(1.39,0.34,1.13,0.08),0xa68a48,0,0.128,0));
    for (const yan of [-1,1]) {
      K.cevre.boruL(l,0x283557,yan*0.53,0.26,0,yan*0.11,1.14,0,0.037);
      K.cevre.boruL(l,0x2f3b54,yan*0.11,1.16,0,yan*0.11,3.1,0,0.032);
      for (let j=-2;j<=2;j++) kutu(l,0x2d2840,j*0.25,0.134,yan*0.568,0.095,0.266,0.018,0,0,-0.45);
      silL(l,0x847047,0,1.16,yan*0.06,0.215,0.085,PI/2);
      silL(l,0x323860,0,1.16,yan*0.121,0.097,0.06,PI/2);
    }
    for(const yan of [-1,1]){
      silL(l,0x737a76,yan*.56,.13,.572,.097,.026,PI/2);
      kutu(l,0x57534a,yan*.557,.235,-.21,.18,.035,.48);
      K.cevre.boruL(l,0x646c6f,yan*.55,.13,.26,yan*.55,.81,-.13,.032);
    }
    return sporAg(O,l,"metal");
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], sure, bitti, bitisT, bitirildi, mesaj, mesajT;
    const palet = [0xf1d8b8,0xe7c9a9,0xecd0ad,0xdab899,0xecd1b2,0xf5dec1,0xe3c6a8];      // prefabrik kat modülleri: beton, tuğla, cam-çelik, kumtaşı, çelik, terakota
    const renkAl = n => new THREE.Color(palet[n % palet.length]);
    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), K.cevre.yuzey("cim", 300, 300, 0xb2be9b)); yer.rotation.x = -PI / 2; g.add(yer);
      const o = [], sahaMetal=[], kaba=[];
      for (let i = 0; i < 18; i++) {
        const x = -60 + i * 7.2, h = 8 + (i * 37 % 19);
        K.cevre.binaL(o, x, -26 - (i % 3) * 6, 5, h, 5, [0x8a8f94, 0xb7ad9c, 0x6f6a64, 0x9c8f80][i % 4]);
        if (i % 2 === 0) agacL(o, x + 2, -14 - (i % 3) * 3, 1.2);
      }
      // Şantiye zemini, palet istifleri ve yan cephedeki iskeleler.
      const saha = new THREE.Mesh(new THREE.PlaneGeometry(47, 23), K.cevre.yuzey("tas", 47, 23, 0xc6b59e));
      saha.rotation.x = -PI / 2; saha.position.set(0, 0.03, -4.3); saha.receiveShadow = true; g.add(saha);
      for (const yan of [-1, 1]) {
        const x = yan * 17;
        K.cevre.evL(o, x, -11, 5, 3.2, 4.2, 0xc9bfae, 0x5a5f63);      // şantiye konteyner ofisi
        for (let i = 0; i < 4; i++) K.cevre.kasaL(o, x + i * yan * 1.37, -6.9 - i % 2 * 1.45, 1.04 + (i % 3) * 0.22, i * 0.22);
        for (const dx of [-2.1, 2.1]) for (const dz of [-1.45, 1.45]) kutu(o, 0x787e7f, x + dx, 4.2, -15 + dz, 0.17, 8.4, 0.17);
        for (let y = 2; y < 8; y += 2) {
          kutu(o, 0x8e7b60, x, y, -15, 4.45, 0.16, 3.1);
          for (const dz of [-1.45, 1.45]) kutu(o, 0x737b7b, x, y + 0.78, -15 + dz, 4.48, 0.105, 0.1);
        }
      }
      // Şantiye çevresi: eşik babaları, oluklu sac saha sınırı ve istiflenmiş çıplak beton borular.
      for(const yan of [-1,1]){
        for(let j=0;j<12;j++){
          const x=yan*(4.9+j*1.44);
          kutu(sahaMetal,j%4===0?0x707e79:0x687570,x,1.19,-17.98,1.43,2.31,.063);
          for(let a=0;a<5;a++) kutu(sahaMetal,0x89918a,x-.57+a*.28,1.18,-17.93,.029,2.27,.021);
          if(j%3===0)kutu(kaba,0x8c8678,x,.51,5.34,.55,1.02,.68);
        }
        for(let j=0;j<4;j++){
          const x=yan*(15.4+j*1.81);
          const boru=O.simit(.68,.12,PI*2,28);
          kaba.push(p(boru,0xaaa495,x,.84,-4.9,0,0,0));
          kaba.push(p(boru,0x9d9a8a,x,.84,-7.05,0,0,0));
          const g0=new THREE.CylinderGeometry(.72,.77,2.13,22,1,true);
          kaba.push(p(g0,0xa19c8e,x,.84,-5.97,PI/2));
        }
      }
      const cam=[], led=[];
      kutu(kaba,0x3b4343,0,9.2,-15.9,41.2,18.4,.42);
      kutu(kaba,0x3e4444,0,18.6,-2.4,41.2,.24,27.5);
      for(const yan of [-1,1]){
        kutu(kaba,0x3b4345,yan*21,9.1,-2.4,.39,18.2,27.5);
        for(let j=0;j<8;j++){const z=-14.7+j*3.58;
          kutu(sahaMetal,0x494d49,yan*20.63,9.12,z,.36,18.25,.27);
          kutu(cam,0x7f969b,yan*20.74,10.98,z+1.67,.12,4.22,3.10);
        }
      }
      for(let j=0;j<5;j++){const z=-13+j*5.6;
        kutu(sahaMetal,0x424b52,0,17.83,z,41,.45,.37);
        for(const x of [-10.25,0,10.25])kutu(led,0xe5d6bc,x,17.56,z,4.2,.051,.28);
      }
      g.add(sporAg(O,cam,"cam",{roughness:.44},false),ag(led,false,O.mParlak));
      g.add(ag(o),sporAg(O,sahaMetal,"metal"),sporAg(O,kaba,"beton"));
    }
    function kuleYap(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 7 : -7) : 0; s.g = vincYap(); grup.add(s.g);
      const zem = []; kutu(zem, 0x555e5c, 0, 0.2, 0, W0 + 2, 0.4, BD + 1.5);
      for (const yan of [-1, 1]) kutu(zem, 0xab8e4d, 0, 0.26, yan * (BD / 2 + 0.76), W0 + 2, 0.12, 0.064); s.zem = ag(zem); s.zem.position.set(s.cx, 0, 0); grup.add(s.zem);
      s.havuz = []; for (let k = 0; k < HAVUZ; k++) { const m = new THREE.Mesh(kutuG, blokMat.clone()); m.visible = false; m.castShadow = true; grup.add(m); s.havuz.push(m); }
      s.dus = []; for (let k = 0; k < 12; k++) { const m = new THREE.Mesh(kutuG, blokMat.clone()); m.visible = false; grup.add(m); s.dus.push({ m, vy: 0, vx: 0 }); }
      return s;
    }
    function blokKoy(s, x, w, y, renk) { const m = s.havuz[s.n % HAVUZ]; m.visible = true; m.position.set(s.cx + x, y, 0); m.scale.set(w, BY, BD); m.material.color.copy(renk); return m; }
    function dusur(s, x, w, y, renk, vx) { const d = s.dus.find(q => !q.m.visible) || s.dus[0]; d.m.visible = true; d.m.position.set(s.cx + x, y, 0); d.m.scale.set(w, BY, BD); d.m.material.color.copy(renk); d.vy = 0; d.vx = vx; }
    function yeniBlok(s) { s.renk = renkAl(s.n + 1); s.bw = s.w; s.bx = -YAYIL; s.yon = 1; s.bm = blokKoy(s, s.bx, s.bw, (s.n + 1) * BY + BY / 2 + 0.4, s.renk); }
    function yaz() {
      const pu = k => k.n * 10 + k.mukemmel * 5;
      if (iki) { O.solYaz(AD[0] + " 🧱 " + ks[0].n + (ks[0].bitti ? " ✖" : "")); O.sagYaz(AD[1] + " 🧱 " + ks[1].n + (ks[1].bitti ? " ✖" : "")); hud("⏱ " + Math.max(0, Math.ceil(sure)) + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud("🧱 " + ks[0].n + "   ⭐ " + ks[0].mukemmel + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach((s, i) => {
        const tepe = (s.n + 1) * BY + 0.4, hedef = Math.max(5, tepe + 2.5); s.kamY += (hedef - s.kamY) * Math.min(1, dt * 2.5);
        if (s.bm && !s.bitti) { s.bm.position.x = s.cx + s.bx; s.bm.position.y = tepe + BY / 2; s.g.position.set(s.cx + s.bx, tepe + BY + 0.1, 0); s.g.visible = true; }
        else s.g.visible = false;
        s.dus.forEach(d => { if (!d.m.visible) return; d.vy -= 28 * dt; d.m.position.y += d.vy * dt; d.m.position.x += d.vx * dt; d.m.rotation.z += d.vx * dt * 0.5; if (d.m.position.y < -6) d.m.visible = false; });
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, ks[i].dusT > 0 ? 1 : 0));
      if (!iki) { const s = ks[0]; kamB[0].poz.set(0, s.kamY + 1.5, 17); kamB[0].bak.set(0, s.kamY - 0.5, 0); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => { kamB[i].poz.set(s.cx, s.kamY + 1.5, 15); kamB[i].bak.set(s.cx, s.kamY - 0.5, 0); }); const my = Math.max(ks[0].kamY, ks[1].kamY); O.hPoz.set(0, my + 2, 30); O.hBak.set(0, my - 1, 0); O.ikiTakip({ x: ks[0].cx, z: 0 }, { x: ks[1].cx, z: 0 }, { y: 5, geri: 15, ileri: 0, hep: true, kameralar: kamB }); }
    }
    function birak(s, i) {
      if (s.bitti || !s.bm) return;
      const ust = s.ust, y = (s.n + 1) * BY + BY / 2 + 0.4;
      const l = Math.max(s.bx - s.bw / 2, ust.x - ust.w / 2), r = Math.min(s.bx + s.bw / 2, ust.x + ust.w / 2), ov = r - l;
      s.dusT = 0.4;
      if (ov <= 0.04) { s.bitti = true; s.bm.visible = false; dusur(s, s.bx, s.bw, y, s.renk, 0.5 * s.yon); O.cal("kuleYikil", 0.75); mesaj = (iki ? AD[i] + ": " : "") + T("Kule yıkıldı!"); mesajT = 1.6; return; }
      O.cal("blokKoy", 0.55, 0.94 + Math.min(s.n, 20) * 0.012);
      s.n++; let nx = s.bx, nw = s.bw;
      if (Math.abs(s.bx - ust.x) < 0.13) { nx = ust.x; s.mukemmel++; s.seri++; nw = Math.min(W0, s.bw + (s.seri > 2 ? 0.25 : 0)); O.cal("kuleMukemmel", 0.65, 0.94 + Math.min(s.seri, 8) * 0.05); O.parAt(s.cx + nx, y, 0, 10, 0xffd23f, 4, 0.12); mesaj = "⭐ " + T("Mükemmel!"); mesajT = 1.0; }
      else {
        s.seri = 0; nx = (l + r) / 2; nw = ov;
        const kes = s.bw - ov; if (kes > 0.05) { const sol = s.bx < ust.x; dusur(s, sol ? s.bx - s.bw / 2 + kes / 2 : s.bx + s.bw / 2 - kes / 2, kes, y, s.renk, sol ? -1.5 : 1.5); O.cal("blokKes", 0.4); }
      }
      s.bm.position.set(s.cx + nx, y, 0); s.bm.scale.set(nw, BY, BD); s.ust = { x: nx, w: nw }; s.w = nw; s.bm = null; yeniBlok(s);
    }
    return {
      id: iki ? "kule2" : "kule", esi: iki ? "kule" : undefined, ad: iki ? "Kule Düellosu" : "Kule Yap", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Blok sağa sola kayar: kollarınızı yana açınca düşer. Kulenin tam üstüne oturtun, taşan kısım kesilir. Kulesi daha yüksek olan kazanır" : "Blok sağa sola kayar: kollarını yana açınca düşer. Kulenin tam üstüne oturt, taşan kısım kesilir. Mükemmel oturtursan blok büyür",
      ogretici: [
        { tr: "Blok sağa sola kayar", a: PZ.duz, b: PZ.duz, efekt: "↔️🧱", sonuc: "" },
        { tr: "Kollarını yana aç: blok düşer", a: PZ.yana, b: PZ.duz, efekt: "⬆️🧱", sonuc: "Tam üstüne oturt" },
        { tr: "Taşan kısım kesilir", a: PZ.duz, b: PZ.duz, efekt: "✂️🧱", sonuc: "Mükemmel oturtursan blok büyür" },
        { tr: "Kuleyi olabildiğince yükselt", a: PZ.duz, b: PZ.duz, efekt: "🏗️🏆", sonuc: iki ? "Daha yüksek kule kazanır" : "Blok kaçarsa kule biter" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(kuleYap(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); const z = O.Z();
        ks.forEach((s, i) => {
          Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, n: 0, mukemmel: 0, seri: 0, bitti: false, w: W0, ust: { x: 0, w: W0 }, kamY: 5, dusT: 0, arm: true, soguk: 0, hiz0: z.kolay ? 2.7 : z.zor ? 4.3 : 3.5, en: { onc: null, e: 0 } });
          s.havuz.forEach(m => { m.visible = false; }); s.dus.forEach(d => { d.m.visible = false; });
          const m0 = s.havuz[HAVUZ - 1]; m0.visible = true; m0.position.set(s.cx, 0.4 + BY / 2, 0); m0.scale.set(W0, BY, BD); m0.material.color.setHex(0x7aa0ff); s.n = 0; yeniBlok(s);
        });
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 1.0, 0, 0.36, PI)); ch.forEach(q => { q.kok.visible = false; });      // v5.154: bu oyunda çocuk görünmez, yalnız araç
        sure = 120; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; O.fov(58); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true;
            if (iki) { const a = ks[0].n, b = ks[1].n, k = a === b ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🧱 " + a + "  •  🧱 " + b }); }
            else O.bitir(ks[0].n * 10 + ks[0].mukemmel * 5, { baslik: T("Kule yıkıldı!"), satir: "🧱 " + ks[0].n + "  •  ⭐ " + ks[0].mukemmel });
          }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt);
        ks.forEach((s, i) => {
          s.dusT = Math.max(0, s.dusT - dt); s.soguk -= dt; surus(s, dt, { vmax: 0, don: 0 }, iki); s.x = 0; s.z = 0;
          if (s.bitti) return;
          const hiz = Math.min(9, s.hiz0 + s.n * 0.17); s.bx += s.yon * hiz * dt; if (s.bx > YAYIL) { s.bx = YAYIL; s.yon = -1; } else if (s.bx < -YAYIL) { s.bx = -YAYIL; s.yon = 1; }
          // kolları yana saat 4 - 8 hizasına açmak yeter (yukarı kaldırmak da olur); indirince yeniden hazır
          const kam = O.kameraKontrol() && s.kamT > 0, acik = kam ? (s.kolA || 0) > 48 : s.elH > 0.78 && s.el > 0.55;
          if (kam ? (s.kolA || 0) < 28 : s.elH < 0.5) s.arm = true;
          if (s.arm && s.soguk <= 0 && acik) { s.arm = false; s.soguk = 0.35; birak(s, i); }
        });
        if (iki ? ks.every(s => s.bitti) : ks[0].bitti) { bitti = true; bitisT = 0; }
        else if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k) { const t = String(k); const d = (i) => { const s = ks[i]; if (s && !s.bitti && s.soguk <= 0) { s.soguk = 0.35; birak(s, i); } }; if (iki) { if (t === "w" || t === " ") d(0); if (t === "ArrowUp" || t === "Enter") d(1); } else if (t === " " || t === "ArrowUp" || t === "w" || t === "Enter") d(0); },
      dokun() { if (!iki && ks[0] && !ks[0].bitti) birak(ks[0], 0); },
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks.forEach(s => { for (let k = 0; k < 7; k++) { s.bx = (k % 2 ? 1 : -1) * 0.5; birak(s, 0); s.soguk = 0; } s.bx = -1.5; }); sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
