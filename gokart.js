// Interactive Game — GOKART YARIŞI (1 kişi, 3 robot rakibe karşı) ve GOKART DÜELLOSU (2 kişi)
// Yarış pistinde 2 tur at. Dik dur: gokart gider. Yumruklar direksiyondur. Ellerini kaldır: turbo (şerit dolunca tekrar kullanırsın).
// Pist dışına çıkarsan yavaşlarsın. Önce 2 turu bitiren kazanır.
import ortakKur from "./yeniOrtak.js";
import { pbrSeti } from "./asinma-dokulari.js";
export default function gokartKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, teker, agacL, caliL, konL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ, sar } = K;
  const T = s => O.t(s);
  const N = 220, YOLW = 6.2, DUVAR = 9.2, TUR = 2, AD = O.oyuncuAdlari;
  // Boyalı yarış renkleri: canlı ama oyuncak plastiği gibi aşırı doygun değil
  const RENK = [0xc93b32, 0x2b6cb0, 0xd4a428, 0x4d9452];
  // kapalı eğri: Catmull-Rom
  const KP = [[0, -46], [38, -44], [62, -16], [48, 18], [14, 30], [-6, 52], [-40, 50], [-62, 16], [-48, -18], [-26, -30], [-18, -46]];
  const YOL = []; (function () { const n = KP.length; for (let i = 0; i < N; i++) { const t = i / N * n, k = Math.floor(t), f = t - k, a = KP[(k + n - 1) % n], b = KP[k % n], c = KP[(k + 1) % n], d = KP[(k + 2) % n]; const cr = j => 0.5 * ((2 * b[j]) + (-a[j] + c[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * f * f * f); YOL.push([cr(0), cr(1)]); } })();
  const TEG = YOL.map((q, i) => { const a = YOL[(i + N - 1) % N], b = YOL[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; });
  // Yay uzunluğu (metre) ve yerel eğrilik (viraj kauçuk izi için)
  const YOL_UZUN = [0];
  for (let i = 1; i <= N; i++) { const a = YOL[i - 1], b = YOL[i % N]; YOL_UZUN.push(YOL_UZUN[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const EGRILIK = YOL.map((_, i) => {
    const t0 = TEG[(i + N - 2) % N], t1 = TEG[(i + 2) % N];
    return t0[0] * t1[1] - t0[1] * t1[0];
  });

  // Tek açık şasili model: 1P, 2P ve rakipler aynı parçaları ve teker kütüphanesini kullanır.
  const kartAg = new Map();
  function kartYap(renk) {
    const g = new THREE.Group();
    const C = K.cevre;
    if (!kartAg.has(renk)) {
      const celik = [], kau = [], kaporta = [], motor = [];
      const boru = (...a) => C.boruL(celik,...a);
      // İleri yön +Z. İnce boru şasi, pedallar, koruma kafesi ve arka aks.
      for (const x of [-1,1]) {
        const a=x*.68;
        boru(0x969c9e,a,.29,-1.02,a,.27,1.02,.046);
        boru(0x848b8d,a,.29,-1.02,x*.46,.28,-1.40,.044);
        boru(0x848b8d,x*.46,.28,-1.40,x*.46,.50,-1.40,.041);
        boru(0x848b8d,x*.46,.50,-1.40,a,.45,-1.08,.041);
        kutu(kaporta,renk,x*.66,.38,.13,.13,.21,1.36,0,0,x*.12);
        kutu(celik,0x686b69,x*.205,.34,1.02,.116,.041,.32,0,x*.07,0);
        kutu(celik,0x999d98,x*.205,.43,1.14,.12,.055,.129,.48);
      }
      boru(0x979a96,-.47,.50,-1.40,.47,.50,-1.40,.043);
      boru(0x6e777a,-.79,.31,-1.04,.79,.31,-1.04,.061);
      boru(0x7b8586,-.53,.285,1.21,.53,.285,1.21,.044);
      boru(0xabbaaa,0,.31,.79,0,.88,.40,.035);
      kutu(kau,0x1f2225,0,.271,.51,1.08,.08,1.25);
      // Bir parça kavisli koltuk yerine alçak oturak, yan destek ve eğimli sırt birleşimi.
      kureL(kau,0x292c30,-.13,.41,-.19,.39,.127,.43,22);
      kau.push(p(kure(18),0x303236,-.13,.69,-.48,-.28,0,0,.35,.48,.12));
      for(const x of [-.46,.20]) kau.push(p(kure(14),0x292d30,x,.52,-.31,-.21,0,x*.30,.086,.24,.32));
      kau.push(p(O.simit(.231,.029,PI*2,24),0x202327,0,.87,.39,.67));
      for(const a of [0,PI*2/3,PI*4/3])
        boru(0x545b5e,0,.87,.39,.20*Math.cos(a),.87+.115*Math.sin(a),.39+.087*Math.sin(a),.018);
      kutu(kaporta,renk,0,.385,1.32,1.15,.192,.22,.12);
      kutu(kaporta,renk,0,.49,1.12,.30,.27,.47,-.45);
      kutu(kaporta,0xc4c8bd,0,.47,1.431,.238,.079,.015);
      // Yağlı döküm motor, soğutma kanatları, filtre, bağlantı ve susturucu.
      kutu(motor,0x424849,.43,.52,-.56,.39,.36,.48);
      kutu(motor,0x777975,.44,.72,-.55,.32,.19,.38,0,0,-.06);
      kutu(motor,0x24292b,.44,.86,-.63,.31,.10,.30);
      for(let n=0;n<8;n++) kutu(motor,n%2?0x8d918d:0x656966,.45,.55+n*.022,-.56,.42,.009,.46);
      C.boruL(motor,0x6d6860,.55,.64,-.66,.58,.45,-.98,.043);
      C.boruL(motor,0x89877d,.58,.45,-.98,.27,.45,-1.31,.096);
      C.boruL(motor,0x232629,.27,.45,-1.31,.24,.45,-1.34,.071);
      kutu(motor,0x605f50,.38,.36,-.20,.30,.17,.20);
      const yuz = (roughness,metalness) => new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,envMapIntensity:.65});
      kartAg.set(renk,[[birlestir(celik),yuz(.42,.73)],[birlestir(kau),yuz(.79,.04)],
        [birlestir(kaporta),yuz(.42,.13)],[birlestir(motor),yuz(.57,.58)]]);
    }
    for (const [geo,mat] of kartAg.get(renk)) { const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m); }
    for(const s of [-1,1]) {
      C.tekerTak(g,s*.80,.295,-.93,.295,.285,0x94989a);
      C.tekerTak(g,s*.74,.252,.93,.252,.197,0x999b9b);
    }
    g.name="Açık şasili yarış gokartı";
    g.userData.kapaliArac=true;
    return g;
  }

  let serpintiGeo;
  function lastikSerpintisi(){
    if(!serpintiGeo) {
      const pos=[], tane=[];
      for(let i=0;i<88;i++){
        pos.push(i%2===0?-.82:.82,.13,-.99);
        tane.push((i*.618033)%1, (i*.754877)%1);
      }
      serpintiGeo=new THREE.BufferGeometry();
      serpintiGeo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
      serpintiGeo.setAttribute("tane",new THREE.Float32BufferAttribute(tane,2));
    }
    const mat=new THREE.ShaderMaterial({
      uniforms:{zaman:{value:0},hiz:{value:0}},
      vertexShader:`
        uniform float zaman,hiz; attribute vec2 tane; varying float alfa;
        void main(){
          float a=fract(zaman*(1.85+tane.y*.45)+tane.x);
          vec3 p=position; p.z-=a*(.46+hiz*.09)*(1.+tane.y);
          p.x+=sign(position.x)*a*(tane.y-.37)*.55;
          p.y+=a*(1.-a)*(.20+hiz*.09)*(1.+tane.y);
          vec4 v=modelViewMatrix*vec4(p,1.);
          alfa=(1.-a)*smoothstep(2.,10.,hiz)*(.19+.20*tane.y);
          gl_PointSize=clamp((6.+a*13.)/max(2.,-v.z),1.,4.);
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`
        varying float alfa; void main(){
          float a=1.-smoothstep(.12,.49,length(gl_PointCoord-.5));
          gl_FragColor=vec4(.55,.63,.67,alfa*a);
          #include <colorspace_fragment>
        }`,
      transparent:true,depthWrite:false
    });
    const p=new THREE.Points(serpintiGeo,mat);p.visible=false;p.frustumCulled=false;
    return p;
  }

  function oyun(iki) {
    let grup, karts = [], kamB = [kamYeni(), kamYeni()], geri, bitis, bitisT, bitirildi, sira = [], t0, kritik = [];
    let islak = false, islakUniform = { value: 0 }, yagmur = null, yagmurPos = null, islakBtn = null;
    const YAGMUR_SAY = 660;

    function islakAyarla(durum) {
      islak = !!durum;
      islakUniform.value = islak ? 1.0 : 0.0;
      if (yagmur) {
        const dusuk = (O.grafikDuzeyi?.value ?? 0) >= 3;
        yagmur.visible = islak && !dusuk;
      }
      if (islakBtn) {
        islakBtn.textContent = islak ? "🌧 " + T("Islak") : "☀ " + T("Kuru");
        islakBtn.setAttribute("aria-pressed", islak ? "true" : "false");
        islakBtn.style.background = islak ? "rgba(38,68,96,0.88)" : "rgba(24,28,34,0.78)";
      }
    }

    function islakDugmeKur() {
      if (islakBtn || typeof document === "undefined") return;
      const b = document.createElement("button");
      b.type = "button";
      b.id = "gokart-islak-btn";
      b.style.cssText = "position:fixed;top:calc(64px + env(safe-area-inset-top, 0px));right:calc(66px + env(safe-area-inset-right, 0px));z-index:25;min-height:44px;padding:6px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.28);color:#f0f4f8;font:600 13px/1.1 sans-serif;cursor:pointer;backdrop-filter:blur(4px);touch-action:manipulation;";
      b.onclick = () => islakAyarla(!islak);
      document.body.appendChild(b);
      islakBtn = b;
      islakAyarla(islak);
    }

    function islakDugmeSil() {
      if (islakBtn && islakBtn.parentNode) islakBtn.parentNode.removeChild(islakBtn);
      islakBtn = null;
    }

    function yagmurKur(g) {
      const poz = new Float32Array(YAGMUR_SAY * 6);
      for (let i = 0; i < YAGMUR_SAY; i++) {
        const x = (Math.random() - 0.5) * 160;
        const y = Math.random() * 34;
        const z = (Math.random() - 0.5) * 160;
        const k = i * 6;
        poz[k] = x; poz[k + 1] = y; poz[k + 2] = z;
        poz[k + 3] = x - 0.12; poz[k + 4] = y - 1.35; poz[k + 5] = z + 0.08;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(poz, 3));
      const mat = new THREE.LineBasicMaterial({ color: 0xc2d6ea, transparent: true, opacity: 0.24, depthWrite: false });
      yagmur = new THREE.LineSegments(geo, mat);
      yagmur.frustumCulled = false;
      yagmur.visible = false;
      yagmurPos = poz;
      g.add(yagmur);
    }

    function yagmurGuncelle(dt) {
      if (!yagmur || !islak) return;
      const dusuk = (O.grafikDuzeyi?.value ?? 0) >= 3;
      yagmur.visible = !dusuk;
      if (dusuk) return;
      const hiz = 26 * dt;
      const pos = yagmurPos;
      const adet = O.grafikDuzeyi?.value === 2 ? 260 : YAGMUR_SAY;
      yagmur.geometry.setDrawRange(0,adet*2);
      for (let i = 0; i < adet; i++) {
        const k = i * 6;
        pos[k + 1] -= hiz;
        pos[k + 4] -= hiz;
        if (pos[k + 1] < 0.1) {
          const y = 26 + Math.random() * 10;
          pos[k + 1] = y;
          pos[k + 4] = y - 1.35;
        }
      }
      yagmur.geometry.attributes.position.needsUpdate = true;
    }

    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), K.cevre.yuzey("cim", 500, 500, 0x9aa883)); yer.rotation.x = -PI / 2; yer.receiveShadow = true; g.add(yer);

      // Paylaşılan dikişsiz PBR setleri (sRGB albedo, OpenGL +Y normal, doğrusal roughness, metalness)
      const asfaltPbr = pbrSeti(THREE, "pistAsfalt", 1, 1);
      const betonPbr = pbrSeti(THREE, "pistBeton", 2, 1);
      const celikPbr = pbrSeti(THREE, "servisCelik", 2, 2);
      O.kaliteDokuKaydet?.(asfaltPbr.map);
      O.kaliteDokuKaydet?.(asfaltPbr.normalMap);
      O.kaliteDokuKaydet?.(asfaltPbr.roughnessMap);

      const betonMat = new THREE.MeshStandardMaterial({
        map: betonPbr.map, normalMap: betonPbr.normalMap, normalScale: new THREE.Vector2(0.85, 0.85),
        roughnessMap: betonPbr.roughnessMap, roughness: 0.92, metalness: 0.04
      });
      const celikMat = new THREE.MeshStandardMaterial({
        map: celikPbr.map, normalMap: celikPbr.normalMap, normalScale: new THREE.Vector2(0.75, 0.75),
        roughnessMap: celikPbr.roughnessMap, metalnessMap: celikPbr.metalnessMap,
        roughness: 0.56, metalness: 0.72
      });
      const lastikMat = new THREE.MeshStandardMaterial({ color: 0x26282e, roughness: 0.91, metalness: 0.04 });

      // Yol şeridi (UV'li asfalt PBR + viraj kauçuk izleri) ve aşınmış bordürler
      const seritGeoYap = (w1, w2, y, uvOlcekU, uvOlcekV, renkF) => {
        const poz = [], ren = [], uvs = [], idx = []; let vi = 0;
        const kc = new THREE.Color();
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N, [rr, gg, bb] = renkF(i, kc);
          const c0 = YOL[i], c1 = YOL[j], n0 = [-TEG[i][1], TEG[i][0]], n1 = [-TEG[j][1], TEG[j][0]];
          const v0 = YOL_UZUN[i] / uvOlcekV, v1 = YOL_UZUN[i + 1] / uvOlcekV;
          const u0 = w1 / uvOlcekU, u1 = w2 / uvOlcekU;
          poz.push(
            c0[0] + n0[0] * w1, y, c0[1] + n0[1] * w1,
            c0[0] + n0[0] * w2, y, c0[1] + n0[1] * w2,
            c1[0] + n1[0] * w1, y, c1[1] + n1[1] * w1,
            c1[0] + n1[0] * w2, y, c1[1] + n1[1] * w2
          );
          uvs.push(u0, v0, u1, v0, u0, v1, u1, v1);
          for (let q = 0; q < 4; q++) ren.push(rr, gg, bb);
          idx.push(vi, vi + 1, vi + 2, vi + 1, vi + 3, vi + 2); vi += 4;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3));
        geo.setAttribute("color", new THREE.Float32BufferAttribute(ren, 3));
        geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(idx); geo.computeVertexNormals();
        return geo;
      };

      // Ana pist asfaltı: viraj eğriliğine göre silik kauçuk koyulaşması
      const yolGeo = seritGeoYap(-YOLW, YOLW, 0.03, 5.5, 5.5, (i, kc) => {
        const eg = Math.min(1, Math.abs(EGRILIK[i]) * 3.8);
        const ton = 0.94 - eg * 0.14;
        kc.setRGB(ton, ton, ton * 1.01);
        return [kc.r, kc.g, kc.b];
      });
      const yolMat = new THREE.MeshStandardMaterial({
        map: asfaltPbr.map, normalMap: asfaltPbr.normalMap, normalScale: new THREE.Vector2(.34,.34),
        roughnessMap: asfaltPbr.roughnessMap, roughness: 0.95, metalness: 0.03, envMapIntensity:.38,
        vertexColors: true, side: THREE.DoubleSide
      });
      // İsteğe bağlı ıslak asfalt: tekdüze ayna yerine çukur/düşük pürüzlü bölgelerde yansıma, lastik izinde daha mat
      yolMat.onBeforeCompile = shader => {
        shader.uniforms.uIslak = islakUniform;
        shader.uniforms.uGrafik = O.grafikDuzeyi;
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec2 vPistXZ;")
          .replace("#include <project_vertex>", "#include <project_vertex>\nvPistXZ = (modelMatrix * vec4(transformed, 1.0)).xz;");
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying vec2 vPistXZ;\nuniform float uIslak;\nuniform float uGrafik;")
          .replace("#include <color_fragment>", `#include <color_fragment>
            float wet = uIslak;
            if (wet > 0.01) {
              float wetPatch = smoothstep(.10,.70,sin(vPistXZ.x*.19)*cos(vPistXZ.y*.17)+.28*sin(vPistXZ.x*.43+vPistXZ.y*.37));
              diffuseColor.rgb *= mix(1.0, mix(.48,.75,wetPatch), wet);
            }`)
          .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
            if (uIslak > 0.01 && uGrafik < 1.5) {
              float n1 = sin(vPistXZ.x * 0.19) * cos(vPistXZ.y * 0.17);
              float n2 = sin(vPistXZ.x * 0.43 + vPistXZ.y * 0.37) * 0.5;
              float puddle = smoothstep(0.18, 0.68, n1 + n2 * 0.5);
              float matLastik = smoothstep(0.45, 0.75, 1.0 - roughnessFactor);
              float targetRough = mix(0.74, 0.28, puddle * (1.0 - matLastik * 0.55));
              roughnessFactor = mix(roughnessFactor, targetRough, uIslak * 0.85);
            } else if (uIslak > 0.01) {
              roughnessFactor = mix(roughnessFactor, mix(.79,.35,smoothstep(.12,.72,sin(vPistXZ.x*.19)*cos(vPistXZ.y*.17))), uIslak * 0.68);
            }`);
      };
      yolMat.customProgramCacheKey = () => "gokart-pist-asfalt-v1";
      const yol = new THREE.Mesh(yolGeo, yolMat);
      yol.receiveShadow = true;
      g.add(yol);

      // Bordürler (aşınmış kırmızı / kırık beyaz) ve kenar çizgileri
      const bordurMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0.02, side: THREE.DoubleSide });
      const bSag = new THREE.Mesh(seritGeoYap(YOLW, YOLW + 0.88, 0.055, 2, 2, (i, kc) => {
        kc.setHex(Math.floor(i / 3) % 2 ? 0x9d482f : 0xbdb9b2);
        return [kc.r, kc.g, kc.b];
      }), bordurMat);
      const bSol = new THREE.Mesh(seritGeoYap(-YOLW - 0.88, -YOLW, 0.055, 2, 2, (i, kc) => {
        kc.setHex(Math.floor(i / 3) % 2 ? 0x9d482f : 0xbdb9b2);
        return [kc.r, kc.g, kc.b];
      }), bordurMat);
      // Silik beyaz kenar çizgileri (sarı oyuncak kesik çizgi yerine)
      const cSag = new THREE.Mesh(seritGeoYap(YOLW - 0.24, YOLW - 0.08, 0.048, 1, 1, (_, kc) => { kc.setHex(0xd2cfc7); return [kc.r, kc.g, kc.b]; }), bordurMat);
      const cSol = new THREE.Mesh(seritGeoYap(-YOLW + 0.08, -YOLW + 0.24, 0.048, 1, 1, (_, kc) => { kc.setHex(0xd2cfc7); return [kc.r, kc.g, kc.b]; }), bordurMat);
      bSag.receiveShadow = bSol.receiveShadow = cSag.receiveShadow = cSol.receiveShadow = true;
      g.add(bSag, bSol, cSag, cSol);

      // Başlangıç çizgisi (damalı) + grid kutuları
      const o = []; const s0 = YOL[0], t0_ = TEG[0], ry = Math.atan2(t0_[0], t0_[1]);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) kutu(o, (i + j) % 2 ? 0x1d1f24 : 0xd9d6ce, s0[0] + (-t0_[1]) * (-YOLW + 0.62 + i * 1.24) + t0_[0] * (j - 0.5) * 0.62, 0.068, s0[1] + t0_[0] * (-YOLW + 0.62 + i * 1.24) + t0_[1] * (j - 0.5) * 0.62, 1.24, 0.02, 0.62, ry);
      // Başlangıç grid kutuları (çizgi)
      for (let i = 0; i < 4; i++) {
        const gi = N - 4 - Math.floor(i / 2) * 5, yan = (i % 2 ? 1 : -1) * 2.4, c = YOL[gi], t = TEG[gi], nn = [-t[1], t[0]], gr = Math.atan2(t[0], t[1]);
        const gx = c[0] + nn[0] * yan, gz = c[1] + nn[1] * yan;
        kutu(o, 0xd4d1c8, gx + t[0] * 1.2, 0.052, gz + t[1] * 1.2, 1.5, 0.015, 0.14, gr);
        kutu(o, 0xd4d1c8, gx - nn[0] * 0.72 + t[0] * 0.6, 0.052, gz - nn[1] * 0.72 + t[1] * 0.6, 0.14, 0.015, 1.2, gr);
        kutu(o, 0xd4d1c8, gx + nn[0] * 0.72 + t[0] * 0.6, 0.052, gz + nn[1] * 0.72 + t[1] * 0.6, 0.14, 0.015, 1.2, gr);
      }

      // Başlangıç takı (çelik truss + start ışıkları)
      const takGrup = new THREE.Group();
      const gen = YOLW * 2 + 3.2;
      for (const sx of [-1, 1]) {
        const px = s0[0] + (-t0_[1]) * sx * (YOLW + 1.55), pz = s0[1] + t0_[0] * sx * (YOLW + 1.55);
        const direk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 5.2, 0.42), celikMat);
        direk.position.set(px, 2.6, pz); direk.rotation.y = ry; direk.castShadow = direk.receiveShadow = true;
        takGrup.add(direk);
        const ayak = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.85), betonMat);
        ayak.position.set(px, 0.275, pz); ayak.rotation.y = ry; ayak.receiveShadow = true;
        takGrup.add(ayak);
      }
      const kiris = new THREE.Mesh(new THREE.BoxGeometry(gen, 0.82, 0.65), celikMat);
      kiris.position.set(s0[0], 4.85, s0[1]); kiris.rotation.y = ry; kiris.castShadow = true;
      takGrup.add(kiris);
      // Başlangıç ışık kutusu
      const isikKutu = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.52, 0.34), lastikMat);
      isikKutu.position.set(s0[0], 4.35, s0[1]); isikKutu.rotation.y = ry;
      takGrup.add(isikKutu);
      for (let li = 0; li < 4; li++) {
        const lox = -0.9 + li * 0.6;
        const lMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshStandardMaterial({ color: 0xb82924, emissive: 0x6b1410, emissiveIntensity: 0.7, roughness: 0.3 }));
        lMesh.position.set(s0[0] + (-t0_[1]) * lox, 4.35, s0[1] + t0_[0] * lox);
        takGrup.add(lMesh);
      }
      g.add(takGrup);

      // Gerçek ölçekli sürekli lastik bariyerleri (InstancedMesh: düşük draw call, mobil dostu)
      const lastikGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.36, 10);
      const lastikNoktalar = [];
      for (let i = 0; i < N; i += 2) {
        const c = YOL[i], n = [-TEG[i][1], TEG[i][0]];
        for (const sx of [-1, 1]) {
          lastikNoktalar.push([c[0] + n[0] * sx * (DUVAR + 0.55), c[1] + n[1] * sx * (DUVAR + 0.55), 0.18]);
          lastikNoktalar.push([c[0] + n[0] * sx * (DUVAR + 0.55), c[1] + n[1] * sx * (DUVAR + 0.55), 0.54]);
        }
      }
      const lastikInst = new THREE.InstancedMesh(lastikGeo, lastikMat, lastikNoktalar.length);
      lastikInst.receiveShadow = true;
      const tmpM = new THREE.Matrix4();
      lastikNoktalar.forEach(([x, z, y], idx) => { tmpM.makeTranslation(x, y, z); lastikInst.setMatrixAt(idx, tmpM); });
      lastikInst.instanceMatrix.needsUpdate = true;
      g.add(lastikInst);

      // Beton bariyerler (pit duvarı + başlangıç düzlüğü)
      for (let i = N - 16; i < N + 18; i++) {
        const k = (i + N) % N, c = YOL[k], n = [-TEG[k][1], TEG[k][0]], r = Math.atan2(TEG[k][0], TEG[k][1]);
        const duvar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.92, 2.05), betonMat);
        duvar.position.set(c[0] + n[0] * (YOLW + 2.35), 0.46, c[1] + n[1] * (YOLW + 2.35));
        duvar.rotation.y = r; duvar.castShadow = duvar.receiveShadow = true;
        g.add(duvar);
      }

      // Gerçek ölçekli tribün (beton basamaklar + antrasit çelik çatı + nötr koltuk sıraları)
      const trX = s0[0] + (-t0_[1]) * (YOLW + 9.2), trZ = s0[1] + t0_[0] * (YOLW + 9.2);
      const tribun = new THREE.Group();
      tribun.position.set(trX, 0, trZ); tribun.rotation.y = ry;
      const trTemel = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 20), betonMat);
      trTemel.position.set(0, 0.225, 0); trTemel.receiveShadow = true; tribun.add(trTemel);
      for (let i = 0; i < 5; i++) {
        const bas = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48 + i * 0.42, 19.6), betonMat);
        bas.position.set(-1.6 + i * 0.95, 0.24 + i * 0.21, 0); bas.castShadow = bas.receiveShadow = true;
        tribun.add(bas);
      }
      for (const sz of [-8.8, -3, 3, 8.8]) {
        const direk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.9, 0.28), celikMat);
        direk.position.set(2.8, 2.45, sz); direk.castShadow = true; tribun.add(direk);
      }
      const cati = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.26, 20.6), celikMat);
      cati.position.set(0.3, 4.95, 0); cati.rotation.z = -0.11; cati.castShadow = true; tribun.add(cati);
      g.add(tribun);

      // Servis / pit alanı (beton zemin + çelik garaj çatısı + mevcut ortak kasalar)
      const pit = new THREE.Group();
      pit.position.set(0, 0, -63.5);
      const pitZemin = new THREE.Mesh(new THREE.BoxGeometry(36, 0.12, 12), betonMat);
      pitZemin.position.set(0, 0.06, 0); pitZemin.receiveShadow = true; pit.add(pitZemin);
      const pitBina = new THREE.Mesh(new THREE.BoxGeometry(28, 3.8, 6.2), betonMat);
      pitBina.position.set(0, 1.9, -2.1); pitBina.castShadow = pitBina.receiveShadow = true; pit.add(pitBina);
      const pitCati = new THREE.Mesh(new THREE.BoxGeometry(29.2, 0.34, 8.8), celikMat);
      pitCati.position.set(0, 3.95, -0.9); pitCati.castShadow = true; pit.add(pitCati);
      for (const px of [-10, -4, 2, 8]) {
        const kapi = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.6, 0.2), celikMat);
        kapi.position.set(px, 1.3, 1.05); pit.add(kapi);
      }
      g.add(pit);

      // Pist kenarı ağaçlar, çalılar ve ortak kasalar
      const { kasaL, cayirL } = K.cevre;
      for (let i = 2; i < N; i += 7) { const c = YOL[i], n = [-TEG[i][1], TEG[i][0]], sx = i % 2 ? 1 : -1, d = DUVAR + 5 + (i * 13 % 7); agacL(o, c[0] + n[0] * sx * d, c[1] + n[1] * sx * d, 1.1 + (i % 3) * 0.25); if (i % 14 === 2) caliL(o, c[0] + n[0] * sx * (DUVAR + 3), c[1] + n[1] * sx * (DUVAR + 3), 1.1); }
      for (const x of [-12, -7, 13, 16]) kasaL(o, x, -59.5, 0.83, x * 0.11);
      for (let j = 0; j < N; j += 5) {
        const [x, z] = YOL[j], [dx, dz] = TEG[j];
        cayirL(o, x - dz * 10.6, z + dx * 10.6, 0.65);
        if (j % 10 === 0) cayirL(o, x + dz * 10.4, z - dx * 10.4, 0.9);
      }
      g.add(ag(o));
      yagmurKur(g);
      // Korkuluk ve tel, aynı pist eğrisini izler. Ev yerine dışarıda doğal ağaç kuşağı.
      const guvenlik = [], celikRenk = 0x747c7a;
      for(const side of [-1,1]) {
        const kenar = i => {const [x,z]=YOL[i], [a,b]=TEG[i];return [x-b*side*(DUVAR+1.08),z+a*side*(DUVAR+1.08)];};
        for(let i=0;i<N;i+=2) {
          const [x,z]=kenar(i), [X,Z]=kenar((i+2)%N);
          const aci=Math.atan2(X-x,Z-z), boy=Math.hypot(X-x,Z-z)+.045;
          kutu(guvenlik,celikRenk,(x+X)*.5,.81,(z+Z)*.5,.112,.138,boy,0,aci);
          kutu(guvenlik,0x515b5d,x,.84,z,.094,1.68,.094);
          if(i%4===0)kutu(guvenlik,0x9b583c,x,.61,z,.18,.18,.19);
        }
      }
      g.add(ag(guvenlik));
      const kusak=[];
      for(let i=0;i<24;i++) {
        const a=i*2.399963,d=76+((i*.618)%1)*29;
        K.cevre.agacL(kusak, Math.cos(a)*d, Math.sin(a)*d,1.08+(i%7)*.16,"yaprak");
      }
      g.add(ag(kusak));
    }
    function enYakin(k) {
      let bi = k.idx, bd = 1e9; for (let d = -14; d <= 14; d++) { const i = (k.idx + d + N) % N, dx = k.x - YOL[i][0], dz = k.z - YOL[i][1], q = dx * dx + dz * dz; if (q < bd) { bd = q; bi = i; } }
      const fark = bi - k.idx; if (fark < -N / 2) k.tur++; else if (fark > N / 2) k.tur--; k.idx = bi; k.mes = Math.sqrt(bd); k.prog = k.tur * N + k.idx;
      const c = YOL[bi], n = [-TEG[bi][1], TEG[bi][0]]; k.yan = (k.x - c[0]) * n[0] + (k.z - c[1]) * n[1];
    }
    function sahne_(dt) {
      const zm = O.zaman();
      karts.forEach((k, i) => {
        k.g.position.set(k.x, Math.abs(k.v) > 1 ? Math.sin(zm * 40 + i) * .01 : 0, k.z);
        k.g.rotation.set(0,k.a,k.sal*.1);K.cevre.tekerDondur(k.g,k.v*dt);
        k.su.visible=islak && k.v>2 && (O.grafikDuzeyi?.value??0)<3;
        if(k.su.visible){k.su.material.uniforms.zaman.value=zm+i*.39;k.su.material.uniforms.hiz.value=k.v;}
      });
      yagmurGuncelle(dt);
      if (!iki) { kamAyarla(kamB[0], karts[0], 5.3, 2.15, 7.2, 0.82); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { kamAyarla(kamB[0], karts[0], 5.7, 2.45, 7.0, 0.66); kamAyarla(kamB[1], karts[1], 5.7, 2.45, 7.0, 0.66); O.hPoz.set(0, 60, 40); O.hBak.set(0, 0, 0); O.ikiTakip({ x: karts[0].x, z: karts[0].z }, { x: karts[1].x, z: karts[1].z }, { y: 6, geri: 8, ileri: 6, hep: true, bol: true, kameralar: kamB }); }
    }
    function siraHesapla() { const l = karts.map((k, i) => i).sort((a, b) => (karts[b].bitti ? 1e6 - karts[b].bitisSn : karts[b].prog) - (karts[a].bitti ? 1e6 - karts[a].bitisSn : karts[a].prog)); l.forEach((id, r) => { karts[id].sira = r + 1; }); }
    function yaz() {
      if (geri > 0) { hud(T("Hazır ol!") + " " + Math.ceil(geri)); return; }
      if (iki) { [0, 1].forEach(i => { const k = karts[i], s = "🏁 " + Math.min(TUR, Math.max(1, k.tur + 1)) + "/" + TUR + "  #" + k.sira + "  " + "▮".repeat(Math.round(k.meter * 5)); (i ? O.sagYaz : O.solYaz)(AD[i] + " " + s); }); hud(""); }
      else { const k = karts[0]; hud("🏁 " + Math.min(TUR, Math.max(1, k.tur + 1)) + "/" + TUR + "   🥇 " + k.sira + "/" + karts.length + "   ⚡ " + "▮".repeat(Math.round(k.meter * 5))); }
    }
    return {
      id: iki ? "gokart2" : "gokart", esi: iki ? "gokart" : undefined, ad: iki ? "Gokart Düellosu" : "Gokart", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün, ellerinizi kaldırıp turbo yapın. Pist dışında yavaşlarsınız. 2 turu ilk bitiren kazanır" : "Dik dur: gokart gider, yumruklarınla dön. Ellerini kaldır: turbo. Pist dışında yavaşlarsın. 3 robot rakibe karşı 2 tur at",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🏎️💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Virajları pistin içinde al" },
        { tr: "Ellerini kaldır: turbo!", a: PZ.yukari, b: PZ.onde, efekt: "🔥⚡", sonuc: "Turbo şeridi boşalınca beklemen gerekir" },
        { tr: iki ? "2 turu ilk bitiren kazanır" : "3 robot rakibi geç", a: PZ.onde, b: PZ.onde, efekt: "🏁🏆", sonuc: iki ? "" : "Pist dışına çıkarsan yavaşlarsın" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); karts = []; const n = iki ? 2 : 4;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = kartYap(iki ? O.boya(i) : RENK[i]); s.su=lastikSerpintisi();s.g.add(s.su); s.bot = !iki && i > 0; grup.add(s.g); karts.push(s); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        islakDugmeKur();
        islakAyarla(true);
        karts.forEach((k, i) => {
          const gi = N - 4 - Math.floor(i / 2) * 5, yan = (i % 2 ? 1 : -1) * 2.4, c = YOL[gi], t = TEG[gi], nn = [-t[1], t[0]];
          Object.assign(k, { x: c[0] + nn[0] * yan, z: c[1] + nn[1] * yan, a: Math.atan2(t[0], t[1]), y: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sal: 0, idx: gi, tur: -1, prog: -N + gi, mes: 0, yan, meter: 1, turbo: 0, bitti: false, bitisSn: 0, sira: i + 1, hiz: 0.9 + i * 0.07 + (O.Z().zor ? 0.08 : O.Z().kolay ? -0.08 : 0), en: { onc: null, e: 0 } });
        });
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach(q => { if (q?.kok) q.kok.visible = false; else if (q) q.visible = false; });
        geri = 3.4; bitis = false; bitirildi = false; bitisT = 0; t0 = 0; O.fov(iki?66:60); siraHesapla(); sahne_(0.016); yaz();
      },
      kapat() {
        islakAyarla(false);
        islakDugmeSil();
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach(q => { if (q?.kok) q.kok.visible = true; else if (q) q.visible = true; });
        grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0);
      },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (geri > 0) { const onc = Math.ceil(geri); geri -= dt; if (Math.ceil(geri) !== onc && geri > 0) O.cal("geriSayim", 0.5); karts.forEach(k => { k.kamT = 0.6; }); sahne_(dt); yaz(); if (geri <= 0) { O.cal("dudukUzun", 0.6); hud("🏁"); } return 0; }
        if (bitis) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 2 && !bitirildi) {
            bitirildi = true; O.sesDongu("arabaMotor", 0); const k = karts[0];
            if (iki) { const w = karts[0].sira === 1 ? 0 : 1; O.bitir(1, { baslik: "🏆 " + AD[w] + " " + T("kazandı!"), satir: "🏁 " + Math.round(karts[w].bitisSn) + " " + T("sn") }); }
            else O.bitir(Math.max(0, (5 - k.sira) * 250 + Math.max(0, 90 - Math.round(k.bitisSn)) * 4), { baslik: k.sira === 1 ? "🏆 " + T("Birinci!") : "🏁 " + k.sira + ". " + T("sıra"), satir: "⏱ " + Math.round(k.bitisSn) + " " + T("sn") });
          }
          return 0;
        }
        t0 += dt;
        karts.forEach((k, i) => {
          if (k.bot) {
            const hd = YOL[(k.idx + 7) % N], tt = TEG[(k.idx + 7) % N], nn = [-tt[1], tt[0]], off = (i - 2) * 1.6, tx = hd[0] + nn[0] * off, tz = hd[1] + nn[1] * off;
            const istenen = Math.atan2(tx - k.x, tz - k.z), fark = sar(istenen - k.a); k.a += sinirla(fark, -2.1 * dt, 2.1 * dt);
            let sp = 8.9 * k.hiz; const oyn = karts[0], d = k.prog - oyn.prog; if (d > 24) sp *= 0.9; else if (d < -24) sp *= 1.1;
            if (k.mes > YOLW) sp *= 0.55; k.v += (sp - k.v) * us(dt, 2.2); k.x += Math.sin(k.a) * k.v * dt; k.z += Math.cos(k.a) * k.v * dt; k.dir = sinirla(fark, -1, 1);
          } else if (!k.bitti) {
            const turbo = k.elH > 0.7 && k.meter > 0.04;
            if (turbo && !k.tbSes) { k.tbSes = true; O.cal("hizBonus", 0.55); } else if (!turbo && k.elH < 0.55) k.tbSes = false;
            k.turbo = turbo ? 0.2 : Math.max(0, k.turbo - dt);
            if (turbo) k.meter = Math.max(0, k.meter - dt * 0.45); else k.meter = Math.min(1, k.meter + dt * 0.14);
            surus(k, dt, { vmax: 10.4 * (k.mes > YOLW + 0.6 ? 0.8 : 1) * (turbo ? 1.45 : 1), don: 2.1 }, iki);
          } else { k.v *= Math.exp(-dt * 2); k.x += Math.sin(k.a) * k.v * dt; k.z += Math.cos(k.a) * k.v * dt; }
          k.sal += (k.dir * Math.min(1, Math.abs(k.v) / 6) - k.sal) * us(dt, 6);
          const eskiTur = k.tur; enYakin(k);
          if (!k.bot && k.tur > eskiTur && k.tur > 0 && k.tur < TUR) O.cal("bayrak", 0.65);
          if (!k.bot && !k.bitti) { const tg = TEG[k.idx], ia = Math.atan2(tg[0], tg[1]), sp = K.sar(ia - k.a); if (Math.abs(sp) > 1.75) k.a += sp * Math.min(1, 2.2 * dt); }      // ters yöne dönülmez: burun geriye dönerse yarış yönüne çekilir
          // Pist kenarı: yoldan taşan kart yumuşakça yola geri itilir ve burnu yarış yönüne çevrilir; duvarda takılmaz, ters dönmez
          if (k.mes > YOLW - 0.4) {
            const c = YOL[k.idx], tg = TEG[k.idx], nx = (k.x - c[0]) / k.mes, nz = (k.z - c[1]) / k.mes, tasma = Math.min(1, (k.mes - (YOLW - 0.4)) / (DUVAR - YOLW + 0.4));
            k.x -= nx * tasma * 7 * dt; k.z -= nz * tasma * 7 * dt;
            if (!k.bot) k.a += K.sar(Math.atan2(tg[0], tg[1]) - k.a) * Math.min(1, (0.6 + tasma * 4) * dt);
            if (k.mes > DUVAR) {
              const f = DUVAR / k.mes; k.x = c[0] + (k.x - c[0]) * f; k.z = c[1] + (k.z - c[1]) * f;
              k.a += K.sar(Math.atan2(tg[0], tg[1]) - k.a) * Math.min(1, 6 * dt);
              // Çizgi film "squish/plop" duvarCarp yerine fiziksel araç/bariyer çarpması (aracCarp)
              if (k.v > 3 && !k.bot && (!k.dvT || O.zaman() - k.dvT > 0.6)) { k.dvT = O.zaman(); O.cal("aracCarp", 0.36); }
              k.v *= Math.exp(-dt * 0.8); if (k.v < 2.5 && !k.bot) k.v = 2.5;
            }
          }
          if (k.turbo > 0 && Math.random() < dt * 30) O.parAt(k.x - Math.sin(k.a) * 1.4, 0.35, k.z - Math.cos(k.a) * 1.4, 2, 0xff8a3d, 2.5, 0.12);
          if (!k.bitti && k.tur >= TUR) { k.bitti = true; k.bitisSn = t0; O.cal("kazan", 0.6); }
        });
        for (let a = 0; a < karts.length; a++) for (let b = a + 1; b < karts.length; b++) { const A = karts[a], B = karts[b], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 1; if (d < 2.0) { const it = (2.0 - d) / 2; A.x -= dx / d * it; A.z -= dz / d * it; B.x += dx / d * it; B.z += dz / d * it; if ((!A.bot || !B.bot) && Math.abs(A.v) + Math.abs(B.v) > 5 && (!A.kcT || O.zaman() - A.kcT > 0.5)) { A.kcT = O.zaman(); O.cal("aracCarp", 0.55); } } }
        siraHesapla();
        if (iki ? karts.some(k => k.bitti) : karts[0].bitti) { bitis = true; bitisT = 0; hud("🏁"); }
        O.sesDongu("arabaMotor", 0.2, 0.55 + Math.abs(karts[0].v) * 0.045);
        sahne_(dt); if (!bitis) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(karts[i], H, dt || 0.033); }); }
        else girdiOku(karts[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); geri = 0; const gi = 20; karts.forEach((k, i) => { const j = gi - i * 5 + (i % 2 ? 2 : 0), c = YOL[j], t = TEG[j], nn = [-t[1], t[0]], yan = (i % 2 ? 1.8 : -1.8); k.x = c[0] + nn[0] * yan; k.z = c[1] + nn[1] * yan; k.a = Math.atan2(t[0], t[1]); k.idx = j; k.tur = 0; k.v = 7; k.turbo = i === 0 ? 1 : 0; k.sal = i === 0 ? 0.6 : 0; });
        karts[0].a += 0.12; sahne_(0.05); siraHesapla(); hud("🏁 1/" + TUR);
        if (iki) { const p = karts[0]; kamAyarla(kamB[0], p, 11.5, 6.7, 3.5, 0.8); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
