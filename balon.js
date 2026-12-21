// Interactive Game — SICAK HAVA BALONU (1 kişi) ve BALON YARIŞI (2 kişi)
// Vadinin üstünde balonla uç, havadaki altın halkalardan geç. Dik dur: balon ilerler. Yumruklar yönü çevirir.
// Ellerini yukarı kaldır: ocak yanar, balon yükselir. Ellerini indir: alçalır. Dağlara ve kuşlara çarpma!
// 2 kişi: halkaları paylaşırsınız, süre bitince çok halka geçen kazanır.
import { kiyisalSu } from "./tekne.js";
import ortakKur from "./yeniOrtak.js";
export default function balonKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, evL, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 62, AD = O.oyuncuAdlari, YMAX = 46;
  // [x, z, taban yarıçapı, yükseklik, tür]
  const TEPE = [[-20, -10, 16, 11, 0], [24, -20, 18, 28, 1], [30, 22, 14, 9, 0], [-34, 26, 20, 33, 1], [4, 30, 12, 8, 0], [-8, -38, 15, 18, 1], [44, -4, 12, 7, 0], [-46, -14, 14, 12, 0], [14, 4, 8, 6, 0], [-24, 50, 14, 10, 0]];
  const yukH = (x, z) => { let h = 0; for (const [tx, tz, r, th] of TEPE) { const d = Math.hypot(x - tx, z - tz); if (d < r) h = Math.max(h, th * (1 - d / r)); } return h; };

  const ZARF = [[0.5, 2.5], [0.95, 2.95], [1.5, 3.55], [1.98, 4.25], [2.28, 5.0], [2.38, 5.75], [2.26, 6.45], [1.92, 7.05], [1.34, 7.5], [0.64, 7.75], [0.001, 7.82]].map(([r, y]) => new THREE.Vector2(r, y));
  function balonYap(renk, renk2) {
    const g = new THREE.Group(), l = [], par = [], kumas=[];
    // Kapadokya balonu: geniş yuvarlak tepe, ağza doğru daralan armut gövde; 12 dilim iki renk şeritli
    const canvas=O.dokuYap(64,128,(c,w,h)=>{
      c.fillStyle="#d7d3c5";c.fillRect(0,0,w,h);
      for(let i=0;i<1800;i++){const x=i*13.71%w,y=i*i*2.131%h;c.fillStyle=i%3?"#46433218":"#fff8e444";c.fillRect(x,y,1,1+(i%3));}
      c.strokeStyle="#847e6a66";for(let i=16;i<h;i+=16){c.beginPath();c.moveTo(0,i);c.bezierCurveTo(22,i+2,42,i+2,w,i);c.stroke();}
      c.fillStyle="#6f685a88";c.fillRect(1,0,2,h);c.fillRect(w-3,0,2,h);
    });
    const muted = v=>v?.oyuncu!=null?v:new THREE.Color(v).lerp(new THREE.Color(0x987e68),.49).getHex();
    for (let i = 0; i < 12; i++) kumas.push(p(new THREE.LatheGeometry(ZARF, 5, i / 12 * PI * 2, PI / 6), muted(i % 2 ? renk2 : renk)));
    const fabric=O.mKumas.clone();fabric.map=canvas;
    for(let i=-5;i<=5;i++){const h=.36+i*.056;kutu(l,i%2?0x8c6745:0x755338,0,h,.584,1.13,.023,.012);kutu(l,i%2?0x8c6745:0x755338,0,h,-.584,1.13,.023,.012);for(const side of [-1,1])kutu(l,0x806044,side*.583,h,0,.012,.023,1.13);}
    for(const x of [-.48,.48])for(const z of [-.48,.48]) silL(l,0x4f4538,x,.405,z,.035,.69,0,0,7);
    l.push(p(sil(12), 0x3a2a2a, 0, 2.52, 0, 0, 0, 0, 0.5, 0.02, 0.5)); koniL(l, renk2, 0, 2.0, 0, 0.45, 0.6, 8);
    kutu(l,0x604633,0,.12,0,1.13,.18,1.13);
    for(const side of [-1,1]){
      kutu(l,0x72543a,0,.45,side*.535,1.13,.61,.096);
      kutu(l,0x72543a,side*.535,.45,0,.096,.61,1.13);
      for(let j=-9;j<=9;j++){const u=j*.058;kutu(l,j%2?0xa17a53:0x765136,u,.435,side*.59,.018,.61,.012);kutu(l,j%2?0x92704a:0x705033,side*.59,.435,u,.012,.61,.018);}
      K.cevre.boruL(l,0x704c2f,-.59,.785,side*.59,.59,.785,side*.59,.052);
      K.cevre.boruL(l,0x704c2f,side*.59,.785,-.59,side*.59,.785,.59,.052);
    }  for (const sx of [-1, 1]) for (const sz of [-1, 1]) silL(l, R.gri, sx * 0.5, 1.45, sz * 0.5, 0.025, 1.5, sz * 0.2, -sx * 0.2, 4);
    silL(l, R.gri, 0, 1.9, 0, 0.12, 0.3, 0, 0, 6);
    const alev = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 7), new THREE.MeshBasicMaterial({ color: 0xffa23a, transparent: true, opacity: 0.9, fog: false })); alev.position.y = 2.65; g.userData.alev = alev;
    const zarf=ag(kumas,true,fabric);
    zarf.geometry.setAttribute("uv",new THREE.Float32BufferAttribute(kumas.flatMap(q=>Array.from(q.geo.attributes.uv.array)),2));
    g.add(ag(l, true, K.cevre.dogal),zarf, alev); return g;      // balon kumaşı mat (araç boyası değil)
  }
  function halkaYap() { const m = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.26, 8, 22), new THREE.MeshStandardMaterial({ color: 0xe6c58d, emissive: 0x986a28, emissiveIntensity: 0.38, roughness: 0.60, metalness: 0.33 })); return m; }
  const kusYap = () => K.cevre.kusYap(0xaab1bd, 0xf1eee1);

  function oyun(iki) {
    let grup, balonlar = [], kamB = [kamYeni(), kamYeni()], halkalar = [], kuslar = [], puan = [0, 0], sure, bitti, bitisT, bitirildi, kombo = [0, 0], komboT = [0, 0];
    const rastgele = () => { for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, r = 10 + Math.random() * (SINIR - 16), x = Math.cos(a) * r, z = Math.sin(a) * r, y = 6 + Math.random() * 28; if (y > yukH(x, z) + 4) return [x, y, z]; } return [0, 20, 10]; };
    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), K.cevre.yuzey("cim", 600, 600, 0xb2be9b)); yer.rotation.x = -PI / 2; yer.receiveShadow = true; g.add(yer);
      const o = [];
      for (const [x, z, r, h, tur] of TEPE) {
        const tepe = new THREE.PlaneGeometry(r * 2, r * 2, 36, 36);
        tepe.rotateX(-PI / 2);
        const pos = tepe.attributes.position, renkler = [], renk = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
          const dx = pos.getX(i), dz = pos.getZ(i), k = Math.max(0, 1 - Math.hypot(dx, dz) / r);
          const dalga = 0.92 + 0.08 * Math.cos(dx * 0.75 + Math.sin(dz * 0.33)) * Math.cos(dz * 0.46);
          const cizgi=.84+.095*Math.sin(dx*.22+dz*.31)+.035*Math.sin(dx*.75-dz*.64)+.028*Math.cos(Math.atan2(dz,dx)*4+x)*Math.min(1,Math.hypot(dx,dz)*.22);
          const yuk = h * k * Math.min(1,dalga*cizgi);
          pos.setY(i, yuk - 0.06);
          const damar = Math.sin(dx * 0.38 + dz * 0.51 + yuk * 0.83);
          renk.set(tur === 0 ? (damar > 0.1 ? 0x778267 : 0x596a52)
            : yuk > h * (0.62 + damar * 0.10) ? 0xc1c5c4 : damar > 0.24 ? 0x8e877e : 0x6b716c);
          renk.multiplyScalar(0.89 + 0.11 * dalga).toArray(renkler, renkler.length);
        }
        tepe.setAttribute("color", new THREE.Float32BufferAttribute(renkler, 3)); tepe.computeVertexNormals();
        const m = new THREE.Mesh(tepe, K.cevre.dogal); m.position.set(x, 0, z); m.receiveShadow = true; g.add(m);
      }
      const ufuk=[];
      for(let k=0;k<16;k++){const a=k*PI/8,r=106+(k%3)*29;
        ufuk.push(p(K.cevre.tasGeo,[0x69766c,0x5b6461,0x92958a][k%3],Math.sin(a)*r,-1,Math.cos(a)*r,.06,k*.38,.04,20+k%3*8,18+k%5*7,24+k%3*8));}
      g.add(ag(ufuk,false,K.cevre.dogal));
      const gol=new THREE.Mesh(new THREE.CircleGeometry(9,48),kiyisalSu(O,2,2,{color:0x779b97,bumpScale:.035}));gol.rotation.x=-PI/2;gol.position.set(-2,.036,-2);g.add(gol);
      for (let i = 0; i < 6; i++) { const x = 8 + (i % 3) * 6, z = 14 + Math.floor(i / 3) * 6; evL(o, x, z, 2.8, 2.2, 2.5, [0xd8cfc0, 0xc9b48f, 0x9fb1bd][i % 3], [0x6b3a2e, 0x4a4f55, 0x7a4b35][i % 3], (i % 2) * 0.4); }
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; silL(o, i % 2 ? R.kirmizi : R.beyaz, Math.cos(a) * (SINIR + 3), 0.4, Math.sin(a) * (SINIR + 3), 0.4, 0.8, 0, 0, 6); }
      // Havadan okunabilecek tarlalar, bahçeler ve köy patikaları.
      for (let i = 0; i < 11; i++) {
        const x = -40 + i % 4 * 25, z = -4 + Math.floor(i / 4) * 18, ry = (i % 4 - 1.5) * 0.14;
        for (let j = -4; j <= 4; j++) kutu(o, [0x968759, 0x637e51, 0xa46b3a][i % 3], x + Math.cos(ry) * j * 1.45, 0.036,
          z - Math.sin(ry) * j * 1.45, 1.22, 0.069, 10.8, ry);
        K.cevre.evL(o, x + 8, z - 6.2, 3.9, 2.8, 3.3, 0xc3ab8b, 0xa45e41, -ry);
        for (let j = 0; j < 4; j++) agacL(o, x - 7, z - 4.2 + j * 2.2, 0.83);
      }
      for (const [cx, cz, r, h] of TEPE) {
        for (let i = 0; i < 6; i++) {
          const a = i * PI / 3 + cx * 0.2, x = cx + Math.sin(a) * r * 0.87, z = cz + Math.cos(a) * r * 0.87;
          const dal = [];
          K.cevre.camAgacParca(dal, x, z, 0.72 + (i % 3) * 0.2);
          const m = ag(dal, false, K.cevre.dogal); m.position.y = h * 0.105; g.add(m);
        }
      }
      g.add(ag(o));
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " ⭕ " + puan[0]); O.sagYaz(AD[1] + " ⭕ " + puan[1]); hud("⏱ " + sn); } else hud("⏱ " + sn + "   ⭕ " + puan[0] + (kombo[0] > 1 ? "   🔥 x" + kombo[0] : "") + "   ⬆ " + Math.round(balonlar[0].y) + " m");
    }
    function sahne_(dt) {
      const zm = O.zaman();
      balonlar.forEach((s, i) => { s.g.position.set(s.x, s.y, s.z); s.g.rotation.set(Math.sin(zm * 1.4 + i) * 0.03 - s.vy * 0.01, s.a, Math.sin(zm * 1.1 + i) * 0.03 + s.sal * 0.1); const al = s.g.userData.alev; al.visible = s.elH > 0.5 || s.el > 0.6; al.scale.set(1, 0.8 + Math.sin(zm * 30) * 0.3, 1); });
      halkalar.forEach((h, i) => { h.m.visible = h.canli; h.m.rotation.y = h.ry; h.m.rotation.z = Math.sin(zm * 1.5 + i) * 0.05; });
      kuslar.forEach(k => { k.m.position.set(k.x, k.y, k.z); k.m.rotation.y = Math.atan2(k.dx, k.dz); K.cevre.kusCirp(k.m, zm * 13 + k.ph); });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => surucuDurus(q, balonlar[i], i ? balonlar[i].D : O.D, balonlar[i].sersem > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], balonlar[0], 11, balonlar[0].y + 4.5, 7, balonlar[0].y + 2); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { balonlar.forEach((s, i) => kamAyarla(kamB[i], s, 11, s.y + 4.5, 7, s.y + 2)); O.hPoz.set(0, 70, 55); O.hBak.set(0, 10, 0); O.ikiTakip({ x: balonlar[0].x, z: balonlar[0].z }, { x: balonlar[1].x, z: balonlar[1].z }, { y: 18, geri: 11, ileri: 7, hep: true, bol: true, kameralar: kamB }); }
    }
    function halkaKoy(h) { const [x, y, z] = rastgele(); h.x = x; h.y = y; h.z = z; h.canli = true; h.ry = Math.atan2(-x, -z) + (Math.random() - 0.5) * 1.6; h.m.position.set(x, y, z); h.bekle = 0; }
    function kusKur(k) { const yon = Math.random() < 0.5 ? 1 : -1, y = 8 + Math.random() * 26; if (Math.random() < 0.5) { k.x = -SINIR - 8; k.z = (Math.random() - 0.5) * 100; k.dx = 1; k.dz = (Math.random() - 0.5) * 0.4; } else { k.z = -SINIR - 8; k.x = (Math.random() - 0.5) * 100; k.dz = 1; k.dx = (Math.random() - 0.5) * 0.4; } k.y = y; const l = Math.hypot(k.dx, k.dz); k.dx /= l; k.dz /= l; k.hiz = (7 + Math.random() * 3)*O.Z().hiz; k.ph = Math.random() * 6; k.m.position.set(k.x, k.y, k.z); }
    return {
      id: iki ? "balon2" : "balon", esi: iki ? "balon" : undefined, ad: iki ? "Balon Yarışı" : "Sıcak Hava Balonu", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün, ellerinizi kaldırıp yükselin, indirip alçalın. Altın halkaları paylaşıyorsunuz: çok halka geçen kazanır" : "Dik dur: balon ilerler, yumruklarınla dön. Ellerini kaldır: yüksel, indir: alçal. Altın halkalardan geç, dağlara ve kuşlara çarpma",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🎈💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Balon sağa sola döner" },
        { tr: "Ellerini yukarı kaldır: balon yükselir", a: PZ.yukari, b: PZ.duz, efekt: "🔥⬆️", sonuc: "Ellerini indirince alçalır" },
        { tr: "Altın halkaların içinden geç", a: PZ.onde, b: PZ.onde, efekt: "⭕✨", sonuc: iki ? "Çok halka geçen kazanır" : "Dağlara ve kuşlara çarpma" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); balonlar = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = balonYap(iki&&i?0x555a61:0x9a4033,iki&&i?0x827968:0xc8a079); grup.add(s.g); balonlar.push(s); }
        halkalar = []; for (let i = 0; i < 9; i++) { const m = halkaYap(); grup.add(m); halkalar.push({ m, x: 0, y: 0, z: 0, ry: 0, canli: true, bekle: 0 }); }
        kuslar = []; for (let i = 0; i < 3; i++) { const m = kusYap(); grup.add(m); kuslar.push({ m, x: 0, y: 0, z: 0, dx: 1, dz: 0, hiz: 8, ph: 0 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        balonlar.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 6 : -6) : 0, z: -40, a: 0, y: 14, vy: 0, v: 0, don: 0, el: 0, elH: 0.5, dir: 0, kamT: 0, sersem: 0, sal: 0, zipT: 0, en: { onc: null, e: 0 } }));
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => O.karakterTak(q, balonlar[i].g, 0, 0.78, 0, 0.42, PI));
        halkalar.forEach(halkaKoy); kuslar.forEach(kusKur); puan = [0, 0]; kombo = [0, 0]; komboT = [0, 0];
        const z = O.Z(); sure = iki ? 70 : (z.kolay ? 85 : z.zor ? 62 : 74); bitti = false; bitirildi = false; bitisT = 0; O.fov(66); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("ruzgar", 0); O.sesDongu("balonAlev", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("ruzgar", 0); O.sesDongu("balonAlev", 0); if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "⭕ " + puan[0] + "  •  ⭕ " + puan[1] }); } else O.bitir(puan[0], { baslik: T("Süre doldu!"), satir: "⭕ " + Math.round(puan[0] / 10) }); }
          return 0;
        }
        sure -= dt;
        balonlar.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt);
          surus(s, dt, { vmax: (iki ? 6.4 : 7.0) * (s.sersem > 0 ? 0.4 : 1), don: 1.05 }, iki);
          const hedefVy = (s.el - 0.38) * 11 * (s.el > 0.38 ? 0.9 : 0.7); s.vy += (hedefVy - s.vy) * us(dt, 2.6); s.y += s.vy * dt;
          s.sal += (s.dir - s.sal) * us(dt, 4);
          s.y = sinirla(s.y, 0, YMAX); if (s.y >= YMAX && s.vy > 0) s.vy = 0;
          const zem = yukH(s.x, s.z) + 1.6; if (s.y < zem) { s.y = zem; if (s.vy < -1) { if (s.sersem <= 0) { O.cal("aracCarp", 0.6); s.sersem = 0.8; } } s.vy = Math.max(0, s.vy); s.v *= 0.9; if (s.y < 3 && Math.random() < dt * 10) O.parAt(s.x, s.y - 1, s.z, 2, 0xd8cdb7, 2, 0.1); }
          if (s.y < 1.6) { s.y = 1.6; s.vy = Math.max(0, s.vy); }
          K.sinirKay(s, SINIR, dt);      // kenarda takılmaz: burnu içeri bükülür, akıp gider
          komboT[i] -= dt; if (komboT[i] <= 0) kombo[i] = 0;
          if (s.el > 0.55 && Math.random() < dt * 22) O.parAt(s.x, s.y + 2.4, s.z, 1, 0xffa23a, 1.5, 0.12);
        });
        if (iki) { const a = balonlar[0], b = balonlar[1], dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y, d = Math.hypot(dx, dz) || 1; if (d < 3 && Math.abs(dy) < 4) { const it = (3 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; if (Math.abs(a.v) + Math.abs(b.v) > 2.5 && (!a.bcT || O.zaman() - a.bcT > 0.55)) { a.bcT = O.zaman(); O.cal("aracCarp", 0.5); } } }
        // geniş hitbox: sepetten zarf tepesine kadar balonun her yeri halkaya değince sayılır
        halkalar.forEach(h => {
          if (!h.canli) { h.bekle += dt; if (h.bekle > 1.2) halkaKoy(h); return; }
          balonlar.forEach((s, i) => { const hy = h.y - sinirla(h.y, s.y + 0.4, s.y + 6.8); if (h.canli && (s.x - h.x) ** 2 + hy * hy + (s.z - h.z) ** 2 < (O.Z().kolay ? 6.4 : O.Z().zor ? 4.2 : 5.2)**2) { h.canli = false; h.bekle = 0; kombo[i]++; komboT[i] = 6; const pk = iki ? 1 : 10 + (kombo[i] > 1 ? Math.min(kombo[i] - 1, 5) * 5 : 0); puan[i] += pk; O.cal("halka", 0.65, 0.9 + Math.min(kombo[i], 8) * 0.06); O.parAt(h.x, h.y, h.z, 12, 0xffd23f, 4, 0.12); } });
        });
        kuslar.forEach(k => {
          k.x += k.dx * k.hiz * dt; k.z += k.dz * k.hiz * dt; if (Math.abs(k.x) > SINIR + 12 || Math.abs(k.z) > SINIR + 12) kusKur(k);
          balonlar.forEach(s => { if (s.sersem <= 0 && (s.x - k.x) ** 2 + (s.y + 1.2 - k.y) ** 2 + (s.z - k.z) ** 2 < 2.6 * 2.6) { s.sersem = 1.2; s.vy = -5; s.v *= 0.3; O.cal("kusCarp", 0.55); O.parAt(k.x, k.y, k.z, 8, 0xffffff, 3, 0.1); } });
        });
        O.sesDongu("ruzgar", 0.12, 0.7 + balonlar[0].y * 0.01);
        O.sesDongu("balonAlev", balonlar.some(s => s.el > 0.55) ? 0.24 : 0, 1.05);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(balonlar[i], H, dt || 0.033); }); }
        else girdiOku(balonlar[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); const a = balonlar[0]; a.x = -4; a.z = -24; a.y = 18; a.a = 0.3; a.el = 0.8; a.elH = 0.8;
        halkalar.forEach((h, i) => { h.x = -4 + Math.sin(0.3) * (10 + i * 7) + (i % 2 ? 4 : -4); h.z = -24 + Math.cos(0.3) * (10 + i * 7); h.y = 16 + (i % 3) * 3; h.ry = 0.3 + 0.2; h.m.position.set(h.x, h.y, h.z); });
        kuslar[0].x = 6; kuslar[0].y = 20; kuslar[0].z = -14; kuslar[0].dx = -1; kuslar[0].dz = 0.2;
        if (iki) { const b = balonlar[1]; b.x = 8; b.z = -26; b.y = 12; b.a = -0.2; }
        puan = [4, iki ? 3 : 0]; sahne_(0.05); yaz();
        if (iki) { O.hPoz.set(-2, 24, -51); O.hBak.set(2.2, 14.0, -20); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
