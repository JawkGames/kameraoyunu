import { yeniGorev } from "./yeni-portfoy.js";
// Ortak gökyüzü, görüş mesafesi ve uzak manzara. Oyun nesneleri dünya koordinatlarında kalır.
const TEMALAR = {      // gerçekçi gündüz gökleri: soluk mavi tepe, puslu açık ufuk; sırtlar uzak, sisli orman ve kaya tonlarında
  kir: { sis: 0xb9c6cc, uzak: [78, 176], gok: ["#4a76a8", "#8fb0cb", "#c4d0d4"], sirt: [0x445a46, 0x6e7e86] },
  orman: { sis:0xaab9b1, uzak:[41,147], gok:["#577176","#93a8a6","#b3c0b8"], sirt:[0x374d43,0x697d78], relief:32, bulut:.7 },
  hangar: { sis:0x89908c, uzak:[42,123], gok:["#4e5d63","#78898b","#9da6a1"], sirt:[0x515e56,0x687876], relief:18, bulut:.62 },
  atolye: { sis:0x686967, uzak:[27,84], gok:["#303738","#5a625f","#686967"] },
  aksamYol: { sis:0x7e8995, uzak:[31,149], gok:["#3a4c67","#66758e","#cb937e"], bulut:.82 },
  sehirMotor: { sis:0x8698a3, uzak:[33,159], gok:["#334c6a","#8ba4b8","#aeb9bc"], bulut:.86 },
  pist: { sis: 0x98a6a9, uzak: [32, 132], gok: ["#475660", "#84919a", "#a3afb1"], sirt: [0x48594b, 0x647478], relief: 7, bulut: .92 },
  sehir: { sis: 0xbcc5ca, uzak: [78, 175], gok: ["#4d76a3", "#93b1c9", "#c6ced2"], sirt: [0x4d5b52, 0x737f8a] },
  dag: { sis: 0xc3ccd4, uzak: [87, 206], gok: ["#4373a9", "#8fb0cf", "#c9d2da"], sirt: [0x4f5e66, 0x7f8f9c] },
  col: { sis: 0xd2c1a7, uzak: [67, 175], gok: ["#5a7fa8", "#a3b8c6", "#dccbb0"], sirt: [0x8a6a52, 0xa08a74] },
  deniz: { sis: 0xb4c5cc, uzak: [78, 182], gok: ["#3f71a6", "#87abc8", "#bccbd1"], sirt: [0x4c645c, 0x768b92] },
  tunel: { sis:0x090c0f, uzak:[3.8,15], gok:["#060709","#0b0e11","#090c0f"], sapma:true },
  klinik: { sis:0x1b2222, uzak:[4.6,34], gok:["#0d1415","#1a2425","#1b2222"], sapma:true },
  cati: { sis:0x495865, uzak:[39,180], gok:["#25374b","#4a5d70","#727d88"], sirt:[0x344951,0x53676f], relief:16, bulut:.74 },
  sahilsis: { sis:0x54646a, uzak:[39,180], gok:["#263846","#516478","#68777b"], sirt:[0x465555,0x657679], relief:13, bulut:.58 },
  sualti: { sis: 0x0b222a, uzak: [9, 57], gok: ["#28434e", "#102e3a", "#0b222a"] },
  savas: { sis: 0x524e49, uzak: [20, 88], gok: ["#30353a", "#4b4f51", "#665d51"], kapali: true },
  uzay: { sis: 0x0c0f18, uzak: [48, 210], gok: ["#05070d", "#0d111d", "#0c0f18"] },
  nehir: { sis: 0x2f3a3d, uzak: [16, 92], gok: ["#161d22", "#2b363d", "#3f4a4e"], sirt: [0x1b2622, 0x303c3a], kapali: true },      // bulutlu akşam nehri: koyu, nemli, sisli
  karAksam: { sis: 0x4f5965, uzak: [20, 118], gok: ["#18202b", "#344050", "#5a6571"], sirt: [0x26303a, 0x4d5762], kapali: true },      // kararan karlı dağ: soğuk mavi saat
  salon: { sis: 0x4c5054, uzak: [35, 105], gok: ["#2a2e33", "#4e555b", "#4c5054"] }
};

const OYUN_TEMALARI = {
  pist: "gokart",
  aksamYol: "araba",
  sehirMotor: "motor",
  dag: "ipcambazi",
  nehir: "kano",
  karAksam: "kayak",
  col: "kepce",
  savas: "tank sovalye",
  orman: "kosu",
  sualti: "denizalti",
  salon: "boks hokey bowling"
};

export default function atmosferKur(THREE, sahne, dokuYap) {
  // Gök küresi opak nesnelerden SONRA çizilir (renderOrder 1): nesnelerin önünde kalan pikseller derinlik sınamasında elenir,
  // tüm ekranı boyayıp üstüne yeniden çizme yapılmaz. Yarıçap kamera menzilinin (400) hemen içinde: ufuk zemini ve sırtlar kürenin içinde kalır.
  const gok = new THREE.Mesh(new THREE.SphereGeometry(390, 40, 24), new THREE.MeshBasicMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false
  }));
  gok.renderOrder = 1;
  const ufuk = new THREE.Group();
  sahne.add(gok, ufuk);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), new THREE.MeshBasicMaterial({ fog: false }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.y = -0.16;
  ufuk.add(zemin);

  const tonlar = new Map();
  const k = new THREE.Color();
  let isik;
  let secim, derinVadi = false;
  // Tüm gündüz temaları aynı kesintisiz yoğunluk alanını paylaşır.
  let bulut;
  function bulutKatmani() {
    if (bulut) return bulut;
    bulut = document.createElement("canvas");
    const w = bulut.width = 1024, h = bulut.height = 256;
    const c = bulut.getContext("2d"), img = c.createImageData(w, h);
    let seed = 903;
    const grid = Float32Array.from({length: 65536}, () =>
      ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296));
    const mix = (a,b,t) => a + (b-a)*t;
    const yum = t => t*t*(3-2*t);
    function noise(u,v,n) {
      const x = u*n, y = v*n, ix = Math.floor(x), iy = Math.floor(y);
      const a = yum(x-ix), b = yum(y-iy);
      const i = ix & (n-1), j = (ix+1) & (n-1), k = (iy&255)*256, l = ((iy+1)&255)*256;
      return mix(mix(grid[k+i],grid[k+j],a),mix(grid[l+i],grid[l+j],a),b);
    }
    const field = new Float32Array(w*h);
    for (let y=36; y<h; y++) for (let x=0; x<w; x++) {
      const u=x/w, v=y/520 + y*y/180000;
      field[y*w+x] = noise(u,v,8)*0.46 + noise(u,v,16)*0.26 + noise(u,v,32)*0.14 +
        noise(u,v,64)*0.08 + noise(u,v,128)*0.04 + noise(u,v,256)*0.02;
    }
    for (let y=42; y<h; y++) for (let x=0; x<w; x++) {
      const i=y*w+x, d=field[i], dens=Math.min(1, Math.max(0,(d-0.49)*4.8));
      if (!dens) continue;
      const light=Math.max(0,Math.min(1,0.74 + 3.2*(d-field[(y-6)*w+((x+3)%w)]) - 0.25*dens));
      img.data[i*4]=147+108*light; img.data[i*4+1]=174+79*light; img.data[i*4+2]=201+44*light;
      img.data[i*4+3]=245*yum(dens)*Math.min(1,(y-42)/64,(h-y)/38);
    }
    c.putImageData(img,0,0);
    return bulut;
  }

  // Çok katmanlı kapalı hava: üstten yaygın soğuk gün ışığı, ufukta soluk kuru toz.
  // Azimut periyodik: kamera dönerken equirectangular dikiş görünmez.
  function kapaliGok(c, w, h) {
    const img = c.createImageData(w, h), mix = (a,b,t) => a + (b-a)*t;
    const smooth = t => t*t*(3-2*t);
    const hash = (x, y) => ((Math.imul(x + 173, 374761393) ^ Math.imul(y + 55, 668265263)) >>> 0) / 4294967295;
    function noise(u,v,n,m) {
      const x=u*n, y=v*m, ix=Math.floor(x), iy=Math.floor(y);
      const tx=smooth(x-ix), ty=smooth(y-iy), a=(ix+n)%n, b=(a+1)%n;
      return mix(mix(hash(a,iy),hash(b,iy),tx),mix(hash(a,iy+1),hash(b,iy+1),tx),ty);
    }
    for(let y=0;y<h;y++){
      const v=y/(h-1), up=Math.max(0,1-v*2), horizon=Math.exp(-Math.pow((v-.40)/.15,2.0));
      const merge=smooth(Math.max(0,Math.min(1,(v-.38)/.11)));
      for(let x=0;x<w;x++){
        const u=x/w, ii=4*(y*w+x), wind=v*.14;
        const strata = .54*noise((u+wind)%1,v,7,19)+.25*noise(u,v,19,48)+.13*noise(u,v,43,91)+.08*noise(u,v,91,179);
        const bank = .48 + .52*Math.sin((u-.27)*Math.PI*2)**2;
        const light = (strata-.53)*(25+28*up) + horizon*(8+9*bank);
        img.data[ii]   = mix(mix(72,43,up) + light + 11*horizon, 0x52, merge);
        img.data[ii+1] = mix(mix(72,49,up) + light + 5*horizon, 0x4e, merge);
        img.data[ii+2] = mix(mix(72,54,up) + light - 2*horizon, 0x49, merge);
        img.data[ii+3] = 255;
      }
    }
    c.putImageData(img,0,0);
  }

  function gokDoku(tema) {
    return dokuYap(1024, 512, (c, w, h) => {
      if (tema.kapali) { kapaliGok(c, w, h); return; }
      const g = c.createLinearGradient(0, 0, 0, h * 0.52);
      g.addColorStop(0, tema.gok[0]); g.addColorStop(0.64, tema.gok[1]); g.addColorStop(1, tema.gok[2]);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (tema === TEMALAR.uzay) {
        let tohum = 2299;
        const rast = () => (tohum = (Math.imul(tohum, 1664525) + 1013904223) >>> 0) / 4294967296;
        for (let i = 0; i < 65; i++) {
          const x = rast() * w, y = h * 0.36 + Math.sin(x / w * 2 * Math.PI) * 76 + rast() * 66;
          const r = 15 + rast() * 56;
          for (const ox of [-w, 0, w]) {
            const cx = x + ox, glow = c.createRadialGradient(cx, y, 0, cx, y, r);
            glow.addColorStop(0, i % 2 ? "rgba(81,112,188,.13)" : "rgba(141,99,147,.11)");
            glow.addColorStop(1, "rgba(110,110,160,0)");
            c.fillStyle = glow; c.fillRect(cx - r, y - r, r * 2, r * 2);
          }
        }
        for (let i = 0; i < 2100; i++) {
          const x = rast() * w, y = rast() * h, b = 0.55 + rast() ** 5 * 1.9;
          c.fillStyle = i % 6 ? "rgba(221,233,255,.62)" : "rgba(255,213,171,.81)";
          c.fillRect(x, y, b, b);
        }
        return;
      }
      if (!tema.sirt) return;
      // Güneş ve saçılma göğe bir kere işlenir. Küre dikişinde azimut sarılır.
      c.save();
      const x = w * (0.5 - Math.atan2(12, 14) / (2 * Math.PI));
      const y = h * (0.5 - Math.atan2(26, Math.hypot(12, 14)) / Math.PI);
      c.translate(x, y); c.scale(1.65, 1);
      const hale = c.createRadialGradient(0, 0, 0, 0, 0, 180);
      hale.addColorStop(0, "#fffef1"); hale.addColorStop(0.032, "#fffce6");
      hale.addColorStop(0.045, "#fff4c6ca"); hale.addColorStop(0.16, "#ffeac472");
      hale.addColorStop(0.55, "#ffeaca25"); hale.addColorStop(1, "#ffeed000");
      c.fillStyle = hale; c.fillRect(-180,-180,360,360);
      c.restore();
      c.save();
      c.globalAlpha = tema.bulut ?? (tema === TEMALAR.col ? 0.35 : 0.86);
      c.drawImage(bulutKatmani(), 0, 0);
      c.restore();
    });
  }

  function sirtYap(tema) {
    const konum = [], renk = [], yuz = [], dilim = 256, sisRengi = new THREE.Color(tema.sis);
    for (let i = 0; i < dilim; i++) {
      const a = i * Math.PI * 2 / dilim;
      const sirti = Math.sin(a * 4.0) + 0.48 * Math.cos(a * 11 + 0.8) + 0.21 * Math.sin(a * 27) + 0.08 * Math.cos(a * 59) + 0.12 * Math.sin(a * 83);
      const kar = tema === TEMALAR.dag, sahil = tema === TEMALAR.deniz;
      const yuk = tema.relief ?? (kar ? 42 : sahil ? 15 : 27);
      const yaricap = [108, 127, 149, 170, 202, 229, 249, 278];
      const yarik = Math.sin(a * 19 + 1.2) * 0.95 + Math.cos(a * 33) * 0.26;
      const yukseklik = [-2, yuk * (0.25 + sirti * 0.11 + yarik * 0.07), yuk * (0.51 + sirti * 0.19), -3,
        yuk * (0.57 + sirti * 0.12 - yarik * 0.10), yuk * (0.89 + sirti * 0.33), yuk * (1 + sirti * 0.45), -3];
      const renkler = [tema.sis, tema.sirt[0], tema.sirt[0], tema.sis,
        tema.sirt[1], kar ? 0x7799b9 : tema.sirt[1], kar ? 0xd3edff : tema.sirt[1], tema.sis];
      for (let j = 0; j < yaricap.length; j++) {
        const r = yaricap[j] + (Math.sin(a * 7 + j) + 0.36 * Math.cos(a * 19 - j * 2)) * (j ? 7 : 0);
        konum.push(Math.sin(a) * r, yukseklik[j], Math.cos(a) * r);
        const gunesYonu = Math.cos(a - 0.86);
        const sis = j === 0 || j === 3 || j === 7 ? 1 : j < 3 ? 0.13 : 0.32;
        k.set(renkler[j]).multiplyScalar(0.89 + 0.14 * Math.cos(a * 9 + j) + yarik * 0.09 + gunesYonu * 0.15)
          .lerp(sisRengi, sis).toArray(renk, renk.length);
        if (j + 1 < yaricap.length) {
          const n = i * yaricap.length + j, m = (i + 1) % dilim * yaricap.length + j;
          yuz.push(n, n + 1, m, m, n + 1, m + 1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(renk, 3));
    geo.setIndex(yuz);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  }

  const gunduz = gok.material;
  const yukseklik = { value: 0 };
  let yuksekGok, yukselis = false;
  function yuksekGokYap() {
    const yildiz = gokDoku(TEMALAR.uzay);
    const mat = new THREE.MeshBasicMaterial({ map: gunduz.map, side: THREE.BackSide, fog: false, depthWrite: false });
    mat.onBeforeCompile = shader => {
      shader.uniforms.yukseklik = yukseklik;
      shader.uniforms.yildizDoku = { value: yildiz };
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float yukseklik;\nuniform sampler2D yildizDoku;")
        .replace("#include <map_fragment>", `#include <map_fragment>
          float h = yukseklik;
          vec2 uv = vMapUv;
          float atmosfer = smoothstep(16.0, 69.0, h);
          vec3 aksam = mix(vec3(0.87, 0.31, 0.14), vec3(0.11, 0.21, 0.49), smoothstep(0.37, 0.77, uv.y));
          vec3 gece = mix(vec3(0.092, 0.123, 0.229), vec3(0.009, 0.021, 0.070), smoothstep(0.35, 0.88, uv.y));
          vec3 uzay = texture2D(yildizDoku, uv).rgb;
          vec3 alt = mix(diffuseColor.rgb, vec3(0.26,0.49,0.81), smoothstep(12.0, 46.0, h) * 0.33);
          alt = mix(alt, aksam, atmosfer);
          alt = mix(alt, gece + uzay * 0.24, smoothstep(70.0, 117.0, h));
          float a = uv.x * 6.283185;
          float perde = uv.y - 0.51 - sin(3.0*a + 0.5*sin(4.0*a))*0.095 - sin(7.0*a)*0.04;
          float isik = exp(-abs(perde)*31.0) * (0.42+0.58*pow(abs(sin(35.0*a+sin(9.0*a))),2.0));
          float ikinci = exp(-abs(perde + 0.081 + sin(a*11.0)*0.03)*38.0)*0.53;
          float aurora = smoothstep(92.0, 142.0, h)*(1.0-smoothstep(174.0, 224.0, h));
          alt += isik * aurora * vec3(0.035,0.58,0.35) + ikinci * aurora * vec3(0.34,0.22,0.53);
          diffuseColor.rgb = mix(alt, uzay, smoothstep(176.0, 250.0, h));
        `);
    };
    return mat;
  }

  function sec(id) {
    const temel = id === "ip2" ? "ipcambazi" : id.replace(/2$/, "");
    const yeni = yeniGorev(id);
    const ad = yeni?.tema || Object.keys(OYUN_TEMALARI).find(a => OYUN_TEMALARI[a].split(" ").includes(temel)) || "kir";
    yukselis = temel === "ziplama";
    derinVadi = temel === "ipcambazi" || yeni?.altGorunur === false;
    if (ad === secim) {
      gok.material = yukselis ? (yuksekGok ||= yuksekGokYap()) : gunduz;
      return;
    }
    if (!tonlar.has(ad)) {
      const t = TEMALAR[ad], doku = gokDoku(t);
      doku.wrapT = THREE.ClampToEdgeWrapping;
      tonlar.set(ad, { doku, sirt: t.sirt ? sirtYap(t) : null });
    }
    const oncekiSirt = tonlar.get(secim)?.sirt;
    if (oncekiSirt) ufuk.remove(oncekiSirt);
    secim = ad;
    isik?.(ad);
    const tema = TEMALAR[ad], { doku, sirt } = tonlar.get(ad);
    if (sirt) ufuk.add(sirt);
    gunduz.map = doku;
    // Match horizon and display-space fog instead of tonemapping these
    // deliberately color-matched backdrops a second time.
    gunduz.toneMapped = ad !== "sualti" && ad !== "savas" && !tema.sapma; gunduz.needsUpdate = true;
    gok.material = yukselis ? (yuksekGok ||= yuksekGokYap()) : gunduz;
    zemin.material.color.set(tema.sis);
    sahne.fog.color.set(tema.sis);
    [sahne.fog.near, sahne.fog.far] = tema.uzak;
  }

  function izle(kamera) {
    gok.position.copy(kamera.position);
    yukseklik.value = kamera.position.y;
    ufuk.visible = !yukselis || yukseklik.value < 63;
    zemin.visible = !derinVadi && !!tonlar.get(secim)?.sirt;
    ufuk.position.set(kamera.position.x, 0, kamera.position.z);
  }

  sec("kosu");
  return { sec, izle, isikBagla(fn) { isik = fn; fn(secim); } };
}
