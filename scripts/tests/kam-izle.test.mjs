import test from "node:test";
import assert from "node:assert/strict";
import { KamIz } from "../../kam-izle.js";

const V = (x = 0, y = 0, z = 0) => ({ x, y, z }), kur = () => { const k = new KamIz(V(), V()); k.izle(V(0, 1.6, 0), V(0, 1.5, -10), 1 / 60); return k; };
test("kamera: sürekli harekette gecikme yok", () => {
  const k = kur(); for (let i = 1; i < 200; i++) { const x = Math.sin(i / 60 * 3), z = -i * .35; k.izle(V(x, 1.6, z), V(x, 1.5, z - 10), 1 / 60); assert.ok(Math.abs(k.poz.x - x) < 1e-9 && Math.abs(k.poz.z - z) < 1e-9 && Math.abs(k.bak.x - x) < 1e-9); }
});
test("kamera: yer değişimi kesinti yapmaz, 1 saniyede yerine oturur", () => {
  const k = kur(); let onc = 0, en = 0; for (let i = 0; i < 60; i++) { k.izle(V(8, 1.6, 0), V(8, 1.5, -10), 1 / 60); en = Math.max(en, Math.abs(k.poz.x - onc)); onc = k.poz.x; }
  assert.ok(en < .8, "adım " + en); assert.ok(Math.abs(k.poz.x - 8) < .08, String(k.poz.x));
});
test("kamera: kare atlaması sıçrama sayılmaz", () => { const k = kur(); for (let i = 1, x = 0; i < 60; i++) { const dt = i % 7 ? 1 / 60 : 1 / 20; x += 9 * dt; k.izle(V(x, 1.6, 0), V(x, 1.5, -10), dt); assert.ok(Math.abs(k.poz.x - x) < 1e-9); } });
test("kamera: arkadan takip hızı verilince yumuşak izler", () => { const k = kur(); for (let i = 1; i < 120; i++) k.izle(V(i / 60, 1.6, 0), V(i / 60, 1.5, -10), 1 / 60, 12); const g = 119 / 60 - k.poz.x; assert.ok(g > .05 && g < .12, String(g)); });
