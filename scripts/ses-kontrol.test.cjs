const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const audio = html.slice(html.indexOf("const SES_MODLARI"), html.indexOf("//  ÇİZİCİ, SAHNE, IŞIK"));

let S;
before(async () => {
  S = await import("../sesler.js");
});

function param(value = 0) {
  return {
    value,
    cancelAndHoldAtTime() {},
    cancelScheduledValues() {},
    setValueAtTime(v) { this.value = v; },
    linearRampToValueAtTime(v) { this.value = v; },
    setTargetAtTime(v) { this.value = v; }
  };
}

function harness(items = {}, locale = "en") {
  const saved = new Map(Object.entries(items));
  const localStorage = { getItem: k => saved.get(k) ?? null, setItem: (k,v) => saved.set(k,v) };
  const elements = new Map(["sesAc","sesBtn","ayMuzik"].map(id => [id,{
    textContent: "", title: "", disabled: false, attributes: {}, dataset: {},
    classList: { toggle() {} },
    setAttribute(name, value) { this.attributes[name] = value; }
  }]));
  const sources = [];
  class AudioContext {
    state = "running";
    currentTime = 0;
    destination = {};
    resume() { return Promise.resolve(); }
    createGain() { return { gain: param(), connect(dest) { this.dest = dest; } }; }
    createBufferSource() {
      const k = {
        playbackRate: param(1), started: false, stopped: false, loop: false,
        connect(dest) { this.dest = dest; },
        start() { this.started = true; },
        stop() { this.stopped = true; this.onended?.(); }
      };
      sources.push(k);
      return k;
    }
  }
  const cx = vm.createContext({
    ...S, localStorage, window: { AudioContext }, document: { getElementById: k => elements.get(k) },
    addEventListener() {}, setTimeout() {}, setInterval() {},
    fetch() { return new Promise(() => {}); },
    performance: { now: () => 1500 },
    dil: locale, t: s => s,
    durum: "menu", aktif: null, rast: n => n - 1
  });
  const run = s => vm.runInContext(s, cx);
  run(audio);
  run('sesleriYukle(); sesDugmesiYaz(); for (const ad of ["elmas", "ruzgar"]) sesTampon[ad]=[{duration:1}]');
  return { saved, elements, sources, run };
}

test("three-step shared state, accessible buttons, and persistence", () => {
  const h = harness({}, "tr");
  for (const mode of ["all", "effects", "mute", "all"]) {
    assert.equal(h.saved.get("ig_audio_mode"), mode);
    for (const id of ["sesAc", "sesBtn"]) {
      const b = h.elements.get(id);
      assert.equal(b.dataset.sesModu, mode);
      assert.match(b.attributes["aria-label"], mode === "mute" ? /Tüm ses kapalı/ : mode === "effects" ? /Yalnız efektler açık/ : /Müzik ve efektler açık/);
    }
    const ay = h.elements.get("ayMuzik");
    assert.equal(ay.disabled, mode === "mute");
    assert.equal(ay.attributes["aria-pressed"], String(mode === "all"));
    const reload = harness(Object.fromEntries(h.saved));
    assert.equal(reload.run("sesModu"), mode);
    h.run("sesAcKapa()");
  }
});

test("upgrades legacy music/mute preferences including a conflicting legacy setting", () => {
  const cases = [
    [{ ig_muzik: "0" }, "effects"],
    [{ ig_ses: "0", ig_muzik: "1" }, "mute"],
    [{ ig_audio_mode: "invalid", ig_ses: "1" }, "all"],
    [{ ig_audio_mode: "effects", ig_ses: "0" }, "effects"]
  ];
  for (const [legacy, mode] of cases) {
    const h = harness(legacy);
    assert.equal(h.saved.get("ig_audio_mode"), mode);
    assert.equal(h.run("sesAna.gain.value"), mode === "mute" ? 0 : .9);
    assert.equal(h.run("sesMuzik.gain.value"), mode === "all" ? 1 : 0);
  }
});

test("effects remain live when music is off; full mute terminates FX and ambient loops", () => {
  const h = harness();
  const { run, sources } = h;
  run('sesAcKapa(); cal("elmas"); sesDongu("ruzgar");');
  assert.equal(run("sesModu"), "effects");
  assert.equal(run("sesAna.gain.value"), .9);
  assert.equal(run("sesMuzik.gain.value"), 0);
  const [gem, wind] = sources;
  assert.equal(gem.started, true);
  assert.equal(wind.loop, true);
  const effectsRoute = run("sesAna");
  assert.equal(gem.dest.dest, effectsRoute);
  assert.equal(wind.dest.dest, effectsRoute);
  run('sesAcKapa(); cal("elmas"); sesDongu("ruzgar");');
  assert.equal(run("sesAna.gain.value"), 0);
  assert.equal(run("sesMuzik.gain.value"), 0);
  assert.equal(gem.stopped, true);
  assert.equal(wind.stopped, true);
  assert.equal(sources.length, 2);
  run("sesAcKapa()");
  assert.equal(run("sesAna.gain.value"), .9);
  assert.equal(run("sesMuzik.gain.value"), 1);
});

test("a delayed one-shot does not resurface if sound was muted while its file loaded", () => {
  const h = harness();
  h.run(`
    let deferredFx = null;
    sesIste = (ad, fn) => { if (ad === "dogru") deferredFx = fn; };
    cal("dogru");
    sesAcKapa(); sesAcKapa(); sesAcKapa(); // effects → mute → all
    sesTampon.dogru = [{ duration: 1 }];
    deferredFx();
  `);
  assert.equal(h.run("sesModu"), "all");
  assert.equal(h.sources.length, 0);
  h.run('cal("dogru")');
  assert.equal(h.sources.length, 1);
});

test("korku oyunlarında müzik yok, ortam döngüsü çalar; iki kişilik sürüm eşinin satırını kullanır", () => {
  const h=harness();
  h.run(`durum="oyun"; aktif={id:"terkedilmishastane2"}; sesTampon.ortamHastane=[{duration:14}]; ortamCal(aktif);`);
  assert.equal(h.run("muzikIstenen()"),null);
  assert.equal(h.run("sesDonguler.ortamHastane.k.loop"),true);
  h.run('sesAcKapa()'); assert.ok(h.run("sesDonguler.ortamHastane"));
  h.run('sesAcKapa()'); assert.equal(h.run("sesDonguler.ortamHastane"),undefined);
});

test("ses listesi: her dosya var, kodda geçen her ses listede, listedeki her ses kullanılıyor, müzik tablosu geçerli", () => {
  const kok = path.join(__dirname, ".."), L = S.SES_YOL;
  const dosya = Object.values(L).flat(); for (const y of dosya) assert.ok(fs.existsSync(path.join(kok, y)), y);
  const gez = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? gez(path.join(d, e.name)) : [path.relative(kok, path.join(d, e.name)).split(path.sep).join("/")]);
  assert.deepEqual(gez(path.join(kok, "assets/ses")).sort(), [...dosya].sort(), "listede olmayan ses dosyası");
  const kod = fs.readdirSync(kok).filter(f => (f.endsWith(".js") && f !== "ses-liste.js") || f === "index.html").map(f => fs.readFileSync(path.join(kok, f), "utf8")).join("\n");
  for (const m of kod.matchAll(/(?:\bcal|sesDongu)\(\s*"(\w+)"/g)) assert.ok(L[m[1]], "listede yok: " + m[1]);
  for (const ad in L) assert.ok(kod.includes('"' + ad + '"'), "kullanılmıyor: " + ad);
  for (const ad of S.MENU_LISTE) assert.ok(S.MUZIK[ad]);
  for (const id of ["sovalye", "kosu", "araba", "motor", "kayak", "kano", "kepce", "gokart", "denizalti", "hokey", "bowling", "ipcambazi", "boks", "tank", "aglasalinis", "yamac", "karanliklabirent"]) { const m = S.oyunMuzigi({ id: id + "2" }), o = S.oyunOrtami({ id }); assert.ok(m === null || S.MUZIK[m], id); assert.ok(o === null || L[o[0]], id); assert.ok(L[S.baslaSesi({ id })], id); }
});
