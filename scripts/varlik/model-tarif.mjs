// Model tarifleri. kay: kaynak, don: [x,y,z] derece ön dönüş, boy/eksen veya enb: gerçek ölçü (m), taban: "alt" (varsayılan) | "orta" | "ust",
// tri: üçgen hedefi, kademe: [L1, L2] uzak sürüm üçgenleri, parca: { ad: /düğüm adı/ } ayrı kalacak parçalar, sil / tut / silMat: süzgeç, doku: piksel, oyun: varlik-model.js'e geçecek ayar.
export const TARIF = {
  // ---- FPS kollar ----
  "kol-ceket": { kay: "obj:8416c380", iskelet: 1, doku: 1024 },
  "kol-siyah": { kay: "obj:e3c42c05", iskelet: 1, doku: 1024 },
  "kol-deri": { kay: "obj:99ff0b0e", iskelet: 1, doku: 1024 },
  "kol-zirh": { kay: "yerel:ara/kol-zirh.glb", lisansKay: "obj:5a8eb53b", iskelet: 1, doku: 1024 },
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
    for (const m of doc.getRoot().listMaterials()) { const t = m.getBaseColorTexture(); if (!t) continue; const b = await sharp(Buffer.from(t.getImage())).modulate({ saturation: .42, brightness: .72 }).recomb([[.95, .10, .02], [.06, .86, .06], [.02, .10, .68]]).webp({ quality: 84 }).toBuffer(); t.setImage(new Uint8Array(b)).setMimeType("image/webp"); m.setRoughnessFactor(.8); } } },
  // ---- Kale (Şövalye) ----
  "kale": { kay: "ph:modular_fort_01", coz: "2k", doku: 2048, dokuN: 1024, kal: 72, parcaTaban: 1, tut: /thin_straight_01|thin_straight_02|walkway_straight_01|tower_round|thin_gate_01|stairs_straight_01|thick_end_01/, parca: { sur: /thin_straight_01/, sur2: /thin_straight_02/, yol: /walkway_straight_01/, kule: /tower_round/, kapi: /thin_gate_01/, merdiven: /stairs_straight_01/, uc: /thick_end_01/ } },
  "kaleKapi": { kay: "ph:large_castle_door", parca: { sag: /door_right/, sol: /door_left/ }, tri: 5200 },
  "fici": { kay: "ph:wooden_barrels_01", tut: /barrel01|piece01|piece02|piece08/, parcaTaban: 1, parca: { a: /barrel01/, kirik: /piece01/, kirik2: /piece02/ }, tri: 5200 },
  "kuyu": { kay: "obj:d8442bc9", boy: 2.9, tri: 7000, kademe: [1800] }, "atArabasi": { kay: "obj:c7562b9f", enb: 3.0, tri: 8000, kademe: [1800], doku: 1024 }, "balista": { kay: "obj:03022ca8", enb: 3.2, tri: 9000, kademe: [2200] },
  "mangal": { kay: "obj:408e0026", boy: 1.05 },
  "kilic": { kay: "obj:da574cba", don: [0, 0, -90], enb: 1.42, taban: "orta", doku: 2048 }, "kalkan": { kay: "obj:b98b8f64", yasla: { kisa: "z" }, enb: .64, taban: "orta", doku: 1024 }, "kalkanUzun": { kay: "ph:kite_shield", boy: .98, taban: "orta", tri: 2600 },
  "sovalye": { kay: "obj:5a8eb53b", iskelet: 1, sil: /sword/, tri: 21000, hata: .004, doku: 1024 },
  // ---- Araçlar (önü -z). griBoya: kaporta dokusu griye çevrilir, renk oyunda verilir; teker: dönen parçalar; stop / far: ışıklı camlar ----
  "otoSuper": { kay: "obj:0a20e49a", sil: /shadow|clearcoat/, enb: 4.55, tri: 34000, hata: .002, doku: 2048, parca: { t0: /wheel_FL/, t1: /wheel_FR/, t2: /wheel_BL/, t3: /wheel_BR/, cam: /glass/ } },
  "otoSedan": { kay: "obj:e2678da9", don: [0, -90, 0], sil: /Engine|inner_|_Inner|exhaust|SUSPENSION|Sweepers|badge|gearknob|column/i, enb: 4.7, tri: 9500, kademe: [2400], doku: 1024, griBoya: /Bodycolor/, parca: { t0: /Wheel_FL/, t1: /Wheel_FR/, t2: /Wheel_RL/, t3: /Wheel_RR/, stop: /[Tt]aillights?_?[Gg]lass|[Bb]rakelights?_?[Gg]lass|Glass_TS_rear/ } },
  "otoSedan2": { kay: "obj:5c17c582", don: [0, -90, 0], sil: /Engine|inner|exhaust|suspension|Sweepers|badge|gearknob|column/i, enb: 4.45, tri: 9500, kademe: [2400], doku: 1024, griBoya: /Bodycolor/, parca: { t0: /Wheel_FL/, t1: /Wheel_FR/, t2: /Wheel_RL/, t3: /Wheel_RR/, stop: /Brakelights_glass|Stoplight/ } },
  "otoKombi": { kay: "obj:aa0becb6", don: [0, -90, 0], sil: /Engine|inner_|_Inner|exhaust|SUSPENSION|Sweepers|badge|pusher/i, enb: 4.9, tri: 9500, kademe: [2400], doku: 1024, griBoya: /^Body$/, parca: { t0: /Wheel_FL/, t1: /Wheel_FR/, t2: /Wheel_RL/, t3: /Wheel_RR/, stop: /Glass_TS_rear|Glass_.*rear/ } },
  "otoPikap": { kay: "obj:67beae18", don: [0, -90, 0], sil: /Engine|Transfer|exhaust|suspension|Sweepers|badge|Brakes/i, enb: 5.0, tri: 11000, kademe: [2600], doku: 1024, griBoya: /_body$/, parca: { t0: /Wheel_FL/, t1: /Wheel_FR/, t2: /Wheel_RL/, t3: /Wheel_RR/, stop: /Brakelights_Glass|Stoplight/ } },
  "otoKompakt": { kay: "obj:122a22d2", don: [0, -90, 0], sil: /Engine|inner_|_Inner|exhaust|suspension|Sweepers|badge/i, enb: 3.8, tri: 9500, kademe: [2400], doku: 1024, griBoya: /^body$/, parca: { t0: /Wheel_FL/, t1: /Wheel_FR/, t2: /Wheel_RL/, t3: /Wheel_RR/, stop: /Taillights_glass/ } },
  "otoHatch": { kay: "obj:20f9af9b", tut: /Hatchback|Wheel_B/, yasla: { kisa: "y", uzun: "z", ters: [1, 1, -1] }, enb: 4.2, kademe: [1800], doku: 1024, griBoya: /^Body/ },
  "otoVan": { kay: "obj:20f9af9b", tut: /minivan|Wheel_D/, yasla: { kisa: "y", uzun: "z", ters: [1, -1, -1] }, enb: 4.7, kademe: [1800], doku: 1024, griBoya: /^Body/ },
  "otoCip": { kay: "obj:20f9af9b", tut: /Offroad|Wheel_G/, yasla: { kisa: "y", uzun: "z" }, enb: 4.5, kademe: [1800], doku: 1024, griBoya: /^Body/ },
  "otoKupe": { kay: "obj:20f9af9b", tut: /Coupe|Wheel_F/, yasla: { kisa: "y", uzun: "z" }, enb: 4.4, kademe: [1800], doku: 1024, griBoya: /^Body/ },
  "kamyon": { kay: "obj:3be03b6a", don: [0, -90, 0], enb: 6.9, tri: 9000, kademe: [2000], doku: 1024, parca: { t0: /wheel_01/, t1: /wheel_004/, t2: /wheel_02/, t3: /wheel_003/, stop: /@@/ } },
  "otobus": { kay: "obj:1533810c", don: [0, 90, 0], enb: 11.6, kademe: [2200], doku: 2048 }, "otobus2": { kay: "obj:21262813", don: [0, -90, 0], enb: 10.9, tri: 14000, kademe: [2600], doku: 1024 },
  "motor": { kay: "obj:158b48d5", don: [0, 180, 0], enb: 2.12, tri: 70000, hata: .0015, doku: 2048, dokuN: 1024, parca: { t0: /blinn9SG/, t1: /blinn10SG/, on: /blinn12SG/ },
    yerlestir(q, T) { q.m.premultiply(new T.Matrix4().makeRotationZ(-.096)); if (/blinn(9|12)SG/.test(q.ad)) q.m.premultiply(new T.Matrix4().makeTranslation(0, -.32, .78)).premultiply(new T.Matrix4().makeRotationAxis(new T.Vector3(0, .9135, .4067), -.218)).premultiply(new T.Matrix4().makeTranslation(0, .32, -.78)); } },      // yan ayakta duran motoru dikleştir, gidonu düzelt
  "dorse": { kay: "obj:cd9a5677", don: [0, 90, 0], enb: 12.6, tri: 7000, kademe: [1500], doku: 1024 }, "ambulans": { kay: "obj:2856dd3c", don: [0, -90, 0], sil: /Engine|inner_|_Inner|exhaust|suspension|Sweepers|badge|Brakes/i, enb: 5.6, tri: 12000, kademe: [2600], doku: 1024 },
  "takimCantasi": { kay: "ph:metal_toolbox", enb: .74, tri: 6000, kademe: [1200], doku: 1024 },
  // ---- Şehir ----
  "sokakLamba": { kay: "ph:street_lamp_01", boy: 4.4, tri: 3600, kademe: [900] }, "musluk": { kay: "ph:fire_hydrant", sil: /aged|chain/, tri: 2200, kademe: [500], doku: 512 }, "cop": { kay: "ph:metal_trash_can", tri: 3000, kademe: [700], doku: 512, sil: /rust|lid/ },
  "pano1": { kay: "ph:utility_box_01", tri: 1800, kademe: [400], doku: 512 }, "pano2": { kay: "ph:utility_box_02", tri: 1800, kademe: [400], doku: 512 }, "bank": { kay: "ph:modular_street_seating", tri: 3000, kademe: [700], doku: 512, parcaTaban: 1, tut: /01/, parca: { a: /01/ } },
  "ciceklik": { kay: "ph:planter_box_01", tri: 1200, kademe: [300], doku: 512 }, "copPoset": { kay: "ph:trashbag", tri: 1800, kademe: [400], doku: 512 }, "durak": { kay: "obj:977fe8fc", boy: 2.6, doku: 1024 }, "masa": { kay: "ph:outdoor_table_chair_set_01", tri: 3600, kademe: [800], doku: 512 }, "bariyer": { kay: "ph:concrete_road_barrier", tri: 1200, kademe: [300], doku: 512 },
  "binaAsya": { kay: "obj:694adf50", sil: /SIGNS/, boy: 27, doku: 2048, dokuN: 1024 }, "binaBlok": { kay: "obj:3bac3574", boy: 33, doku: 2048, dokuN: 1024 }, "binaOfis": { kay: "obj:4d2c3f34", boy: 58, doku: 1024 },
  "cepheler": { kay: "obj:34141fb0", olcek: 2.75, doku: 1024, tri: 16000, izin: .0012, parcaTaban: 2, parca: { a: /id5_/, b: /id8_/, c: /id11_/, d: /id14_/, e: /id17_/, f: /id19_/, g: /id22_/ } },
  "gokdelen": { kay: "obj:e7922fe0", olcek: 34, doku: 512, parcaTaban: 1, tut: /Object_(16|18|20|22|24|26|35|37|40|42|43|14|10)(\||$)/, parca: { a: /_16(\||$)/, b: /_18(\||$)/, c: /_20(\||$)/, d: /_22(\||$)/, e: /_24(\||$)/, f: /_26(\||$)/, g: /_35(\||$)/, h: /_37(\||$)/, i: /_40(\||$)/, j: /_14(\||$)/, k: /_10(\||$)/, l: /_4[23](\||$)/ } },
  // ---- Boks salonu ----
  "eldivenBoks": { kay: "obj:b4107912", tut: /Object_9(\||$)/, don: [90, 0, 0], taban: "orta", olcek: 1, tri: 13000, hata: .002, doku: 1024 },
  "torbaDeri": { kay: "obj:487e01cd", boy: 1.92, taban: "ust", tri: 11000, hata: .002, doku: 2048, dokuN: 1024, parca: { ust: /Object_5(\||$)/, kayis: /Object_7(\||$)/ } }, "torbaEski": { kay: "obj:f6937324", boy: 2.1, taban: "ust", tri: 7000, doku: 1024 },
  "halterRaf": { kay: "obj:8e3109a0", olcek: 1, tri: 7000, doku: 1024 }, "halterBench": { kay: "obj:b56ab6e2", olcek: 1, tri: 7000, doku: 1024 }, "dambilRaf": { kay: "obj:868439c6", tutMat: /aluminum|plastic|metal/, olcek: 1, tri: 9000, mat(m, ad) { m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null); const [r, e, p] = /alum/.test(ad) ? [[.09, .095, .10, 1], .9, .42] : /plastic/.test(ad) ? [[.022, .022, .024, 1], .1, .62] : [[.55, .56, .57, 1], 1, .28]; m.setBaseColorFactor(r).setMetallicFactor(e).setRoughnessFactor(p); } },
  "dolapEski": { kay: "obj:71507327", sil: /base/, olcek: 1, doku: 1024 }, "raflambaSalon": { kay: "ph:hanging_industrial_lamp", olcek: 1, tri: 4000, doku: 512 },
  "duvarSaat": { kay: "ph:wall_clock", olcek: 1, tri: 2500, doku: 512 }, "tabureAhsap": { kay: "ph:wooden_stool_01", olcek: 1, tri: 2500, doku: 512 }, "teyp": { kay: "ph:boombox", olcek: 1, tri: 5000, doku: 1024 }, "yanginTup": { kay: "ph:korean_fire_extinguisher_01", olcek: 1, tri: 3500, doku: 512 }, "bankAhsap": { kay: "ph:painted_wooden_bench", olcek: 1, tri: 2500, doku: 512 }, "kovaAhsap": { kay: "ph:wooden_bucket_02", olcek: 1, tri: 2500, doku: 512 }, "tavanVantilator": { kay: "ph:ceiling_fan", olcek: 1, tri: 5000, doku: 512, taban: "ust" },
  // ---- Kayak pisti ----
  "telesiyejDirek": { kay: "obj:afd305cd", tut: /Pil Haut(\.001)?_0|Plateforme Pil Haut|Pil Fix Roues Haut|Pil Haut_0/, olcek: 19, tri: 5000, kademe: [1200], doku: 512 }, "telesiyejKoltuk": { kay: "obj:afd305cd", tut: /\/05_0/, olcek: 17, taban: "ust", kademe: [420], doku: 256 },
  "dagEvi": { kay: "obj:526b1eb7", enb: 14, tri: 15000, izin: .003, kademe: [3000], doku: 512 }, "kulube": { kay: "obj:2980981e", enb: 7.4, tri: 9000, kademe: [2200], doku: 1024 }, "karDag": { kay: "obj:e84a8e5e", enb: 100, tri: 11000, doku: 1024 }, "karDag2": { kay: "obj:3502da90", enb: 100, tri: 11000, doku: 1024 },
  "karKaya": { kay: "obj:d97d4f6d", enb: 1.7, doku: 512, normalYeni: 1 }, "odunYigin": { kay: "obj:3f4205a3", enb: 2.6, tri: 3000, kademe: [700], doku: 1024 }, "karMotoru": { kay: "obj:c692bada", enb: 2.9, tri: 9000, doku: 1024 },
  "kayakci": { kay: "obj:52aabb1e", poz: { anim: "Scene", t: .3 }, renkTopla: 1, sil: /ground/, tri: 10000, kademe: [2400], doku: 512, boy: 1.86 }, "kayakTakimi": { kay: "obj:52aabb1e", tut: /ski\.L/, yasla: { kisa: "y", uzun: "z" }, enb: 1.72 },
  // ---- Nehir ----
  "kanoTek": { kay: "obj:15d71bbd", ada: b => b.min.y + b.max.y > 24, yasla: { kisa: "y", uzun: "z" }, yerlestir: (q, T) => q.m.premultiply(new T.Matrix4().makeRotationZ(-.40)).premultiply(new T.Matrix4().makeRotationY(Math.PI)).premultiply(new T.Matrix4().makeScale(.66, .92, 1)), enb: 4.4, doku: 2048 }, "kurekCift": { kay: "obj:15d71bbd", ada: b => b.min.y + b.max.y < 24, yasla: { kisa: "y", uzun: "x" }, enb: 2.2, taban: "orta", doku: 1024 },
  "kanoKirmizi": { kay: "obj:7a3bae82", sil: /Object_(9|11)(\||$)/, don: [0, 90, 0], enb: 6.4, tri: 9000, doku: 1024 }, "sazlik": { kay: "obj:00cf5598", tut: /Cattail_01|Plane001|Cattail_03/, olcek: .0125, parcaTaban: 2, parca: { a: /Cattail_01/, b: /Plane001/, c: /Cattail_03/ }, kesik: .35, doku: 512, kademe: [120] },
  "iskeleEski": { kay: "obj:3c218429", enb: 6.6, tri: 8000, kademe: [1600], doku: 1024 }, "kopruHalat": { kay: "obj:886efeb5", enb: 26, tri: 9000, izin: .002, doku: 1024 }, "sandalFener": { kay: "obj:3e9093b6", enb: 4.4, tri: 6000, kademe: [1300], doku: 1024 }, "sandalEski": { kay: "obj:9922d567", enb: 4.4, tri: 5000, kademe: [1100], doku: 1024 }, "sandalYesil": { kay: "obj:3363d479", enb: 4.8, kademe: [600], doku: 1024 },
  "nilufer": { kay: "obj:9c55bc7d", enb: 1.7, tri: 5000, izin: .004, kademe: [900], doku: 512 }
};
