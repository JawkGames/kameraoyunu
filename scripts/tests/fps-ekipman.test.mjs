// Eldeki aletler: el alete oturur, konumlar sonludur, geometri bozulmaz.
import test from "node:test";
import assert from "node:assert/strict";
import { fpsEkipmanKur } from "../../fps-ekipman.js";
import { fpsKollarKur } from "../../fps-kollar.js";
import { sahteO } from "./sahte-motor.mjs";

test("eldeki aletlerin duruşları her durumda sonlu ve kameranın önünde", () => {
  const O = sahteO(); O.fps = fpsKollarKur(O); const E = fpsEkipmanKur(O);
  const pozlar = {
    kano: () => [[0, 0], [.8, 0], [0, 1], [1, 1]].map(([a, b]) => E.kurek.poz(a, b, 1)),
    kayak: () => [0, .5, 1].map(e => E.kayak.poz(e, 2, .2)),
    yamac: () => [[0, 0], [1, -.5], [.4, 1]].map(([f, e]) => E.parasut.poz(f, e, 3)),
    hokey: () => [0, 1].map(k => E.tokmak.poz([0, -.21, -.45], .5, k))
  };
  for (const [id, f] of Object.entries(pozlar)) for (const q of f()) {
    for (const p of q.poz) if (p && !p.gizle) assert(p.konum.every(Number.isFinite) && p.konum[2] < 0, id);
    q.nesne?.traverse(n => { const a = n.geometry?.attributes.position?.array; if (a) assert(a.every(Number.isFinite), id); });
  }
});
