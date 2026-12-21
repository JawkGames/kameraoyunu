// Gerçekçi birinci şahıs (FPS) kol sistemi:
// İnsan tabanlı oyunlarda 3. şahıs karakter yerine kamera önüne taktik/sportif kollar yerleşir.
// Araç, boks ve şövalye (kendi kılıçlı kolları var) modlarında otomatik gizlenir.
import { pbrSeti } from "./asinma-dokulari.js";

const ARAC_VE_OZEL = new Set([
  "araba", "motor", "gokart", "taksi", "park", "tank", "itfaiye", "kepce", "sumo", "cim",
  "gazete", "tren", "tekne", "denizalti", "uzay", "ay", "balon", "kano", "kus", "ucurtma",
  "yilan", "pence", "kule", "hafiza", "dusman", "boks", "sovalye",
  "helikurtarma", "yamac", "limanvinci", "ayirmahatti", "fenernobeti"
]);

export function fpsKollarGerekir(oyunId) {
  if (!oyunId) return false;
  const temel = String(oyunId).replace(/2$/, "");
  return !ARAC_VE_OZEL.has(temel);
}

export function fpsKollarKur(O) {
  const { THREE } = O;
  const kok = new THREE.Group();
  kok.visible = false;

  const kumasPbr = pbrSeti(THREE, "kaucukLastik", 2, 2);
  const metalPbr = pbrSeti(THREE, "fircaMetal", 1, 1);

  const kolKumas = new THREE.MeshStandardMaterial({
    color: 0x2c333b, map: kumasPbr.map, normalMap: kumasPbr.normalMap, normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: kumasPbr.roughnessMap, roughness: 0.86, metalness: 0.05
  });
  const eldivenMat = new THREE.MeshStandardMaterial({
    color: 0x1c1f24, normalMap: kumasPbr.normalMap, normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: kumasPbr.roughnessMap, roughness: 0.74, metalness: 0.08
  });
  const tenMat = new THREE.MeshStandardMaterial({ color: 0xc99c7c, roughness: 0.62, metalness: 0.02 });
  const bilekMetal = new THREE.MeshStandardMaterial({
    color: 0x5c646d, normalMap: metalPbr.normalMap, roughnessMap: metalPbr.roughnessMap,
    metalnessMap: metalPbr.metalnessMap, roughness: 0.36, metalness: 0.85
  });

  function tekKol(yon) {
    const g = new THREE.Group();
    // Önkol + taktik/sportif kol manşeti
    const onkol = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.056, 0.34, 12), kolKumas);
    onkol.rotation.x = Math.PI / 2;
    onkol.position.set(0, -0.02, 0.16);
    g.add(onkol);

    // Bilek kayışı / taktik saat (sol kolda)
    const bilek = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.045, 12), bilekMetal);
    bilek.rotation.x = Math.PI / 2;
    bilek.position.set(0, -0.015, -0.01);
    g.add(bilek);

    // Taktik eldiven (avuç + eklem koruması)
    const el = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.058, 0.105), eldivenMat);
    el.position.set(0, -0.012, -0.075);
    g.add(el);

    const eklem = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.022, 0.032), bilekMetal);
    eklem.position.set(0, 0.018, -0.105);
    g.add(eklem);

    // Parmaklar (yarı kapalı doğal yumruk/tutuş)
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.036, 4, 8), tenMat);
      p.rotation.x = Math.PI * 0.36;
      p.position.set((-0.031 + i * 0.021) * yon, -0.024, -0.135);
      g.add(p);
    }
    const basParmak = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.034, 4, 8), tenMat);
    basParmak.rotation.set(0.5, 0, yon * 0.65);
    basParmak.position.set(-0.048 * yon, -0.015, -0.095);
    g.add(basParmak);

    g.position.set(yon * 0.28, -0.25, -0.44);
    g.rotation.set(0.18, -yon * 0.14, yon * 0.06);
    return g;
  }

  const sol = tekKol(-1), sag = tekKol(1);
  kok.add(sol, sag);
  // Yakın FPS kolları gölge düşürmesin ama ışık alsın; kamera içinde kesilmesin
  kok.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });

  function guncelle(aktifOyun, durum, D, zaman, kosuyor = false) {
    const goster = durum === "oyun" && aktifOyun && !aktifOyun.ikiKisi && fpsKollarGerekir(aktifOyun.id);
    kok.visible = goster;
    if (!goster) return;
    const salinim = kosuyor ? Math.sin(zaman * 10.5) * 0.042 : Math.sin(zaman * 2.4) * 0.007;
    const dikeySal = kosuyor ? Math.abs(Math.cos(zaman * 10.5)) * 0.024 : Math.cos(zaman * 2.4) * 0.005;
    const lYuk = D ? Math.max(-0.5, Math.min(1.5, D.lKolX || 0)) : 0;
    const rYuk = D ? Math.max(-0.5, Math.min(1.5, D.rKolX || 0)) : 0;
    const lYan = D ? Math.max(-1.0, Math.min(1.0, D.lKolZ || 0)) : 0;
    const rYan = D ? Math.max(-1.0, Math.min(1.0, D.rKolZ || 0)) : 0;

    sol.position.set(-0.27 - lYan * 0.08, -0.25 + lYuk * 0.13 + dikeySal + salinim * 0.6, -0.44 - lYuk * 0.08 + salinim);
    sol.rotation.set(0.16 + lYuk * 0.42 + salinim * 2.2, 0.14 - lYan * 0.25, -0.06 - lYan * 0.2);

    sag.position.set(0.27 - rYan * 0.08, -0.25 + rYuk * 0.13 + dikeySal - salinim * 0.6, -0.44 - rYuk * 0.08 - salinim);
    sag.rotation.set(0.16 + rYuk * 0.42 - salinim * 2.2, -0.14 - rYan * 0.25, 0.06 - rYan * 0.2);
  }

  return { kok, guncelle };
}
