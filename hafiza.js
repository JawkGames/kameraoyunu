// Kamera Oyunu — HAFIZA USTASI (1 kişi) ve HAFIZA DÜELLOSU (2 kişi)   (v5.153)
// Ortada ahşap bir manken hareket yapar: sol kol kaldır, sağ kol kaldır… Her harekette "bılınk" sesi gelir ve o yanda yumuşak bir ışık yanıp söner
// (maymunun kendisi parlamaz, yanındaki ışık işarettir). Sonra oyuncu aynı sırayla yapar. Her turda dizi bir uzar.
// Önce yalnız kollar; ilerledikçe ayaklar da girer (sol ayağı sola aç, sağ ayağı sağa aç): sonunda iki kol + iki ayak.
// Süre yok: yalnız yanlış yapınca biter. 2 kişi: aynı dizi, aynı anda; yanlış yapan elenir, daha çok tur geçen kazanır.
// Yön ayna gibidir: "sol" ekranın solundaki kol / ayak (maymunun da ekranda soldaki kolu).
import ortakKur from "./yeniOrtak.js";
import { sporAg, sporMat } from "./spor-dokulari.js";
export default function hafizaKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, kure, koni, sinirla } = O;
  const { us, kutu, silL, kureL, ag, grupYap, oyuncuYeni, girdiOku, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, MAXTUR = 30, AYAK_TUR = 4;      // AYAK_TUR: bu turdan sonra ayak hareketleri de girer
  // hareketler: 0 sol kol, 1 sağ kol, 2 sol ayak, 3 sağ ayak (ekrana göre)
  const ISIK = ["146,194,219", "231,170,99", "133,199,159", "216,129,107"];
  const NOTA = [["hafizaNota1", 1], ["hafizaNota2", 1], ["hafizaNota3", 1], ["hafizaNota1", 1.5]];
  const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const tuvalDoku = (w, h, ciz) => { const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const parilti = renk => tuvalDoku(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.2, `rgba(${renk},.8)`); g.addColorStop(0.55, `rgba(${renk},.25)`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const isikMat = map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 });

  // ---------- maymun ----------
  // Hafıza ustası: ortak ahşap insan mankeni (nesne.js). Kol / bacak pivotları maymunun eski API'siyle aynı (rotation.z).
  function maymunYap() {
    const M = O.N.mankenYap(), g = M.g;
    // Eğitim düzeneği oyun karakteri değil: aynı eklem/pivot geometrisine kalibreli ölçüm yüzeyi.
    const mankenMat=sporMat(O,"metal",{roughness:.43,bumpScale:.006,envMapIntensity:.61,metalness:.56});
    const yuzler=[];
    g.traverse(o=>{if(o.isMesh) yuzler.push(o);});
    for(const o of yuzler) {
      const geo=o.geometry, pos=geo.attributes.position, normal=geo.attributes.normal, renk=geo.attributes.color;
      const uv=new Float32Array(pos.count*2);
      for(let j=0;j<pos.count;j++){
        const x=Math.abs(normal.getX(j)),y=Math.abs(normal.getY(j)),z=Math.abs(normal.getZ(j));
        uv[j*2]=(x>y && x>z?pos.getZ(j):pos.getX(j))*3;
        uv[j*2+1]=(y>x && y>z?pos.getZ(j):pos.getY(j))*3;
        const acik=THREE.MathUtils.clamp(renk.getX(j)*1.03+.24,0,1);
        renk.setXYZ(j,acik*.92,acik*.97,acik);
      }
      geo.setAttribute("uv",new THREE.BufferAttribute(uv,2));o.material=mankenMat;
    }
    const panel=[];
    kutu(panel,0x393e42,0,2.03,.277,.284,.108,.058);
    kutu(panel,0x899388,0,2.03,.309,.188,.027,.016);
    for(const yon of [-1,1]){
      silL(panel,0x666b68,yon*.55,2.16,.073,.115,.08,PI/2,0,20);
      silL(panel,0x8b928d,yon*.55,2.16,.117,.067,.023,PI/2,0,20);
    }
    g.add(sporAg(O,panel,"metal",{},false));
    g.userData = { kafa: M.kafa, kuyruk: new THREE.Group(), kol: [M.kol.L.s, M.kol.R.s], bac: [M.bacak.L, M.bacak.R], aci: [0, 0, 0, 0] };
    return g;
  }
  // maymunun duruşu: hareket k (0…3) 0…1 oranında yapılır; kolu yana-yukarı kaldırır, bacağı yana açar
  function maymunDurus(m, hedef, dt, zm) {
    const u = m.userData, k = us(dt, 10);
    for (let j = 0; j < 4; j++) u.aci[j] += ((hedef[j] || 0) - u.aci[j]) * k;
    u.kafa.rotation.z = 0.063*Math.sin(zm*2.2) + (u.aci[0]-u.aci[1])*0.12;
    u.kuyruk.rotation.y = 0.18*Math.sin(zm*3);
    u.kol[0].rotation.z = -0.25 - u.aci[0] * 2.55; u.kol[1].rotation.z = 0.25 + u.aci[1] * 2.55;
    u.bac[0].rotation.z = -u.aci[2] * 0.75; u.bac[1].rotation.z = u.aci[3] * 0.75;
    m.position.y = Math.abs(Math.sin(zm * 2.2)) * 0.06 + (u.aci[2] + u.aci[3]) * 0.12; m.rotation.z = (u.aci[3] - u.aci[2]) * 0.06;
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], maymun, isiklar = [], yerIsik = [], dizi, faz, fazT, gi, tur, bitti, bitisT, bitirildi, mesaj, mesajT, rng, gosterilen = -1;
    function dunya(g) {
      const zem = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), K.cevre.yuzey("salon", 200, 200, 0x2e2f33)); zem.rotation.x = -PI / 2; g.add(zem);
      const duvar=[], metal=[], dokuma=[], par=[];
      // Performans stüdyosu: beton tavan rayı, akustik kumaş panelleri, zeminli ölçüm alanı.
      kutu(duvar,0x596061,0,3.75,-6.6,25.4,7.5,.39);
      kutu(duvar,0x60615d,0,.48,-6.31,24,.96,.19);
      for(const yan of [-1,1]) {
        kutu(duvar,0x5a5e5d,yan*12.45,3.7,-2.6,.33,7.4,8.2);
        kutu(metal,0x555b60,yan*5.65,3.17,-6.15,.10,6.3,.15);
        for(let j=0;j<6;j++) {
          const x=yan*(.88+j*1.7);
          kutu(metal,0x353d42,x,3.75,-6.25,1.42,4.9,.22);
          kutu(dokuma,(j%2)?0x535c5e:0x48545a,x,3.73,-6.117,1.25,4.68,.087);
          for(let a=0;a<7;a++) kutu(metal,0x30383a,x-.45+a*.15,3.72,-6.063,.023,4.45,.032);
        }
        for(let j=0;j<3;j++) {
          const x=yan*(1.9+j*3.45);
          kutu(metal,0x4f5559,x,6.31,-4.0,1.02,.24,.95);
          kutu(par,0xccc6b6,x,6.17,-4.0,.78,.038,.71);
        }
        // Kalibrasyon kabini ve birer telsiz/durum lambası etrafında kablo kanalı.
        const x=yan*5.45;
        kutu(metal,0x3f474a,x,.93,-2.35,1.12,1.86,.55);
        for(let j=0;j<6;j++) {
          kutu(metal,0x676e6d,x,1.56-j*.22,-2.043,.97,.046,.028);
          kutu(par,j===1?0x929972:0x676a61,x-.36,1.53-j*.22,-2.016,.068,.026,.015);
        }
        K.cevre.boruL(metal,0x727777,x,-.002,-2.4,x,-.002,-5.7,.054);
      }
      // Eğitmen merkezi ve oyuncu istasyonları aynı yerinde; markalar hareket ölçüm sınırını gösterir.
      silL(duvar,0x4b5150,0,.178,0,2.57,.35,0,0,64);
      silL(dokuma,0x414a4c,0,.374,0,2.49,.039,0,0,64);
      metal.push(p(O.simit(2.46,.019,PI*2,64),0x909184,0,.396,0,PI/2));
      const merkezler=iki?[-4.6,4.6]:[3.6];
      for(const x of merkezler) {
        for(const [dx,z,sx,sz] of [[0,1.6-1.3,2.58,.024],[0,1.6+1.3,2.58,.024],[-1.28,1.6,.024,2.58],[1.28,1.6,.024,2.58]])
          kutu(metal,0x87918d,x+dx,.015,z,sx,.019,sz);
        for(let j=-6;j<=6;j++) kutu(metal,0x737e7b,x+j*.196,.016,2.62,j%3===0?.025:.012,.016,j%3===0?.19:.095);
      }
      kutu(duvar,0x283034,0,4.04,-5.98,6.02,6.73,.22);
      for(const yan of [-1,1]){
        kutu(metal,0x383e41,yan*3.1,3.43,-5.84,.142,5.63,.157);
        kutu(par,0xcddee5,yan*3.1,3.44,-5.75,.056,5.03,.039);
        kutu(metal,0x303a40,yan*6.1,.129,-3.87,3.4,.17,.29);
        kutu(par,0xd2e1e9,yan*6.1,.217,-3.87,3.23,.03,.058);
        kutu(metal,0x3f4445,yan*6.5,6.63,-2.3,6.36,.26,.324);
        for(let j=0;j<4;j++)kutu(par,0xb6c1c8,yan*(3.83+j*1.62),6.47,-2.3,1.2,.024,.18);
      }
      g.add(sporAg(O,duvar,"beton"),sporAg(O,metal,"metal"),sporAg(O,dokuma,"dokuma"),ag(par,false,O.mParlak));
      maymun = maymunYap(); maymun.position.set(0, 0.36, 0); const mk = new THREE.Group(); mk.position.y = 0.36; mk.add(maymun); maymun.position.y = 0; g.add(mk);
      // işaret ışıkları: kolun / ayağın yanında yumuşak parıltı + yerde ışık halkası (maymun parlamaz)
      const yer = [[-1.75, 3.35], [1.75, 3.35], [-1.25, 0.75], [1.25, 0.75]];
      const kart=(j)=>tuvalDoku(128,128,(c)=>{
        c.fillStyle="rgba(20,27,30,.90)"; c.fillRect(19,20,90,88);
        c.strokeStyle="rgb("+ISIK[j]+")"; c.lineWidth=4;c.strokeRect(19,20,90,88);
        c.lineWidth=7; c.lineJoin="round"; c.beginPath();
        if(j<2) { c.moveTo(64,87);c.lineTo(64,43);c.moveTo(50,58);c.lineTo(64,42);c.lineTo(78,58); }
        else {const y=64, x=j===2?43:85, n=j===2?1:-1;c.moveTo(x+n*42,y);c.lineTo(x,y);c.moveTo(x+n*12,y-14);c.lineTo(x,y);c.lineTo(x+n*12,y+14);}
        c.stroke();
      });
      const kartMat = (n)=>new THREE.MeshBasicMaterial({map:kart(n),transparent:true,depthWrite:false,toneMapped:false,opacity:0});
      for (let k = 0; k < 4; k++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 1.34), kartMat(k)); m.position.set(yer[k][0], yer[k][1], 0.7); g.add(m); isiklar.push(m);
        const y = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), isikMat(parilti(ISIK[k]))); y.rotation.x = -PI / 2; y.position.set(yer[k][0] * 0.8, 0.425, 0.4); g.add(y); yerIsik.push(y);
      }
    }
    function oyuncuKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 4.6 : -4.6) : 3.6;
      s.g = new THREE.Group(); s.g.position.set(s.cx, 0, 1.6); grup.add(s.g);
      s.isik = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), isikMat(parilti("120,255,150"))); s.isik.rotation.x = -PI / 2; s.isik.position.set(s.cx, 0.05, 1.6); grup.add(s.isik);
      return s;
    }
    function isikYak(k, sn) { gosterilen = k; isiklar.forEach((m, j) => { m.userData.t = j === k ? sn : 0; }); }
    // oyuncunun o anki hareketi (-1: yok). Kol: el omzun üstünde. Ayak: ayak bileği (yoksa diz) dik duruşa göre yana açık.
    function hareket(s) {
      if (!O.kameraKontrol() || !(s.kamT > 0)) return -1;
      const L = s.elL ?? -1, Rr = s.elR ?? -1, lu = L > 0.72, ru = Rr > 0.72, al = s.acS > 0.42, ar = s.acD > 0.42;
      const n = lu + ru + al + ar; if (n !== 1) return n === 0 ? -1 : -3;      // aynı anda iki hareket sayılmaz
      return lu ? 0 : ru ? 1 : al ? 2 : 3;
    }
    function ayakOku(s, H) {      // yana açılma: ayağın kalça ortasından uzaklığı (omuz genişliğine göre), dik duruştan fazlası
      const w = Math.max(H.tgen || 0.2, 0.03), mx = H.kalcaG > 0.4 ? H.kalcaX : H.ox;
      const ol = (a, d, yon) => { const h = a.g > 0.4 ? a : d.g > 0.4 ? d : null; return h ? yon * (h.x - mx) / w * (h === a ? 1 : 1.6) : null; };
      const sl = ol(H.ayakSol, H.dizSol, -1), sr = ol(H.ayakSag, H.dizSag, 1);
      const tab = s.ayTab || (s.ayTab = [null, null]);
      [sl, sr].forEach((v, j) => { if (v === null) return; if (tab[j] === null || v < tab[j]) tab[j] = v; else tab[j] += (v - tab[j]) * 0.004; });
      s.acS = sl === null ? 0 : sl - tab[0]; s.acD = sr === null ? 0 : sr - tab[1];
    }
    function yaz() {
      const f = faz === "goster" ? "👀 " + T("İzle") : faz === "gir" ? "✋ " + T("Sıra sende") : "";
      if (iki) { O.solYaz(AD[0] + " 🧠 " + ks[0].puan + (ks[0].oldu ? " ✖" : "")); O.sagYaz(AD[1] + " 🧠 " + ks[1].puan + (ks[1].oldu ? " ✖" : "")); hud(T("Tur") + " " + tur + "   " + f + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Tur") + " " + tur + "   " + f + "   🧠 " + ks[0].puan + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function oyuncuDurus(q, s, D) {      // oyuncunun karakteri oyuncuyu ayna gibi yapar (kameraya dönük)
      O.durusSifir(D);
      const L = sinirla(((s.elL ?? 0) + 0.2) / 1.2, 0, 1), Rr = sinirla(((s.elR ?? 0) + 0.2) / 1.2, 0, 1);
      D.rKolZ = 0.15 + L * 2.6; D.lKolZ = -(0.15 + Rr * 2.6);      // kameraya dönük: ekranda sol = karakterin sağı
      O.durusUygula(q, D);
      const as = sinirla(s.acS / 0.8, 0, 1), ad = sinirla(s.acD / 0.8, 0, 1);
      if (q.sagKalca) q.sagKalca.rotation.z = as * 0.6; if (q.solKalca) q.solKalca.rotation.z = -ad * 0.6;
    }
    function sahne_(dt) {
      const zm = O.zaman();
      const hedef = [0, 0, 0, 0];
      isiklar.forEach((m, j) => { const t = m.userData.t || 0; m.userData.t = Math.max(0, t - dt); const a = t > 0 ? Math.min(1, t * 6) : 0; m.material.opacity += (a - m.material.opacity) * us(dt, 16); yerIsik[j].material.opacity = m.material.opacity * 0.8; m.scale.setScalar(0.85 + 0.25 * m.material.opacity); if (t > 0) hedef[j] = 1; });
      maymunDurus(maymun, hedef, dt, zm);
      const ch = iki ? O.oyuncular() : [O.karakter()];
      ks.forEach((s, i) => {
        s.isikT = Math.max(0, (s.isikT || 0) - dt); s.isik.material.opacity += ((s.isikT > 0 ? 0.9 : 0) - s.isik.material.opacity) * us(dt, 12);
        s.isik.material.color.setHex(s.isikK === "kirmizi" ? 0xff5050 : 0xffffff);
        oyuncuDurus(ch[i], s, i ? s.D : O.D);
      });
      if (!iki) { kamB[0].poz.set(1.4, 3.3, 9.15); kamB[0].bak.set(1.2, 2.2, 0); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { kamB[0].poz.set(-2.2, 3.4, 11.5); kamB[0].bak.set(-1.6, 2.2, 0); kamB[1].poz.set(2.2, 3.4, 11.5); kamB[1].bak.set(1.6, 2.2, 0); O.hPoz.set(0, 3.6, 12.2); O.hBak.set(0, 2.2, 0); O.ikiTakip({ x: -2, z: 0 }, { x: 2, z: 0 }, { y: 3.4, geri: 11, ileri: 0, hep: true, kameralar: kamB }); }
    }
    function havuz() { return tur >= AYAK_TUR ? 4 : 2; }      // ilk turlarda yalnız kollar
    function turBasla() {
      tur++; const n = havuz(); let k;
      if (!dizi.length) { dizi.push(Math.floor(rng() * 2)); }
      if (tur === AYAK_TUR) { dizi.push(2 + Math.floor(rng() * 2)); }      // ayaklar ilk kez: yeni hareket mutlaka ayak
      else { do { k = Math.floor(rng() * n); } while (dizi.length > 1 && k === dizi[dizi.length - 1] && k === dizi[dizi.length - 2]); dizi.push(k); }
      faz = "goster"; fazT = 0.9; gi = 0; ks.forEach(s => { s.i = 0; s.tamam = false; s.stab = 0; s.hazir = false; });
      if (tur === AYAK_TUR) { mesaj = "🦵 " + T("Şimdi ayaklar da var!"); mesajT = 2.4; O.cal("hafizaNota3", 0.6, 0.8); }
      else if (tur === 1) O.cal("hafizaNota1", 0.5, 0.7);
    }
    function giris(s, i, lv) {
      if (faz !== "gir" || s.oldu || s.tamam) return;
      const [ad, pr] = NOTA[lv] || NOTA[0]; O.cal(ad, 0.55, pr);
      if (lv === dizi[s.i]) { s.i++; s.isikT = 0.35; s.isikK = "yesil"; if (s.i >= dizi.length) { s.tamam = true; mesaj = (iki ? AD[i] + ": " : "") + "✔"; mesajT = 0.8; } }
      else { s.oldu = true; s.isikT = 1.2; s.isikK = "kirmizi"; O.cal("hafizaHata", 0.7); mesaj = (iki ? AD[i] + ": " : "") + T("Yanlış!"); mesajT = 1.6; }
    }
    return {
      id: iki ? "hafiza2" : "hafiza", esi: iki ? "hafiza" : undefined, ad: iki ? "Hafıza Düellosu" : "Hafıza Ustası", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Mankenin yaptığı hareketleri sırayla aklınızda tutun, sonra aynı sırayla yapın: sol kol, sağ kol, sonra ayaklar da. Yanlış yapan elenir; daha çok tur geçen kazanır" : "Mankenin yaptığı hareketleri sırayla aklında tut, sonra aynı sırayla yap. Önce kollar, sonra ayaklar da gelir. Süre yok: yanlış yaparsan biter",
      ogretici: [
        { tr: "Mankeni izle: hangi kolu kaldırıyor?", a: PZ.duz, b: PZ.duz, efekt: "🐒👀✨", sonuc: "Her harekette o yanda ışık yanar" },
        { tr: "Aynı sırayla sen de yap", a: { lu: -2.6, ll: -2.6, ru: 0.15, rl: 0.1 }, b: { lu: -0.15, ll: -0.1, ru: 2.6, rl: 2.6 }, efekt: "🐒➡️🙋", sonuc: "Kolu kaldır, indir, sonrakine geç" },
        { tr: "Sonra ayaklar da gelir: ayağını yana aç", a: PZ.bacSol, b: PZ.bacSag, efekt: "🦵↔️", sonuc: "" },
        { tr: "Her turda bir hareket eklenir", a: PZ.duz, b: PZ.duz, efekt: "🧠➕", sonuc: iki ? "Yanlış yapan elenir" : "Süre yok: yanlış yaparsan biter" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(oyuncuKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); rng = tohum(8642 + Math.floor(Math.random() * 1000));
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, puan: 0, i: 0, oldu: false, tamam: false, stab: 0, hazir: true, aday: -1, acS: 0, acD: 0, ayTab: null, isikT: 0, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0, 0, 0.83, PI));
        isiklar.forEach(m => { m.userData.t = 0; m.material.opacity = 0; });
        dizi = []; tur = 0; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; faz = "ara"; fazT = 1.4; O.fov(58); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const a = ks[0].puan, b = ks[1].puan, k = a === b ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🧠 " + a + "  •  🧠 " + b }); } else O.bitir(ks[0].puan * 10, { baslik: T("Yanlış!"), satir: "🧠 " + ks[0].puan + " " + T("Tur") }); }
          return 0;
        }
        mesajT = Math.max(0, mesajT - dt); fazT -= dt;
        ks.forEach(s => { s.kamT -= dt; });
        if (faz === "ara" && fazT <= 0) turBasla();
        else if (faz === "goster" && fazT <= 0) {
          if (gi < dizi.length) { const k = dizi[gi++], [ad, pr] = NOTA[k]; isikYak(k, 0.6); O.cal(ad, 0.65, pr); fazT = Math.max(0.65, 1.0 - tur * 0.015) / O.Z().hiz; }      // bılınk: maymun yapar, yanında ışık yanıp söner
          else { faz = "gir"; fazT = 0; ks.forEach(s => { s.stab = 0; s.hazir = false; }); }
        } else if (faz === "gir") {
          ks.forEach((s, i) => {
            if (s.oldu || s.tamam) return; const lv = hareket(s);
            if (lv === -1) { s.bos = (s.bos || 0) + dt; if (s.bos > 0.15) s.hazir = true; } else s.bos = 0;      // her hareketten sonra kollar / ayaklar inmeli
            if (lv >= 0 && lv === s.aday) s.stab += dt; else { s.aday = lv; s.stab = 0; }
            if (lv >= 0 && s.hazir && s.stab > 0.22) { s.hazir = false; giris(s, i, lv); }
          });
          const canli = ks.filter(s => !s.oldu), bekleyen = canli.filter(s => !s.tamam);
          if (canli.length === 0) { bitti = true; bitisT = 0; }
          else if (bekleyen.length === 0) {
            ks.forEach(s => { if (s.tamam) s.puan = tur; }); O.cal("kazan", 0.6);
            if (iki && canli.length === 1 && ks.length === 2) { bitti = true; bitisT = 0; } else if (tur >= MAXTUR) { bitti = true; bitisT = 0; } else { faz = "ara"; fazT = 1.3; }
          }
        }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k) {
        const t = String(k), lv = (a, b, c, d) => (a.includes(t) ? 0 : b.includes(t) ? 1 : c.includes(t) ? 2 : d.includes(t) ? 3 : -1);
        if (iki) { const l0 = lv(["a"], ["d"], ["z"], ["c"]), l1 = lv(["ArrowLeft"], ["ArrowRight"], ["ArrowDown"], ["ArrowUp"]); if (l0 >= 0) giris(ks[0], 0, l0); if (l1 >= 0) giris(ks[1], 1, l1); }
        else { const l = lv(["ArrowLeft", "a"], ["ArrowRight", "d"], ["z", "ArrowDown"], ["c", "ArrowUp"]); if (l >= 0) giris(ks[0], 0, l); }
      },
      dokun(x, y) { if (!iki && ks[0]) giris(ks[0], 0, (y > 0.6 ? 2 : 0) + (x < 0.5 ? 0 : 1)); },
      poz(P, dt) {
        const oku = (s, H) => { girdiOku(s, H, dt || 0.033); s.kamT = 0.6; ayakOku(s, H); };
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) oku(ks[i], H); }); }
        else oku(ks[0], P);
      },
      onizle() { this.ac(); dizi = [0, 1, 2]; tur = 4; faz = "goster"; isikYak(0, 5); for (let i = 0; i < 20; i++) sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
