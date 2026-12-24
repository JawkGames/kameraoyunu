// LABİRENT YARIŞI sahnesi (2 kişi): Karanlık Labirent ile aynı servis galerisi dili, başka plan. İki oyuncu aynı dünyada; her biri kendi sigortalarını,
// kendi kapısını ve kendi gölgesini görür (bak(i): o oyuncunun görüntüsü çizilmeden önce çağrılır). Kurallar gece-korku.js'te.
import { HUCRE as S, TAVAN as H } from "./gece-korku.js";
import { KW, KH, KD } from "./korku-parca.js";

const BOLGE = (x, z) => z >= 10.6 ? "siva" : x === 1 ? "siva" : z === 1 || z === 3 || x >= 9 && z < 9 ? "beton" : z >= 9 || x >= 7 && z >= 5 || x === 5 && z >= 7 ? "kizil" : "yikik";

export default function galeriSahne(O, plan) {
  const { THREE: T, V, Y } = O, KM = O.korku, P = KM.P, PI = Math.PI, { metal } = KM, { boyali } = P, g = new T.Group(); g.name = "galeri"; g.visible = false; O.sahne.add(g);
  KM.KIT.kizil ||= { ...KM.KIT.siva, duvar: () => KM.duvarM("kizil", { taban: "duvarSiva", renk: 0xcfc4b2, ust: "boyaYesil", y: 1.42, pul: .455, ustRenk: [1.35, .52, .40], serit: [.05, .045, .04], k: [.85, .9, .62] }) };
  const [cx, cz] = plan.cikis, KAPI = [cx, cz + .5 + (KD / 2 + .004) / S], duvarYon = ([x, z]) => [[0, 1], [1, 0], [0, -1], [-1, 0]].findIndex(([dx, dz]) => !plan.acik(x + dx, z + dz));

  function ozel(K) {
    const { koy, kutu, model, yuz } = K, yer = P.yer;
    // Çıkış: güney duvarında çelik kapı, arkasında yukarı çıkan beton merdiven
    P.kasa(K, KAPI, false); const x = cx * S, z0 = (cz + .5) * S + KD, D = 3.1, B = metal.beton(); kutu(S, .1, D, B, { x, y: -.05, z: z0 + D / 2 });
    for (const s of [-1, 1]) koy(K.yuzGeo(D, H + 1.6), K.kitOf(cx, cz).duvar(), { x: x + s * S / 2, z: z0 + D / 2, ry: -s * PI / 2 }, false); koy(K.yuzGeo(S, H + 1.6), B, { x, z: z0 + D, ry: PI }, false);
    for (let i = 0; i < 9; i++) kutu(S - .02, .175 * (i + 1), .29, B, { x, y: .175 * (i + 1) / 2, z: z0 + .55 + i * .28 }); for (const s of [-1, 1]) koy(new T.CylinderGeometry(.018, .018, 2.9, 10).rotateX(PI / 2 + Math.atan2(1.575, 2.52)), metal.yesil(), { x: x + s * (S / 2 - .08), y: 1.65, z: z0 + 1.75 });
    P.cikisLevha(K, { ...yuz(cx, cz, 0, 0, KH + .33, .035) }); K.serit(.9, .45, P.sablon(O.tabela("ÇIKIŞ"), { renk: "#c9b98c", punto: 150 }), { ...yuz(cx, cz, 0, 0, KH + .33, .004), y: 0 });
    model("panoElektrik", { ...yuz(cx, cz, 3, 0, 1.45, .06), o: 1.5 }, { malz: m => boyali(m, .3) }); K.kablo(cx, cz, 3, [0, 1.80], [0, H - .02], "cift");
    // Sigorta panoları
    plan.koli.forEach((c, i) => { const j = duvarYon(c); model("panoSigorta", { ...yuz(...c, j, -.245, 1.35 - .435, .115) }, { malz: m => boyali(m, .22) }); K.kablo(...c, j, [0, 1.80], [0, H - .02], "cift"); K.kablo(...c, j, [0, .92], [0, .1]); K.serit(.42, .42, P.sablon("ABC"[i], { renk: "#d8cda6", w: 256, h: 256, punto: 220 }), yuz(...c, j, .62, 1.62, .006)); K.acil(...c, j, 0, 2.42, { r: [1, .56, .16], I: 1.9 }); });
    // Yön boyaları ve kat numaraları
    const ok = P.sablon("ok", { renk: "#c7b25a", w: 384, h: 192, ciz: (c, w, h) => { c.lineWidth = 34; c.beginPath(); c.moveTo(30, h / 2); c.lineTo(w - 60, h / 2); c.stroke(); c.beginPath(); c.moveTo(w - 130, 22); c.lineTo(w - 24, h / 2); c.lineTo(w - 130, h - 22); c.closePath(); c.fill(); } });
    for (const [gx, gz, j, u, y] of [[1, 5, 3, .1, 1.62], [5, 1, 2, .2, 1.65], [9, 4, 1, 0, 1.62], [7, 9, 2, .2, 1.6], [5, 11, 2, 0, 1.6], [3, 4, 1, 0, 1.6]]) K.serit(.62, .31, ok, yuz(gx, gz, j, u, y, .006));
    for (const [gx, gz, j, t] of [[1, 2, 1, "B2"], [6, 3, 0, "7"], [9, 6, 1, "12"], [3, 11, 0, "B1"], [5, 6, 3, "4"]]) K.serit(.60, .42, P.sablon(t, { renk: "#23211d", punto: 220 }), yuz(gx, gz, j, .1, 1.72, .006));
    const KZ = [1, .13, .045], AM = [1, .50, .13], MV = [.55, .78, 1];
    for (const [gx, gz, j, u, r, I] of [[1, 1, 3, 0, AM, 2.0], [1, 4, 1, 0, KZ, 2.2], [1, 8, 3, 0, MV, 1.5], [4, 5, 1, 0, KZ, 1.6], [3, 9, 0, 0, AM, 1.7], [3, 1, 3, 0, KZ, 2.2], [6, 1, 0, 0, AM, 1.6], [9, 1, 1, 0, KZ, 2.2], [3, 3, 3, 0, MV, 1.5], [6, 3, 2, .4, AM, 1.6], [9, 5, 1, 0, KZ, 2.0], [7, 5, 0, 0, AM, 1.4], [7, 7, 2, 0, KZ, 1.6], [5, 7, 3, 0, MV, 1.4], [7, 9, 0, 0, KZ, 1.9], [9, 9, 2, 0, AM, 1.7], [9, 11, 1, 0, KZ, 2.4], [6, 11, 0, 0, AM, 1.6], [3, 11, 2, 0, KZ, 1.6]]) K.acil(gx, gz, j, u, 2.24, { r, I });
    for (const [x, z, yan] of [[1, 3, 0], [1, 6, 0], [2.5, 9, 1], [5, 1, 1], [8, 1, 1], [9, 3.5, 0], [5, 3, 1], [3, 5, 0], [5.5, 5, 1], [7, 6.5, 0], [5, 8, 0], [8, 9, 1], [9, 10, 0], [7, 11, 1], [4, 11, 1], [1.4, 11, 1]]) K.tavanLambasi(x * S, z * S, !!yan);
  }
  const dolu = [`${cx}:${cz}:0`, `${cx}:${cz}:3`, ...plan.koli.map(c => [...c, duvarYon(c)].join(":")), "1:5:3", "5:1:2", "9:4:1", "7:9:2", "5:11:2", "3:4:1", "1:2:1", "6:3:0", "9:6:1", "3:11:0", "5:6:3", "1:1:3", "1:4:1", "1:8:3", "4:5:1", "3:9:0", "3:1:3", "6:1:0", "9:1:1", "3:3:3", "6:3:2", "9:5:1", "7:5:0", "7:7:2", "5:7:3", "7:9:0", "9:9:2", "9:11:1", "6:11:0", "3:11:2"];
  const mekan = KM.kur({ ad: "galeri", plan, bolge: BOLGE, tohum: 9071, delik: { [`${cx}:${cz}:0`]: [[0, 0, KW, KH]] }, dolu, ozel }); g.add(mekan.g);

  // ---- Hareketli parçalar ----
  const kapi = P.kapi(g, KAPI, false, -1), gun = new T.PointLight(0xcfe2ff, 0, 8, 2); gun.position.set(cx * S, 2.5, (cz + .5) * S + 1.5); g.add(gun);
  // Merdiven başından gelen gün ışığı (kapı açılınca görünür)
  const gok = new T.Mesh(new T.PlaneGeometry(S - .02, 1.9), new T.MeshBasicMaterial({ map: V.doku("doku/manzara-safak.webp", { srgb: true, sar: false }), color: new T.Color().setRGB(1.7, 2.0, 2.4, T.LinearSRGBColorSpace), toneMapped: false, fog: false })); { const u = gok.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .30 + u.getX(i) * .36, .40 + u.getY(i) * .35); } gok.position.set(cx * S, 2.75, (cz + .5) * S + KD + 3.08); gok.rotation.y = PI; g.add(gok);
  const SIG = plan.koli.map(c => { const f = mekan.K.yuz(...c, duvarYon(c), 0, 1.35, 0), q = new T.Group(); q.position.set(f.x, f.y, f.z); q.rotation.y = f.ry; g.add(q); P.sigortaYuva(q, -.115, -.24, -.09, .150); const m = P.sigortaYap(); m.position.set(-.115, -.165, .155); m.scale.setScalar(1.35); q.add(m); const par = P.parilti(q, [-.115, -.165, .20], 0xffd9a0, .26); return { m, par }; });
  const LED = [0, 1, 2].map(i => { const f = mekan.K.yuz(cx, cz, 3, -.11 + i * .11, 1.60, .155), m = Y.ag(new T.SphereGeometry(.014, 14, 10), Y.isikM(0xff2010, 2), { golge: false }), h = P.parilti(g, [f.x, f.y, f.z], 0xff3018, .20); m.position.set(f.x, f.y, f.z); h.material.opacity = .8; g.add(m); return { m, h }; });
  const yaratik = [];
  return {
    g, mekan, ad: "galeri", yaratik: i => yaratik[i] ||= (() => { const y = O.yaratik.golge({ dumanSay: 56 }); g.add(y.g); return y; })(),
    // Oyuncu i'nin gördüğü dünya
    bak(i, s) {
      SIG.forEach((q, j) => { const v = !s.alindi[j]; q.m.visible = v; q.par.visible = v; q.par.material.opacity = v ? .34 + .2 * Math.sin(O.zaman() * 2.6 + j) : 0; }); LED.forEach((l, j) => { const a = j < s.top; l.m.material.color.setRGB(...(a ? [.12, 2.2, .3] : [2.4, .16, .06])); l.h.material.color.setRGB(...(a ? [.10, .9, .2] : [1, .12, .05])); });
      const tam = s.top === plan.koli.length, h = s.gor ||= { kapi: 0, elk: 0 }; kapi.ac(h.kapi); gun.intensity = 30 * h.kapi; gok.visible = h.kapi > .02; const t = O.zaman(), e = !tam ? 0 : h.elk < 1.6 ? (Math.sin(h.elk * 41) * Math.sin(h.elk * 17 + 1) > .1 - h.elk * .35 ? .5 + h.elk * .25 : .04) : Math.sin(t * 1.3) > .985 && Math.sin(t * 57) > 0 ? .35 : 1; mekan.guc(1, e);
    },
    adim(i, s, dt) { const h = s.gor ||= { kapi: 0, elk: 0 }, tam = s.top === plan.koli.length; if (tam) { h.elk += dt; const d = Math.hypot(s.x - cx * S, s.z - cz * S); if (d < 6.5) h.kapi = Math.min(1, h.kapi + dt / 1.1); } }
  };
}
