// BOKS ELDİVENİ (O.boksEldiven): oyuncu ve rakipler aynı eldiveni kullanır. Taranmış modelin (eldivenBoks) bileği eğri ve geniştir: burada bir kez bileğin ekseni
// kolunkine oturtulur, ağzı daraltılır, içine bandajlı bilek konur, deri istenen renge boyanır (dikişler ve kırışıklar dokudan gelir).
//   O.boksEldiven("L", { olcek, renk, bilek }) → Group. Yerel uzay: -z yumruğun gittiği yön, +y elin üstü, başparmak içe (L: +x, R: -x). z = AGIZ * olcek bilek ağzının ortası.
export const AGIZ = .18;
export function boksEldivenKur(O) {
  const { THREE: T, V } = O, sm = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  let geo = null, sargiG = null; const sargiM = () => V.pbr("keten", { tekrar: [3, 2.4], renk: 0xb4ada0, normal: 1.8 });
  // Ham model: -z yumruk, -x avuç, -y başparmak. Bileğe doğru: orta çizgi eksene çekilir, geniş yassı ağız koldan az geniş bir halkaya döner
  function duzelt(n) {
    if (geo) return geo; n.updateMatrix(); const g = V.acik(n.geometry), p = g.attributes.position, q = g.attributes.normal, k = O.V.MODEL.eldivenBoks.olcu[2] / 2, v = new T.Vector3(), w = new T.Vector3(); let en = 0; for (let i = 0; i < p.count; i++) en = Math.max(en, Math.abs(p.getZ(i)));
    const s = k / en, cx = z => -.034 * sm(z, .04, .20) * 1.12, dar = z => 1 - .40 * sm(z, .01, .17), h = 1e-3;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).multiplyScalar(s); w.fromBufferAttribute(q, i); const z = v.z, d = dar(z), x = v.x - cx(z), y = (v.y - .019) * d + .004 * (1 - d);
      w.set(w.x, w.y / d, w.z + w.x * (cx(z + h) - cx(z - h)) / (2 * h) - w.y / d * (v.y - .019) * (dar(z + h) - dar(z - h)) / (2 * h)).normalize();
      p.setXYZ(i, -y, x, z); q.setXYZ(i, -w.y, w.x, w.z);
    }
    g.computeBoundingBox(); g.computeBoundingSphere(); return geo = g;
  }
  const malz = (m, renk, bilek) => { const q = m.clone(); q.roughness = 1.12; q.envMapIntensity = .8; q.color.set(0xffffff); return V.ek(q, "boksEldiven", { u: { uDeri: { value: new T.Color(renk) }, uBil: { value: new T.Color(bilek) } }, vb: "varying float vEz;", va: "vEz = position.z;", fb: "varying float vEz; uniform vec3 uDeri; uniform vec3 uBil;",
    boya: "{ float _l = dot( diffuseColor.rgb, vec3( .35, .5, .15 ) ) / .0098; _l = pow( clamp( _l, .35, 7. ), .55 ); diffuseColor.rgb = mix( uDeri, uBil, smoothstep( .0905, .0915, vEz ) ) * _l; }" }); };
  return function (yan, { olcek = 1, renk = 0x8e1712, bilek = 0xd8d0c0, golge = true } = {}) {
    const g = new T.Group(), ic = new T.Group(); g.name = "boksEldiven" + yan; ic.scale.set(yan === "L" ? olcek : -olcek, olcek, olcek); g.add(ic);
    ic.add(V.kopya("eldivenBoks", { golge, malz: (m, n) => { n.geometry = duzelt(n); n.position.set(0, 0, 0); n.quaternion.identity(); n.scale.setScalar(1); for (let u = n.parent; u && u !== ic; u = u.parent) { u.position.set(0, 0, 0); u.quaternion.identity(); u.scale.setScalar(1); } return malz(m, renk, bilek); } }));
    sargiG ||= new T.LatheGeometry([[0, .04], [.024, .05], [.028, .15], [.031, .178], [.036, .19], [.037, .215]].map(a => new T.Vector2(...a)), 24).rotateX(Math.PI / 2); const s = new T.Mesh(sargiG, sargiM()); s.castShadow = golge; s.receiveShadow = true; ic.add(s);
    return g;
  };
}
