// KORKU MEKÂNI (O.korku): ızgara planından gerçekçi kapalı mekân kurar. Karanlık Labirent, Labirent Yarışı ve Terk Edilmiş Hastane ortak kullanır.
//   kur({ ad, plan, bolge, tohum, delik, dolu, ozel, isik }) → { g, goster(x, z), guc(k1, k2), ortam(x, z), isin(x, z, yön), gorur(a, b) }
//     bolge(gx, gz) → KIT adı (duvar / zemin / tavan takımı); delik: { "gx:gz:yön": [[x, y, en, boy]] } duvar yüzündeki açıklıklar; dolu: süs konmayacak yüzler ("gx:gz:yön")
//     ozel(K): oyuna özel durağan parçalar (kapı kasası, pano, uçurum). K.koy / K.parca / K.boru ... ile ekler; ışığı onlarla birlikte pişer.
//   fener: oyuncunun feneri. Gölgeli spot ışık + sekme ışığı + havada görünen koni + toz + ıslak zeminde yansıma. Tek takım, bütün korku oyunları paylaşır.
// Yön sırası ADIMLAR ile aynı: 0 +z, 1 +x, 2 −z, 3 −x. Duvar yüzleri hücre sınırındadır; yerel +z odaya bakar.
import { ADIMLAR, HUCRE as S, TAVAN as H } from "./gece-korku.js";
import parcaKur from "./korku-parca.js";

export default function korkuMekanKur(O) {
  const { THREE: T, V, Y } = O, PI = Math.PI, YU = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), q1 = new T.Quaternion();
  const kis = (x, a, b) => Math.min(b, Math.max(a, x)), yum = (a, b, x) => { const k = kis((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const tohum = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const hucre = (x, z) => [Math.round(x / S), Math.round(z / S)], an = (x, z) => x + ":" + z, ryOf = j => Math.atan2(-ADIMLAR[j][0], -ADIMLAR[j][1]);

  // ================= Ortak değişkenler =================
  // uPlan: hücre haritası (açık 1); uFen: fenerin yeri + gücü, uFenY: yönü + dış koni kosinüsü, uFenR: rengi; uLam: yakındaki sabit lambalar (yer, menzil) + rengi
  const LN = 5, U = { uPlan: { value: null }, uPlanB: { value: new T.Vector2(1, 1) }, uFen: { value: new T.Vector4(0, -99, 0, 0) }, uFenY: { value: new T.Vector4(0, 0, 1, .85) }, uFenR: { value: new T.Color(1, .9, .74) }, uLam: { value: Array.from({ length: LN }, () => new T.Vector4(0, -99, 0, 1)) }, uLamR: { value: Array.from({ length: LN }, () => new T.Vector3()) }, uYog: { value: .035 }, uSaat: V.ORTAK.uSaat };
  // Fener ışığının açıya göre dağılımı (ışık haritasıyla aynı eğri): parlak göbek, halka izi, geniş zayıf çevre
  const HUZ = `float fenAci( float c ){ float a = acos( clamp( c, -1., 1. ) ) / .60; return a >= 1. ? 0. : ( .80 * exp( - a * a * 9.5 ) + .30 * exp( - pow( abs( a - .43 ) / .10, 2. ) * .5 ) * .55 + .20 * smoothstep( 1., .42, a ) ); }`;
  const PLAN = `uniform sampler2D uPlan; uniform vec2 uPlanB;
    float _ac( vec2 c ){ return step( .5, texture2DLodEXT( uPlan, ( c + .5 ) / uPlanB, 0. ).r ); }
    float duvarUz( vec2 p ){ vec2 g = p / ${S.toFixed(3)}, c = floor( g + .5 ), f = ( g - c ) * ${S.toFixed(3)}; float y = ${(S / 2).toFixed(4)}, d = 9.; vec2 s = vec2( f.x < 0. ? - 1. : 1., f.y < 0. ? - 1. : 1. ), k = y - abs( f );
      if ( _ac( c + vec2( s.x, 0. ) ) < .5 ) d = min( d, k.x ); if ( _ac( c + vec2( 0., s.y ) ) < .5 ) d = min( d, k.y ); if ( _ac( c + s ) < .5 ) d = min( d, length( k ) ); return d; }`;
  // Islak zeminde yansıma: yansıyan ışın hücre haritasında yürütülür, vurduğu duvarın fener ışığı ve yakındaki lambalar suda görünür
  const YANSI = `uniform vec4 uFen; uniform vec4 uFenY; uniform vec3 uFenR; uniform vec4 uLam[ ${LN} ]; uniform vec3 uLamR[ ${LN} ]; ${HUZ}
    vec3 suYansi( vec3 p, vec3 r, float bul ){ float tc = ( ${H.toFixed(3)} - p.y ) / max( r.y, .001 ), t = 0.; vec2 g = p.xz / ${S.toFixed(3)} + .5, c = floor( g ), d = r.xz / ${S.toFixed(3)}, st = vec2( d.x < 0. ? - 1. : 1., d.y < 0. ? - 1. : 1. ), iv = 1. / max( abs( d ), vec2( 1e-4 ) ), tm = ( st * ( c - g ) + max( st, 0. ) ) * iv; vec3 n = vec3( 0., - 1., 0. );
      for ( int i = 0; i < 9; i ++ ) { if ( tm.x < tm.y ) { t = tm.x; c.x += st.x; tm.x += iv.x; n = vec3( - st.x, 0., 0. ); } else { t = tm.y; c.y += st.y; tm.y += iv.y; n = vec3( 0., 0., - st.y ); } if ( t > tc ) { t = tc; n = vec3( 0., - 1., 0. ); break; } if ( _ac( c ) < .5 ) break; }
      vec3 q = p + r * t, l = q - uFen.xyz; float r2 = max( dot( l, l ), .05 ), ir = inversesqrt( r2 ), y = _gur3( vec2( ( q.x + q.z ) * 1.7, q.y * 1.3 ) ); vec3 s = uFenR * uFen.w * fenAci( dot( l, uFenY.xyz ) * ir ) * max( - dot( l, n ) * ir, 0. ) / r2 * ( .05 + .11 * y ) * vec3( 1., .93, .82 );
      for ( int i = 0; i < ${LN}; i ++ ) { vec3 o = uLam[ i ].xyz - p; float a = dot( o, r ), e = length( o - r * max( a, 0. ) ), w = .10 + bul * a; if ( a > 0. && a < t + .6 ) s += uLamR[ i ] * ( .9 * exp( - e * e / ( w * w ) ) * .02 / ( w * w ) + .012 / ( .08 + e * e * 2.2 ) ) / ( 1. + a * .12 ); }
      return s; }`;

  // ================= Malzemeler =================
  const M = new Map(), mal = (ad, f) => { let m = M.get(ad); if (!m) { M.set(ad, m = f()); m.name = "korku:" + ad; } return m; };
  // Zamanın izi: taban rutubeti, tavandan inen su izi, küf, is. k: [rutubet, su izi, küf]
  const eskit = ([rut, iz, kuf], boya = "") => `{ float y = vUcW.y, t = vUcW.x + vUcW.z, g1 = _gur3( vec2( t * 1.1, y * .55 ) ), g2 = _gur3( vec2( t * 4.3, y * 3.7 ) + 5.1 ), g3 = _gur3( vec2( t * 13., y * 11. ) + 1.7 );
      ${boya}
      float alt = smoothstep( .70, .0, y - g1 * .5 + g2 * .16 ), ak = smoothstep( .54, .78, _gur3( vec2( t * 6.1, y * .26 + 3. ) ) + ( g3 - .5 ) * .14 ) * smoothstep( .2, 2.7, y + g2 * .9 ), kf = smoothstep( .60, .84, g1 * .60 + g2 * .36 + g3 * .10 + .17 * smoothstep( 1.7, 2.85, y ) + .16 * smoothstep( .7, 0., y ) );
      _yuz.r *= mix( vec3( 1. ), vec3( .36, .30, .225 ), alt * ${rut.toFixed(2)} ); _yuz.r *= mix( vec3( 1. ), vec3( .46, .37, .25 ), ak * ${iz.toFixed(2)} ); _yuz.r = mix( _yuz.r, _yuz.r * vec3( .20, .225, .17 ) + vec3( .004, .006, .003 ), kf * ${kuf.toFixed(2)} * ( .55 + .75 * g3 ) );
      _yuz.a.g *= 1. - .42 * alt * ${rut.toFixed(2)} - .38 * ak * ${iz.toFixed(2)}; }`;
  // Boyalı alt kuşak (lambri): yukarı sınırı elle çekilmiş şerit, boyası pul pul kalkmış. Maske aynı zamanda kabartı verir (kalkan boyanın kalınlığı ışıkta görünür)
  const kusak = (Y0, pul) => `float _km( vec2 p, float r ){ float n = _gur3( vec2( p.x * 1.6, p.y * 1.9 ) ) * .62 + _gur3( vec2( p.x * 5.7, p.y * 6.3 ) + 3.3 ) * .38 + r, fw = fwidth( n ) * 1.5, w = max( .014, fw ); _kw = .014 / w; _kw *= _kw; return smoothstep( .016, - .016, p.y - ${Y0.toFixed(3)} - ( _gur( vec2( p.x * 2.3, 1. ) ) - .5 ) * .012 ) * smoothstep( ${pul.toFixed(3)} - w, ${pul.toFixed(3)} + w, n ); }`;
  const KAB = "{ vec2 dk = vec2( dFdx( _kk ), dFdy( _kk ) ); vec3 px = dFdx( - vViewPosition ), py = dFdy( - vViewPosition ), g = normalize( vNormal ), r1 = cross( py, g ), r2 = cross( g, px ); float dt = dot( px, r1 ); vec3 gr = sign( dt ) * ( dk.x * r1 + dk.y * r2 ); gr *= .0042 * _kw / max( abs( dt ), 1e-12 ); gr *= min( 1., .60 / max( length( gr ), 1e-5 ) ); _yuz.n = normalize( _yuz.n - gr ); }";
  function duvarM(ad, o) {      // o: { taban, m, renk, ust: ikinci doku, ustM, ustRenk, y: kuşağın üst sınırı, pul, k: eskitme, serit, puruz }
    return mal("duvar-" + ad, () => {
      const m = o.m || V.DOKU[o.taban].m[0], yr = v => v.map(x => x.toFixed(3)).join(", "), kod = o.ust ? (o.ters ? `1. - smoothstep( - .006, .006, ${o.y.toFixed(3)} - vUcW.y )` : `_kk = _km( vec2( vUcW.x + vUcW.z, vUcW.y ), ( _yuz.r.g - .4 ) * ${(o.iz ?? .35).toFixed(2)} )`) : null;
      const q = V.pbr(o.taban, { esle: "uv", tekrar: [1 / m, 1 / m], renk: o.renk ?? 0xffffff, puruz: o.puruz ?? 1, normal: o.normal ?? 1, ...(o.ust ? { ikinci: { ad: o.ust, m: o.ustM, maske: "kod", kod, on: "float _kk = 0., _kw = 1.; " + (o.ters ? "" : kusak(o.y, o.pul ?? .40)), renk: o.ustRenk } } : { islak: .001 }) });
      return V.ek(q, "duvar" + ad, { su: (o.ust && !o.ters ? KAB : "") + eskit(o.k || [.7, .5, .6], o.serit ? `{ float sr = smoothstep( .024, .019, abs( y - ${(o.y + .012).toFixed(3)} ) ) * smoothstep( .34, .46, g2 * .6 + g1 * .4 ); _yuz.r = mix( _yuz.r, vec3( ${yr(o.serit)} ), sr * .85 ); }` : "") + (o.ek || "") });
    });
  }
  function zeminM(ad, o) {      // o: { taban, m, renk, kenar: duvar dibinde biriken doku, kenarM, kenarRenk, islak, kir }
    return mal("zemin-" + ad, () => {
      const q = V.pbr(o.taban, { esle: "zemin", m: o.m, renk: o.renk ?? 0xffffff, puruz: o.puruz ?? 1, normal: o.normal ?? 1, islak: o.islak || .001, ikinci: { ad: o.kenar || "molozIri", m: o.kenarM, duz: 1, maske: "kod", on: PLAN, kod: `smoothstep( ${(.5 - .10).toFixed(2)}, ${(.5 + .10).toFixed(2)}, ( .30 - duvarUz( vUcW.xz ) * ${(o.kenarDik ?? 1.15).toFixed(2)} ) + _gur3( vUcW.xz * 1.9 ) * .62 + ( _y.r.g - _yuz.r.g ) * .5 )`, uniform: { uPlan: U.uPlan, uPlanB: U.uPlanB }, renk: o.kenarRenk } });
      return V.ek(q, "zemin" + ad, { u: U, fb: YANSI, su: `{ float d = duvarUz( vUcW.xz ), g1 = _gur3( vUcW.xz * .7 ), g2 = _gur3( vUcW.xz * 3.1 + 4. ), k = smoothstep( .75, .0, d - g2 * .35 ), yol = smoothstep( .25, .85, d ); _yuz.r *= mix( vec3( 1. ), vec3( .42, .36, .29 ), clamp( k * .85 + smoothstep( .45, .75, g1 ) * .45, 0., 1. ) * ${(o.kir ?? 1).toFixed(2)} ); _yuz.a.g *= mix( 1., .80, yol * smoothstep( .6, .4, g2 ) ); }`,
        son: `{ float su = _su * _su * ( .55 + .45 * _gur3( vUcW.xz * 5.3 ) ); if ( su > .02 ) { vec3 kw = normalize( vUcW - cameraPosition ), nw = inverseTransformDirection( normal, viewMatrix ); nw = normalize( mix( vec3( 0., 1., 0. ), nw, .35 ) + vec3( _gur3( vUcW.xz * 2.7 ) - .5, 0., _gur3( vUcW.xz * 2.7 + 9. ) - .5 ) * .045 ); vec3 rr = reflect( kw, nw ); rr.y = abs( rr.y ); float fr = .02 + .98 * pow( 1. - max( dot( - kw, nw ), 0. ), 5. ); reflectedLight.indirectSpecular += suYansi( vUcW + vec3( 0., .002, 0. ), rr, .05 ) * fr * su * 2.6; } }` });
    });
  }
  function tavanM(ad, o) {
    return mal("tavan-" + ad, () => V.ek(V.pbr(o.taban, { esle: "zemin", m: o.m, renk: o.renk ?? 0xffffff, normal: o.normal ?? 1, islak: .001, ...(o.yama ? { ikinci: { ad: o.yama, m: o.yamaM, duz: 1, maske: "kod", kod: `_kk = smoothstep( ${(o.esik - .016).toFixed(3)}, ${(o.esik + .016).toFixed(3)}, _gur3( vUcW.xz * .62 + 2.2 ) * .6 + _gur3( vUcW.xz * 2.4 ) * .4 )`, on: "float _kk = 0., _kw = 1.;", renk: o.yamaRenk } } : {}) }), "tavan" + ad, { u: { uPlan: U.uPlan, uPlanB: U.uPlanB }, fb: PLAN, su: (o.yama ? KAB : "") + `{ float d = duvarUz( vUcW.xz ), g1 = _gur3( vUcW.xz * .55 + 7. ), g2 = _gur3( vUcW.xz * 2.7 ), hl = abs( fract( g1 * 3.2 ) - .5 ); _yuz.r *= mix( vec3( 1. ), vec3( .44, .37, .27 ), smoothstep( .46, .70, g1 ) * .8 ); _yuz.r *= mix( vec3( 1. ), vec3( .52, .40, .26 ), smoothstep( .10, .0, hl ) * smoothstep( .40, .62, g1 ) * .8 ); _yuz.r *= mix( vec3( .45, .42, .36 ), vec3( 1. ), smoothstep( .0, .55, d + g2 * .3 ) ); }` }));
  }
  // Boyalı / çıplak metal: parça modellerin temiz galvanizine pas ve kir
  const pasli = (m0, k = .55, ton = [.225, .096, .038]) => { const an2 = "pasli" + m0.id + "|" + k + ton[0]; return mal(an2, () => { const q = m0.clone(); q.userData = { ...m0.userData }; return V.ek(q, "pasEk" + k + ton[0], { vb: "varying vec3 vPs;", va: "{ vec4 w = vec4( transformed, 1. );\n#ifdef USE_INSTANCING\n w = instanceMatrix * w;\n#endif\n vPs = ( modelMatrix * w ).xyz; }", fb: `varying vec3 vPs; float _pk = 0.; ${V.GURULTU}`,
    boya: `{ vec2 a = vec2( vPs.x + vPs.z * .7, vPs.y * 1.3 + ( vPs.x - vPs.z ) * .4 ); float g1 = _gur3( a * 2.1 + 1.3 ), g2 = _gur3( a * 9.7 ), g3 = _gur3( a * 37. ), n = g1 * .46 + g2 * .34 + g3 * .20; _pk = smoothstep( ${(.62 - k * .26).toFixed(3)}, ${(.92 - k * .30).toFixed(3)}, n ); vec3 ps = mix( vec3( .105, .046, .020 ), vec3( ${ton.join(", ")} ), smoothstep( .3, .75, g3 * .6 + g2 * .4 ) ) * ( .55 + .75 * g3 ); diffuseColor.rgb *= mix( vec3( 1. ), vec3( .56, .50, .42 ), smoothstep( .30, .70, g1 * .6 + g2 * .4 ) * ${(.45 + k * .6).toFixed(2)} ); diffuseColor.rgb = mix( diffuseColor.rgb, ps, _pk * .88 ); }`, nor: "roughnessFactor = mix( max( roughnessFactor, .34 ), .92, _pk ); metalnessFactor *= 1. - _pk * .92;" }); }); };
  const metal = { demir: () => mal("demir", () => V.pbr("pasliMetal", { esle: "uc", m: 1.1, renk: 0x9a938a, puruz: .9 })), koyu: () => mal("koyuDemir", () => V.pbr("pasliMetal", { esle: "uc", m: .8, renk: 0x5a5650, puruz: .85 })), yesil: () => mal("yesilDemir", () => V.pbr("yesilMetal", { esle: "uc", m: .8, puruz: .95 })), izgara: () => mal("izgara", () => V.pbr("izgaraPas", { esle: "uc", m: .5, renk: 0xb0a69c })), beton: () => mal("beton", () => V.ek(V.pbr("duvarBeton", { esle: "uc", m: 2.16, renk: 0xc9c2b6, islak: .001 }), "beton", { su: eskit([.8, .7, .55]) })), kirik: () => mal("kirikBeton", () => V.pbr("betonDemir", { esle: "uc", m: 1.6, renk: 0xb9b2a6 })), tugla: () => mal("tuglaUc", () => V.pbr("tuglaKirik", { esle: "uc", m: 1.8, renk: 0x9a8a80 })) };
  // Eskimiş sarı-siyah uyarı boyası (köşe demiri, eşik)
  metal.uyari = () => mal("uyari", () => V.ek(V.pbr("pasliMetal", { esle: "uc", m: 1.1, renk: 0x9a938a, islak: .001 }), "uyari", { su: "{ float s = abs( fract( ( vUcW.y + ( vUcW.x + vUcW.z ) * .9 ) * 5.6 ) - .5 ), g = _gur3( vec2( vUcW.x + vUcW.z, vUcW.y ) * 8.3 ) * .6 + _gur3( vec2( vUcW.x - vUcW.z, vUcW.y ) * 31. ) * .4, k = smoothstep( .44, .50, g + .12 * smoothstep( .1, .6, vUcW.y ) ); vec3 b = mix( vec3( .024, .023, .021 ), vec3( .34, .205, .030 ), smoothstep( .235, .265, s ) ) * ( .55 + .8 * g ); _yuz.r = mix( _yuz.r, b, k ); _yuz.a.b *= 1. - k; _yuz.a.g = mix( _yuz.a.g, .62, k ); }" }));
  const lin = (r, g, b) => new T.Color().setRGB(r, g, b, T.LinearSRGBColorSpace);

  // KIT: bölgenin duvar / zemin / tavan takımı. kaburga: hücre sınırındaki kolon + kiriş, boru / kablo: duvar boyunca geçen hatlar, supurge: duvar dibi
  const KIT = {
    siva: { duvar: () => duvarM("siva", { taban: "duvarSiva", renk: 0xd8d0c2, ust: "boyaYesil", y: 1.26, pul: .43, ustRenk: [.62, .74, .60], serit: [.035, .032, .028], k: [.75, .62, .62] }), zemin: () => zeminM("beton", { taban: "zeminBeton", m: 3.4, renk: 0xd6cfc6, islak: .60 }), tavan: () => tavanM("beton", { taban: "tavanBeton", renk: 0xb6b0a6, yama: "betonDemir", yamaM: 1.9, yamaRenk: [.80, .78, .74], esik: .60 }), kaburga: "beton", supurge: "beton", boru: .85, kablo: .8 },
    beton: { duvar: () => duvarM("beton", { taban: "duvarBeton", renk: 0xc4beb2, ust: "boyaYesil", y: .92, pul: .50, ustRenk: [.74, .70, .46], serit: [.30, .20, .02], k: [.85, .75, .58] }), zemin: () => KIT.siva.zemin(), tavan: () => KIT.siva.tavan(), kaburga: "celik", supurge: null, boru: 1, kablo: .5, kanal: 1 },
    yikik: { duvar: () => duvarM("yikik", { taban: "tuglaKirik", renk: 0xa79a90, ust: "duvarSiva", y: 9, pul: .47, ustM: 1.85, ustRenk: [.80, .76, .70], iz: -.5, k: [.9, .8, .7] }), zemin: () => zeminM("yikik", { taban: "zeminBeton", m: 3.4, renk: 0xc2bab0, islak: .42, kenarDik: .62 }), tavan: () => tavanM("yikik", { taban: "tavanBeton", renk: 0xa39c92, yama: "betonDemir", yamaM: 1.9, yamaRenk: [.76, .74, .70], esik: .53 }), kaburga: null, supurge: null, boru: .4, kablo: .3 },
    karo: { duvar: () => duvarM("karo", { taban: "karoBeyaz", renk: 0xcfcfc4, ust: "sivaCatlak", ustM: 1.2, ustRenk: [.72, .72, .66], y: 2.12, ters: 1, puruz: .8, k: [.8, .7, .6] }), zemin: () => zeminM("karo", { taban: "karoSiyah", renk: 0xd8d2c8, islak: .66, kenar: "molozIri", kenarDik: 1.7 }), tavan: () => KIT.siva.tavan(), kaburga: null, supurge: null, boru: .6, kablo: 0, bordur: 2.12 }
  };

  // ================= Görünürlük =================
  // Her açık hücreden görülebilen hücreler (kapılar açık sayılır): görünmeyen bölgeler hiç çizilmez
  function gorunurluk(plan) {
    const acik = (x, z) => plan.acik(x, z), G = new Map();
    for (const [gx, gz] of plan.liste) { const s = new Set([an(gx, gz)]); for (const [ox, oz] of [[0, 0], [-.42, -.42], [.42, -.42], [-.42, .42], [.42, .42]]) for (let a = 0; a < 240; a++) { const y = a / 240 * PI * 2 + .003, dx = Math.cos(y), dz = Math.sin(y), x = gx + .5 + ox, z = gz + .5 + oz; let cx = Math.floor(x), cz = Math.floor(z); const sx = dx < 0 ? -1 : 1, sz = dz < 0 ? -1 : 1, ix = 1 / Math.max(1e-6, Math.abs(dx)), iz = 1 / Math.max(1e-6, Math.abs(dz)); let tx = (dx < 0 ? x - cx : cx + 1 - x) * ix, tz = (dz < 0 ? z - cz : cz + 1 - z) * iz; for (let i = 0; i < 24; i++) { if (tx < tz) { cx += sx; tx += ix; } else { cz += sz; tz += iz; } if (!acik(cx, cz)) break; s.add(an(cx, cz)); } } G.set(an(gx, gz), s); }
    return G;
  }
  const BB = 3, bolgeAd = (x, z) => Math.floor((Math.round(x / S) + .001) / BB) + ":" + Math.floor((Math.round(z / S) + .001) / BB);

  // ================= Kurucu =================
  function kur({ ad, plan, bolge = () => "siva", tohum: th = 7, delik = {}, dolu = [], ozel, isik = [], sus = true }) {
    const r = tohum(th), ham = new T.Group(), ac = (x, z) => plan.acik(x, z), ISIK = [], LAMBA = [], DOLU = new Set(dolu), kitOf = (x, z) => KIT[bolge(x, z)] || KIT.siva;
    const W = plan.harita[0].length, Hh = plan.harita.length, pv = new Uint8Array(W * Hh); for (let z = 0; z < Hh; z++) for (let x = 0; x < W; x++) pv[z * W + x] = ac(x, z) ? 255 : 0;
    const pT = new T.DataTexture(pv, W, Hh, T.RedFormat); pT.minFilter = pT.magFilter = T.NearestFilter; pT.needsUpdate = true;
    const m4 = (x, y, z, rx = 0, ry = 0, rz = 0, o = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), typeof o === "number" ? new T.Vector3(o, o, o) : new T.Vector3(...o));
    // Ağ / model ekleme. M4 ya da { x, y, z, rx, ry, rz, o }
    const matris = a => a.isMatrix4 ? a : m4(a.x || 0, a.y || 0, a.z || 0, a.rx, a.ry, a.rz, a.o ?? 1);
    const koy = (geo, mat, a = {}, golge = true) => { const m = new T.Mesh(geo, mat); m.matrixAutoUpdate = false; m.matrix.copy(matris(a)); m.castShadow = golge; m.receiveShadow = true; ham.add(m); return m; };
    const model = (md, a = {}, ek = {}) => { const g = V.kopya(md, ek); g.matrixAutoUpdate = false; g.matrix.copy(matris(a)); ham.add(g); return g; };
    const kutu = (w, h, d, mat, a, golge) => koy(new T.BoxGeometry(w, h, d), mat, a, golge);
    const isikEkle = i => { ISIK.push(i); return i; };
    // Yüzdeki yer: hücre, yön, yanda u (yerel +x), yükseklik y, duvardan uzaklık w → { x, y, z, ry }
    const yuz = (gx, gz, j, u = 0, y = 0, w = 0) => { const [dx, dz] = ADIMLAR[j], ry = ryOf(j), c = Math.cos(ry), s = -Math.sin(ry); return { x: gx * S + dx * (S / 2 - w) + c * u, y, z: gz * S + dz * (S / 2 - w) + s * u, ry }; };
    // Boru parçası: düz boru a → b (dünya); tür "b" (10 cm) | "i" (6 cm)
    const boruMal = m => pasli(m, .55), TUR = { b: { r: .05, L: [["b200", 2], ["b100", 1], ["b60", .6]], ek: new T.Vector3(0, 1, 0), dirsek: "dirsek", boy: .15 }, i: { r: .03, L: [["i200", 2], ["i100", 1]], ek: new T.Vector3(1, 0, 0), dirsek: "iDirsek", boy: .13 } };
    function boru(a, b, tur = "b", ekli = true) {
      const t = TUR[tur], A = new T.Vector3(...a), yon = new T.Vector3(...b).sub(A), uz = yon.length(); yon.divideScalar(uz); q1.setFromUnitVectors(t.ek, yon); let k = 0; const Q = q1.clone(); while (k < uz - .02) { const kal = uz - k; let p = t.L.find(q => q[1] <= kal + .001) || t.L[t.L.length - 1], L = p[1]; if (kal - L < .35 && kal - L > .001) { L = kal; } if (L > kal) L = kal; const c = A.clone().addScaledVector(yon, k + L / 2), o = [1, 1, 1]; o[t.ek.y ? 1 : 0] = L / p[1]; model("boruSet", new T.Matrix4().compose(c, Q, new T.Vector3(...o)), { tek: p[0], kat: 1, malz: boruMal }); if (ekli && k > 0) { const g = new T.CylinderGeometry(t.r * 1.22, t.r * 1.22, .055, 14); koy(g, metal.koyu(), new T.Matrix4().compose(A.clone().addScaledVector(yon, k), new T.Quaternion().setFromUnitVectors(YU, yon), new T.Vector3(1, 1, 1))); } k += L; }
    }
    // Dirsek: köşe noktasında yön da'dan (gelen) db'ye (giden) döner. Kaynak parça −y ağzından +x ağzına döner
    function dirsek(p, da, db, tur = "b") {
      const t = TUR[tur], a = new T.Vector3(...da).normalize(), b = new T.Vector3(...db).normalize(), c = new T.Vector3().crossVectors(b, a), Mx = new T.Matrix4().makeBasis(b, a, c), h = t.boy / 2, e = h - t.r;      // kaynakta: −y ağzı (−e, −h), +x ağzı (h, e); köşe (−e, e)
      const P = new T.Vector3(...p).addScaledVector(b, e).addScaledVector(a, -e); Mx.setPosition(P); model("boruSet", Mx, { tek: t.dirsek, kat: 1, malz: boruMal });
    }
    const KEL = new Map(), pay = tur => TUR[tur].boy - TUR[tur].r;      // dirsek ağzının köşeye uzaklığı
    const kelepce = (gx, gz, j, u, y, w, tur, dik = false) => { const rr = TUR[tur].r, f = yuz(gx, gz, j, u, y, 0), an2 = tur + w.toFixed(3) + dik; let ge = KEL.get(an2); if (!ge) { const L = [], bant = new T.CylinderGeometry(rr + .0055, rr + .0055, .030, 16, 1, true); if (!dik) bant.rotateZ(PI / 2); L.push({ geo: bant.translate(0, 0, w) }, { geo: new T.BoxGeometry(dik ? .016 : .030, dik ? .030 : .016, .010).translate(0, 0, w - rr - .010) }, { geo: new T.CylinderGeometry(.0068, .0068, w - rr, 6, 1, true).rotateX(PI / 2).translate(0, 0, (w - rr) / 2) }, { geo: new T.CylinderGeometry(.026, .030, .009, 10).rotateX(PI / 2).translate(0, 0, .0045) }, { geo: new T.CylinderGeometry(.013, .013, .010, 6).rotateX(PI / 2).translate(0, 0, .013) }); KEL.set(an2, ge = V.birlestir(L)); } koy(ge, metal.koyu(), f); };
    const K = { r, S, H, V, Y, T, ham, plan, koy, model, kutu, yuz, boru, dirsek, pay, kelepce, isik: isikEkle, lamba: l => LAMBA.push(l), metal, pasli, mal, duvarM, zeminM, tavanM, m4, matris, yuzGeo, ryOf, kablo, serit, DOLU, lin, acil, tavanLambasi, KIT, kitOf, kaya: molozKoy, prizma, tozlu: (m, k) => tozlu(m, k) };

    // Delikli duvar yüzü: x ortalı, y 0..h; uv metre (dünya boyunca sürer)
    function yuzGeo(w, h, D = [], u0 = 0, y0 = 0) { let g; if (!D.length) g = new T.PlaneGeometry(w, h).translate(0, h / 2, 0); else { const s = new T.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(p => new T.Vector2(...p))); for (const [x, y, a, b] of D) s.holes.push(new T.Path([[x - a / 2, y], [x - a / 2, y + b], [x + a / 2, y + b], [x + a / 2, y]].map(p => new T.Vector2(...p)))); g = new T.ShapeGeometry(s); } const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + u0, p.getY(i) + y0); return g; }
    // Kesiti z boyunca uzatır (uv metre)
    function prizma(kesit, uz, ortali = true) { const g = new T.ExtrudeGeometry(new T.Shape(kesit.map(p => new T.Vector2(...p))), { depth: uz, bevelEnabled: false }); if (ortali) g.translate(0, 0, -uz / 2); return g; }

    // ---- Kabuk: zemin, tavan, duvar ----
    for (const [gx, gz] of plan.liste) {
      const k = kitOf(gx, gz), x = gx * S, z = gz * S;
      if (!plan.zeminYok?.(gx, gz)) koy(new T.PlaneGeometry(S, S).rotateX(-PI / 2), k.zemin(), { x, z }, false);
      if (!k.asma) koy(new T.PlaneGeometry(S, S).rotateX(PI / 2), k.tavan(), { x, y: H, z }, false);
      for (let j = 0; j < 4; j++) { const [dx, dz] = ADIMLAR[j]; if (ac(gx + dx, gz + dz)) continue; const f = yuz(gx, gz, j), c = Math.cos(f.ry), s = -Math.sin(f.ry); koy(yuzGeo(S, H, delik[gx + ":" + gz + ":" + j] || [], f.x * c + f.z * s), k.duvar(), f, false); }
    }
    // ---- Duvar koşuları: aynı doğrultuda yan yana yüzler (boru, kablo, tutamak buralardan geçer) ----
    const KOSU = []; for (let j = 0; j < 4; j++) { const [dx, dz] = ADIMLAR[j], t = dz ? [1, 0] : [0, 1], var_ = (x, z) => ac(x, z) && !ac(x + dx, z + dz); for (const [gx, gz] of plan.liste) { if (!var_(gx, gz) || var_(gx - t[0], gz - t[1])) continue; let n = 0; while (var_(gx + t[0] * n, gz + t[1] * n)) n++; KOSU.push({ j, gx, gz, t, n }); } }
    // Yüzlerde kaburga (kolon) ve kiriş: iki hücre arasındaki sınırda, iki yan duvar da sürüyorsa
    const kolonG = prizma([[-.15, 0], [-.15, -.09], [-.105, -.135], [.105, -.135], [.15, -.09], [.15, 0]], H, false).rotateX(-PI / 2), kirisG = prizma([[-.15, 0], [-.15, -.15], [-.105, -.195], [.105, -.195], [.15, -.15], [.15, 0]], S), pabucG = prizma([[0, 0], [.045, 0], [.045, .085], [.012, .125], [0, .125]], S).rotateY(-PI / 2), celikG = Y.kiris(H, .14, .14, metal.yesil()).geometry.clone().rotateZ(PI / 2).translate(0, H / 2, .075), celikKG = Y.kiris(S, .16, .14, metal.yesil()).geometry;
    for (const [gx, gz] of plan.liste) for (const [ix, [tx, tz]] of [[1, 0], [0, 1]].entries()) {
      const bx = gx + tx, bz = gz + tz; if (!ac(bx, bz)) continue; const kt = kitOf(gx, gz), kt2 = kitOf(bx, bz); if (!kt.kaburga || kt !== kt2 || plan.zeminYok?.(gx, gz) || plan.zeminYok?.(bx, bz)) continue; if (plan.kapi?.(gx, gz) || plan.kapi?.(bx, bz)) continue;
      const yan = ix ? [1, 3] : [0, 2], v = yan.map(j => { const [dx, dz] = ADIMLAR[j]; return !ac(gx + dx, gz + dz) && !ac(bx + dx, bz + dz); }); if (!v[0] || !v[1]) continue; const X = (gx + bx) / 2 * S, Z = (gz + bz) / 2 * S;
      yan.forEach(j => { const [dx, dz] = ADIMLAR[j], f = { x: X + dx * S / 2, z: Z + dz * S / 2, ry: ryOf(j) };
        if (kt.kaburga === "beton") { koy(kolonG, metal.beton(), f); kutu(.36, .16, .17, metal.beton(), { ...f, y: .08, x: f.x - dx * .085, z: f.z - dz * .085 }); }
        else { koy(celikG, metal.yesil(), f); kutu(.26, .02, .20, metal.koyu(), { ...f, y: .01, x: f.x - dx * .10, z: f.z - dz * .10 }); for (const a of [-1, 1]) for (const b of [.05, .15]) koy(new T.CylinderGeometry(.013, .013, .022, 6), metal.koyu(), { x: f.x - dx * b + (dz ? a * .095 : 0), y: .03, z: f.z - dz * b + (dx ? a * .095 : 0) }); } });
      if (kt.kaburga === "beton") koy(kirisG, metal.beton(), { x: X, y: H, z: Z, ry: ix ? PI / 2 : 0 });
      else koy(celikKG, metal.yesil(), { x: X, y: H - .085, z: Z, ry: ix ? 0 : PI / 2 });
    }
    // Duvar dibi beton pabuç ve dış köşe demiri
    for (const [gx, gz] of plan.liste) { const k = kitOf(gx, gz); for (let j = 0; j < 4; j++) { const [dx, dz] = ADIMLAR[j]; if (ac(gx + dx, gz + dz) || plan.zeminYok?.(gx, gz)) continue; if (k.supurge === "beton") koy(pabucG, metal.beton(), yuz(gx, gz, j), false); if (k.bordur) kutu(S, .05, .024, mal("bordur", () => V.pbr("karoBeyaz", { esle: "uc", m: 1.27, renk: 0x4a5a52, puruz: .7 })), { ...yuz(gx, gz, j, 0, k.bordur + .02 - (delik?.[gx + ":" + gz + ":" + j]?.some(d => !d[1]) ? 5 : 0), .008) }, false); } }
    for (const [gx, gz] of plan.liste) for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {      // dolu hücrenin köşesi açık hücreye bakıyorsa dış köşe
      if (!ac(gx + sx, gz) || !ac(gx, gz + sz) || ac(gx + sx, gz + sz)) continue; const k = kitOf(gx, gz), cx = (gx + sx / 2) * S, cz = (gz + sz / 2) * S; if (plan.kapi?.(gx + sx, gz) || plan.kapi?.(gx, gz + sz)) continue; const mt = k.kose ? k.kose() : metal.uyari(), h = k.koseH || 1.32;
      kutu(.065, h, .006, mt, { x: cx + sx * .0325 - sx * .006, y: h / 2 + .02, z: cz - sz * .003 }); kutu(.006, h, .065, mt, { x: cx - sx * .003, y: h / 2 + .02, z: cz + sz * .0325 });
    }

    // ---- Tavandan geçen lamba (elektrik takımı) ve acil lamba ----
    // tür: "kafes" (sarkıt kafesli floresan). yan: koridor x boyunca
    function tavanLambasi(x, z, yan, { y = H, I = 9, r: rk = [1, .90, .72], grup = 2, o = .92 } = {}) {
      model("sarkitKafes2", { x, y, z, ry: yan ? 0 : PI / 2, o: [o, o * .62, o] }, { malz: m => mal("kafesLamba" + grup, () => { const q = m.clone(); q.userData = { ...m.userData, isiGrup: grup }; q.emissive.setRGB(...rk); q.emissiveIntensity = 5; return q; }) });
      const yy = y - .75 * o * .62 + .02; isikEkle({ tur: "nokta", y: [x, yy - .05, z], I, r: rk, boy: .10, grup }); LAMBA.push({ x, y: yy, z, r: rk, k: I * .055, grup, menzil: 7 });
    }
    // Duvarda pilli acil lamba: hep yanar. renk: [k, y, m]
    function acil(gx, gz, j, u = 0, y = 2.22, { r: rk = [1, .16, .05], I = 2.2, o = .8, grup = 1 } = {}) {
      const f = yuz(gx, gz, j, u, y - .43 * o / 2, .07 * o), an2 = rk.map(x => x.toFixed(2)).join(); model("aplikKafes", { ...f, o }, { malz: m => mal("acil" + m.name + an2 + grup, () => { const q = m.clone(); q.userData = { ...m.userData, isiGrup: grup }; if (/glass/.test(m.name)) { q.transmission = 0; q.transparent = false; q.color.setRGB(rk[0] * .30, rk[1] * .30, rk[2] * .30); q.emissive.setRGB(...rk); q.emissiveIntensity = 1.5; q.roughness = .3; q.userData.gecirgen = 1; } else { q.emissive.setRGB(...rk); q.emissiveIntensity = 2.2; } return q; }) });
      const p = yuz(gx, gz, j, u, y, .20); isikEkle({ tur: "nokta", y: [p.x, p.y, p.z], I, r: rk, boy: .05, grup }); LAMBA.push({ x: p.x, y, z: p.z, r: rk, k: I * .12, grup, menzil: 6 });
    }

    // ---- Kablo demeti: yüz boyunca u0 → u1 (yerel x), y yüksekliğinde; dik: aşağı iniş ----
    const KAB2 = new Map(); function kablo(gx, gz, j, [u0, y0], [u1, y1], tur = "duz") {
      const uz = Math.hypot(u1 - u0, y1 - y0), n = tur === "cift" ? 2 : 1, an2 = tur + uz.toFixed(2), a = Math.atan2(y1 - y0, u1 - u0); let ge = KAB2.get(an2); if (!ge) { const A = [], B = []; for (let i = 0; i < n; i++) A.push({ geo: new T.CylinderGeometry(.0085, .0085, uz, 7, 1, true).rotateZ(PI / 2).translate(0, (i - (n - 1) / 2) * .030, .016) }); const m = Math.max(1, Math.round(uz / .62)); for (let i = 0; i < m; i++) { const x = -uz / 2 + (i + .5) * uz / m; for (let q = 0; q < n; q++) B.push({ geo: new T.BoxGeometry(.020, .026, .020).translate(x, (q - (n - 1) / 2) * .030, .012) }); B.push({ geo: new T.CylinderGeometry(.0042, .0042, .004, 6).rotateX(PI / 2).translate(x, n > 1 ? 0 : .016, .0225) }); } KAB2.set(an2, ge = [V.birlestir(A), V.birlestir(B)]); }
      const f = yuz(gx, gz, j, (u0 + u1) / 2, (y0 + y1) / 2, 0), Q = new T.Quaternion().setFromEuler(new T.Euler(0, f.ry, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, a))), Mx = new T.Matrix4().compose(new T.Vector3(f.x, f.y, f.z), Q, new T.Vector3(1, 1, 1)); koy(ge[0], mal("kabloKilif", () => new T.MeshStandardMaterial({ color: 0x3b3833, roughness: .62 })), Mx, false); koy(ge[1], mal("kroşe", () => new T.MeshStandardMaterial({ color: 0x8c8678, roughness: .7 })), Mx, false); }
    // Yüzeye yapışan ince levha (tabela, afiş, boya işareti)
    function serit(w, h, mat, a) { return koy(new T.PlaneGeometry(w, h), mat, a, false); }
    // Moloz öbeği: köşede birikmiş beton / tuğla parçaları
    function molozKoy(x, z, yar = .4, n = 4, md = "molozBeton") { model(md, { x, y: -.03, z, ry: r() * 6.3, o: (.115 + r() * .05) * yar / .34 }, { kat: 1, malz: m => tozlu(m) }); for (let i = 0; i < n; i++) { const a = r() * PI * 2, d = yar * (.7 + r() * .9), o = .10 + r() * .16; model("betonParca", { x: x + Math.cos(a) * d, y: -.006, z: z + Math.sin(a) * d, ry: r() * 6.3, rx: (r() - .5) * .8, rz: (r() - .5) * .6, o }, { tek: r() < .5 ? "a2" : "b1", kat: 1, malz: m => tozlu(m) }); } }
    const tozlu = (m, k = .62) => mal("tozlu" + m.id + k, () => { const q = m.clone(); q.color.multiplyScalar(k); q.color.g *= .94; q.color.b *= .84; q.roughness = 1; return q; });

    // Örümcek ağı: köşeden açılan ipler ve halkalar
    function agM() { return mal("orumcek", () => { const t = O.dokuYap(256, 180, (c, w, h) => { c.clearRect(0, 0, w, h); const R2 = tohum(77); c.strokeStyle = "rgba(205,205,198,.55)"; const n = 11, uc = []; for (let i = 0; i <= n; i++) { const a = Math.PI * (i / n), l = (.72 + R2() * .3) * h; uc.push([Math.cos(a) * l * 1.35, Math.sin(a) * l]); } c.translate(w / 2, 0); for (const [x, y] of uc) { c.lineWidth = .8 + R2() * .6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(x * .5, y * .5 + 6, x, y); c.stroke(); } for (let k = 1; k < 9; k++) { const f = k / 9 * (.9 + R2() * .1); c.lineWidth = .5 + R2() * .5; for (let i = 0; i < n; i++) { if (R2() < .22) continue; const [a, b] = uc[i], [d, e] = uc[i + 1]; c.beginPath(); c.moveTo(a * f, b * f); c.quadraticCurveTo((a + d) / 2 * f * .86, (b + e) / 2 * f * .86, d * f, e * f); c.stroke(); } } for (let i = 0; i < 90; i++) { const q = uc[Math.floor(R2() * n)], f = R2(); c.fillStyle = "rgba(170,165,150," + (.1 + R2() * .3) + ")"; c.beginPath(); c.arc(q[0] * f, q[1] * f, .5 + R2() * 1.6, 0, 7); c.fill(); } }); return new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, roughness: .8, color: 0xb8b6ae, userData: { gecirgen: 1 } }); }); }
    // Kalkıp dökülen boya pulları (tek ağ, köşe renkli)
    function pulDok(gx, gz, renkler, n) { const P = [], C = [], I = []; for (let j = 0; j < 4; j++) { const [dx, dz] = ADIMLAR[j]; if (ac(gx + dx, gz + dz)) continue; for (let i = 0; i < n; i++) { const u = (r() - .5) * S, w = .06 + r() * r() * .75, b = .006 + r() * r() * .034, a = r() * 6.3, x = gx * S + dx * (S / 2 - w) + (dz ? u : 0), z = gz * S + dz * (S / 2 - w) + (dx ? u : 0), q = renkler[Math.floor(r() * renkler.length)], o = P.length / 3, m = .36 + r() * .36; for (let k = 0; k < 4; k++) { const f = a + k * PI / 2 + (r() - .5) * .7, l = b * (.6 + r() * .7); P.push(x + Math.cos(f) * l, .004 + r() * b * .55, z + Math.sin(f) * l); C.push(q[0] * m, q[1] * m, q[2] * m); } I.push(o, o + 2, o + 1, o, o + 3, o + 2); } } if (!I.length) return; const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("color", new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); koy(g, mal("pul", () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: T.DoubleSide })), {}, false); }

    // ---- Hatlar: boru, kablo, hava kanalı ----
    if (sus) for (const q of KOSU) {
      const [dx, dz] = ADIMLAR[q.j], k = kitOf(q.gx, q.gz), uz = q.n * S; if (q.n < 2 || r() > k.boru) continue; const f0 = yuz(q.gx, q.gz, q.j), yn = [q.t[0], 0, q.t[1]], bas = [q.gx * S + dx * S / 2 - q.t[0] * S / 2, q.gz * S + dz * S / 2 - q.t[1] * S / 2];      // koşunun başladığı köşe
      const nk = (s, y, w) => [bas[0] + q.t[0] * s - dx * w, y, bas[1] + q.t[1] * s - dz * w], iki = r() < .55, L = [[r() < .5 ? "b" : "i", H - .30, .205]]; if (iki) L.push(["i", H - .47, .19]); if (k.boru >= 1) L.push(["b", .34, .205]);
      for (const [tur, y, w] of L) {
        const p = pay(tur), b0 = .16 + r() * .1, b1 = uz - .16 - r() * .1, yk = y > 1.5 ? 1 : -1, y1 = yk > 0 ? H : 0; boru(nk(b0 + p, y, w), nk(b1 - p, y, w), tur);
        for (const [s, yo] of [[b0, 1], [b1, -1]]) { const da = [0, -yk, 0], db = [yn[0] * yo, 0, yn[2] * yo]; dirsek(nk(s, y, w), da, db, tur); if (Math.abs(y1 - y) > p + .02) boru(nk(s, y + yk * p, w), nk(s, y1, w), tur, false); }
        for (let s = b0 + .55; s < b1 - .3; s += 1.32) { const hi = Math.min(q.n - 1, Math.floor(s / S)), u = (s - (hi + .5) * S) * (Math.cos(f0.ry) * q.t[0] - Math.sin(f0.ry) * q.t[1]); kelepce(q.gx + q.t[0] * hi, q.gz + q.t[1] * hi, q.j, u, y, w, tur); }
      }
      if (r() < k.kablo) for (let i = 0; i < q.n; i++) kablo(q.gx + q.t[0] * i, q.gz + q.t[1] * i, q.j, [-S / 2, 2.05], [S / 2, 2.05], "cift");
    }

    // ---- Süsler: duvar başına en çok .32 m çıkıntı, etkileşimli yüzler boş ----
    if (sus) { const SUS = [
        ["kutuA", 3, (gx, gz, j, u) => { model("kutuElektrik", { ...yuz(gx, gz, j, u, 1.52, .055), ry: ryOf(j) - PI / 2 }, { tek: "a", malz: m => pasli(m, .35) }); kablo(gx, gz, j, [u, 1.80], [u, H - .02]); }],
        ["kutuD", 2, (gx, gz, j, u) => { model("kutuElektrik", { ...yuz(gx, gz, j, u, 1.45, .055), ry: ryOf(j) - PI / 2 }, { tek: "d", malz: m => pasli(m, .35) }); model("kutuElektrik", { ...yuz(gx, gz, j, u + .42, 1.40, .056), ry: ryOf(j) - PI / 2 }, { tek: "e", malz: m => pasli(m, .35) }); kablo(gx, gz, j, [u, 1.62], [u, H - .02]); kablo(gx, gz, j, [u + .42, 1.64], [u + .42, H - .02]); }],
        ["pano", 2, (gx, gz, j, u) => { const f = yuz(gx, gz, j, u, 1.48, .05); model("panoElektrik", { ...f, o: 1.35 }, { malz: m => pasli(m, .4) }); kablo(gx, gz, j, [u, 1.8], [u, H - .02], "cift"); }],
        ["salter", 2, (gx, gz, j, u) => { model("kabloSet", { ...yuz(gx, gz, j, u, 1.35, .03) }, { tek: "salter" }); kablo(gx, gz, j, [u + .055, 1.54], [u + .055, H - .02]); }],
        ["izgara", 2, (gx, gz, j, u) => { model("kanalHava", { ...yuz(gx, gz, j, u, 2.12, .03), o: .95 }, { tek: "izgara", malz: m => pasli(m, .55) }); }],
        ["dikBoru", 2, (gx, gz, j, u) => { const f = yuz(gx, gz, j, u, 0, .205); boru([f.x, 0, f.z], [f.x, H, f.z], "b"); for (const y of [.35, 1.95]) kelepce(gx, gz, j, u, y, .205, "b", true); }],
        ["vana", 1.5, (gx, gz, j, u) => { const f = yuz(gx, gz, j, u, 1.1, .205), y = 1.08; boru([f.x, 0, f.z], [f.x, y - .245, f.z], "b"); boru([f.x, y + .245, f.z], [f.x, H, f.z], "b"); const [dx, dz] = ADIMLAR[j]; model("boruSet", { x: f.x - dx * .11, y, z: f.z - dz * .11, ry: f.ry }, { tek: "vanaBuyuk", malz: m => pasli(m, .3) }); for (const q of [.4, 2.0]) kelepce(gx, gz, j, u, q, .205, "b", true); }]
      ], top = SUS.reduce((t, s) => t + s[1], 0); let ara = 0;
      const F = []; for (const q of KOSU) for (let i = 0; i < q.n; i++) F.push([q.gx + q.t[0] * i, q.gz + q.t[1] * i, q.j]);
      for (const [gx, gz, j] of F) { const k = kitOf(gx, gz), an2 = gx + ":" + gz + ":" + j; if (DOLU.has(an2) || delik[an2] || k.susYok || plan.zeminYok?.(gx, gz) || plan.kapi?.(gx, gz)) continue; if (--ara > 0 || r() > .5) continue; ara = 2; let t = r() * top; const s = SUS.find(q => (t -= q[1]) <= 0) || SUS[0]; s[2](gx, gz, j, (r() - .5) * 1.1); DOLU.add(an2); }
      // İç köşeler: moloz, koli, bidon, teneke; tavan köşesinde örümcek ağı
      const KOSE = [["moloz", 5, (x, z) => molozKoy(x, z, .34, 6, r() < .6 ? "molozBeton" : "molozTugla")], ["koli", 1.6, (x, z, a) => { model("kutuKarton", { x, z, ry: a + r() * .5, o: .95 }, { malz: m => pasli(m, .12, [.16, .10, .055]) }); if (r() < .5) model("kutuKarton", { x: x + .03, y: .325, z: z - .02, ry: a + 1.2 + r(), o: .78 }, { malz: m => pasli(m, .12, [.16, .10, .055]) }); }], ["bidon", 1.4, (x, z, a) => { model("bidonBenzin", { x, z, ry: a + r() }, { malz: m => pasli(m, .4) }); }], ["cop", 1.2, (x, z, a) => { model("copPoset", { x, z, ry: a, o: .8 }); }], ["kova", 1, (x, z, a) => { model("kovaAhsap", { x, z, ry: a }); }]], kt = KOSE.reduce((t, q) => t + q[1], 0);
      for (const [gx, gz] of plan.liste) { if (plan.zeminYok?.(gx, gz) || plan.kapi?.(gx, gz)) continue; for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { if (ac(gx + sx, gz) || ac(gx, gz + sz)) continue; const x = gx * S + sx * (S / 2 - .24), z = gz * S + sz * (S / 2 - .24), a = Math.atan2(-sx, -sz); if (r() < (kitOf(gx, gz).moloz ?? .75)) { let t = r() * kt; (KOSE.find(q => (t -= q[1]) <= 0) || KOSE[0])[2](x, z, a); } if (r() < .6) { const b = .32 + r() * .34; koy(new T.PlaneGeometry(b * 1.41, b).translate(0, -b * .5, 0), agM(), { x: gx * S + sx * (S / 2 - b * .5), y: H - .01, z: gz * S + sz * (S / 2 - b * .5), ry: a, rx: .62 }, false); } } }
      // Duvar dibine dökülmüş boya / sıva pulları, tavandan sarkan kablo
      for (const [gx, gz] of plan.liste) { if (plan.zeminYok?.(gx, gz)) continue; const k = kitOf(gx, gz); if (k.pul !== 0) pulDok(gx, gz, k.pulRenk || [[.10, .15, .095], [.34, .30, .24], [.25, .22, .18]], k.pul || 34); if (r() < .16 && !plan.kapi?.(gx, gz)) for (let i = 0, n = 1 + Math.floor(r() * 3); i < n; i++) { const u = .5 + r() * .75, dx = (r() - .5) * .3, dz = (r() - .5) * .3, x = gx * S + (r() - .5) * 1.7, z = gz * S + (r() - .5) * 1.7; koy(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [dx * .2, -u * .4, dz * .3], [dx * .8, -u * .8, dz], [dx, -u, dz * .7], [dx * 1.5, -u + .05, dz]].map(p => new T.Vector3(...p))), 16, .0055, 5), mal("kabloSiyah", () => new T.MeshStandardMaterial({ color: 0x14130f, roughness: .62 })), { x, y: H, z }); } }
    }
    ozel?.(K);

    // ---- Pişirme, görünürlük ----
    const bk = new T.Vector3(), M4d = new T.Matrix4(), bol = n => { const g = n.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); bk.copy(g.boundingSphere.center).applyMatrix4(n.matrixWorld); return bolgeAd(bk.x, bk.z); };
    const g = new T.Group(); g.name = "korku:" + ad; const oda = O.oda.pisir(ham, ad, [...ISIK, ...isik], [-S, -7, -S, W * S, H + .2, Hh * S], { canli: true, bol }); g.add(oda);
    const GOR = gorunurluk(plan), BG = new Map(); let sonH = "";
    const bolgeler = h => { let s = BG.get(h); if (!s) { s = new Set(); for (const c of GOR.get(h) || []) { const [x, z] = c.split(":").map(Number); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s.add(bolgeAd((x + a) * S, (z + b) * S)); } BG.set(h, s); } return s; };
    function goster(x, z) { if (Api.hepsi) { for (const m of oda.children[0].children) m.visible = true; sonH = ""; return; } const h = hucre(x, z), a = an(...h); const son = oda.children[0]; if (a === sonH && son.userData.gosterN === son.children.length || !GOR.has(a)) return; sonH = a; son.userData.gosterN = son.children.length; const s = bolgeler(a); for (const m of son.children) m.visible = !m.userData.bolge || s.has(m.userData.bolge); }
    // Izgarada görüş (açık: hücrenin o an geçirgen olup olmadığını söyleyen işlev)
    const gorur = (a, b, acikF = ac) => { const n = Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / .34)); for (let i = 1; i < n; i++) if (!acikF(...hucre(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n))) return false; return true; };
    function isin(x, y, z, d, en = 14, acikF = ac) { let t = 0; while (t < en) { t += .12; const px = x + d.x * t, py = y + d.y * t, pz = z + d.z * t; if (py < .02 || py > H - .02) break; if (!acikF(...hucre(px, pz))) break; } return Math.min(t, en); }
    // Hareketli nesnelerin aldığı ortam ışığı: yakındaki görünen lambalardan
    const G = [1, 1]; function ortam(x, y, z, hedef = v1) { hedef.set(0, 0, 0); for (const l of LAMBA) { const d2 = (l.x - x) ** 2 + (l.y - y) ** 2 + (l.z - z) ** 2; if (d2 > 60 || !gorur({ x, z }, l)) continue; const k = l.k * 9 * G[l.grup - 1] / (1.2 + d2); hedef.x += l.r[0] * k; hedef.y += l.r[1] * k; hedef.z += l.r[2] * k; } return hedef; }
    // Kameraya en yakın görünen lambalar: sis parlaması ve suda yansıma
    function lambalar(kam) { const L = LAMBA.map(l => [l, (l.x - kam.x) ** 2 + (l.z - kam.z) ** 2]).filter(q => q[1] < 260 && G[q[0].grup - 1] > .01).sort((a, b) => a[1] - b[1]); let i = 0; for (const [l] of L) { if (i >= LN) break; if (!gorur(kam, l)) continue; U.uLam.value[i].set(l.x, l.y, l.z, l.menzil); const k = l.k * G[l.grup - 1]; U.uLamR.value[i].set(l.r[0] * k, l.r[1] * k, l.r[2] * k); i++; } for (; i < LN; i++) U.uLamR.value[i].set(0, 0, 0); }
    const R = { g, ad, plan, K, LAMBA, KOSU, goster, isin, gorur, ortam, lambalar, G, guc(a, b = a) { G[0] = a; G[1] = b; O.oda.guc(ad, [a, b]); }, ac() { U.uPlan.value = pT; U.uPlanB.value.set(W, Hh); sonH = ""; } };
    return R;
  }

  // ================= El feneri =================
  let fn = null; function fenerAl() {
    if (fn) return fn;
    // Işık haritası: göbek + ampul teli izi + yansıtıcı halkaları + camdaki toz
    const N = 256, d = new Uint8Array(N * N * 4), r = tohum(991), tz = Array.from({ length: 46 }, () => [r() * 2 - 1, r() * 2 - 1, .02 + r() * .07, .05 + r() * .16]); const tan = Math.tan(.60);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + .5) / N * 2 - 1, v = (y + .5) / N * 2 - 1, a = Math.atan(Math.hypot(u, v) * tan) / .60, q = Math.atan2(v, u); let k = a >= 1 ? 0 : .80 * Math.exp(-a * a * 9.5) + .165 * Math.exp(-.5 * ((a - .43) / .10) ** 2) + .20 * yum(1, .42, a); k *= 1 + .055 * Math.sin(a * 58 + Math.sin(q * 3) * 1.2) * yum(.1, .3, a) + .05 * Math.sin(q * 9 + a * 6) * yum(.12, .4, a); for (const [p, s, rr, g] of tz) { const e = Math.hypot(u - p, v - s) / rr; if (e < 1) k *= 1 - g * (1 - e * e); } const w = kis(k, 0, 1), i = (y * N + x) * 4, sicak = yum(.35, .95, a); d[i] = 255 * w; d[i + 1] = 255 * w * (1 - .10 * sicak); d[i + 2] = 255 * w * (1 - .24 * sicak); d[i + 3] = 255; }
    const map = new T.DataTexture(d, N, N); map.colorSpace = T.NoColorSpace; map.minFilter = map.magFilter = T.LinearFilter; map.needsUpdate = true;
    const g = new T.Group(); g.name = "fener"; const l = new T.SpotLight(0xffffff, 60, 30, .60, .02, 2); l.color.setRGB(1, .90, .74); l.map = map; l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = .14; l.shadow.bias = -.0011; l.shadow.normalBias = .016; l.shadow.radius = 2.2; l.shadow.focus = 1.035;      // focus > 1: harita koniden biraz geniş, kenarından haritasız ışık sızmaz
    const s = new T.PointLight(0xffffff, 3, 9, 2), or = new T.HemisphereLight(0xffffff, 0x554a40, 0); g.add(l, l.target, s, or);
    // Havadaki koni: çeyrek çözünürlükte ışın yürütme, fenerin gölge haritasıyla kesilir; sabit lambaların sisteki parlaması kapalı formülle eklenir
    const hM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, fog: false, blending: T.NoBlending, defines: { ADIM: 16 }, uniforms: { tD: { value: null }, uP: { value: new T.Vector4() }, uKM: { value: new T.Matrix4() }, tG: { value: null }, uGM: { value: new T.Matrix4() }, uGV: { value: 0 }, ...U },
      vertexShader: "varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4( position.xy, 0., 1. ); }",
      fragmentShader: `precision highp float; varying vec2 vUv; uniform highp sampler2D tD; uniform vec4 uP; uniform mat4 uKM; uniform sampler2D tG; uniform mat4 uGM; uniform float uGV; uniform vec4 uFen; uniform vec4 uFenY; uniform vec3 uFenR; uniform vec4 uLam[ ${LN} ]; uniform vec3 uLamR[ ${LN} ]; uniform float uYog; uniform float uSaat; ${V.GURULTU} ${HUZ}
        float coz( vec4 v ){ return dot( v, vec4( 255. / 256. / ( 256. * 256. * 256. ), 255. / 256. / ( 256. * 256. ), 255. / 256. / 256., 255. / 256. ) ); }
        float yg( vec3 p ){ return ( .55 + .9 * _gur3( p.xz * .55 + vec2( uSaat * .05, - uSaat * .035 ) + p.y * .4 ) ) * ( .75 + .7 * exp( - p.y * 1.3 ) ); }
        void main(){ float d = texture2D( tD, vUv ).x, z = uP.x * uP.y / ( uP.y - d * ( uP.y - uP.x ) ); vec3 v = vec3( ( vUv * 2. - 1. ) * uP.zw, - 1. ); float l = length( v ); vec3 y = mat3( uKM ) * ( v / l ), k = uKM[ 3 ].xyz; float D = min( z * l, 24. ), j = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ); vec3 s = vec3( 0. );
          if ( uFen.w > 0. ) { vec3 o = uFen.xyz - k; float t0 = clamp( dot( o, y ), 0., D ), e = max( length( o - y * t0 ), .10 ), a0 = atan( - t0, e ), a1 = atan( D - t0, e ); float g = 0.; for ( int i = 0; i < ADIM; i ++ ) { float a = mix( a0, a1, ( float( i ) + j ) / float( ADIM ) ), t = t0 + e * tan( a ); vec3 p = k + y * t, q = p - uFen.xyz; float r = length( q ), c = fenAci( dot( q, uFenY.xyz ) / max( r, 1e-3 ) ); if ( c <= 0. ) continue; if ( uGV > .5 ) { vec4 w = uGM * vec4( p, 1. ); w.xyz /= w.w; c *= step( w.z - .0009, coz( texture2D( tG, w.xy ) ) ); } g += c * yg( p ) * smoothstep( .1, 1.6, t ) * smoothstep( .05, .8, r ); } s += uFenR * uFen.w * g * ( a1 - a0 ) / ( float( ADIM ) * e ) * uYog * .034; }
          for ( int i = 0; i < ${LN}; i ++ ) { vec3 o = uLam[ i ].xyz - k; float b = dot( o, y ), h = max( length( o - y * b ), .10 ), g = ( atan( ( D - b ) / h ) + atan( b / h ) ) / h; s += uLamR[ i ] * g * uYog * .9 * smoothstep( uLam[ i ].w + 6., uLam[ i ].w, length( o ) ); }
          gl_FragColor = vec4( min( s, vec3( 5. ) ), 1. ); }` });
    // Toz: kameranın çevresinde sarılan tanecikler, yalnız ışığa girince görünür
    const n = 1100, P = new Float32Array(n * 4).map(() => Math.random()), tg = new T.BufferGeometry(); { const b = new T.InterleavedBuffer(P, 4); tg.setAttribute("position", new T.InterleavedBufferAttribute(b, 3, 0)); tg.setAttribute("h", new T.InterleavedBufferAttribute(b, 1, 3)); }
    const toz = new T.Points(tg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { ...U, uBoy: { value: 700 } },
      vertexShader: `attribute float h; uniform vec4 uFen; uniform vec4 uFenY; uniform vec3 uFenR; uniform vec4 uLam[ ${LN} ]; uniform vec3 uLamR[ ${LN} ]; uniform float uSaat; uniform float uBoy; varying vec3 vR; const vec3 B = vec3( 7., 2.85, 7. ); ${HUZ}
        void main(){ vec3 q = position * B + vec3( sin( uSaat * ( .13 + h * .2 ) + h * 40. ) * .5 + uSaat * .03, - uSaat * ( .008 + h * .022 ) + sin( uSaat * .3 + h * 70. ) * .08, cos( uSaat * ( .11 + h * .17 ) + h * 90. ) * .5 ); vec3 w = vec3( ( fract( ( q.x - cameraPosition.x ) / B.x + .5 ) - .5 ) * B.x + cameraPosition.x, fract( q.y / B.y ) * B.y, ( fract( ( q.z - cameraPosition.z ) / B.z + .5 ) - .5 ) * B.z + cameraPosition.z ); vec3 e = vec3( 0. ), o = w - uFen.xyz; float l = length( o ), r = length( w - cameraPosition ); e += uFenR * uFen.w * fenAci( dot( o, uFenY.xyz ) / max( l, .01 ) ) / ( .25 + l * l ); for ( int i = 0; i < ${LN}; i ++ ) { vec3 a = w - uLam[ i ].xyz; e += uLamR[ i ] * 1.6 / ( .3 + dot( a, a ) ); }
          float b = ( .0016 + .0036 * h * h * h ) * uBoy / max( r, .3 ), bb = clamp( b, 1.1, 7. ); vR = e * .042 * min( 1., b * b / ( bb * bb ) ) * smoothstep( .3, .9, r ) * smoothstep( 3.5, 2.4, max( abs( w.x - cameraPosition.x ), abs( w.z - cameraPosition.z ) ) ); gl_PointSize = bb; gl_Position = projectionMatrix * viewMatrix * vec4( w, 1. ); }`,
      fragmentShader: "varying vec3 vR; void main(){ float d = length( gl_PointCoord - .5 ) * 2.; gl_FragColor = vec4( vR * smoothstep( 1., .2, d ), 1. ); }" })); toz.frustumCulled = false; toz.renderOrder = 7; toz.name = "korkuToz"; g.add(toz);
    V.kaliteDinle(k => { hM.defines.ADIM = [16, 10, 6][k] ?? 6; hM.needsUpdate = true; tg.setDrawRange(0, [n, 600, 250][k] ?? 250); const b = [1536, 1024, 512][k] ?? 512; if (l.shadow.mapSize.x !== b) { l.shadow.mapSize.set(b, b); l.shadow.map?.dispose(); l.shadow.map = null; } });
    const y = new T.Vector3(), ort = new T.Vector3(); const tekHal = { uz: 4, guc: 0 }; let guc = 0, D1 = 4;      // hal: oyuncu başına göz alışması { uz, guc }
    // Pişmemiş nesnelerin (kol, eldeki alet, kapı, yaratık) aldığı yumuşak ışık: yakındaki lambalar + fenerin çevreden sekmesi
    function elIsik() { if (Api.hepsi) { or.color.set(0xffffff); or.groundColor.set(0x887766); or.intensity = 2.2; return; } const k = guc * .0060 / (1 + D1 * D1 * .050) + .010, a = ort.x + k, b = ort.y + k * .86, c = ort.z + k * .70; or.color.setRGB(a, b, c, T.LinearSRGBColorSpace); or.groundColor.setRGB(a * .55, b * .50, c * .44, T.LinearSRGBColorSpace); or.intensity = 1; }
    // koy(yer, yön, { I: güç, mekan, acik, dt, yakin }): yer / yön dünya; yakin: ışığın içindeki kişiye uzaklık; göz alışması: yakındaki duvarda ışık kısılır
    function koy(yer, yon, { I = 60, mekan, acik, dt = 1 / 60, titre = 1, hal = tekHal, yakin = 99 } = {}) {
      y.copy(yon).normalize(); l.position.copy(yer); l.target.position.copy(yer).addScaledVector(y, 4); l.target.updateMatrixWorld(); const D = Math.min(yakin, mekan ? mekan.isin(yer.x, yer.y, yer.z, y, 14, acik) : 6); hal.uz += (D - hal.uz) * Math.min(1, dt * 7); const al = Math.max(.009, Math.pow(kis(hal.uz / 7.6, 0, 1), 2.05) * (.36 + .64 * kis((hal.uz - 1.2) / 4.2, 0, 1))), g = guc = hal.guc = I * al * titre; l.intensity = g;
      s.position.copy(yer).addScaledVector(y, Math.min(3.4, yakin * .5, Math.max(.25, D - .55))); s.color.setRGB(1, .84, .66); s.intensity = g * .11 * Math.min(1, .35 + D * .17) / (1 + .45 * Math.max(0, D - 4)); s.distance = 10; D1 = D; elIsik();
      U.uFen.value.set(yer.x, yer.y, yer.z, g); U.uFenY.value.set(y.x, y.y, y.z, Math.cos(.60));
    }
    function ortam(v) { ort.copy(v); elIsik(); }
    function ac(ust, { yog = .035 } = {}) { ust.add(g); U.uYog.value = yog; O.fps.tavan = .34; O.hat.hacim = { mat: hM, hazirla() { hM.uniforms.tG.value = l.shadow.map?.texture || null; hM.uniforms.uGV.value = l.shadow.map ? 1 : 0; hM.uniforms.uGM.value.copy(l.shadow.matrix); } }; }
    function kapat() { g.removeFromParent(); O.fps.tavan = 0; O.hat.hacim = null; U.uFen.value.w = 0; }
    return fn = { g, l, s, or, koy, ortam, ac, kapat, hM, toz, get guc() { return guc; } };
  }

  let P_ = null; const Api = { hepsi: false, kur, get fener() { return fenerAl(); }, KIT, U, mal, metal, pasli, duvarM, zeminM, tavanM, tohum, hucre, lin, HUZ, PLAN, YANSI, get P() { return P_ ||= parcaKur(O, Api); } };      // hepsi: görünürlük elemesi kapalı (denetim)
  return Api;
}
