// Interactive Game — ORTAÇAĞ ŞÖVALYESİ: KILIÇ SAVAŞI (1P FPS)
// Boks gibi birinci şahıs görünüm: oyuncu görünmez, sadece zırhlı şövalye kolları, kılıç ve kalkan görünür.
// Gelen ortaçağ askerlerini sağ/sol/üst kılıç darbeleriyle kes; saldırı anında kalkan kaldırıp savun!
import ortakKur from "./yeniOrtak.js";
import { ES } from "./insan.js";

export default function sovalyeKur(O) {
  const K = ortakKur(O);
  const { THREE, PI, p, sil, kure, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, ag, grupYap, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);

  let grup, fpsGrup, kilicGrup, kalkanGrup, dusmanlar = [];
  let can = 100, skor = 0, kombo = 0, dalga = 1, kesilen = 0, sure = 0, dogmaT = 0;
  let kalkanAcik = false, savurma = { t: 0, yon: 0, vurdu: false };
  // Kamera: kılıç sağ ele, kalkan sol ele doğrudan bağlı (ElHedef: bilek omuza göre, oyuncunun gövde genişliğiyle ölçeklenir).
  // Vuruş yalnız kılıç namlusu askere gerçekten değerken ve namlu ucu savrulurken sayılır (namluTara).
  const elHedef = { sag: null, sol: null }, _a = new THREE.Vector3(), _b = new THREE.Vector3();
  let ucOnce = null, savurSesT = 0;
  const VURUS_HIZ = 3.2, NAMLU_R = 0.36, DUR_Z = 0.95;      // m/sn namlu ucu hızı, askerin gövde yarıçapı + namlu payı, askerin durduğu z
  let bitti = false;

  // ---- Avlu: taranmış kale parçaları (assets/model/kale.glb), ıslak arnavut kaldırımı, sur dibinde ot ----
  const V = O.V, B = O.B;
  function kaleKur(g) {
    const D = new THREE.Group();      // durağan yapı ve eşya: inince malzemeye göre tek ağa pişer (yüzlerce çizim çağrısı yerine birkaç)
    const parca = (tek, x, z, ry = 0, y = 0, olcek = 1) => { const k = V.kopya("kale", { tek, x, y, z, ry, olcek }); D.add(k); return k; };
    const yuk = (x, z) => (B.gur(x * .35 + 7, z * .35) - .5) * .09 + (B.gur(x * 1.3, z * 1.3 + 9) - .5) * .03;
    const zm = V.pbr("arnavut", { esle: "zemin", islak: .46, normal: 1.35, renk: 0xb8afa2, karistir: true, ikinci: { ad: "camur", maske: "gurultu", oran: .30, keskin: .10, sik: .20 } });
    const zemin = new THREE.Mesh(B.yuzeyGeo(B.aralik(-17, 17, 60), B.aralik(-46, 14, 100), yuk), zm); zemin.receiveShadow = true; g.add(zemin);
    // Surlar: solda kemerli yürüyüş yolu, sağda düz sur + merdiven, karşıda kapı, köşelerde kuleler
    for (let k = 0; k < 4; k++) { const z = 6 - k * 14.7; parca(k % 2 ? "sur" : "sur2", -11.8, z, 0); parca("yol", -9.1, 6 - k * 14.5, 0); parca(k % 2 ? "sur2" : "sur", 10.6, z, PI); }
    parca("merdiven", 8.0, -26.5, PI);
    parca("kapi", 0, -37.4, PI / 2); for (const s of [-1, 1]) parca(s < 0 ? "sur2" : "sur", s * 11.05, -37.4, PI / 2);
    parca("kule", -15.6, -41.5, .4); parca("kule", 16.4, -40.5, 2.1); parca("kule", 13.6, -73, 1, 1.5, 1.35); parca("sur", 21, -58, .3, 1);
    // Kapı kanatları açık; dışarıda sis içinde yol
    for (const s of [-1, 1]) { const k = V.kopya("kaleKapi", { tek: s < 0 ? "sol" : "sag", x: s * 2.15, y: 2.2, z: -35.4, ry: s * 1.25, olcek: 1.5 }); D.add(k); }
    const dis = new THREE.Mesh(B.yuzeyGeo(B.aralik(-60, 60, 40), B.aralik(-150, -38.6, 50), (x, z) => -.12 + B.gur(x * .06, z * .06) * 2.2 * B.smooth(4, 18, Math.abs(x))), V.pbr("cimKaya", { esle: "zemin", karistir: true })); dis.receiveShadow = true; g.add(dis);
    // Avlu eşyası
    const ekle = (ad, x, z, a = {}) => D.add(V.kopya(ad, { x, z, ...a }));
    ekle("kuyu", -5.9, -21, { ry: .5 }); ekle("atArabasi", 5.6, -14.6, { ry: -.55 }); ekle("balista", -5.2, -30.5, { ry: 2.7 }); ekle("atArabasi", -6.6, 2.5, { ry: 1.2 });
    for (const [x, z, t, ry, y] of [[-6.4, -9.6, "a", 0], [-6.95, -10.35, "a", 1], [-6.2, -10.5, "a", 2], [7.7, -5.4, "a", 1], [8.3, -6.1, "a", 2], [7.4, -20.6, "a", .4], [6.7, -7.4, "kirik", 2.2], [-5.3, -11.5, "kirik2", .8], [7.95, -5.7, "a", .3, .92], [8.3, -20.0, "a", 1.4], [-6.6, -26, "a", 2]]) ekle("fici", x, z, { tek: t, ry, y: y || 0 });
    for (const [x, z, ry, y, ad] of [[6.6, -10.4, .3, 0, "kasa"], [7.3, -10.0, -.4, 0, "kasa"], [6.9, -10.2, .1, .35 * 1.7, "kasa"], [-6.1, -14.6, .7, 0, "kasa"], [-7.0, -34, .2, 0, "kasa"], [6.6, -31.6, -.2, 0, "kasa"], [6.8, -32.6, .4, 0, "kasa"]]) ekle(ad, x, z, { ry, y, olcek: 1.7 });
    // Sur dibine dökülmüş taşlar
    const tas = V.sacilim("kayalar2:r8", 26, { uzak: [9, 26, 90] }), R = B.rasgele(5); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; tas.koy(i, s * (s > 0 ? 8.5 + R() * .7 : 6.4 + R() * .8), -.04, 8 - i * 1.7 - R(), R() * 6, .22 + R() * .4); } g.add(tas.g);
    const cim = B.cimAlani({ n: 4200, S: 24, boy: .22, tel: 7, yuk: "0.02", maske: "( smoothstep( 5.6, 7.2, abs( p.x + .5 ) ) * smoothstep( 9.6, 9.0, abs( p.x ) ) * step( - 36., p.y ) * smoothstep( .40, .62, gT( p * .6 ) ) )", renk: [[.05, .06, .02], [.20, .22, .07]], kuruPay: .45 }); g.add(cim);
    // Sancaklar
    const sm = sancakMalz(); for (const [x, z, ry, y, o] of [[9.18, -4, -PI / 2, 5.6, 1], [9.18, -17.5, -PI / 2, 5.6, 1], [-7.36, -8.9, PI / 2, 6.2, .8], [-7.36, -23.6, PI / 2, 6.2, .8], [-5.4, -36.05, 0, 6.1, 1.15], [5.4, -36.05, 0, 6.1, 1.15]]) { const m = new THREE.Mesh(sancakGeo(), sm); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(o); m.castShadow = true; g.add(m); const c = new THREE.Mesh(sil(10), V.pbr("ahsapEski", { tekrar: [1, 3] })); c.position.set(x, y + .02, z); c.rotation.set(0, ry, PI / 2); c.scale.set(.035 * o, 1.62 * o, .035 * o); g.add(c); }
    // Mangallar ve ateş
    atesler = []; for (const [x, z, isik] of [[-4.7, -4.2, 26], [4.9, -4.6, 26], [-4.5, -17.5, 34], [5.0, -21, 34]]) { ekle("mangal", x, z, { ry: x * 2 }); const a = O.ates.ates({ boy: 1.05, en: .78, guc: 1.1, dumanBoy: 4.6, kiv: 22, isik, isikR: 13 }); a.position.set(x, .84, z); g.add(a); atesler.push(a); }
    for (const [x, z] of [[-2.75, -36.0], [2.75, -36.0]]) { const a = O.ates.ates({ boy: .62, en: .42, guc: 1.2, dumanBoy: 2.4, kiv: 10 }); a.position.set(x, 3.0, z); g.add(a); atesler.push(a); }
    const on = new THREE.Vector3(); g.add(V.pisir(D, { bol: n => n.getWorldPosition(on).z > -15 ? "on" : "arka" }));
  }
  let atesler = [], _sg = null;
  function sancakGeo() { if (_sg) return _sg; const g = new THREE.PlaneGeometry(1.35, 2.9, 14, 26), v = g.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i) - 1.45, u = -y / 2.9; v.setXYZ(i, x * (1 - .06 * u), y - (u > .86 ? (u - .86) * 2.4 * (.35 - Math.abs(Math.abs(x) - .34)) : 0), .10 + .05 * Math.sin(x * 8 + u * 2) * u + .03 * Math.sin(x * 17 + u * 9) * u); } g.computeVertexNormals(); return _sg = g; }
  // Sancak: keten dokuma, solmuş kırmızı zemin, altın haç; alt kenarı yıpranmış, rüzgârda dalgalanır
  function sancakMalz() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 512; const x = c.getContext("2d"), r = B.rasgele(3); x.fillStyle = "#5c1512"; x.fillRect(0, 0, 256, 512); x.strokeStyle = "#a98a43"; x.lineWidth = 9; x.strokeRect(13, -20, 230, 505); x.lineWidth = 3; x.strokeRect(24, -20, 208, 494);
    x.fillStyle = "#b3924a"; x.save(); x.translate(128, 205); for (let k = 0; k < 4; k++) { x.rotate(PI / 2); x.beginPath(); x.moveTo(-9, 0); x.lineTo(-34, -86); x.quadraticCurveTo(0, -70, 34, -86); x.lineTo(9, 0); x.fill(); } x.beginPath(); x.arc(0, 0, 17, 0, 7); x.fill(); x.restore();
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < .6 ? "20,10,8" : "150,120,90"},${r() * .10})`; x.fillRect(r() * 256, r() * 512, 1 + r() * 26, 1 + r() * 5); } const g = x.createLinearGradient(0, 300, 0, 512); g.addColorStop(0, "rgba(15,8,5,0)"); g.addColorStop(1, "rgba(15,8,5,.55)"); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
    x.globalCompositeOperation = "destination-out"; for (let i = 0; i < 64; i++) { const a = r() * 256; x.beginPath(); x.moveTo(a - 3 - r() * 6, 512); x.lineTo(a, 512 - r() * r() * 70); x.lineTo(a + 3 + r() * 6, 512); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = V.aniso; const k = V.set("keten", 4, 8), m = new THREE.MeshStandardMaterial({ map: t, normalMap: k.normalMap, normalScale: new THREE.Vector2(.7, .7), roughness: .92, metalness: 0, side: THREE.DoubleSide, alphaTest: .5, alphaToCoverage: true }); m.customProgramCacheKey = () => "sancak";
    m.onBeforeCompile = s => { V.ortakUniform(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uSaat;").replace("#include <begin_vertex>", "#include <begin_vertex>\n { float u = - position.y / 2.9, f = uSaat * 1.7 + modelMatrix[ 3 ].z; transformed.z += ( sin( f - position.y * 1.4 ) * .10 + sin( f * 2.3 + position.x * 3. - position.y * 2.6 ) * .035 ) * u; transformed.x += sin( f * .8 ) * .05 * u; }"); }; return m;
  }

  // ---- Kamera önü: taranmış kılıç, ortasından kavranan yuvarlak kalkan, plaka zırh eldivenler (kol yok) ----
  function fpsSilahKur(g) {
    fpsGrup = new THREE.Group(); fpsGrup.position.set(0, 1.72, 2.85);
    kilicGrup = new THREE.Group();      // namlu +y; balçak y = .15, namlu ucu y ≈ 1.22 (namluTara bu ölçüyü kullanır)
    const sagKol = O.fpsElYap(1, "zirh", { sadeceEl: true }); sagKol.position.set(0.06, -0.064, 0.108); sagKol.rotation.set(0.14, 0.53, -1.14); sagKol.scale.multiplyScalar(0.94); kilicGrup.add(sagKol);
    kilicGrup.add(V.kopya("kilic", { y: .436, z: .02, ry: PI / 2, olcek: 1.1 }));
    kilicGrup.position.set(0.42, -0.34, -0.78); kilicGrup.rotation.set(-0.32, 0.22, 0.18); fpsGrup.add(kilicGrup);
    kalkanGrup = new THREE.Group(); const KULP = { x: 0, y: 0.03, z: 0.07 };
    const solKol = O.fpsElYap(-1, "zirh", { sadeceEl: true }); solKol.position.set(KULP.x - 0.06, KULP.y - 0.084, KULP.z + 0.088); solKol.rotation.set(0.14, -0.53, 1.14); solKol.scale.multiplyScalar(0.94); kalkanGrup.add(solKol);
    kalkanGrup.add(V.kopya("kalkan", { x: KULP.x, y: KULP.y, z: .028 }));
    kalkanGrup.position.set(-0.46, -0.34, -0.72); kalkanGrup.rotation.set(0.08, 0.42, -0.06); fpsGrup.add(kalkanGrup); g.add(fpsGrup);
  }

  // ---- Askerler: plaka zırhlı, iskeletli şövalye (insan.js); havuzdan. agir: uzun kalkanlı, iki vuruşluk ----
  const TUNIK = [null, [.10, .16, .30], [.13, .20, .10], [.30, .20, .07]]; let havuz = [];
  function askerYap(agir, no) {
    const tn = agir ? null : TUNIK[no % 4], I = O.insan.yap("sovalye", { es: ES.sovalye, boy: agir ? 1.95 : 1.86, malz: m => {
      m.envMapIntensity = m.userData.ortam = 1.15; if (/cloth/i.test(m.name) && tn) { m.customProgramCacheKey = () => "tunik" + tn; m.onBeforeCompile = s => { V.ortakUniform(s); s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>\n diffuseColor.rgb = dot( diffuseColor.rgb, vec3( .5, .3, .2 ) ) * vec3( ${tn.map(x => (x * 6).toFixed(3)).join()} );`); }; } else if (!agir && no % 2) m.color.multiplyScalar(.62); } });
    I.tuttur("R", V.kopya("kilic", { y: .38 * .92, olcek: .92 })); if (agir) I.tuttur("L", V.kopya("kalkanUzun", { y: -.10, z: .06 }), { don: -PI / 2 });
    I.agir = agir; I.kok.visible = false; grup.add(I.kok); return I;
  }
  // Kılıç kolu anahtar kareleri (asker +z'ye bakar, sağ eli -x): [t, { r: el, b: namlu yönü, k: yumruk yönü, g: gövde dönüşü, d: kalça }]
  const DURUS = { r: [-.27, 1.12, .36], b: [.16, .86, .46], k: [.1, -.45, .9], g: [.05, -.12, 0], d: [0, -.05, 0] };
  const KALDIR = [[0, DURUS], [.55, { r: [-.40, 1.62, .06], b: [-.12, .55, -.82], k: [0, .75, .6], g: [-.10, -.52, .06], d: [0, -.07, -.05] }], [1, { r: [-.34, 1.76, -.04], b: [-.05, .30, -.95], k: [0, .85, .4], g: [-.16, -.60, .08], d: [0, -.06, -.07] }]];
  const INDIR = [[0, KALDIR[2][1]], [.30, { r: [-.16, 1.70, .46], b: [.02, .72, .68], k: [0, -.55, .8], g: [.12, -.05, 0], d: [0, -.10, .14], dog: 1 }], [.52, { r: [.10, 1.14, .66], b: [.26, -.12, .95], k: [.15, -.95, -.1], g: [.34, .48, -.06], d: [0, -.16, .22], dog: 1 }], [1, { r: [.26, .84, .44], b: [.62, -.46, .62], k: [.3, -.8, -.4], g: [.36, .62, -.06], d: [0, -.15, .20] }]];
  function askerPoz(d, dt, zm) {
    const I = d.I, P = { bas: [0, 0, 0] }, S = O.insan; let k = DURUS, sol = I.agir ? { p: [.26, 1.20, .36], b: [.05, 1, .05], k: [-1, 0, .22] } : { p: [.34, 1.02, .30], b: [.2, .5, .8], k: [-.3, -.3, .8] };
    if (d.durum === "yuru" && !(d.sersem > 0)) { d.faz = (d.faz || Math.random()) + dt / S.adim(P, d.faz || 0, d.hiz, { agir: I.agir }).T; const f = S.adim(P, d.faz, d.hiz, { agir: I.agir }), y = Math.sin(f.tek) * .05; k = { r: [-.30, 1.10 + y, .30 + y * 1.5], b: [.10, .93, .34 + y], k: [.1, -.35, .93], g: P.gogus, d: P.kalca }; sol.p[2] -= y; sol.p[1] -= y * .5; }
    else { const n = d.durum === "hazirlan" ? S.kare(KALDIR, sinirla(d.t / .62, 0, 1)) : d.durum === "vur" ? S.kare(INDIR, sinirla(d.t / .36, 0, 1)) : DURUS; k = n; const ne = Math.sin(zm * 2.1 + d.x * 5) * .012; P.ayakL = { p: [.15, .09, .30], yon: .1 }; P.ayakR = { p: [-.17, .09, -.26], yon: -.5 }; P.kalca = [n.d[0], n.d[1] + ne, n.d[2]]; P.kalcaD = [0, n.g[1] * .35, 0]; P.gogus = [n.g[0], n.g[1] * .65, n.g[2]]; P.bas = [-n.g[0] * .8, -n.g[1] * .8, 0]; }
    if (d.sersem > 0) { const s = Math.sin(sinirla(d.sersem / .35, 0, 1) * PI * .5); P.ayakL = { p: [.15, .09, .10], yon: .1 }; P.ayakR = { p: [-.17, .09, -.34], yon: -.5 }; P.kalca = [0, -.07, -.10 * s]; P.gogus = [-.42 * s, .34 * s, .12 * s]; P.bas = [-.35 * s, .3 * s, 0]; k = { r: [-.52, 1.22, .10], b: [-.5, .6, .4], k: [-.2, -.2, .9] }; sol.p = [.50, 1.18, .14]; }
    P.elR = { p: k.r, b: k.b, k: k.k }; P.elL = sol; I.poz(P);
  }
  // Ölüm: dizleri çözülür, geriye ya da yana devrilir, kılıç kolu savrulur; bir süre yerde kalıp batar
  function olumPoz(d) {
    const I = d.I, t = d.t, a = sinirla(t / .85, 0, 1), dus = a * a, c = sinirla(t / .35, 0, 1), y = d.yon; const P = { kalca: [0, -.34 * c * (1 - dus) - .02, -.12 * c], kalcaD: [-.12 * c, y * .3 * dus, 0], bel: [-.10 * c, 0, 0], gogus: [-.20 * c + .16 * dus, y * .25 * c, 0], bas: [-.30 * c + .25 * dus, y * .5 * dus, 0] };
    P.ayakL = { p: [.16 + .06 * dus, .09 + .05 * dus, .10 + .05 * dus], egim: .5 * dus, yon: .5 * dus }; P.ayakR = { p: [-.18 - .12 * dus, .09 + .16 * dus, -.02 + .22 * dus], egim: .3 * dus, yon: -.6 * dus, ac: -.6 }; P.elR = { p: [-.42 - .34 * dus, 1.30 + .12 * dus, .12 * (1 - dus) - .06], b: [-.7, .7, .1], k: [-.5, -.2, .8] }; P.elL = { p: [.46 + .24 * dus, 1.12 + .25 * dus, .14 - .22 * dus] }; I.poz(P);
    I.kok.rotation.x = -PI / 2 * dus * (1 + .05 * Math.sin(sinirla((t - .85) / .25, 0, 1) * PI)); I.kok.position.set(d.x, .17 * dus - Math.max(0, t - 5.2) * .25, d.z - .2 * dus);
  }

  function askerDogur() {
    const agir = dalga >= 2 && Math.random() < 0.38, bos = havuz.filter(I => !I.dolu && I.agir === agir)[0] || havuz.filter(I => !I.dolu)[0]; if (!bos) return;
    const sev = bos.agir ? 2 : 1, serit = (Math.floor(Math.random() * 3) - 1) * 1.45, z = -33 - Math.random() * 5; bos.dolu = true; bos.kok.visible = true; bos.kok.rotation.set(0, 0, 0); bos.kok.position.set(serit, 0, z);
    dusmanlar.push({ I: bos, g: bos.kok, x: serit, z, can: sev, maksCan: sev, hiz: (3.2 + dalga * 0.28 + Math.random() * 0.5) * (O.Z().zor ? 1.15 : O.Z().kolay ? 0.82 : 1), durum: "yuru", t: 0, vurdu: false, sersem: 0, faz: Math.random(), yon: Math.random() < .5 ? -1 : 1 });
  }
  const askerSil = d => { d.I.dolu = false; d.I.kok.visible = false; };

  function kilicSavur(yon) {
    if (bitti || savurma.t > 0.05) return;
    savurma = { t: 0.34, yon, vurdu: false };
    O.cal("kilicSavur", 0.72, yon === 0 ? 0.85 : 1.05);
  }

  // Bir askere kılıç değdi: hasar, geri itme, puan
  function askerVur(d) {
    d.can -= 1; d.sersem = 0.35; d.z -= 1.35; d.vurT = 0.4;
    O.parAt(d.x, 1.35, d.z + 1.35, 12, 0xffd27a, 4.5, 0.11);
    O.cal("kilicVur", 0.8, 0.94 + Math.random() * 0.14);
    O.sarsinti(0.18);
    if (d.can <= 0) {
      d.durum = "olu"; d.t = 0;
      kesilen++; kombo++;
      skor += 25 + Math.min(50, kombo * 5);
      if (kesilen % 5 === 0) dalga++;
      O.cal("zirhDus", 0.8, 0.94 + Math.random() * 0.12);
    } else if (d.durum === "hazirlan") { d.durum = "yuru"; d.t = 0; }
  }
  // Namlu boyunca 9 nokta: savrulurken (uç hızı VURUS_HIZ üstü) gövdesine değen her asker bir kez vurulur
  function namluTara(dt) {
    kilicGrup.updateWorldMatrix(true, false);
    const uc = kilicGrup.localToWorld(_b.set(0, 1.22, 0.02));
    const hiz = ucOnce ? uc.distanceTo(ucOnce) / Math.max(dt, 1e-3) : 0;
    ucOnce = (ucOnce || new THREE.Vector3()).copy(uc);
    savurSesT -= dt;
    if (hiz > VURUS_HIZ * 1.3 && savurSesT <= 0 && savurma.t <= 0) { O.cal("kilicSavur", 0.6, 1); savurSesT = 0.35; }      // elle savurma sesi
    if (hiz < VURUS_HIZ) return;
    for (const d of dusmanlar) {
      if (d.durum === "olu" || d.vurT > 0) continue;
      for (let i = 0; i <= 8; i++) {
        kilicGrup.localToWorld(_a.set(0, 0.25 + i * 0.121, 0.02));
        if (_a.y > 0.3 && _a.y < 2.0 && Math.hypot(_a.x - d.x, _a.z - d.z) < NAMLU_R) { askerVur(d); break; }
      }
    }
  }
  // Kamerada elin yeri (fpsGrup yerel): bilek omuza göre; dirsek-bilek çizgisi namlunun eğimi
  function elYeri(h, yon, gen, oran) {
    if (!h || h.g < 0.4) return null;
    const k = (h.x - h.sx) / gen * yon, vv = (h.sy - h.y) / (gen * oran), on = h.z && h.ez ? sinirla((h.ez - h.z) / gen, 0, 1.2) : 0;
    const fx = h.x - h.ex, fy = (h.ey - h.y) * oran;
    return { x: yon * (0.3 + k * 0.42), y: sinirla(-0.12 + vv * 0.3, -0.56, 0.4), z: -0.62 - on * 0.3, egim: Math.atan2(fx, Math.max(0.02, fy)), on, kalk: vv };
  }

  function hudYaz() {
    hud("⚔ " + skor + "   🛡 " + Math.max(0, Math.round(can)) + "%   💀 " + kesilen + "   " + T("Dalga") + " " + dalga);
  }

  return {
    id: "sovalye",
    ad: "Şövalye Kılıcı",
    elSerbest: true,
    elGerek: true,
    ipucu: "Kılıç sağ elinde, kalkan sol elinde: elin nereye giderse onlar da gider. Kılıcı askere değdirerek savur. Sol elini göğsüne kaldırınca kalkan saldırıyı engeller.",
    ogretici: [
      { tr: "Sağ elini askere doğru savur: kılıç darbesi", a: PZ.onde, b: PZ.direR, efekt: "⚔️", sonuc: "Yaklaşan şövalyeleri kesersin" },
      { tr: "Elini yukarıdan aşağı indir: ağır darbe", a: PZ.yukari, b: PZ.onde, efekt: "💥", sonuc: "Zırhlı askerlerin savunmasını kırar" },
      { tr: "Sol elini göğsüne kaldır: çelik kalkan", a: PZ.onde, b: PZ.yukari, efekt: "🛡️", sonuc: "Düşman kılıcını engelleyip sersemletirsin" }
    ],
    kur() {
      grup = grupYap();
      kaleKur(grup); fpsSilahKur(grup);
      havuz = [0, 1, 2, 3, 4, 5, 6].map(i => askerYap(i > 4, i));      // 5 hafif, 2 ağır asker yeniden kullanılır
    },
    ac() {
      grup.visible = true;
      O.zeminGoster(false);
      hudSifirla();
      dusmanlar.forEach(askerSil);
      dusmanlar = [];
      can = 100; skor = 0; kombo = 0; dalga = 1; kesilen = 0; sure = 0; dogmaT = 0.6;
      kalkanAcik = false; savurma = { t: 0, yon: 0, vurdu: false };
      elHedef.sag = elHedef.sol = null; ucOnce = null; bitti = false;
      O.fov(64);
      O.hPoz.set(0, 1.72, 2.85);
      O.hBak.set(0, 1.52, -4.5);
      hudYaz();
    },
    kapat() {
      grup.visible = false;
      O.zeminGoster(true);
      dusmanlar.forEach(askerSil);
      dusmanlar = [];
    },
    bekle(dt) {
      const zm = O.zaman(); atesler.forEach(a => a.userData.titre(zm)); dusmanlar.forEach(d => askerPoz(d, dt || 0, zm));
      O.hPoz.set(0, 1.72, 2.85);
      O.hBak.set(0, 1.52, -4.5);
    },
    guncelle(dt) {
      if (bitti) return 0;
      sure += dt;
      const zm = O.zaman();
      atesler.forEach(a => a.userData.titre(zm));

      // Klavye kontrolleri (kamera yokken veya ek olarak)
      if (!O.kameraKontrol()) {
        elHedef.sag = elHedef.sol = null;
        kalkanAcik = !!(O.tus.s || O.tus.ArrowDown);
        if (O.tus.a || O.tus.ArrowLeft) kilicSavur(-1);
        else if (O.tus.d || O.tus.ArrowRight) kilicSavur(1);
        else if (O.tus.w || O.tus.ArrowUp || O.tus[" "]) kilicSavur(0);
      }

      // Kılıç savurma animasyonu ve vuruş penceresi
      if (savurma.t > 0) {
        savurma.t -= dt;
        const p_ = 1 - Math.max(0, savurma.t / 0.34);
        const yay = Math.sin(p_ * PI);
        if (savurma.yon === 0) {
          kilicGrup.position.set(0.18, -0.10 - yay * 0.32, -0.82 - yay * 0.45);
          kilicGrup.rotation.set(-0.25 - yay * 1.45, 0.05, 0.05);
        } else {
          const y = savurma.yon;
          kilicGrup.position.set(0.32 * y - y * yay * 0.82, -0.26, -0.82 - yay * 0.42);
          kilicGrup.rotation.set(-0.45 - yay * 0.65, y * (0.3 - yay * 1.65), y * (0.35 + yay * 0.95));
        }
      } else if (elHedef.sag) {      // kamera: kılıç sağ ele doğrudan bağlı
        const e = elHedef.sag, eg = sinirla(-e.egim, -1.6, 1.6) - kilicGrup.rotation.z; _a.set(e.x, e.y, e.z); const y = Math.max(O.uyumlu(_a.distanceTo(kilicGrup.position), .035, dt, 9, 60), O.uyumlu(eg, .12, dt, 9, 60));      // el sabitken namlu ucu titremez
        kilicGrup.position.lerp(_a, y);
        kilicGrup.rotation.x += (-0.45 - e.on * 0.7 - kilicGrup.rotation.x) * y;
        kilicGrup.rotation.y += (0.1 - kilicGrup.rotation.y) * y;
        kilicGrup.rotation.z += eg * y;
      } else {
        const nefes = Math.sin(zm * 2.8) * 0.014;
        kilicGrup.position.lerp(new THREE.Vector3(0.42, -0.34 + nefes, -0.78), us(dt, 14));
        kilicGrup.rotation.x += (-0.32 - kilicGrup.rotation.x) * us(dt, 14);
        kilicGrup.rotation.y += (0.22 - kilicGrup.rotation.y) * us(dt, 14);
        kilicGrup.rotation.z += (0.18 - kilicGrup.rotation.z) * us(dt, 14);
      }

      // Kalkan pozisyonu
      const kHedef = elHedef.sol ? _a.set(elHedef.sol.x, elHedef.sol.y, elHedef.sol.z)      // kamera: kalkan sol ele bağlı, el kalkanın ortasında
        : kalkanAcik ? _a.set(-0.14, -0.12, -0.58) : _a.set(-0.46, -0.34, -0.72);
      kalkanGrup.position.lerp(kHedef, elHedef.sol ? O.uyumlu(kHedef.distanceTo(kalkanGrup.position), .035, dt, 9, 60) : us(dt, 16));
      kalkanGrup.rotation.y += ((kalkanAcik ? 0.08 : 0.42) - kalkanGrup.rotation.y) * us(dt, 16);

      dusmanlar.forEach(d => { d.vurT = Math.max(0, (d.vurT || 0) - dt); });
      namluTara(dt);

      // Düşman doğurma
      dogmaT -= dt;
      const canliSay = dusmanlar.filter(d => d.durum !== "olu").length;
      if (dogmaT <= 0 && canliSay < Math.min(5, 2 + Math.floor(dalga * 0.7))) {
        askerDogur();
        dogmaT = Math.max(1.15, 2.55 - dalga * 0.16);
      }

      // Düşman yapay zekâsı ve çatışma
      for (let i = dusmanlar.length - 1; i >= 0; i--) {
        const d = dusmanlar[i];
        d.t += dt;
        if (d.durum === "olu") {
          olumPoz(d);
          if (d.t > 6.2 || d.t > 1.4 && havuz.filter(I => !I.dolu).length < 2) { askerSil(d); dusmanlar.splice(i, 1); }
          continue;
        }
        if (d.sersem > 0) {
          d.sersem -= dt;
          d.g.position.set(d.x, 0, d.z); askerPoz(d, dt, zm);
          continue;
        }
        if (d.durum === "yuru") {
          d.z += d.hiz * dt;
          d.x += (0 - d.x) * Math.min(1, dt * 0.45);
          d.g.position.set(d.x, 0, d.z);
          if (d.z >= DUR_Z) { d.durum = "hazirlan"; d.t = 0; d.vurdu = false; O.cal("kilicSavur", 0.4, 0.8); }
        } else if (d.durum === "hazirlan") {
          // Kılıcı yukarı kaldırır — oyuncuya kalkan veya kesme fırsatı verir
          if (d.t > (O.Z().kolay ? 0.9 : O.Z().zor ? 0.55 : 0.72)) { d.durum = "vur"; d.t = 0; }
        } else if (d.durum === "vur") {
          if (!d.vurdu && d.t > 0.11) {
            d.vurdu = true;
            if (kalkanAcik) {
              O.cal("kalkan", 0.95, 0.92 + Math.random() * 0.14);
              O.parAt(-0.1, 1.58, 2.0, 12, 0xdce6f5, 4, 0.1);
              d.sersem = 0.65; d.z -= 1.0; d.durum = "yuru"; d.t = 0;
              skor += 10;
            } else {
              can -= Math.round((14 + dalga * 2) * O.Z().hasar);
              O.cal("darbeAl", 0.85);
              O.flas(); O.sarsinti(0.32); kombo = 0;
            }
          }
          if (d.t > 0.42) { d.durum = "yuru"; d.t = 0; d.z -= 0.7; }
        }
        for (const e of dusmanlar) if (e !== d && e.durum !== "olu" && Math.abs(e.z - d.z) < 1.0) { const u = d.x - e.x || (i % 2 ? .01 : -.01); if (Math.abs(u) < .92) d.x += Math.sign(u) * (.92 - Math.abs(u)) * Math.min(1, dt * 4) * .5; }      // yan yana gelen askerler iç içe girmez
        d.g.position.set(d.x, 0, d.z); d.g.rotation.y = Math.atan2(-d.x, 2.85 - d.z); askerPoz(d, dt, zm);
      }

      if (can <= 0 && !bitti) {
        bitti = true;
        O.bitir(skor, { baslik: "⚔ " + T("Savaş Sona Erdi"), satir: "💀 " + kesilen + "  •  " + T("Dalga") + " " + dalga });
      }
      O.hPoz.set(0, 1.72, 2.85);
      O.hBak.set(0, 1.52, -4.5);
      hudYaz();
      return 0;
    },
    tus(k, asagi) {
      if (!asagi) return;
      if (k === "a" || k === "ArrowLeft") kilicSavur(-1);
      else if (k === "d" || k === "ArrowRight") kilicSavur(1);
      else if (k === "w" || k === "ArrowUp" || k === " ") kilicSavur(0);
    },
    dokun(x, y, bas) {
      if (!bas) { kalkanAcik = false; return; }
      if (y > 0.74) { kalkanAcik = true; return; }
      if (y < 0.34) kilicSavur(0);
      else kilicSavur(x < 0.5 ? -1 : 1);
    },
    pozAra: true, poz(P) {      // iki el doğrudan: sağ bilek kılıcı, sol bilek kalkanı taşır; sol el göğüs hizasına kalkınca kalkan savunur
      if (!P || !P.var) { elHedef.sag = elHedef.sol = null; return; }
      const gen = Math.max(P.tgen || P.gen || 0.2, 0.05), oran = P.oran || 1;
      elHedef.sag = elYeri(P.sag, 1, gen, oran);
      elHedef.sol = elYeri(P.sol, -1, gen, oran);
      kalkanAcik = !!elHedef.sol && elHedef.sol.kalk > -0.55;
    },
    onizle() {
      this.ac();
      askerDogur();
      if (dusmanlar[0]) { dusmanlar[0].z = -2.2; dusmanlar[0].g.position.z = -2.2; }
    }
  };
}
