// Yalnız sahne dekoru: oyun durumuna veya ortak rastgele sayı üretecine dokunmaz.
export function dekorRast(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Farklı uzaklıklar için alçak, kesintisiz arazi silüetleri; küre/koni tepeler değil.
export function sirtlar(THREE, grup, katlar, seed) {
  const r = dekorRast(seed);
  for (const { z, en, tepe, y = -2.5, renk, faz = 0, mesa = false, x = 0, aci = 0 } of katlar) {
    const say = 76, geo = new THREE.PlaneGeometry(en, 1, say, 3), p = geo.attributes.position;
    const ton = new THREE.Color(renk), c = new Float32Array(p.count * 3);
    const toh = r() * 2 * Math.PI;
    for (let i = 0; i <= say; i++) {
      const t = i / say, u = t * Math.PI * 2 + faz;
      const taban = .42 + .16*Math.sin(u*2.2) + .12*Math.cos(u*3.5);
      const cikinti = mesa ? Math.min(.25, Math.max(-.15, .48 * Math.sin(u * 6.6))) :
        .09*Math.sin(u*6.3) + .034*Math.cos(u*11.9);
      const h = tepe * Math.max(.12, taban + cikinti + .03*Math.sin(u*17.2 + toh));
      for (let j = 0; j < 4; j++) {
        const k = j*(say+1)+i, v = 1-j/3;
        p.setXYZ(k, p.getX(k), y + h*v, z + Math.sin(u*3.2)*5 + (1-v)*en*.07);
        const t = .78 + v*.22 + .105 * Math.sin(u*7.6 + v*2);
        c[k*3] = ton.r*t; c[k*3+1] = ton.g*t; c[k*3+2] = ton.b*t;
      }
    }
    geo.setAttribute('color',new THREE.BufferAttribute(c,3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors:true, side:THREE.DoubleSide }));
    m.position.x = x; m.rotation.y = aci; grup.add(m);
  }
}

// Albedo ile çiziklerin ampullere değil, yüzeye ait görünmesi için çok küçük kabartma.
export function dekorMalzeme(O, tur, tekrar = .06) {
  const { THREE } = O;
  const doku = O.dokuYap(256, 256, (c, w, h) => {
    const tahta = tur === 'tahta';
    const r = dekorRast(tahta ? 7948 : 26547);
    c.fillStyle = tahta ? '#d6cbb7' : '#d8d5cc'; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 31; k++) {
      const x = r()*w, y = r()*h, b = 8+r()*52;
      const s = c.createRadialGradient(x,y,0,x,y,b);
      s.addColorStop(0, k%4 ? 'rgba(60,52,42,.15)' : 'rgba(249,247,225,.25)');
      s.addColorStop(1,'rgba(115,103,84,0)');
      c.fillStyle=s; c.fillRect(Math.max(0,x-b),Math.max(0,y-b),2*b,2*b);
    }
    for (let i = 0; i < (tahta ? 450 : 1850); i++) {
      const x=r()*w, y=r()*h, b=r(), a = .08 + r()*.17;
      c.strokeStyle = c.fillStyle = i%4 ? `rgba(65,55,44,${a})` : `rgba(253,251,230,${a})`;
      if (tahta) {
        c.lineWidth=.3+b*.8; c.beginPath(); c.moveTo(x,y);
        c.quadraticCurveTo(x+2-b*5,y+5+b*21,x+3-b*7,y+8+b*41); c.stroke();
      } else { c.fillRect(x,y,.4+b*2.6,.5+b*2.1); }
    }
  }, tekrar, tekrar);
  return new THREE.MeshStandardMaterial({
    vertexColors: true, map:doku, bumpMap:doku, bumpScale:tur==='tahta'?.016:.041,
    roughness: .94, envMapIntensity:.18
  });
}
