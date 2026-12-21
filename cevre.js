// Interactive Game — ORTAK 3D DOĞA VE ÇEVRE KÜTÜPHANESİ
// Tüm oyunlarda aynı yüksek kaliteli ağaçlar (yapraklı meşe, çam, palmiye), çalılar, kayalar, evler,
// tekerlekler, koniler, çitler, sokak lambaları, bulutlar ve temalı ufuk dekorları buradan gelir.
import kaplamaKur from "./kaplama.js";
import { gercekAracKur } from "./gercekci.js";

export default function cevreKur(O) {
  const { THREE, R, PI, p, sil, kure, koni, simit, yKutu, birlestir, mPlastik, mBoya, mMetal, mCelik, mCam, mParlak } = O;
  const kaplama = kaplamaKur(O);
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const kutu = (l, renk, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => l.push(p(BOX, renk, x, y, z, rx, ry, rz, w, h, d));
  const silL = (l, renk, x, y, z, r, h, rx = 0, rz = 0, seg = 14) => l.push(p(sil(seg), renk, x, y, z, rx, 0, rz, r, h, r));
  const kureL = (l, renk, x, y, z, sx, sy, sz, seg = 12) => l.push(p(kure(seg), renk, x, y, z, 0, 0, 0, sx, sy, sz));
  const koniL = (l, renk, x, y, z, r, h, seg = 10) => l.push(p(koni(seg), renk, x, y, z, 0, 0, 0, r, h, r));

  // Parlak yüzeyler (cam, boyalı metal) oyunlara özgü kalır.
  const dogal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, envMapIntensity: 0.24 });
  O.triplanarPbrUygula?.(dogal, { olcek: 0.36, ton: 0.18, puruz: 0.22, kabarti: 0.042, ao: 0.16, anahtar: "dogal" });
  const mid = new THREE.Vector3(), yon = new THREE.Vector3(), dikey = new THREE.Vector3(0, 1, 0);
  const donus = new THREE.Euler(), yerelDonus = new THREE.Euler(0, 0, 0, "YXZ"), q = new THREE.Quaternion();
  const dalGeo = new THREE.CylinderGeometry(0.44, 1, 1, 8);
  function dal(l, renk, ax, ay, az, bx, by, bz, r) {
    yon.set(bx - ax, by - ay, bz - az);
    const boy = yon.length();
    donus.setFromQuaternion(q.setFromUnitVectors(dikey, yon.normalize()));
    mid.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    l.push(p(dalGeo, renk, mid.x, mid.y, mid.z, donus.x, donus.y, donus.z, r, boy, r));
  }
  const boruGeo = new THREE.CylinderGeometry(1, 1, 1, 12);
  function boruL(l, renk, ax, ay, az, bx, by, bz, r) {
    yon.set(bx - ax, by - ay, bz - az);
    const boy = yon.length();
    if (boy <= 1e-5) return;
    donus.setFromQuaternion(q.setFromUnitVectors(dikey, yon.normalize()));
    l.push(p(boruGeo, renk, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2,
      donus.x, donus.y, donus.z, r, boy, r));
  }
  const yuzeyler = new Map();
  const yuzeyPbrEs = { asfalt: "pistAsfalt", tas: "pistBeton", salon: "pistBeton", kum: "toprakCakil" };
  function yuzey(tur, en, boy = en, renk = 0xffffff) {
    const anahtar = [tur, en, boy, renk].join("/");
    if (yuzeyler.has(anahtar)) return yuzeyler.get(anahtar);
    const taban = { cim: "#4a6230", tas: "#7d7a72", asfalt: "#45474b", kum: "#a89574", salon: "#6f6a64" }[tur];      // gerçekçi zemin tonları
    const doku = O.dokuYap(256, 256, (c, w, h) => {
      let tohum = 8471;
      const r = () => (tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0) / 4294967296;
      c.fillStyle = taban; c.fillRect(0, 0, w, h);
      const renkler = tur === "cim" ? [0x7d8a45, 0x2f4220, 0x5c7334]
        : tur === "kum" ? [0xe9c27a, 0x8e673d, 0xd6a55e] : [0xe3dfd1, 0x54515e, 0xa29d91];
      for (let i = 0; i < 18000; i++) {
        const x = Math.floor(r() * w), y = Math.floor(r() * h);
        c.globalAlpha = i < 200 ? 0.06 : 0.16 + r() * 0.3;
        c.fillStyle = "#" + renkler[i % 3].toString(16);
        const a = i < 200 ? 12 + Math.floor(r() * 34) : 1 + Math.floor(r() * 3);
        const b = i < 200 ? 8 + Math.floor(r() * 20) : 1 + Math.floor(r() * (tur === "cim" ? 4 : 2));
        c.fillRect(x, y, a, b);
        if (x + a > w) c.fillRect(x - w, y, a, b);
        if (y + b > h) c.fillRect(x, y - h, a, b);
        if (x + a > w && y + b > h) c.fillRect(x - w, y - h, a, b);
      }
      c.globalAlpha = 1;
      if (tur === "cim") {
        for (let i = 0; i < 1450; i++) {
          const x = r() * w, y = r() * h;
          c.strokeStyle = i % 2 ? "#bdc95755" : "#364d2973"; c.lineWidth = 0.63;
          c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 0.5, y - 1.3, x + r() * 3 - 1.5, y - 4); c.stroke();
        }
      }
    }, en / 12, boy / 12);
    O.kaliteDokuKaydet?.(doku);
    const pbrAd = yuzeyPbrEs[tur];
    const pbr = pbrAd && O.pbrSeti ? O.pbrSeti(pbrAd, Math.max(1, en / 12), Math.max(1, boy / 12)) : null;
    const m = pbr
      ? new THREE.MeshStandardMaterial({ color: renk, map: doku, normalMap: pbr.normalMap, normalScale: new THREE.Vector2(0.85, 0.85), roughnessMap: pbr.roughnessMap, roughness: 0.90, envMapIntensity: 0.28 })
      : new THREE.MeshStandardMaterial({ color: renk, map: doku, bumpMap: doku, bumpScale: tur === "cim" ? 0.12 : 0.065, roughness: 0.91, envMapIntensity: 0.25 });
    kaplama.uygula(m, tur);
    yuzeyler.set(anahtar, m);
    return m;
  }

  // Organik çıkıntılar ve yassı kırık yüzeyler tek birer geometriyi tekrar kullanır.
  // Yaprak tacı UV kullanmıyor. Ortak köşelerle yumuşak ışık geçişi ve daha küçük ağaç tamponları.
  function tacYap() {
    const kaynak = new THREE.IcosahedronGeometry(1, 2);
    const konum = kaynak.attributes.position, noktalar = [], indis = [], harita = new Map();
    const v = new THREE.Vector3();
    for (let i = 0; i < konum.count; i++) {
      v.fromBufferAttribute(konum, i);
      const id = [v.x, v.y, v.z].map(t => Math.round(t * 10000)).join("/");
      if (!harita.has(id)) {
        harita.set(id, noktalar.length / 3);
        noktalar.push(v.x, v.y, v.z);
      }
      indis.push(harita.get(id));
    }
    kaynak.dispose();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(noktalar, 3));
    g.setIndex(indis);
    return g;
  }
  // Gerçekçi doğa: yumuşak top yerine pürüzlü, katmanlı yüzey + geometriye pişmiş doğal ton (birlestir renkle çarpar, userData.ton).
  // Doğal yüzey araçları ve ortak eşyalar tek kaynaktan: nesne.js (O.N)
  const { tonla, puruzle, normalYumusat, gurultu } = O.N;
  // yaprak kümesi: altı ve içi koyu (gölge), üstü güneşte açık, yaprak yaprak benekli
  const tacGeo = tonla(puruzle(tacYap(), [[0.13, 7], [0.07, 17], [0.035, 37]]), (x, y, z, nx, ny) => {
    const v = (0.62 + 0.4 * Math.max(0, ny) - 0.12 * Math.max(0, -ny)) * (0.78 + 0.4 * gurultu(x, y, z));
    return [v * 0.97, v, v * 0.92];
  });
  const tasGeo = O.N.kayaGeo;      // ortak kaya (nesne.js)
  // bulut: alt yüzü gri gölgeli, üstü beyaz
  const bulutGeo = tonla(normalYumusat(puruzle(new THREE.SphereGeometry(1, 24, 13), [[0.12,4.3],[0.064,11]]),.96), (x, y, z, nx, ny) => {
    const v = 0.74 + 0.26 * Math.min(1, Math.max(0, ny * 0.8 + 0.55)); return [v * 0.98, v * 0.99, v];
  });

  // 1) ORTAK YAPRAKLI AĞAÇ (kök destekli gövde, yan dallar, 8 katmanlı 3 ton canlı yaprak tacı + opsiyonel meyveler)
  function yaprakAgacParca(l, x = 0, z = 0, s = 1, meyve = false) {
    const faz = x * 0.22 + z * 0.13;
    const govde = 0x4b3a2c;
    dal(l, govde, x, 0, z, x + 0.12 * s, 2.42 * s, z, 0.26 * s);
    for (let i = 0; i < 5; i++) {
      const a = faz + i * 2.39996, dx = Math.cos(a) * s, dz = Math.sin(a) * s;
      dal(l, 0x413226, x + dx * 0.55, 0.04 * s, z + dz * 0.55, x, 0.38 * s, z, 0.15 * s);
      const y = (2.22 + i * 0.22) * s;
      dal(l, govde, x, y - 0.92 * s, z, x + dx * 0.95, y, z + dz * 0.95, 0.115 * s);
      const renk = [0x2a4022, 0x324b27, 0x3b552b, 0x44602f, 0x4f6a34][i];
      for (let j = 0; j < 3; j++) {
        const b = a + j * 2.39996;
        l.push(p(tacGeo, renk, x + dx * 0.85 + Math.cos(b) * 0.34 * s, y + (j % 2) * 0.42 * s,
          z + dz * 0.85 + Math.sin(b) * 0.3 * s, 0.23, b, (j - 1) * 0.26,
          (0.63 + j * 0.07) * s, 0.65 * s, (0.54 + j * 0.09) * s));
      }
    }
    l.push(p(tacGeo, 0x4c6633, x + 0.1 * s, 3.22 * s, z, 0, faz, 0, 0.77 * s, 0.72 * s, 0.7 * s));
    // (meyve parametresi eski çağrılar için kalır; gerçekçi ağaçta oyuncak meyve çizilmez)
  }

  // 2) ORTAK ÇAM AĞACI (kök tabanlı gövde + 5 kademeli koyudan açığa çam katları + opsiyonel kar)
  // çam katı: ucu sarkık, kenarı dişli (dal uçları), altı koyu iğne yaprak kümesi
  const camKatGeo = (() => {
    const g = new THREE.ConeGeometry(1, 1, 22, 4), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
      const dis = 1 + 0.2 * Math.sin(a * 11) * Math.max(0, Math.sin(a * 11)) + 0.08 * Math.sin(a * 5 + 1.7);
      const sark = r > 0.6 ? -0.18 * (r - 0.6) / 0.4 : 0;
      P.setXYZ(i, x * dis, y + sark, z * dis);
    }
    g.computeVertexNormals();
    return tonla(g, (x, y, z, nx, ny) => { const v = (0.55 + 0.5 * Math.max(0, ny)) * (0.8 + 0.35 * gurultu(x * 2, y * 2, z * 2)); return [v * 0.95, v, v * 0.96]; });
  })();
  const inceCamDalGeo=tonla(puruzle(new THREE.SphereGeometry(1,13,6),[[.27,9],[.11,21]]),
    (x,y,z,nx,ny)=>{const v=(.71+.27*Math.max(0,ny))*(.79+.29*gurultu(x*2,y*2,z*3));return [v*.97,v,v*.94];});
  function camAgacParca(l, x = 0, z = 0, s = 1, karli = false) {
    l.push(
      p(sil(10), 0x3f2d20, x, 0.15 * s, z, 0, 0, 0, 0.26 * s, 0.3 * s, 0.26 * s),
      p(sil(10), 0x4a3524, x, 1.4 * s, z, 0, 0, 0, 0.14 * s, 2.8 * s, 0.14 * s)
    );
    const katlar = [
      [1.35, 1.38, 1.05, 0x1d3122],
      [1.9, 1.2, 0.98, 0x213726],
      [2.45, 1.02, 0.92, 0x253d29],
      [2.98, 0.84, 0.84, 0x29422c],
      [3.48, 0.64, 0.76, 0x2d4730],
      [3.92, 0.44, 0.66, 0x314c33],
      [4.3, 0.24, 0.5, 0x354f36]
    ];
    katlar.forEach(([y, r, h, rnk], i) => {
      l.push(p(camKatGeo, rnk, x, y * s, z, 0, i * 0.9, 0, r * s, h * s, r * s));
      for (let j = 0; j < (i < 4 ? 4 : 2); j++) {
        const a = i * 0.57 + j * 1.57 + Math.sin((x+z)*.13)*.32;
        l.push(p(inceCamDalGeo, karli && (i + j) % 3 === 0 ? 0xdce7ed : [0x23382a, 0x2a422f, 0x314b33][j % 3],
          x + Math.cos(a) * r * 0.55 * s, (y - h * 0.22) * s, z + Math.sin(a) * r * 0.55 * s,
          0.15, -a, -0.29 + j*.083, r * (0.58+j*.02)*s, h * .19 * s, r * .26 * s));
      }
      if (karli && i >= 1) {
        l.push(p(camKatGeo, 0xe8edf0, x, (y + h * 0.12) * s, z, 0, i * 0.9 + 0.3, 0, r * 0.82 * s, h * 0.6 * s, r * 0.82 * s));
      }
    });
  }

  // Uzak iğne yapraklı silüet: uzaklıkta ayrı dallar yerine asimetrik taç sıraları.
  // Dokuya pişmiş aydınlık korunur; uzak geometrinin standardı kameralara dönük billboard değil.
  const uzakTacGeo=tonla(puruzle(new THREE.SphereGeometry(1,15,7),[[.13,12],[.071,25]]),
    (x,y,z,_nx,ny)=>{const v=(.67+.32*Math.max(0,ny))*(.8+.29*gurultu(x*2,y*2,z*2));return[v,v,v*.95];});
  function uzakCamL(l,x,z,s=1,v=0){
    l.push(p(sil(8),0x42382b,x,1.8*s,z,0,0,.047*Math.sin(v),.14*s,3.6*s,.14*s));
    for(let q=0;q<8;q++){
      const t=q/7, ch=(1-t)*(1-t)*.97+.105, a=q*2.16+v;
      l.push(p(uzakTacGeo,[0x3c4b3d,0x425344,0x4a5d4c][(q+Math.floor(v))%3],x+Math.cos(a)*.27*ch*s,
        (1.47+t*3.06)*s,z+Math.sin(a)*.23*ch*s,.12,a,.14,ch*s,.32*s,(.76+.19*Math.cos(a))*ch*s));
    }
  }

  // 3) ORTAK TROPİK PALMİYE (boğumlu eğik gövde, hindistan cevizleri, 6 kavisli tropik yaprak)
  const yaprak = new THREE.SphereGeometry(1, 8, 6);
  function palmiyeParca(l, x = 0, z = 0, s = 1) {
    const bogum = [[0, 0.45, 0, 0.05], [0.08, 1.2, 0, 0.12], [0.22, 1.95, 0, 0.18], [0.42, 2.68, 0, 0.22]];
    bogum.forEach(([dx, dy, dz, rz], i) => {
      const r = (0.24 - i * 0.035) * s;
      l.push(p(sil(10), i % 2 ? 0x7a6248 : 0x6b543c, x + dx * s, dy * s, z + dz * s, 0, 0, -rz, r, 0.82 * s, r));
    });
    const tx = x + 0.52 * s, ty = 3.12 * s, tz = z;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.09;
      l.push(p(kure(8), 0x4a3524, tx + Math.cos(a) * 0.18 * s, ty - 0.12 * s, tz + Math.sin(a) * 0.18 * s, 0, 0, 0, 0.14 * s));
    }
    for (let i = 0; i < 8; i++) {
      const a = i * PI / 4, cs = Math.cos(a), sn = Math.sin(a);
      const renk = [0x3f5a30, 0x4c6a38, 0x5a773f][i % 3];
      for (let j = 0; j < 5; j++) {
        const t = 0.35 + j * 0.29, y = 0.25 + t * 0.32 - t * t * 0.36;
        for (const yan of [-1, 1]) {
          const en = Math.sin((j + 1) * 0.46) * 0.32;
          l.push(p(yaprak, renk, tx + (cs * t + sn * yan * en * 0.44) * s, ty + y * s, tz + (sn * t - cs * yan * en * 0.44) * s,
            0, -a + yan * 0.76, -0.19 * j, 0.42 * s, 0.045 * s, en * 0.51 * s));
        }
      }
      dal(l, 0x5f6a40, tx, ty + 0.22 * s, tz, tx + cs * 1.76 * s, ty - 0.25 * s, tz + sn * 1.76 * s, 0.033 * s);
    }
  }

  // Önbellekli tekil ağaç BufferGeometry'leri (okcu, tank, oyunlar, oyunlar2 vb. InstancedMesh veya Mesh için)
  let _yaprakGeo = null, _camGeo = null, _camKarliGeo = null, _palmiyeGeo = null;
  const yaprakAgacGeo = () => _yaprakGeo || (_yaprakGeo = (() => { const l = []; yaprakAgacParca(l, 0, 0, 1, true); return birlestir(l); })());
  const camAgacGeo = (karli = false) => karli
    ? (_camKarliGeo || (_camKarliGeo = (() => { const l = []; camAgacParca(l, 0, 0, 1, true); return birlestir(l); })()))
    : (_camGeo || (_camGeo = (() => { const l = []; camAgacParca(l, 0, 0, 1, false); return birlestir(l); })()));
  const palmiyeGeo = () => _palmiyeGeo || (_palmiyeGeo = (() => { const l = []; palmiyeParca(l, 0, 0, 1); return birlestir(l); })());

  // Deterministik karışık ağaç (tüm yeniOrtak oyunları otomatik olarak hem yapraklı hem çam ağacı kazanır!)
  function agacL(l, x, z, s = 1, tip = null) {
    const h = Math.abs(Math.round(x * 7 + z * 13));
    const sec = tip || (h % 5 === 0 || h % 5 === 3 ? "cam" : "yaprak");
    if (sec === "cam") camAgacParca(l, x, z, s, false);
    else if (sec === "palmiye") palmiyeParca(l, x, z, s);
    else yaprakAgacParca(l, x, z, s, h % 4 === 0);
  }

  // 4) ORTAK ÇALI, KAYA, BULUT, EV, SOKAK LAMBASI, TEKERLEK, KONİ, ÇİT
  function caliL(l, x, z, s = 1) {
    const pos = [[0, 0.36, 0, 0.56, 0.44, 0.56, 0x30492a], [-0.36, 0.28, 0.18, 0.42, 0.34, 0.42, 0x3a5530], [0.34, 0.28, -0.15, 0.4, 0.34, 0.4, 0x2b4226], [0.05, 0.56, 0.05, 0.36, 0.28, 0.36, 0x435f36],
      [-0.2, 0.18, -0.3, 0.3, 0.22, 0.3, 0x354e2d], [0.25, 0.48, 0.25, 0.28, 0.22, 0.28, 0x3d5732]];
    for (const [dx, dy, dz, sx, sy, sz, rnk] of pos) l.push(p(tacGeo, rnk, x + dx * s, dy * s, z + dz * s, 0, dx, dz, sx * s, sy * s, sz * s));
  }

  function kayaL(l, x, z, s = 1, y = 0, yosun = true) {
    const parcalar = [[0, 0.38, 0, 0.88, 0.59, 0.72, 0x7a766e], [0.49, 0.24, 0.28, 0.51, 0.43, 0.48, 0x6a6862],
      [-0.42, 0.22, -0.27, 0.45, 0.32, 0.38, 0x858077]];
    for (const [dx, dy, dz, sx, sy, sz, renk] of parcalar) {
      l.push(p(tasGeo, renk, x + dx * s, y + dy * s, z + dz * s, dx + 0.23, z * 0.35 + dz, dy * 0.54, sx * s, sy * s, sz * s));
    }
    if (yosun) l.push(p(tacGeo, 0x4b5a38, x - 0.12 * s, y + 0.89 * s, z, -0.12, 0.32, 0.19, 0.36 * s, 0.095 * s, 0.39 * s));
  }
  const kayalar = new Map();
  function kayaGeo(s = 1) {
    if (!kayalar.has(s)) {
      const l = []; kayaL(l, 0, 0, s);
      kayalar.set(s, birlestir(l));
    }
    return kayalar.get(s);
  }

  function bulutL(l, x, y, z, s = 1) {
    // Geniş, yatay kümülüs; her küme aynı simetrik beş top yerine örtüşen kırık hacimler.
    const varyant=1+Math.sin(x*.71+z*.13)*.19;
    const pos=[[-.35,-.06,0,1.9,.49,1.30],[1.34,-.09,.11,1.48,.40,1.1],
      [-1.72,-.17,-.20,1.32,.36,.94],[-.64,.39,-.10,.85,.55,.86],
      [.22,.50,-.18,1.08,.65,.96],[.94,.22,-.07,.89,.42,.81],
      [-2.44,-.25,.13,.72,.21,.53],[2.31,-.13,.11,.78,.26,.63]];
    for(const [dx,dy,dz,sx,sy,sz] of pos){
      l.push(p(bulutGeo,0xd7dce0,x+dx*s*varyant,y+dy*s,z+dz*s,.02,dz*.41,dx*.05,sx*s,sy*s*varyant,sz*s));
    }
  }

  const alinlik = new THREE.BufferGeometry();
  alinlik.setAttribute("position", new THREE.Float32BufferAttribute([
    -0.5, 0, -0.5, -0.5, 1, 0, -0.5, 0, 0.5,
    0.5, 0, -0.5, 0.5, 1, 0, 0.5, 0, 0.5
  ], 3));
  alinlik.setIndex([0, 2, 1, 3, 4, 5, 0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4]);
  alinlik.computeVertexNormals();

  // Bahçeli banliyö evi (yol kenarı, +x tarafı; yola bakan yüz -x): ev + beyaz bahçe çiti + taş patika. Dönüş [ev, cam] geometrileri.
  function bahceliEvGeo(renk, cati, { en = 6.4, yuk = 4.2, boy = 7.4, cit = -6.5, patika = -5.2, patikaEn = 3.4, kapi = 0x5a3a2a } = {}) {
    const l = [], cam = [];
    evL(l, 0, 0, en, yuk, boy, renk, cati, -PI / 2, { cam, kapi });
    for (let i = 0; i < 13; i++) kutu(l, 0xeeece6, cit, 0.42, -3 + i * 0.5, 0.08, 0.84, 0.1);      // çıta
    kutu(l, 0xeeece6, cit, 0.62, 0, 0.06, 0.08, 7); kutu(l, 0xeeece6, cit, 0.28, 0, 0.06, 0.08, 7);
    for (let i = 0; i < Math.round(patikaEn / 0.55); i++) kutu(l, [0x9a948a, 0x8a857c, 0xa59f94][i % 3], patika + (i - patikaEn / 1.1 / 2) * 0.55, 0.03, (i % 2 - 0.5) * 0.12, 0.48, 0.06, 0.9, i * 0.3);      // taş basamaklar
    return [birlestir(l), birlestir(cam)];
  }
  const EV_RENK = [[0xd8cfc0, 0x5a3a2e], [0x9fb1bd, 0x3e4a55], [0xc9b48f, 0x6e4a32], [0xa7b59c, 0x4a4f45], [0xbfb0a6, 0x553b38]];      // gerçek cephe / kiremit tonları
  function evL(l, x, z, w = 3.2, h = 2.6, d = 2.8, duvarR = 0xcaac8c, catiR = 0x995e48, ry = 0, ayar = {}) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const pt = (lx, ly, lz) => [x + lx * cs + lz * sn, ly, z - lx * sn + lz * cs];
    const taban = h + 0.24, catiYuk = Math.min(d * 0.34, h * 0.57);
    const aci = Math.atan2(catiYuk, d / 2);
    const cam = ayar.cam || l, kaplama = ayar.yanik ? 0x423b34 : 0x7f776b;
    const cerceve = ayar.yanik ? 0x584c41 : 0xd8d4ca;
    const kursun = ayar.yanik ? 0x302b27 : 0x4f4a44;
    const ton = new THREE.Color();
    function ekle(renk, lx, ly, lz, en, yuk, boy, rx = 0, liste = l) {
      donus.setFromQuaternion(q.setFromEuler(yerelDonus.set(rx, ry, 0)));
      liste.push(p(BOX, renk, ...pt(lx, ly, lz), donus.x, donus.y, donus.z, en, yuk, boy));
    }
    ekle(kaplama, 0, 0.13, 0, w + 0.16, 0.26, d + 0.16);
    ekle(duvarR, 0, h / 2 + 0.23, 0, w, h, d);
    l.push(p(alinlik, duvarR, ...pt(0, taban, 0), 0, ry, 0, w, catiYuk, d));
    for (const yan of [-1, 1]) {
      const sutun = Math.max(5, Math.min(12, Math.round(w * 1.65)));
      const karo = (w + 0.34) / sutun;
      const sira = 7;
      for (let j = 0; j < sira; j++) {
        const t = (j + 0.5) / sira;
        const cy = taban + catiYuk * (1 - t) + 0.055;
        const cz = yan * t * (d / 2 + 0.13);
        for (let i = 0; i < sutun; i++) {
          const dx = (i + 0.5 - sutun / 2) * karo;
          const renk = ton.set(catiR).multiplyScalar(0.80 + ((i * 7 + j * 3 + Number(yan > 0)) % 9) * 0.032).getHex();
          ekle(renk, dx, cy, cz, karo * 0.975, 0.095, d * 0.58 / (sira * Math.cos(aci)), yan * aci);
        }
      }
      ekle(kursun, 0, taban - 0.018, yan * (d / 2 + 0.18), w + 0.42, 0.15, 0.12);
      ekle(kursun, -w / 2 + 0.16, h * 0.53, yan * (d / 2 + 0.15), 0.074, h, 0.073);
      for (let j = 0; j < 5; j++) {
        const y = 0.28 + (j + 1) * h / 6;
        const renk = ton.set(duvarR).multiplyScalar(j % 3 ? 0.87 : 0.79).getHex();
        ekle(renk, 0, y, yan * (d / 2 + 0.011), w, 0.033, 0.025);
        ekle(renk, yan * (w / 2 + 0.012), y, 0, 0.026, 0.033, d);
      }
      const wx = yan * w * 0.29, wy = h * 0.57, f = d / 2;
      const en = Math.min(1.3, w * 0.225), yuk = Math.min(1.4, h * 0.31);
      for (const uz of [-1, 1]) {
        ekle(kursun, wx, wy, uz * (f + 0.025), en + 0.12, yuk + 0.11, 0.12);
        ekle(ayar.yanik ? 0x252321 : 0x2e3a40, wx, wy, uz * (f + 0.101), en, yuk, 0.035, 0, cam);
        ekle(cerceve, wx, wy, uz * (f + 0.13), 0.043, yuk + 0.02, 0.027);
        ekle(cerceve, wx, wy, uz * (f + 0.131), en, 0.041, 0.029);
        ekle(0xa3947e, wx, wy - yuk / 2 - 0.09, uz * (f + 0.12), en + 0.18, 0.13, 0.31);
        for (const s of [-1, 1]) ekle(kaplama, wx + s * (en * 0.69), wy, uz * (f + 0.055), en * 0.28, yuk + 0.17, 0.08);
      }
      const burada = yan * (w / 2 + 0.027);
      ekle(kursun, burada, taban + catiYuk * 0.34, 0, 0.10, catiYuk * 0.39, d * 0.2);
      ekle(0x2e3a40, burada + yan * 0.06, taban + catiYuk * 0.34, 0, 0.035, catiYuk * 0.30, d * 0.15);
    }
    ekle(kursun, 0, taban + catiYuk + 0.10, 0, w + 0.39, 0.13, 0.18);
    const by = taban + catiYuk * 0.73, bx = w * 0.27, bz = -d * 0.19;
    for (let j = 0; j < 6; j++) {
      ekle(ton.set(ayar.yanik ? 0x554b43 : 0x835845).multiplyScalar(0.82 + j % 3 * 0.08).getHex(), bx, by - 0.51 + j * 0.2, bz, 0.44, 0.19, 0.44);
    }
    ekle(kursun, bx, by + 0.64, bz, 0.55, 0.12, 0.56);
    const kapEn = Math.min(w * 0.25, 1.3), kapBoy = Math.min(h * 0.58, 2.31), dz = d / 2;
    ekle(kursun, 0, kapBoy / 2 + 0.16, dz + 0.035, kapEn + 0.13, kapBoy + 0.13, 0.13);
    for (let i = -2; i <= 2; i++) {
      ekle(ton.set(ayar.kapi || 0x6d503b).multiplyScalar(0.84 + ((i + 4) % 3) * 0.08).getHex(),
        i * kapEn / 5, kapBoy / 2 + 0.13, dz + 0.108, kapEn * 0.19, kapBoy, 0.045);
    }
    ekle(0x9a9890, kapEn * 0.29, kapBoy * 0.55, dz + 0.156, 0.085, 0.088, 0.075);
    ekle(0x8e8a82, 0, 0.11, dz + 0.25, kapEn + 0.32, 0.22, 0.58);
    ekle(0x838078, 0, 0.055, dz + 0.53, kapEn + 0.5, 0.11, 0.24);
  }

  function binaL(l, x, z, w, h, d, renk, ry = 0, zemin = 0, cepheDetayi = false, duvarlar = null) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const ekle = (r, lx, ly, lz, w, h, d, hedef = l) =>
      kutu(hedef, r, x + lx * cs + lz * sn, ly + zemin, z - lx * sn + lz * cs, w, h, d, ry);
    ekle(renk, 0, h / 2, 0, w, h, d, duvarlar || l);
    ekle(0x7d827b, 0, h + 0.13, 0, w + 0.22, 0.26, d + 0.22);
    ekle(0x8b8f8a, w * 0.2, h + 0.39, d * 0.17, w * 0.28, 0.52, d * 0.28);
    const sutun = Math.max(2, Math.floor(w / 3.5)), derin = Math.max(2, Math.floor(d / 3.5));
    for (let y = 2.3, kat = 0; y < h - 0.8; y += 2.7, kat++) {
      for (const yon of [-1, 1]) {
        for (let i = 0; i < sutun; i++) {
          const px = ((i + 0.5) / sutun - 0.5) * w;
          ekle((i + kat) % 7 ? 0x2a343b : 0x8a7a5e, px, y, yon * (d / 2 + 0.025), 1.02, 1.27, 0.065);
          ekle(0x8c8a84, px, y - 0.66, yon * (d / 2 + 0.055), 1.19, 0.11, 0.21);
        }
        for (let i = 0; i < derin; i++) {
          const pz = ((i + 0.5) / derin - 0.5) * d;
          ekle((i + kat) % 6 ? 0x2b353c : 0x857659, yon * (w / 2 + 0.027), y, pz, 0.068, 1.27, 1.02);
        }
      }
    }
    ekle(0x2b2d30, 0, 1.05, d / 2 + 0.04, Math.min(w * 0.28, 1.5), 2.1, 0.12);
    for (const yan of [-1,1]) {
      ekle(0x5c5d5c,0,h-0.18,yan*(d/2+0.061),w+0.08,0.21,0.14);
      ekle(0x5a5b5a,yan*(w/2-0.16),h*0.5,d/2+0.061,0.14,h,0.12);
    }
    if (!cepheDetayi) return;

    const sove = new THREE.Color(renk).multiplyScalar(0.73).getHex();
    for (const yan of [-1, 1]) {
      ekle(sove, 0, 0.49, yan * (d / 2 + 0.047), w + 0.04, 0.98, 0.14);
      ekle(sove, yan * (w / 2 + 0.046), 0.49, 0, 0.14, 0.98, d);
      for (let kat = 0; kat < 3; kat++) {
        const y = 2.3 + kat * 2.7;
        if (y > h - 0.8) break;
        for (let i = 0; i < sutun; i++) {
          const px = ((i + 0.5) / sutun - 0.5) * w;
          ekle(0xb3aea4, px, y + 0.66, yan * (d / 2 + 0.09), 1.29, 0.125, 0.21);
          ekle(0x29333a, px, y, yan * (d / 2 + 0.064), 0.88, 1.1, 0.087);
          ekle(0x5d6a72, px - 0.21, y + 0.14, yan * (d / 2 + 0.114), 0.13, 0.68, 0.025);
          ekle(sove, px, y, yan * (d / 2 + 0.124), 0.057, 1.13, 0.046);
        }
        for (let i = 0; i < derin; i++) {
          const pz = ((i + 0.5) / derin - 0.5) * d;
          ekle(0x29333a, yan * (w / 2 + 0.063), y, pz, 0.089, 1.11, 0.89);
          ekle(0xb3aea4, yan * (w / 2 + 0.106), y - 0.64, pz, 0.21, 0.13, 1.25);
          ekle(0x5d6a72, yan * (w / 2 + 0.116), y + 0.16, pz - 0.21, 0.032, 0.65, 0.115);
        }
      }
      for (const kose of [-1, 1]) {
        for (let i = 0; i < 5; i++) ekle(sove, kose * (w / 2 - 0.28), 0.52 + i * 0.36, yan * (d / 2 + 0.075), i % 2 ? 0.56 : 0.75, 0.27, 0.17);
      }
    }
    ekle(0x2c3034, 0, 1.41, d / 2 + 0.125, 1.18, 0.75, 0.075);
    ekle(0x9c9a94, 0.37, 0.78, d / 2 + 0.185, 0.13, 0.066, 0.08);
    ekle(0x3a4237, 0, 2.56, d / 2 + 0.32, 2.23, 0.14, 0.61);
    for (let i = 0; i < 7; i++) ekle(i % 2 ? 0x4a5545 : 0x3b4437, (i - 3) * 0.31, 2.63, d / 2 + 0.33, 0.296, 0.09, 0.62);
    ekle(0x6b6660, 0, h + 0.28, -d / 2 + 0.19, w + 0.08, 0.25, 0.22);
    ekle(0x6b6660, 0, h + 0.28, d / 2 - 0.19, w + 0.08, 0.25, 0.22);
  }

  function lambaL(l, x, z, h = 4.2) {      // gerçek sokak lambası: beton kaide, koyu çelik direk, öne uzanan kol, yassı LED armatür
    l.push(
      p(sil(10), 0x77746e, x, 0.15, z, 0, 0, 0, 0.2, 0.3, 0.2),
      p(sil(10), 0x3a3d40, x, h / 2, z, 0, 0, 0, 0.065, h, 0.065),
      p(sil(8), 0x3a3d40, x + 0.45, h + 0.02, z, 0, 0, PI / 2 - 0.12, 0.04, 0.95, 0.04),
      p(yKutu(0.62, 0.09, 0.26, 0.03), 0x2f3134, x + 0.92, h + 0.08, z),
      p(yKutu(0.5, 0.02, 0.18, 0.008), 0xf3efe2, x + 0.92, h + 0.03, z)
    );
  }

  function bankL(l, x, z, ry = 0, s = 1) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const ekle = (renk, dx, y, dz, w, h, d) =>
      kutu(l, renk, x + s * (dx * cs + dz * sn), y * s, z + s * (dz * cs - dx * sn), w * s, h * s, d * s, ry);
    for (const sx of [-0.83, 0.83]) {
      ekle(0x2c2e2f, sx, 0.32, 0.02, 0.14, 0.64, 0.47);
      ekle(0x2c2e2f, sx, 0.87, -0.26, 0.12, 0.7, 0.13);
    }
    for (let i = 0; i < 4; i++) {
      ekle(i % 2 ? 0x7a5c3e : 0x846446, 0, 0.65, -0.25 + i * 0.16, 2.27, 0.086, 0.14);
      ekle(i % 2 ? 0x7c5b3c : 0x866545, 0, 0.83 + i * 0.128, -0.29, 2.24, 0.109, 0.082);
    }
  }

  // Sandık ve varil: ortak gerçekçi modeller (nesne.js); eski çağrı imzaları korunur
  function kasaL(l, x, z, s = 1, ry = 0, y = 0) { O.N.sandikL(l, x, y, z, 1.15 * s, ry); }
  function varilL(l, x, z, renk = 0x6d8481, s = 1, y = 0) { O.N.varilL(l, x, y, z, renk, s * 1.3); }

  // Küçük yolcuların aynı renkte olanları geometri paylaşır.
  const yolcuModelleri = new Map();
  function yolcuYap(renk) {
    if (!yolcuModelleri.has(renk)) {
      const l = [], ten = [0xfac190,0xbb7047,0xe89a63][renk%3], lacivert = 0x173258;
      kureL(l,renk,0,0.635,0,0.264,0.326,0.193,14);
      kureL(l,ten,0,1.067,0,0.259,0.257,0.243,16);
      kureL(l,0x462236,0,1.165,-0.048,0.267,0.202,0.235);
      kureL(l,renk,0,1.254,0,0.287,0.166,0.264,14);
      kureL(l,0xffce42,0,1.234,0.174,0.274,0.028,0.201);
      l.push(p(yKutu(0.37,0.39,0.18,0.07),0xed8733,0,0.658,-0.192));
      for (const yan of [-1,1]) {
        kureL(l,0x291733,yan*0.093,1.066,0.224,0.031,0.044,0.021,10);
        kureL(l,0xffffff,yan*0.093,1.084,0.243,0.011,0.011,0.009,8);
        kureL(l,lacivert,yan*0.11,0.275,0,0.085,0.228,0.099);
        kureL(l,0xf6f3e7,yan*0.11,0.085,0.05,0.095,0.08,0.147);
        const y = yan>0 ? 1.108 : 0.46;
        boruL(l,renk,yan*0.20,0.776,0,yan*0.36,y,0.048,0.077);
        kureL(l,ten,yan*0.36,y,0.048,0.087,0.096,0.089);
        boruL(l,0xffc13d,yan*0.15,0.822,0.097,yan*0.14,0.641,0.171,0.026);
      }
      l.push(p(simit(0.061,0.011,PI,12),0x843426,0,0.993,0.235,0.41,0,PI,1,0.62,1));
      yolcuModelleri.set(renk,birlestir(l));
    }
    const yolcu = new THREE.Mesh(yolcuModelleri.get(renk),O.mKumas);
    yolcu.castShadow = yolcu.receiveShadow = true;
    return yolcu;
  }

  let yildizGeo;
  function yildizL(l, renk, x, y, z, boy, aci = 0) {
    if (!yildizGeo) {
      const sekil = new THREE.Shape();
      for (let j = 0; j < 10; j++) {
        const a = j * PI / 5, r = j % 2 ? 0.53 : 1;
        if (j === 0) sekil.moveTo(0, 1);
        else sekil.lineTo(r * Math.sin(a), r * Math.cos(a));
      }
      sekil.closePath();
      yildizGeo = new THREE.ExtrudeGeometry(sekil, { depth: 0.1, bevelSize: 0.028, bevelThickness: 0.03, bevelSegments: 2 });
    }
    l.push(p(yildizGeo, renk, x, y, z, 0, 0, aci, boy));
  }

  let kaporta;
  function kaportaAg(l, golge = true) {
    if (!kaporta) {
      const doku = O.dokuYap(128, 128, (c, w, h) => {
        c.fillStyle = "#f3f3f3"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 2200; i++) {
          const a = i * 2.39996;
          c.fillStyle = i % 4 ? "#d9dadc" : "#fff";
          c.globalAlpha = 0.18 + i % 5 * 0.09;
          c.fillRect(Math.sin(a) * w * 0.50 + w / 2, Math.cos(a * 2.13) * h * 0.5 + h / 2, 1 + i % 3, 1);
        }
      });
      kaporta = mBoya.clone();      // gerçek araç boyası: pul dokusu yok, metalik + vernik
      kaporta.roughnessMap = doku;
      kaporta.roughness = 0.36; kaporta.metalness = 0.45; kaporta.clearcoat = 1; kaporta.clearcoatRoughness = 0.06; kaporta.envMapIntensity = 1.0;
    }
    const m = new THREE.Mesh(birlestir(l, true), kaporta);
    m.castShadow = golge; m.receiveShadow = true;
    return m;
  }

  function arkaDonanim(l, x, y, z, en, isaret = 0xffb62a, yon = -1) {
    const ekle = (renk, dx, dy, dz, w, h, d, r) =>
      l.push(p(yKutu(w, h, d, r), renk, x + dx, y + dy, z + yon * dz));
    ekle(0x27354a, 0, 0, 0.018, en, en * 0.19, en * 0.075, en * 0.035);
    ekle(0x566984, 0, en * 0.095, 0.06, en * 0.89, en * 0.035, en * 0.067, en * 0.012);
    for (const yan of [-1, 1]) {
      ekle(0x18263a, yan * en * 0.36, 0, en * 0.069, en * 0.185, en * 0.113, en * 0.061, en * 0.036);
      for (let i = 0; i < 3; i++) ekle(i === 2 ? isaret : 0xed2a47, yan * en * (0.30 + i * 0.061),
        0, en * 0.108, en * 0.041, en * 0.063, en * 0.017, en * 0.01);
      for (let i = 0; i < 3; i++) kureL(l, 0x9daec1, x + yan * en * (0.11 + i * 0.05), y - en * 0.061,
        z + yon * en * 0.054, en * 0.009, en * 0.010, en * 0.008, 8);
    }
    ekle(0xfbe4ad, 0, en * 0.006, en * 0.07, en * 0.164, en * 0.065, en * 0.02, en * 0.008);
    for (const dx of [-0.042, 0, 0.042]) ekle(0x243958, en * dx, en * 0.006, en * 0.083, en * 0.019, en * 0.032, en * 0.009, 0.004);
  }

  // Arabalar gerçekçi modelden gelir (gercekci.js): yarış, park, taksi, gokart ve trafik aynı modeli kullanır.
  const { arabaYap, arabaGeo, trafikAraba } = gercekAracKur(O);

  function cayirL(l, x, z, s = 1) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + x + z, r = (0.13 + i / 23) * s;
      const h = (0.15 + i % 4 * 0.13) * s;
      l.push(p(koni(3), [0x60744a, 0x788657, 0x92986b][i % 3],
        x + Math.cos(a) * r, h / 2, z + Math.sin(a) * r, 0.18, a, i % 2 ? -0.29 : 0.25,
        (0.038 + i % 3 * 0.013) * s, h, 0.023 * s));
    }
  }

  // Detaylı tekerlek (kauçuk lastik + jant çemberi + göbek + 5 bijon)
  function teker(l, x, y, z, r, en) {      // gerçekçi: koyu kauçuk lastik, mat gri çelik jant, diş blokları
    const s = Math.sign(x) || 1;
    silL(l, 0x1a1a1c, x, y, z, r, en, 0, PI / 2, 22);
    silL(l, 0x8e9398, x + s * en * 0.05, y, z, r * 0.58, en * 1.02, 0, PI / 2, 18);
    silL(l, 0x3c3f43, x + s * en * 0.1, y, z, r * 0.24, en * 1.04, 0, PI / 2, 10);
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6;
      kutu(l, i % 2 ? 0x1f1f21 : 0x242426, x, y + Math.cos(a) * r * 0.975,
        z + Math.sin(a) * r * 0.975, en * 0.91, r * 0.052, r * 0.15, 0, a);
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 1.256;
      l.push(p(kure(6), 0x5a5e63, x + s * (en * 0.52), y + Math.sin(a) * r * 0.38, z + Math.cos(a) * r * 0.38, 0, 0, 0, r * 0.08));
    }
  }

  const donenTekerGeometrileri = new Map();
  // Jant rengi: oyuncak sarısı / parlak renk verilse de gerçek çelik jant tonuna çekilir (iş makinesinde koyu hardal kalır)
  const _jHsl = {};
  const jantRengi = renk => { const c = new THREE.Color(renk); c.getHSL(_jHsl); return _jHsl.s > 0.2 ? c.setHSL(_jHsl.h, _jHsl.s * 0.45, Math.min(_jHsl.l, 0.4)).getHex() : c.multiplyScalar(0.72).getHex(); };
  function tekerTak(arac, x, y, z, r, en, renk = 0xaab0b6, desen = "yol") {
    renk = jantRengi(renk);
    const yan = x < 0 ? -1 : 1, anahtar = [yan, r, en, renk, desen].join("/");
    if (!donenTekerGeometrileri.has(anahtar)) {
      const l = [];
      teker(l, yan, 0, 0, r, en);
      const jant = yan * (1 + en * 0.53);
      silL(l, renk, jant, 0, 0, r * 0.425, en * 0.095, 0, PI / 2, 20);
      for (let i = 0; i < 6; i++) {
        const a = i * PI / 3;
        kureL(l, 0x2e3134, jant + yan * en * 0.048, Math.cos(a) * r * 0.317, Math.sin(a) * r * 0.317, en * 0.075, r * 0.05, r * 0.05, 8);
      }
      if (desen === "arazi") for (let i = 0; i < 18; i++) {
        const a = i * PI / 9;
        kutu(l, 0x1c1c1e, yan + (i % 2 ? 1 : -1) * en * 0.19, Math.cos(a) * r, Math.sin(a) * r, en * 0.76, r * 0.13, r * 0.19, 0.16, a);
      }
      donenTekerGeometrileri.set(anahtar, birlestir(l).translate(-yan, 0, 0));
    }
    const m = new THREE.Mesh(donenTekerGeometrileri.get(anahtar), mPlastik);
    m.position.set(x, y, z); m.castShadow = true; arac.add(m);
    (arac.userData.tekerler ||= []).push({ m, r });
    return m;
  }
  function tekerDondur(arac, mesafe) {
    for (const { m, r } of arac.userData.tekerler || []) m.rotation.x = (m.rotation.x + mesafe / r) % (2 * PI);
  }

  const koniG = [
    [0.235, 0.201, 0.18, 0.15, 0xd2541c],
    [0.201, 0.182, 0.097, 0.286, 0xd6d6d0],
    [0.182, 0.124, 0.16, 0.414, 0xd2541c],
    [0.124, 0.097, 0.08, 0.534, 0xd6d6d0],
    [0.097, 0.047, 0.1, 0.624, 0xd2541c]
  ].map(([alt, ust, h, y, renk]) => [new THREE.CylinderGeometry(ust, alt, h, 18), y, renk]);
  // Gövdeyle aynı eğimde, kesintisiz reflektör şeritleri.
  function konL(l, x, z) {
    l.push(p(yKutu(0.56, 0.06, 0.56, 0.02), 0x1d1d1f, x, 0.03, z));
    for (const [geo, y, renk] of koniG) l.push(p(geo, renk, x, y, z));
  }

  // Gerçekçi yıpranmış ahşap çit (dikmeler, iki yatay kalas, köşe babaları). Eski çağrılardaki renk/renk2 yok sayılır.
  function citYap(yari) {
    const l = [], n = Math.round(yari * 2 / 3), tahta = [0x6f5d48, 0x66553f, 0x786550, 0x5f4f3c];
    for (const [ax, az, rot] of [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]]) {
      const bx = ax * yari, bz = az * yari;
      kutu(l, tahta[0], bx, 0.85, bz, rot ? 0.06 : yari * 2 + 0.3, 0.17, rot ? yari * 2 + 0.3 : 0.06);
      kutu(l, tahta[1], bx, 0.45, bz, rot ? 0.06 : yari * 2 + 0.3, 0.17, rot ? yari * 2 + 0.3 : 0.06);
      for (let i = 0; i <= n; i++) {
        const t = -yari + i * (yari * 2 / n), px = rot ? bx : t, pz = rot ? t : bz;
        kutu(l, tahta[2 + i % 2], px, 0.56, pz, 0.16, 1.12, 0.16, (i % 3 - 1) * 0.05);
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) l.push(p(yKutu(0.26, 1.3, 0.26, 0.02), 0x5a4a38, sx * yari, 0.65, sz * yari));
    const m = new THREE.Mesh(birlestir(l), mPlastik); m.castShadow = m.receiveShadow = true; return m;
  }

  let dalgaDoku;
  function suDoku(tx = 1, ty = 1) {
    if (!dalgaDoku) dalgaDoku = O.dokuYap(256, 256, (c, w, h) => {
      const img = c.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const x = i / w * PI * 2, y = j / h * PI * 2;
        const a = Math.sin(5 * x + 7 * y + Math.sin(2 * x - 3 * y) * 1.65);
        const b = Math.sin(-3 * x + 11 * y + Math.cos(x + 5 * y) * 1.33);
        const c = Math.sin(13 * x - 19 * y), alt = Math.sin(x + y) * 7 + Math.sin(3 * x - 2 * y) * 5;
        const parilti = Math.max(0, 0.59 * a + 0.35 * b + 0.06 * c) ** 5 * 88;
        const n = (j * w + i) * 4;
        img.data[n] = 54 + alt + parilti;
        img.data[n + 1] = 123 + alt + parilti;
        img.data[n + 2] = 146 + alt * 0.7 + parilti;
        img.data[n + 3] = 255;
      }
      c.putImageData(img, 0, 0);
    });
    const doku = dalgaDoku.clone();
    doku.repeat.set(tx, ty); doku.needsUpdate = true;
    return doku;
  }

  // ufuk: su yüzeyine yansıyan gök rengi [dik bakış, yatay bakış] (karanlık sahnede koyu verilir)
  function suMalzeme(doku, { ufuk = [[0.04, 0.23, 0.32], [0.27, 0.50, 0.64]], ...ayar } = {}, maske) {
    const v3 = r => "vec3(" + r.map(x => x.toFixed(3)).join(",") + ")";
    const m = new THREE.MeshStandardMaterial({
      map: doku, bumpMap: doku, bumpScale: 0.085, roughness: 0.27, metalness: 0.08, envMapIntensity: 0.65, ...ayar
    });
    m.onBeforeCompile = shader => {
      maske?.(shader);
      shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
        float yansima = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
        vec3 suUfku = mix(${v3(ufuk[0])}, ${v3(ufuk[1])}, yansima);
        outgoingLight = mix(outgoingLight, suUfku, yansima * 0.67);
        #include <opaque_fragment>
      `);
    };
    m.customProgramCacheKey = () => maske ? "su-tekne" : "su";
    return m;
  }

  function surIsle(l, x, z, en, yuk, tas, kenar) {
    const parca = en / Math.ceil(en / (yuk * 0.54));
    const kat = yuk / 5;
    for (let j = 0; j < 5; j++) {
      const offset = j % 2 ? parca / 2 : 0;
      for (let dx = -en / 2 - offset; dx < en / 2 - 0.01; dx += parca) {
        const bas = Math.max(-en / 2, dx), son = Math.min(en / 2, dx + parca);
        const renk = new THREE.Color(tas).lerp(new THREE.Color(kenar), (Math.sin(dx * 9 + j * 2) + 1) * 0.22);
        kutu(l, renk.getHex(), x + (bas + son) / 2, (j + 0.5) * kat, z, son - bas - 0.023, kat * 0.91, 0.07);
      }
    }
    for (const y of [kat * 0.64, yuk]) kutu(l, kenar, x, y, z + 0.033, en + 0.06, kat * 0.19, 0.11);
  }

  function kuleIsle(l, x, z, r, yuk, tas, kenar) {
    for (const y of [0.15, yuk * 0.46, yuk * 0.84, yuk * 0.99]) {
      silL(l, kenar, x, y, z, r * 1.045, 0.075 + r * 0.06, 0, 0, 24);
    }
    for (const yon of [-0.82, 0, 0.82]) {
      const dx = Math.sin(yon) * r, dz = Math.cos(yon) * r;
      const en = r * 0.32, y = yuk * 0.66;
      l.push(p(yKutu(en + 0.15, r * 0.78, 0.13, 0.08), kenar, x + dx, y, z + dz, 0, yon, 0));
      l.push(p(yKutu(en, r * 0.59, 0.08, 0.07), 0x24293a, x + dx * 1.044, y, z + dz * 1.044, 0, yon, 0));
      kutu(l, tas, x + dx * 1.085, y - r * 0.35, z + dz * 1.085, en + 0.19, 0.065, 0.16, yon);
    }
  }

  const gezegenler = new Map();
  function gezegen(tur, r) {
    if (!gezegenler.has(tur)) {
      const dunya = tur === "dunya";
      const doku = O.dokuYap(512, 256, (c, w, h) => {
        const zemin = c.createLinearGradient(0, 0, 0, h);
        for (const [i, renk] of (dunya
          ? ["#bbcdd7", "#254e78", "#315a81", "#386486", "#dbe3e4"]
          : ["#a1a4a7", "#aa8265", "#c8aa82", "#805f54", "#b39d80"]).entries()) zemin.addColorStop(i / 4, renk);
        c.fillStyle = zemin; c.fillRect(0, 0, w, h);
        let tohum = dunya ? 6401 : 903;
        const rast = () => (tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0) / 4294967296;
        if (dunya) for (const [x, y, sx, sy] of [[90, 103, 63, 47], [143, 157, 26, 53], [290, 97, 86, 36], [279, 143, 37, 42], [415, 167, 35, 22]]) {
          for (let j = 0; j < 240; j++) {
            const a = rast() * PI * 2, r = Math.sqrt(rast());
            c.fillStyle = ["#697f55", "#8b9261", "#a9a479", "#536d55"][j % 4];
            c.beginPath(); c.ellipse(x + Math.cos(a) * sx * r, y + Math.sin(a) * sy * r, 2 + rast() * 7, 2 + rast() * 6, a, 0, 2 * PI); c.fill();
          }
        }
        for (let i = 0; i < 4300; i++) {
          const x = rast() * w, y = rast() * h;
          c.fillStyle = dunya ? "rgba(215,230,233,.14)" : i % 3 ? "rgba(225,202,167,.22)" : "rgba(102,66,56,.25)";
          c.fillRect(x, y, 2 + rast() * (dunya ? 21 : 74), 0.5 + rast() * 3);
        }
      });
      gezegenler.set(tur, new THREE.MeshStandardMaterial({ map: doku, emissiveMap: doku, emissive: 0x303030, roughness: 1, envMapIntensity: 0, fog: false }));
    }
    return new THREE.Mesh(new THREE.SphereGeometry(r, 40, 26), gezegenler.get(tur));
  }

  // KAYAN KENAR ŞERİDİ (v5.169): oyuncunun z≈0'da durup dünyanın ona doğru aktığı oyunlarda (Dinozordan Kaç, Kayak)
  // yandaki ağaç / ev / dağ dekoru da dünyayla birlikte akmalı; yoksa oyuncuyla birlikte kayıyor gibi görünür.
  // uret(l) dekoru boy uzunluğunda bir parçaya koyar; 3 kopya arka arkaya dizilir, akış boy kadar ilerleyince sarar.
  // Ana döngü dünya adımını seritKaydir(adim) ile verir; görünmeyen (gizli grup içindeki) şeritler kaymaz.
  const seritler = [];
  function kayanSerit(uret, boy, malzeme = dogal, parcaBoyu=0) {
    const l=[];uret(l);
    const kutular=new Map();
    if(parcaBoyu>0){
      for(const q of l){
        const bolum=Math.floor(q.z/parcaBoyu);
        if(!kutular.has(bolum))kutular.set(bolum,[]);
        kutular.get(bolum).push(q);
      }
    }else kutular.set(0,l);
    const geolar=[...kutular.values()].map(k=>birlestir(k)),g=new THREE.Group();
    const kop=[0,1,2].map(()=>{
      const parca=new THREE.Group();
      for(const geo of geolar){
        const m=new THREE.Mesh(geo,malzeme);m.receiveShadow=true;parca.add(m);
      }
      g.add(parca); return parca;
    });
    const s = { g, ofs: 0, yerlestir() { kop.forEach((m, i) => { m.position.z = s.ofs - i * boy; }); },
      kaydir(adim) { s.ofs = ((s.ofs + adim) % boy + boy) % boy; s.yerlestir(); }, sifirla() { s.ofs = 0; s.yerlestir(); } };
    s.yerlestir(); seritler.push(s); return s;
  }
  const gorunur = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  function seritKaydir(adim) { for (const s of seritler) if (gorunur(s.g)) s.kaydir(adim); }

  let kosuUfku;
  function kosuUfukGoster(etkin) {
    if (!etkin) { if (kosuUfku) kosuUfku.g.visible = false; return; }
    if (!kosuUfku) {
      const BOY = 14 * 7.3;
      kosuUfku = kayanSerit(l => {
        for (const yan of [-1, 1]) {
          for (let i = 0; i < 14; i++) {
            const x = yan * (16.5 + i % 3 * 3.8), z = 9 - i * 7.3;
            if (i % 2) yaprakAgacParca(l, x, z, 0.83 + i % 4 * 0.14);
            else camAgacParca(l, x, z, 1 + i % 3 * 0.23);
            kayaL(l, x - yan * 2.7, z + 1.8, 0.7 + i % 3 * 0.23);
            caliL(l, x - yan * 4, z - 1.9, 0.72);
            if(i<10){
              const xK=yan*(7.35+i%3*.86);
              O.N.kayaL(l,xK,-.29,z+.46,1.38+i%3*.48,.72+i%4*.39,1.51,0x645e55,true,i*.59);
              cayirL(l,xK-yan*.78,z-1.2,.83+i%4*.12);
              if(i%3===1)boruL(l,0x534535,xK-yan*.81,.17,z-1.6,xK+yan*1.18,.36,z+.95,.179);
            }
          }
          for (let i = 0; i < 7; i++) {      // arka orman kuşağı: sık iğne yapraklılar + kayalık çıkıntılar (yeşil kubbe tepe yok)
            const x = yan * (27 + i % 3 * 6), z = 8 - i * BOY / 7;
            for (let j = 0; j < 3; j++) uzakCamL(l, x + yan * (j % 2) * 3.5 + Math.sin(j * 2.3 + i) * 2.5, z - j * 2.9, 1.45 + (i + j) % 3 * 0.32, i+j+.7);
            O.N.kayaL(l, x - yan * 3, 0, z - 4, 3.2 + i % 2, 2.2 + i % 3 * 0.6, 3.6, 0x6f6a61);
            O.N.kayaL(l, x - yan * 1.2, 0, z - 6.2, 1.6, 1.1, 1.8, 0x7c766c, false);
          }
        }
      }, BOY, dogal, 20);
      O.sahne.add(kosuUfku.g);
    }
    kosuUfku.sifirla(); kosuUfku.g.visible = true;
  }

  let oda;
  // Yetişkin loft stüdyo: tuğla duvar, çelik çerçeveli fabrika penceresi, kiriş, sarkan lambalar, spor köşesi.
  function odaGoster(id) {
    const etkin = id !== "ip2" && ["boks", "dans", "davul", "duvar", "ip", "kirma"].includes(id.replace(/2$/, ""));
    if (!etkin) { if (oda) oda.visible = false; return; }
    if (!oda) {
      oda = new THREE.Group();
      O.sahne.add(oda);
      const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
      const tugla = O.dokuYap(512, 512, (c, w, h) => {
        c.fillStyle = "#8f8a82"; c.fillRect(0, 0, w, h);                       // harç
        const sat = 16, en = w / 4, boy = h / sat;
        for (let j = 0; j < sat; j++) for (let i = -1; i < 5; i++) {
          const x = i * en + (j % 2) * en / 2, k = rnd(i * 31 + j * 7), t = rnd(i * 13 + j * 17 + 5);
          const r = 128 + k * 46 - t * 30, g = 62 + k * 24 - t * 14, b = 46 + k * 16 - t * 8;
          c.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
          c.fillRect(x + 2, j * boy + 2, en - 4, boy - 4);
          for (let n = 0; n < 26; n++) {                                         // pişmiş tuğla pürüzü
            const a = rnd(n + i * 7 + j * 3);
            c.fillStyle = a > 0.5 ? "rgba(40,20,14,0.18)" : "rgba(220,190,160,0.12)";
            c.fillRect(x + 2 + rnd(n * 3 + j) * (en - 6), j * boy + 2 + rnd(n * 5 + i) * (boy - 6), 2 + a * 4, 1 + a * 2);
          }
        }
        const gr = c.createLinearGradient(0, 0, 0, h);                           // yaşlanma: üst koyu, alt tozlu
        gr.addColorStop(0, "rgba(20,14,10,0.22)"); gr.addColorStop(1, "rgba(200,190,175,0.10)");
        c.fillStyle = gr; c.fillRect(0, 0, w, h);
      }, 6, 2.6);
      const duvarM = new THREE.MeshStandardMaterial({ map: tugla, bumpMap: tugla, bumpScale: 0.6, roughness: 0.93, envMapIntensity: 0.18, fog: false });
      const arka = new THREE.Mesh(new THREE.PlaneGeometry(68, 29), duvarM);
      arka.position.set(0, 14.5, -24); arka.receiveShadow = true; oda.add(arka);
      for (const yan of [-1, 1]) {
        const duvar = new THREE.Mesh(arka.geometry, duvarM);
        duvar.position.set(yan * 31.5, 14.5, 7); duvar.rotation.y = -yan * PI / 2; duvar.receiveShadow = true; oda.add(duvar);
      }
      // Pencerenin ardındaki şehir: akşamüstü gökyüzü + bina silüetleri (kendi ışığıyla).
      const sehir = O.dokuYap(1024, 512, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#5f7e9c"); g.addColorStop(0.55, "#b9c3c6"); g.addColorStop(1, "#d9c6a5");
        c.fillStyle = g; c.fillRect(0, 0, w, h);
        for (let kat = 0; kat < 2; kat++) for (let x = 0; x < w;) {
          const bw = 40 + rnd(x + kat * 99) * 90, bh = (kat ? 140 : 220) + rnd(x * 3 + kat) * (kat ? 160 : 200);
          c.fillStyle = kat ? "#3b444c" : "#7d8890";
          c.fillRect(x, h - bh, bw, bh);
          if (kat) for (let y = h - bh + 10; y < h - 8; y += 14) for (let wx = x + 6; wx < x + bw - 8; wx += 11) {
            if (rnd(wx * 7 + y) > 0.62) { c.fillStyle = "rgba(255,214,150,0.75)"; c.fillRect(wx, y, 5, 7); }
          }
          x += bw + 4;
        }
      });
      const cam = new THREE.Mesh(new THREE.PlaneGeometry(24, 13), new THREE.MeshBasicMaterial({ map: sehir, fog: false, toneMapped: false, color: 0xc8c8c8 }));
      cam.position.set(0, 13.6, -23.9); oda.add(cam);

      const l = [], metal = [], deri = [], par = [];
      const yuvarlak = (liste, renk, x, y, z, w, h, d, r = 0.08, ry = 0, rx = 0, rz = 0) => liste.push(p(yKutu(w, h, d, r), renk, x, y, z, rx, ry, rz));
      const SIYAH = 0x1d1f22, CELIK = 0x6e737a, BETON = 0x7a7772, AHSAP = 0x6f4b2e;

      // Alt beton süpürgelik ve köşe çelik profiller.
      kutu(l, BETON, 0, 0.55, -23.8, 63, 1.1, 0.3);
      for (const yan of [-1, 1]) kutu(l, BETON, yan * 31.3, 0.55, 3, 0.3, 1.1, 54);
      for (const yan of [-1, 1]) yuvarlak(metal, SIYAH, yan * 31.1, 14.5, -23.6, 0.6, 29, 0.6, 0.03);

      // Fabrika penceresi: 4x3 bölmeli siyah çelik kasa, beton denizlik, altında döküm radyatör.
      const pw = 24, ph = 13, py = 13.6;
      for (let i = 0; i <= 4; i++) kutu(metal, SIYAH, -pw / 2 + i * pw / 4, py, -23.75, i % 4 ? 0.16 : 0.42, ph + 0.3, 0.3);
      for (let j = 0; j <= 3; j++) kutu(metal, SIYAH, 0, py - ph / 2 + j * ph / 3, -23.75, pw + 0.4, j % 3 ? 0.16 : 0.42, 0.3);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) for (const s of [-1, 1]) {
        kutu(metal, SIYAH, -pw / 2 + (i + 0.5) * pw / 4 + s * pw / 16, py - ph / 2 + (j + 0.5) * ph / 3, -23.74, 0.06, ph / 3 - 0.2, 0.2);
      }
      kutu(l, 0x8b877f, 0, py - ph / 2 - 0.35, -23.4, pw + 1.4, 0.32, 1.0);
      for (let i = 0; i < 14; i++) yuvarlak(metal, 0x4c4f52, -4.3 + i * 0.66, 3.6, -23.3, 0.42, 3.0, 0.5, 0.18);
      kutu(metal, 0x4c4f52, 0, 2.05, -23.3, 9.2, 0.18, 0.5); kutu(metal, 0x4c4f52, 0, 5.15, -23.3, 9.2, 0.18, 0.5);

      // Tavan: çelik I kirişler + sarkan endüstriyel lambalar (siyah kubbe, sıcak ampul).
      for (const z of [-18, -6, 6]) {
        kutu(metal, 0x3a3d41, 0, 27.6, z, 63, 0.18, 0.9);
        kutu(metal, 0x3a3d41, 0, 26.9, z, 63, 0.18, 0.9);
        kutu(metal, 0x3a3d41, 0, 27.25, z, 63, 0.7, 0.12);
      }
      for (const [x, z] of [[-14, -14], [0, -15], [14, -14]]) {
        boruL(metal, SIYAH, x, 26.8, z, x, 17.4, z, 0.04);
        silL(metal, SIYAH, x, 17.3, z, 0.22, 0.5);
        l.push(p(new THREE.CylinderGeometry(0.35, 1.5, 1.2, 28, 1, true), 0x26282b, x, 16.5, z));
        kureL(par, 0xffd9a0, x, 15.95, z, 0.36, 0.36, 0.36, 16);
      }

      // Sağ: tavana zincirle asılı deri kum torbası (koyu bordo deri, dikiş kuşakları).
      const kbX = 14, kbZ = -9.5;
      boruL(metal, CELIK, kbX, 26.8, kbZ, kbX, 9.6, kbZ, 0.05);
      for (let i = 0; i < 4; i++) { const a = i * PI / 2; boruL(metal, CELIK, kbX, 9.6, kbZ, kbX + Math.cos(a) * 0.82, 8.3, kbZ + Math.sin(a) * 0.82, 0.03); }
      deri.push(p(new THREE.CylinderGeometry(0.95, 0.95, 5.4, 32), 0x4b1d1f, kbX, 5.55, kbZ));
      kureL(deri, 0x4b1d1f, kbX, 2.85, kbZ, 0.95, 0.32, 0.95, 24);
      kureL(deri, 0x3b1617, kbX, 8.25, kbZ, 0.97, 0.2, 0.97, 24);
      for (const y of [3.4, 7.6]) deri.push(p(new THREE.CylinderGeometry(0.97, 0.97, 0.12, 32), 0x2c1011, kbX, y, kbZ));
      // Duvar dibinde kauçuk mat, ayna, havlu askısı.
      yuvarlak(l, 0x26282a, 14, 0.05, -14, 12, 0.1, 9, 0.02);
      kutu(metal, 0x1a1b1d, 15, 7.5, -23.65, 9.4, 8.4, 0.12);
      kutu(l, 0x9aa7ad, 15, 7.5, -23.55, 9.0, 8.0, 0.05);
      // Sağ köşe: deri koltuk + beton saksıda büyük bitki.
      const kX = 23, kZ = -18;
      yuvarlak(deri, 0x5a3825, kX, 1.25, kZ, 4.2, 1.1, 3.4, 0.3);
      yuvarlak(deri, 0x5a3825, kX, 3.0, kZ - 1.5, 4.2, 3.0, 0.8, 0.35);
      for (const s of [-1, 1]) yuvarlak(deri, 0x4d2f1f, kX + s * 1.95, 2.1, kZ, 0.7, 1.8, 3.4, 0.3);
      yuvarlak(deri, 0x67412b, kX, 1.95, kZ + 0.25, 2.9, 0.45, 2.6, 0.18);
      for (const s of [-1, 1]) for (const u of [-1, 1]) silL(metal, SIYAH, kX + s * 1.8, 0.35, kZ + u * 1.4, 0.07, 0.7);
      silL(l, BETON, 27.5, 1.3, -21.5, 1.1, 2.6, 0, 0, 20);
      kureL(l, 0x3d3226, 27.5, 2.55, -21.5, 1.0, 0.12, 1.0, 16);
      O.N.egreltiL(l, 27.5, -21.5, 1.7, 0x3d5a2c, 2.6);

      // Sol: dambıl sehpası (çelik iskelet, eğik iki raf, çift altıgen dambıllar).
      const rX = -15, rZ = -20.5;
      for (const s of [-1, 1]) for (const u of [-1, 1]) yuvarlak(metal, SIYAH, rX + s * 4.4, 1.6, rZ + u * 0.9, 0.22, 3.2, 0.22, 0.03);
      for (const [y, z] of [[1.25, 0.25], [2.55, -0.25]]) {
        yuvarlak(metal, SIYAH, rX, y, rZ + z, 9.0, 0.12, 1.1, 0.02, 0, -0.22);
        for (let i = 0; i < 6; i++) {
          const x = rX - 3.6 + i * 1.44, b = 0.24 + i * 0.03;
          l.push(p(sil(6), 0x232527, x - 0.33, y + b + 0.08, rZ + z, 0, 0, PI / 2, b, 0.22, b));
          l.push(p(sil(6), 0x232527, x + 0.33, y + b + 0.08, rZ + z, 0, 0, PI / 2, b, 0.22, b));
          metal.push(p(sil(12), 0xa9adb1, x, y + b + 0.08, rZ + z, 0, 0, PI / 2, 0.07, 0.48, 0.07));
        }
      }
      // Kettlebell sırası.
      for (let i = 0; i < 4; i++) {
        const x = -21.5 + i * 1.5, z = -16.5, s = 0.42 + i * 0.07;
        kureL(metal, 0x1c1d1f, x, s * 0.95, z, s, s * 0.95, s, 18);
        l.push(p(simit(s * 0.62, s * 0.11, PI * 1.25, 18), 0x1c1d1f, x, s * 1.85, z, 0, 0, -PI * 0.125));
      }
      // Düz ağırlık sehpası: siyah deri minder, çelik ayak.
      const bX = -10.5, bZ = -13;
      yuvarlak(deri, 0x1e1e20, bX, 1.75, bZ, 1.2, 0.35, 4.6, 0.14);
      for (const u of [-1, 1]) { yuvarlak(metal, CELIK, bX, 0.85, bZ + u * 1.7, 0.18, 1.5, 0.18, 0.02); yuvarlak(metal, CELIK, bX, 0.1, bZ + u * 1.7, 1.5, 0.12, 0.3, 0.03); }
      // Sol duvar: ahşap raf, kitaplar, havlular.
      yuvarlak(l, AHSAP, -13, 9.2, -23.4, 8, 0.22, 1.1, 0.03);
      for (const s of [-1, 1]) kutu(metal, SIYAH, -13 + s * 3.2, 8.85, -23.4, 0.12, 0.6, 1.0);
      for (let i = 0; i < 9; i++) {
        const h = 1.1 + rnd(i) * 0.5;
        kutu(l, [0x2c3e50, 0x6b2b26, 0x3e4a3a, 0x8b7355, 0x222326][i % 5], -16.2 + i * 0.34, 9.31 + h / 2, -23.4, 0.3, h, 0.8);
      }
      for (let i = 0; i < 3; i++) yuvarlak(l, [0xd9d4ca, 0x4f5a63, 0xb3a58f][i], -10.7 + i * 0.9, 9.6, -23.3, 0.82, 0.55, 0.85, 0.2);
      // Saat (yuvarlak, çelik çerçeve).
      metal.push(p(sil(32), 0x2a2b2d, -24, 15, -23.7, PI / 2, 0, 0, 1.4, 0.18, 1.4));
      l.push(p(sil(32), 0xe6e2d8, -24, 15, -23.6, PI / 2, 0, 0, 1.25, 0.04, 1.25));
      kutu(l, 0x111111, -24, 15.4, -23.55, 0.06, 0.8, 0.03); kutu(l, 0x111111, -23.75, 15, -23.55, 0.55, 0.06, 0.03);

      const ag = (liste, m) => { const a = new THREE.Mesh(birlestir(liste), m); a.castShadow = a.receiveShadow = true; oda.add(a); };
      ag(l, dogal);
      ag(metal, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.85, envMapIntensity: 0.9 }));
      ag(deri, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, envMapIntensity: 0.45 }));
      oda.add(new THREE.Mesh(birlestir(par), mParlak));
    }
    oda.visible = true;
  }

  let kusGovde, kusKanat;
  function kusYap(renk = 0xbab9ad, acik = 0xe4dfc8) {
    const g = new THREE.Group();
    // Aynı iskelet ve tüy profili, farklı doğal renkler.
    kusGovde ||= new Map(); kusKanat ||= new Map();
    const anahtar = renk + ":" + acik;
    if (!kusGovde.has(anahtar)) {
      const l = [], k = [];
      l.push(
        p(kure(18), renk, 0, 0, 0, -0.04, 0, 0, 0.31, 0.29, 0.68),
        p(kure(16), acik, 0, -0.07, 0.25, -0.22, 0, 0, 0.29, 0.245, 0.51),
        p(kure(16), renk, 0, 0.18, 0.54, 0, 0, 0, 0.221, 0.217, 0.29),
        p(koni(12), 0xdc9b35, 0, 0.125, 0.91, PI / 2, 0, 0, 0.075, 0.29, 0.072)
      );
      for (const s of [-1, 1]) {
        l.push(p(kure(10), 0xc59147, s * 0.191, 0.227, 0.649, 0, 0, 0, 0.047));
        l.push(p(kure(8), 0x1b2024, s * 0.215, 0.227, 0.656, 0, 0, 0, 0.032));
      }
      for (let i = -3; i <= 3; i++) l.push(p(kure(10), i % 2 ? 0x515258 : renk, i * 0.065, 0.028, -0.65, -0.16, i * 0.15, 0, 0.065, 0.038, 0.43));
      k.push(p(kure(16), renk, 0.41, 0, -0.015, 0, 0.26, 0, 0.62, 0.095, 0.31));
      for (let i = 0; i < 9; i++) k.push(
        p(kure(10), i > 5 ? (i % 2 ? 0x4f5256 : 0x616366) : acik, 0.3 + i * 0.106, -0.022, -0.19 - i * 0.023, 0, -0.52 - i * 0.09, 0.014, 0.085, 0.041, 0.34 + i * 0.021)
      );
      kusGovde.set(anahtar, birlestir(l)); kusKanat.set(anahtar, birlestir(k));
    }
    g.add(new THREE.Mesh(kusGovde.get(anahtar), dogal));
    const kanatlar = [];
    for (const s of [-1, 1]) {
      const k = new THREE.Group(), m = new THREE.Mesh(kusKanat.get(anahtar), dogal);
      k.position.x = s * 0.194; m.scale.x = s; k.add(m); g.add(k); kanatlar.push(k);
    }
    g.userData.solK = kanatlar[0]; g.userData.sagK = kanatlar[1];
    return g;
  }
  function kusCirp(g, faz) {
    const aci = 0.2 + Math.sin(faz) * 0.66;
    g.userData.solK.rotation.z = -aci; g.userData.sagK.rotation.z = aci;
  }

  // Tek taşıyıcı yapı ve her oyun için ayrı sektör/peron seti. Aktif sahnede 3–4 çizim.
  let salon, salonDetay;
  function salonGoster(id) {
    const oyun = id.replace(/2$/, "");
    if (!["bowling","pence","hafiza","hokey"].includes(oyun)) {
      if (salon) salon.visible=false;
      return;
    }
    if (!salon) {
      salon=new THREE.Group();
      const duvar=[],teknik=[],isik=[];
      for(let yon=0;yon<4;yon++){
        const a=yon*PI/2,cs=Math.cos(a),sn=Math.sin(a);
        const parca=(l,r,x,y,z,w,h,d)=>kutu(l,r,x*cs+z*sn,y,-x*sn+z*cs,w,h,d,a);
        parca(duvar,0x686f72,0,8,-29,58,16,.7);
        parca(teknik,0x373d3e,0,.61,-28.49,58,1.2,.19);
        parca(teknik,0x393f41,0,4.17,-28.45,58,.16,.17);
        parca(teknik,0x535956,0,11.9,-28.40,58,.24,.33);
        for(let x=-24;x<=24;x+=6){
          parca(teknik,0x444b4d,x,7,-28.38,.44,14,.58);
          const varyant=(yon+Math.round(x/6)+12)%3;
          if(varyant===0) {
            // Servis kanalı ve taraklı hava menfezi.
            parca(teknik,0x343b3b,x+2.10,9.1,-28.52,3.3,2.40,.12);
            for(let j=0;j<8;j++)parca(teknik,0x535b5d,x+2.1,8.16+j*.27,-28.40,3.19,.068,.08);
          } else {
            // Beton duvarda doğal birleşme çizgisi ve üstü gölgeli koridor girişi.
            parca(teknik,0x4e5554,x+2.0,8.7,-28.57,3.6,3.15,.09);
            parca(teknik,0x353f43,x+2.1,2.1,-28.42,2.16,3.94,.12);
            parca(isik,0xa5b1ac,x+2.1,4.03,-28.33,1.47,.045,.045);
          }
        }
      }
      const duvarMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94,envMapIntensity:.17});
      kaplama.uygula(duvarMat,"tas","mimari");
      salon.add(new THREE.Mesh(birlestir(duvar),duvarMat));
      for(const z of [-24,-12,0,12,24]){
        kutu(teknik,0x464f50,0,13,z,57,.42,.36);
        for(const x of [-20,-10,0,10,20]){
          kutu(teknik,0x303b3d,x,12.65,z,3.6,.22,.7);
          kutu(isik,0xcdd9d3,x,12.52,z,3.42,.052,.46);
        }
      }
      const sac=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.40,envMapIntensity:.31});
      salon.add(new THREE.Mesh(birlestir(teknik),sac),new THREE.Mesh(birlestir(isik),mParlak));
      salonDetay=new Map();O.sahne.add(salon);
    }
    if(!salonDetay.has(oyun)){
      const l=[];
      for(const taraf of [-1,1])for(let i=0;i<7;i++){
        const z=-20+i*6.5;
        if(oyun==="hokey"){
          for(let s=0;s<4;s++){
            const x=taraf*(20+s*1.7),y=.36+s*.55;
            kutu(l,0x575f63,x,y/2,z,1.72,y,6.46);
            for(let j=0;j<6;j++){
              const zz=z+j-2.5,r=[0x3b505b,0x495d66,0x465057][(i+s+taraf+4)%3];
              kutu(l,r,x+taraf*.25,y+.14,zz,.67,.13,.84);
              kutu(l,r,x+taraf*.52,y+.40,zz,.105,.52,.78);
              kutu(l,0x333b3e,x+.13*taraf,y+.27,zz+.43,.55,.080,.055);
            }
          }
          if(i%3===0)boruL(l,0x717977,taraf*20,.05,z-2.6,taraf*25,3.35,z-2.6,.06);
        } else {
          const x=taraf*24;
          if(oyun==="bowling"){
            kutu(l,0x6b6157,x,.75,z,2.56,.22,3.95);
            kutu(l,0x544e49,x+taraf,1.04,z,.16,.74,3.95);
            for(const dz of [-1.62,1.62])kutu(l,0x414c50,x,.36,z+dz,.70,.72,.17);
          } else if(oyun==="pence"){
            kutu(l,0x42494a,x,1.08,z,1.58,2.16,3.66);
            for(const zz of [-1.18,0,1.18]){
              kutu(l,0x636865,x-taraf*.80,1.12,z+zz,.08,1.94,1.11);
              kutu(l,0x2d393d,x-taraf*.856,1.18,z+zz,.06,.08,.38);
            }
          } else {
            kutu(l,0x575b53,x,.76,z,1.93,.15,3.98);
            for(const dz of [-1.58,1.58])kutu(l,0x343c3e,x,.37,z+dz,1.55,.72,.14);
            kutu(l,0x5e6259,x+taraf*.34,1.06,z,.94,.39,2.44);
          }
        }
      }
      const m=new THREE.Mesh(birlestir(l),dogal);salon.add(m);salonDetay.set(oyun,m);
    }
    salon.visible=true;
    for(const [ad,m] of salonDetay)m.visible=ad===oyun;
  }

  // 5) ORTAK TEMALI UFUK & ARKA PLAN DEKORU (her açık hava / deniz / şehir / salon / uzay yeni oyununa tek satırda zengin çevre!)
  function ufukDekor(grup, yari = 38, tema = "park") {
    const l = [], parlak = [];
    if (tema === "park" || tema === "sehir") {
      // Uzak ortak ağaç kuşağı + sevimli evler (veya şehir binaları)
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * PI * 2 + 0.1, r = yari + 8 + (i % 3) * 5, x = Math.sin(a) * r, z = Math.cos(a) * r;
        if (tema === "sehir" && i % 2 === 0) {
          const bh = 6 + (i % 4) * 3.5, bw = 4 + (i % 2) * 1.5;
          binaL(l, x, z, bw, bh, bw, [0x8a8f94, 0xb7ad9c, 0x6f6a64, 0x9c8f80][i % 4], a);
        } else if (i % 3 === 0) {
          evL(l, x, z, 3.6, 2.8, 3.2, [0xd8d0c2, 0xbfae98, 0xa39a8c][i % 3], [0x6b3a2e, 0x4a4f55, 0x7a4b35][i % 3], a);
        } else {
          agacL(l, x, z, 1.15 + (i % 3) * 0.25);
          if (i % 2) uzakCamL(l, x * 1.11, z * 1.11, 1.85 + i % 3 * 0.16, i*.58);
        }
      }
      for (let i = 0; i < 12; i++) {
        const a = i * PI / 6 + 0.13, rr = yari + 8 + i % 3 * 3.8, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
        caliL(l, x, z, 0.82);
        kayaL(l, x + 2.8, z + 2.4, 0.62 + i % 3 * 0.24);
        if (i % 3 === 0) { bankL(l, x - 2.5, z + 1.7, -a); lambaL(l, x - 4.1, z - 1.2, 3.6); }
      }
    } else if (tema === "deniz") {
      // Uzak alçak kayalık sırtları, güneşten solmuş deniz feneri. Keskin ada silindirleri yok.
      for (let i=0;i<9;i++){
        const a=i/9*PI*2+.31, r=yari+29+(i%2)*13, x=Math.sin(a)*r, z=Math.cos(a)*r;
        const [red,ash]=[0x857b69,0x686e62];
        for(let k=0;k<4;k++){
          const t=k-1.5, w=4.1+(i+k)%3*1.5, sx=Math.cos(a)*t*4.6, sz=-Math.sin(a)*t*4.6;
          O.N.kayaL(l,x+sx,-1.64+k%2*.2,z+sz,w,1.75+(i*k%5)*.39,w*.68,k%2?red:ash,false,a+k*.54);
        }
        if(i%3===1) {
          camAgacParca(l,x-2.1,z+.2,1.5);camAgacParca(l,x+1.1,z+1.4,1.25);
        }
        if(i===0){
          l.push(p(new THREE.CylinderGeometry(.68,1.18,6.2,22),0xb6ad93,x-1.5,3.2,z));
          silL(l,0x696b60,x-1.5,.56,z,1.4,.8,0,0,20);
          silL(l,0x323c41,x-1.5,6.51,z,.9,.17,0,0,24);
          silL(l,0x48575a,x-1.5,6.88,z,.69,.61,0,0,22);
          for(let n=0;n<8;n++){
            const f=n*PI/4;
            silL(l,0x252b2d,x-1.5+Math.cos(f)*.69,6.88,z+Math.sin(f)*.69,.022,.68,0,0,7);
          }
          l.push(p(new THREE.ConeGeometry(.98,.57,24),0x6e4e3f,x-1.5,7.45,z));
          parlak.push(p(kure(12),0xd5bb87,x-1.5,6.88,z,0,0,0,.34));
        }
      }
    } else if (tema === "uzay") {
      // Tek uzak atmosferli gezegen ve ince halka; yıldızlar gök dokusundan gelir.
      const ufuk=gezegen("gaz",26);ufuk.position.set(-141,43,-237);ufuk.rotation.z=-.30;grup.add(ufuk);
      const r=new THREE.RingGeometry(34,46,96),y=r.attributes.position;
      const c=new Float32Array(y.count*3), t=new THREE.Color();
      for(let j=0;j<y.count;j++){
        const a=Math.hypot(y.getX(j),y.getY(j));
        t.set(0x847d70).multiplyScalar(.55+.2*Math.sin(a*7.6)+.16*Math.sin(a*13.7)).toArray(c,j*3);
      }
      r.setAttribute("color",new THREE.BufferAttribute(c,3));
      const halka=new THREE.Mesh(r,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false,transparent:true,opacity:.68,depthWrite:false}));
      halka.position.copy(ufuk.position);halka.rotation.set(-1.16,.12,.55);grup.add(halka);
    }
    if (l.length) { const m = new THREE.Mesh(birlestir(l), dogal); m.receiveShadow = true; grup.add(m); }
    if (parlak.length) grup.add(new THREE.Mesh(birlestir(parlak), mParlak));
  }

  function baligiYap(renk) {
    const ag=(liste,_,mat)=>new THREE.Mesh(birlestir(liste),mat);
    const go = new THREE.Group(), l = [], kuyruk = new THREE.Group(), k = [], doga = dogal;
    kureL(l, renk, 0, 0, 0.01, 0.193, 0.22, 0.57, 18);
    kureL(l, 0xc6cbc3, 0, -0.11, 0.11, 0.175, 0.13, 0.46, 16);
    l.push(p(koni(4), 0x677a7c, 0, 0.24, -0.12, -0.36, 0, 0, 0.052, 0.33, 0.27));
    for (const dir of [-1, 1]) {
      kureL(l, 0xe6d095, dir * 0.14, 0.062, 0.369, 0.045, 0.064, 0.07, 12);
      kureL(l, 0x222833, dir * 0.174, 0.069, 0.382, 0.027, 0.037, 0.041, 10);
      for (let j = 0; j < 7; j++) {
        const z = 0.24 - j * 0.102, x = Math.sqrt(1 - (z / 0.60) ** 2) * 0.184 * dir;
        kureL(l, j % 2 ? 0xa7a274 : 0xd8c798, x, 0.045, z, 0.014, 0.031, 0.051, 8);
      }
      l.push(p(kure(10), renk, dir * 0.18, -0.079, -0.023, 0.11, dir * 0.71, dir * 0.42, 0.16, 0.032, 0.19));
    }
    k.push(p(kure(10), renk, 0, 0.016, -0.132, 0, 0, 0, 0.065, 0.13, 0.22));
    for (const dir of [-1, 1]) k.push(p(kure(12), 0x7e9893, 0, dir * 0.12, -0.24, dir * 0.75, 0, 0, 0.036, 0.095, 0.25));
    kuyruk.position.z = -0.47; kuyruk.add(ag(k, false, doga)); go.add(ag(l, false, doga), kuyruk);
    go.userData.kuyruk = kuyruk;
    return go;
  }

  return { baligiYap, yolcuYap, yildizL, kaportaAg, arkaDonanim, boruL, tekerTak, tekerDondur, kosuUfukGoster, kayanSerit, seritKaydir, suMalzeme, surIsle, kuleIsle, odaGoster, kusYap, kusCirp, arabaYap, arabaGeo, trafikAraba, bankL, kasaL, varilL, cayirL, kaplama, binaL, BOX, kutu, silL, kureL, koniL, suDoku, gezegen, salonGoster, dogal, yuzey, tasGeo, kayaGeo, yaprakAgacParca, camAgacParca, uzakCamL, palmiyeParca, yaprakAgacGeo, camAgacGeo, palmiyeGeo, agacL, caliL, kayaL, bulutL, evL, lambaL, teker, konL, citYap, ufukDekor, bahceliEvGeo, EV_RENK };
}
