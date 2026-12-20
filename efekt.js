// Interactive Game — ORTAK EFEKT HAVUZU (patlama, ateş topu, duman, uçuşan parça, şok halkası, anlık ışık)
// Her oyun kendi grubuna bir tane kurar; oyun sırasında yeni nesne üretilmez, her şey havuzdan döner.
// Düşman Savar, Kovboy, Okçu, Kung Fu bu tek sistemi kullanır.
export default function efektYap(O) {
  const { THREE, R, PI, rast } = O;
  const FX = { ates: [], duman: [], halka: [], parca: [], isik: null, pm: null, renk: new THREE.Color(), m4: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), s: new THREE.Vector3() };
  const ATES_R = [new THREE.Color(0xfff6c8), new THREE.Color(0xffa52a), new THREE.Color(0xd2401a), new THREE.Color(0x3a2620)];
  let atesI = 0, dumanI = 0, halkaI = 0, parcaI = 0, kuruldu = false;
  function kur(grup, ayar = {}) {
    if (kuruldu) return; kuruldu = true;
    const kg = new THREE.SphereGeometry(1, 16, 12), dg = new THREE.SphereGeometry(1, 10, 8);
    for (let i = 0; i < (ayar.ates || 18); i++) {
      const m = new THREE.Mesh(kg, new THREE.MeshBasicMaterial({ color: 0xffa52a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      m.visible = false; grup.add(m); FX.ates.push({ m, t: 1, omur: 1, boy: 1, vy: 0 });
    }
    for (let i = 0; i < (ayar.duman || 56); i++) {
      const m = new THREE.Mesh(dg, new THREE.MeshStandardMaterial({ color: 0x55555f, roughness: 1, transparent: true, opacity: 0, depthWrite: false }));
      m.visible = false; grup.add(m); FX.duman.push({ m, t: 1, omur: 1, boy: 1, gec: 0, vx: 0, vy: 0, vz: 0, koyu: 0.3, renk: null });
    }
    const hg = new THREE.RingGeometry(0.7, 1, 40);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      m.rotation.x = -PI / 2; m.visible = false; grup.add(m); FX.halka.push({ m, t: 1, omur: 1, boy: 1 });
    }
    const PN = ayar.parca || 110;
    FX.pm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.15 }), PN);
    FX.pm.castShadow = true; FX.pm.frustumCulled = false; grup.add(FX.pm);
    for (let i = 0; i < PN; i++) { FX.parca.push({ t: 1, omur: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, boy: 0.1, ince: false }); FX.pm.setColorAt(i, FX.renk.set(0x555555)); FX.pm.setMatrixAt(i, FX.m4.makeScale(0, 0, 0)); }
    FX.isik = new THREE.PointLight(0xff9a3a, 0, 16, 1.6); FX.isik.userData.dusukKapat = true; grup.add(FX.isik);      // Low grafikte kapanır (her pikselde ek ışık hesabı)
  }
  // Ateş topu / namlu alevi: büyür, sarıdan kırmızıya döner, söner
  function ates(x, y, z, boy, omur) { const a = FX.ates[atesI++ % FX.ates.length]; a.m.position.set(x, y, z); a.t = 0; a.omur = omur; a.boy = boy; a.vy = 0.8 * boy; a.m.visible = true; }
  // Duman / toz bulutu (renk verilirse o renkte: kum tozu, tahta talaşı…)
  function duman(x, y, z, boy, omur, gec = 0, koyu = 0.3, renk = null) {
    const d = FX.duman[dumanI++ % FX.duman.length]; d.m.position.set(x, y, z); d.t = -gec; d.omur = omur; d.boy = boy; d.koyu = koyu; d.renk = renk;
    d.vx = (Math.random() - 0.5) * 0.7 * boy; d.vy = (0.8 + Math.random() * 0.8) * boy; d.vz = (Math.random() - 0.5) * 0.7 * boy; d.m.visible = false;
  }
  // Uçuşan parçalar (ince: cam kırığı gibi yassı ve parlak)
  function parcaAt(x, y, z, adet, guc, renkler, boy, ince = false) {
    for (let i = 0; i < adet; i++) {
      const q = FX.parca[parcaI], j = parcaI; parcaI = (parcaI + 1) % FX.parca.length;
      const a = Math.random() * PI * 2, h = guc * (0.5 + Math.random() * 0.7);
      Object.assign(q, { t: 0, omur: 1.3 + Math.random() * 0.8, x, y, z, vx: Math.cos(a) * h, vy: guc * (0.6 + Math.random() * 0.9), vz: Math.sin(a) * h, rx: Math.random() * 6, ry: Math.random() * 6, rz: 0, wx: (Math.random() - 0.5) * 18, wy: (Math.random() - 0.5) * 18, boy: boy * (0.5 + Math.random() * 0.9), ince });
      FX.pm.setColorAt(j, FX.renk.set(renkler[rast(renkler.length)]));
    }
    FX.pm.instanceColor.needsUpdate = true;
  }
  function halka(x, y, z, boy, omur = 0.55) { const h = FX.halka[halkaI++ % FX.halka.length]; h.m.position.set(x, y, z); h.t = 0; h.omur = omur; h.boy = boy; h.m.visible = true; }
  function isik(x, y, z, guc) { FX.isik.position.set(x, y, z); FX.isik.intensity = Math.max(FX.isik.intensity, guc); }
  // Büyük patlama: ateş topları, kalkan duman, uçuşan enkaz, kıvılcım, yerde şok halkası, anlık ışık, ses ve sarsıntı
  function patla(x, y, z, boy, renkler, yerde, sessiz) {
    ates(x, y, z, boy * 1.15, 0.5); for (let i = 0; i < 3; i++) ates(x + (Math.random() - 0.5) * boy * 0.8, y + Math.random() * boy * 0.5, z + (Math.random() - 0.5) * boy * 0.8, boy * (0.55 + Math.random() * 0.35), 0.36 + Math.random() * 0.2);
    const nd = Math.round(5 + boy * 5);
    for (let i = 0; i < nd; i++) duman(x + (Math.random() - 0.5) * boy, y + Math.random() * boy * 0.4, z + (Math.random() - 0.5) * boy, boy * (0.55 + Math.random() * 0.5), 1.3 + Math.random() * 0.7, 0.06 + Math.random() * 0.22, 0.18 + Math.random() * 0.25);
    parcaAt(x, y, z, Math.round(8 + boy * 9), 4.5 + boy * 3.5, renkler || [0x3a3a44, 0x6c7a38, R.turuncu], 0.13 * Math.sqrt(boy));
    O.parAt(x, y, z, Math.round(8 + boy * 6), 0xffd23f, 6 + boy * 3, 0.11);
    if (yerde) halka(x, 0.05, z, boy);
    isik(x, y + 0.6, z, 7 * boy);
    if (!sessiz) { O.cal("patlama", Math.min(1, 0.55 + 0.3 * boy), 0.88 + Math.random() * 0.24); O.sarsinti(Math.min(0.55, 0.12 + 0.17 * boy)); }
  }
  function guncelle(dt) {
    for (const a of FX.ates) {
      if (!a.m.visible) continue;
      a.t += dt; const f = a.t / a.omur;
      if (f >= 1) { a.m.visible = false; continue; }
      a.m.scale.setScalar(a.boy * (0.3 + 1.05 * (1 - Math.pow(1 - f, 3)))); a.m.position.y += a.vy * dt;
      const c = f * 3, i = Math.min(2, Math.floor(c)); a.m.material.color.copy(ATES_R[i]).lerp(ATES_R[i + 1], c - i);
      a.m.material.opacity = 0.95 * Math.pow(1 - f, 1.4);
    }
    for (const d of FX.duman) {
      if (d.t >= d.omur) continue;
      d.t += dt; if (d.t < 0) continue;
      const f = d.t / d.omur;
      if (f >= 1) { d.m.visible = false; continue; }
      d.m.visible = true; d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt; d.vy *= Math.exp(-dt * 0.8);
      d.m.scale.setScalar(d.boy * (0.45 + f * 1.0));
      if (d.renk !== null) d.m.material.color.setHex(d.renk); else { const g = d.koyu + f * 0.4; d.m.material.color.setRGB(g, g, g * 1.06); }
      d.m.material.opacity = 0.62 * Math.min(1, f * 6) * (1 - f);
    }
    for (const h of FX.halka) {
      if (!h.m.visible) continue;
      h.t += dt; const f = h.t / h.omur; if (f >= 1) { h.m.visible = false; continue; }
      h.m.scale.setScalar(h.boy * (0.4 + f * 3.4)); h.m.material.opacity = 0.8 * (1 - f);
    }
    let degisti = false;
    for (let i = 0; i < FX.parca.length; i++) {
      const q = FX.parca[i]; if (q.t >= q.omur) continue;
      q.t += dt; degisti = true;
      q.vy -= 16 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rx += q.wx * dt; q.ry += q.wy * dt;
      if (q.y < q.boy * 0.5) { q.y = q.boy * 0.5; q.vy = Math.abs(q.vy) * 0.32; q.vx *= 0.55; q.vz *= 0.55; q.wx *= 0.5; q.wy *= 0.5; }
      const s = q.boy * Math.min(1, (q.omur - q.t) * 2.5);
      FX.pm.setMatrixAt(i, FX.m4.compose(FX.v.set(q.x, q.y, q.z), FX.q.setFromEuler(FX.e.set(q.rx, q.ry, 0)), q.ince ? FX.s.set(s * 1.2, s * 0.12, s * 0.9) : FX.s.set(s * 1.4, s * 0.7, s)));
    }
    if (degisti) FX.pm.instanceMatrix.needsUpdate = true;
    FX.isik.intensity *= Math.exp(-dt * 9);
  }
  function sifirla() {
    FX.ates.forEach(a => { a.m.visible = false; }); FX.duman.forEach(d => { d.t = d.omur = 1; d.m.visible = false; }); FX.halka.forEach(h => { h.m.visible = false; });
    FX.parca.forEach((q, i) => { q.t = q.omur = 1; FX.pm.setMatrixAt(i, FX.m4.makeScale(0, 0, 0)); }); FX.pm.instanceMatrix.needsUpdate = true; FX.isik.intensity = 0;
  }
  return { kur, ates, duman, parcaAt, halka, isik, patla, guncelle, sifirla };
}
