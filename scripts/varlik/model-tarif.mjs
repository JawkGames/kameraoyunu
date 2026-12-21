// Model tarifleri. kay: kaynak, don: [x,y,z] derece ön dönüş, boy/eksen veya enb: gerçek ölçü (m), taban: "alt" (varsayılan) | "orta" | "ust",
// tri: üçgen hedefi, kademe: [L1, L2] uzak sürüm üçgenleri, parca: { ad: /düğüm adı/ } ayrı kalacak parçalar, sil / tut / silMat: süzgeç, doku: piksel, oyun: varlik-model.js'e geçecek ayar.
export const TARIF = {
  // ---- FPS kollar ----
  "kol-ceket": { kay: "obj:8416c380", iskelet: 1, doku: 1024 },
  "kol-siyah": { kay: "obj:e3c42c05", iskelet: 1, doku: 1024 },
  "kol-deri": { kay: "obj:99ff0b0e", iskelet: 1, doku: 1024 },
  "gaz-lambasi": { kay: "ph:vintage_oil_lamp", boy: .36, taban: "ust", doku: 1024 },
  // ---- Orman ----
  "kayalar1": { kay: "ph:rock_moss_set_01", coz: "2k", doku: 2048, dokuN: 1024, parcaTaban: 1, parca: { r1: /rock01/, r2: /rock02/, r3: /rock03/, r4: /rock04/, r5: /rock05/, r6: /rock06/ }, tri: 13000, kademe: [2600, 700] },
  "kayalar2": { kay: "ph:rock_moss_set_02", coz: "2k", doku: 2048, dokuN: 1024, parcaTaban: 1, parca: { r7: /rock07/, r8: /rock08/, r9: /rock09/, r10: /rock10/, r11: /rock11/, r12: /rock12/, r13: /rock13/ }, tri: 12000, kademe: [2400, 700] },
  "kayaBuyuk": { kay: "ph:boulder_01", normalYeni: 1, hata: .03, tri: 5000, kademe: [900, 200] },
  "egrelti": { kay: "ph:fern_02", parcaTaban: 1, parca: { a: /_a$|_a\|/, b: /_b$|_b\|/, c: /_c$|_c\|/, d: /_d$|_d\|/ }, tri: 4200, kademe: [1300], kesik: .4 },
  "kutuk": { kay: "ph:dead_tree_trunk_02", coz: "2k", doku: 2048, dokuN: 1024, tri: 7000, kademe: [1500, 350] },
  "kutukIp": { kay: "ph:tree_stump_01", tri: 4000, kademe: [800, 200] }, "kutukIp2": { kay: "ph:tree_stump_02", tri: 4500, kademe: [800, 200] },
  "kokler": { kay: "ph:root_cluster_01", tri: 9000, kademe: [2000, 500] },
  "dal": { kay: "ph:dry_branches_medium_01", parcaTaban: 1, parca: { a: /_a/, b: /_b/, c: /_c/ }, tri: 2400, kademe: [500], doku: 512 },
  "varil": { kay: "ph:barrel_03", tri: 1473 }, "varil2": { kay: "ph:Barrel_01", tri: 2682 },
  "sandik": { kay: "ph:wooden_crate_02", tri: 5000, kademe: [900] },
  "kasa": { kay: "ph:wooden_crate_01", tri: 3000, kademe: [600] }, "kasaAskeri": { kay: "ph:wooden_military_crate", tri: 4000, kademe: [900] },
  "yabanOt": { kay: "ph:weed_plant_02", parcaTaban: 1, parca: { a: /_a_/, b: /_b_/, c: /_c_/, d: /_d_/ }, tri: 3600, kademe: [900], doku: 512, kesik: .4 },
  "catlakAgac": { kay: "obj:b0edfdc1", boy: 2.4, tri: 3309, kademe: [700] },
  "trex": { kay: "obj:38007d94", iskelet: 1, anim: 1, doku: 1024, async ek(doc, T, sharp) {      // renk: canlı mavi-kırmızı yerine koyu, tozlu sürüngen derisi
    for (const m of doc.getRoot().listMaterials()) { const t = m.getBaseColorTexture(); if (!t) continue; const b = await sharp(Buffer.from(t.getImage())).modulate({ saturation: .42, brightness: .72 }).recomb([[.95, .10, .02], [.06, .86, .06], [.02, .10, .68]]).webp({ quality: 84 }).toBuffer(); t.setImage(new Uint8Array(b)).setMimeType("image/webp"); m.setRoughnessFactor(.8); } } }
};
