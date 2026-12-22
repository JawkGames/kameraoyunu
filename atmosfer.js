// Ortak gökyüzü, ışık, sis ve görüntü havası. Her oyun TEMA tablosundan beslenir; oyun nesneleri dünya koordinatlarında kalır.
// Gök: taranmış 360° fotoğraf (assets/gok, scripts/varlik/gok.py). Aynı fotoğraf hem arka plan, hem ortam ışığı / yansıma, hem de uzak sisin rengidir.
import { yeniGorev } from "./yeni-portfoy.js";
import { GOK } from "./varlik-gok.js";
import { golgeSisKur, ORTAK, SU_GLSL } from "./golge-sis.js";

// gok: fotoğraf adı, don: yatay dönüş (derece), guc: gök parlaklığı, ortam: ortam ışığı çarpanı, yerRenk: alttan yansıyan zemin rengi
// gunes: { yon (yoksa fotoğraftan), renk, siddet, yumusak 0..2 }, golge: kademe mesafeleri, sis: { renk, yakin, uzak, yogun, azal, taban, gok (gökten renk payı), isin }
// oda: { kutu [x0,y0,z0,x1,y1,z1], merkez } iç mekân yansıma kutusu; gok o odanın içinden çekilmiş 360° görüntüdür (oda.js)
// g: görüntü hattı (cizim-hatti.js GORUNUM0): poz pozlama, kontrast, doygun, golgeTon / isikTon renk, tasma ışık taşması, huzme güneş huzmesi
export const TEMA = {
  orman: { gok: "sisliCam", don: 20, guc: .9, ortam: .8, yerRenk: [.07, .08, .035], gunes: { yon: [.50, .66, -.56], renk: [1, .90, .72], siddet: 6.4, yumusak: 1 }, golge: [10, 34, 90],
    sis: { renk: [.55, .61, .58], yakin: 60, uzak: 190, yogun: .0075, azal: .045, taban: 0, gok: .9, isin: .30 }, g: { poz: .76, ao: 1, aoUzak: 26, tasma: .08, kontrast: 1.30, doygun: 1.18, golgeTon: [.95, 1.0, 1.04], isikTon: [1.05, 1.0, .93], huzme: .20, vinyet: .30 } },
  kale: { gok: "aksam", don: 205, guc: .8, ortam: .8, yerRenk: [.16, .13, .10], gunes: { yon: [-.62, .36, -.70], renk: [1, .66, .38], siddet: 4.2 }, golge: [9, 28, 80],
    sis: { renk: [.42, .38, .36], yakin: 60, uzak: 230, yogun: .006, azal: .06, taban: 0, gok: .7, isin: .35 }, g: { poz: .74, tasma: .14, kontrast: 1.2, doygun: 1.1, golgeTon: [.92, .98, 1.08], isikTon: [1.06, 1.0, .92], vinyet: .32, huzme: .1 } },
  aksamYol: { gok: "aksam", don: 128, guc: .95, ortam: .95, yerRenk: [.08, .08, .09], gunes: { yon: [-.34, .20, -.92], renk: [1, .58, .30], siddet: 3.6 }, golge: [14, 42, 120],
    sis: { renk: [.46, .42, .44], yakin: 90, uzak: 620, yogun: .0021, azal: .022, taban: 0, gok: .9, isin: .42 }, g: { poz: .74, tasma: .16, kontrast: 1.24, doygun: 1.2, golgeTon: [.91, .97, 1.10], isikTon: [1.08, 1.0, .90], huzme: .13, vinyet: .28 } },
  sehirGunduz: { gok: "gunduzBulut", don: 0, guc: 1, ortam: 1.1, yerRenk: [.16, .15, .14], gunes: { yon: [.26, .60, .74], renk: [1, .95, .86], siddet: 10.5 }, golge: [12, 40, 120],
    sis: { renk: [.62, .70, .80], yakin: 110, uzak: 420, yogun: .0022, azal: .02, taban: 0, gok: .8, isin: .12 }, g: { poz: .54, tasma: .10, tasEsik: 1.3, kontrast: 1.26, doygun: 1.2, golgeTon: [.93, .98, 1.07], isikTon: [1.05, 1.0, .93] } },
  spor: { gok: "salonGuresh", guc: .5, ortam: 1.1, ic: true, yerRenk: [.13, .10, .075], gunes: { yon: [-.80, .42, -.42], renk: [1, .80, .56], siddet: 9.5 }, golge: [4, 11, 26], sis: { renk: [.06, .06, .07], yakin: 14, uzak: 60, yogun: 0, gok: 0 }, g: { poz: 1.45, tasma: .13, kontrast: 1.24, doygun: 1.02, golgeTon: [.96, .99, 1.04], isikTon: [1.05, 1.0, .93], vinyet: .34 } },
  karAksam: { gok: "karSafak", don: 199, egim: .16, guc: .78, ortam: .95, yerRenk: [.42, .50, .62], gunes: { yon: [-.55, .21, -.80], renk: [1, .64, .38], siddet: 5.2 }, golge: [12, 40, 120], ufukSis: 9,
    sis: { renk: [.36, .45, .60], yakin: 120, uzak: 1300, yogun: .0019, azal: .012, taban: 0, gok: .9, isin: .35 }, g: { poz: .60, tasma: .15, tasEsik: 1.3, kontrast: 1.2, doygun: 1.14, golgeTon: [.92, .98, 1.09], isikTon: [1.06, 1.0, .93], vinyet: .28, huzme: .16 } },
  nehir: { gok: "golSafak", don: 208, guc: .62, ortam: .85, yerRenk: [.07, .08, .06], gunes: { yon: [-.42, .22, -.86], renk: [1, .66, .42], siddet: 4.6 }, golge: [10, 32, 90], ufukSis: 9, ufukBant: .15,
    sis: { renk: [.36, .40, .46], yakin: 40, uzak: 210, yogun: .009, azal: .15, taban: -.4, gok: .9, isin: .22 }, g: { poz: .72, tasma: .15, kontrast: 1.18, doygun: 1.08, golgeTon: [.92, .98, 1.09], isikTon: [1.06, 1.0, .93], vinyet: .32, huzme: .14 } },
  savas: { gok: "kapali", don: 60, guc: .85, ortam: .9, yerRenk: [.14, .12, .09], gunes: { yon: [-.62, .40, .58], renk: [1, .84, .64], siddet: 5.2, yumusak: 1 }, golge: [14, 42, 110],
    sis: { renk: [.38, .37, .36], yakin: 44, uzak: 210, yogun: .0066, azal: .08, taban: 0, gok: .6, isin: .16 }, g: { poz: 1.0, tasma: .13, kontrast: 1.34, doygun: 1.06, golgeTon: [.92, .99, 1.07], isikTon: [1.06, 1.0, .91], vinyet: .30 } },
  santiye: { gok: "tasOcagi", don: 130, guc: 1.25, ortam: 1.15, yerRenk: [.22, .18, .13], gunes: { yon: [.46, .62, -.36], renk: [1, .92, .80], siddet: 7.6 }, golge: [8, 24, 70],
    sis: { renk: [.62, .62, .60], yakin: 60, uzak: 260, yogun: .004, azal: .04, taban: -4, gok: .6, isin: .16 }, g: { poz: .47, tasma: .09, kontrast: 1.08, doygun: 1.12, golgeTon: [.95, .99, 1.05], isikTon: [1.04, 1.0, .94] } },
  pist: { gok: "pistBulut", don: 90, guc: .95, ortam: 1, yerRenk: [.10, .11, .09], gunes: { yon: [.42, .52, .66], renk: [1, .95, .88], siddet: 3.6, yumusak: 1 }, golge: [12, 38, 110],
    sis: { renk: [.62, .66, .70], yakin: 90, uzak: 330, yogun: .0036, azal: .03, taban: 0, gok: .8, isin: .1 }, g: { poz: .63, tasma: .10, kontrast: 1.16, doygun: 1.12, golgeTon: [.95, .99, 1.05], isikTon: [1.03, 1.0, .96] } },
  // su: su altı kipi (golge-sis.js, su-alti.js). kayip: metre başına ışık kaybı (k, y, m), derin: derinlikle azalma, yuzey: su yüzü yüksekliği, renk: suyun ışığı, kostik: ışık ağı gücü, karo: ağın karosu (m), olcum: ortam ışığının ölçüldüğü derinlik
  sualti: { gok: null, guc: 1, ortam: 1, su: { kayip: [.078, .036, .031], derin: [.042, .024, .018], yuzey: 34, renk: [.016, .180, .290], kostik: .78, karo: 12, olcum: 18 }, gunes: { yon: [.30, .88, .37], renk: [1, .96, .88], siddet: 7.5 }, golge: [10, 30, 70],
    sis: { renk: [.012, .10, .16], yakin: 6, uzak: 90, yogun: 0, azal: 0, taban: 0, gok: 0, isin: .10 }, g: { poz: 1.14, tasma: .16, tasEsik: 1.1, kontrast: 1.13, doygun: 1.10, vinyet: .32, gren: .02, golgeTon: [.94, .99, 1.05], isikTon: [1.03, 1, .96] } },
  kentAksam: { gok: "gunBatimi", ufukM: 3800, don: 0, guc: .95, ortam: .9, yerRenk: [.06, .05, .055], gunes: { yon: [.20, .085, .975], renk: [1, .43, .19], siddet: 3.4 }, golge: [16, 110, 520], ufukSis: 7,
    sis: { renk: [.44, .30, .29], yakin: 160, uzak: 2300, yogun: .00085, azal: .010, taban: -165, gok: .85, isin: .55 }, g: { poz: 1.0, tasma: .15, tasEsik: 1.25, kontrast: 1.2, doygun: 1.10, golgeTon: [.92, .97, 1.10], isikTon: [1.08, 1.0, .92], vinyet: .28, huzme: .14 } },
  kentGece: { gok: "alacaMor", ufukM: 1900, don: 0, guc: .62, ortam: .85, yerRenk: [.05, .045, .06], gunes: { yon: [.62, .34, .70], renk: [.95, .52, .48], siddet: .85 }, golge: [14, 60, 260], ufukSis: 5,
    sis: { renk: [.155, .125, .185], yakin: 70, uzak: 1500, yogun: .0016, azal: .012, taban: 0, gok: .8, isin: .35 }, g: { poz: 1.18, ao: .75, tasma: .24, tasEsik: 1.05, kontrast: 1.22, doygun: 1.12, golgeTon: [.90, .95, 1.14], isikTon: [1.06, 1.0, .95], vinyet: .30, huzme: .06 } },
  bowl: { gok: "odaBowling", guc: 2.5, ortam: 1, ic: true, oda: { kutu: [-6.4, 0, -5.6, 6.4, 3.9, 16.4], merkez: [0, 1.3, 4] }, gunes: { yon: [.12, .97, .18], renk: [1, .92, .80], siddet: .02 }, golge: null, sis: { renk: [.02, .018, .018], yakin: 14, uzak: 50, yogun: 0, gok: 0 }, g: { poz: 1.8, tasma: .15, kontrast: 1.14, doygun: 1.06, vinyet: .28, golgeTon: [.95, .98, 1.06], isikTon: [1.04, 1, .95] } },
  bar: { gok: "odaBar", guc: 2.5, ortam: 1, ic: true, oda: { kutu: [-4.9, 0, -5.9, 5.0, 3.55, 6.4], merkez: [0, 1.3, 0] }, gunes: { yon: [.12, .97, .18], renk: [1, .92, .80], siddet: .02 }, golge: null, sis: { renk: [.02, .018, .018], yakin: 14, uzak: 50, yogun: 0, gok: 0 }, g: { poz: 2.15, tasma: .14, kontrast: 1.12, doygun: 1.06, vinyet: .26, golgeTon: [.99, 1.0, 1.05], isikTon: [1.03, 1, .96] } },
  dag: { gok: "dagVadi", don: 150, guc: 1, ortam: .95, yerRenk: [.12, .14, .09], gunes: { yon: [-.52, .40, .74], renk: [1, .84, .62], siddet: 9.0 }, golge: [12, 44, 150],
    sis: { renk: [.56, .64, .74], yakin: 90, uzak: 420, yogun: .0042, azal: .018, taban: -40, gok: .75, isin: .25 }, g: { poz: .40, tasma: .10, kontrast: 1.18, doygun: 1.12, golgeTon: [.93, .98, 1.08], isikTon: [1.05, 1.0, .93], huzme: .1 } },
  tunel: { gok: "tunel", guc: .02, ortam: .05, ic: true, karanlik: true, gunes: { yon: [.2, 1, .1], renk: [.6, .7, 1], siddet: .015 }, golge: null, sis: { renk: [.0035, .0042, .0052], yakin: 3, uzak: 19, yogun: .03, azal: 0, gok: 0 }, g: { poz: 1.5, tasma: .22, tasEsik: .8, kontrast: 1.16, doygun: 1.02, vinyet: .42, gren: .016, ao: .9 } },
  klinik: { gok: "tunel", guc: .02, ortam: .05, ic: true, karanlik: true, gunes: { yon: [.2, 1, .1], renk: [.6, .75, 1], siddet: .015 }, golge: null, sis: { renk: [.0040, .0052, .0068], yakin: 4, uzak: 26, yogun: .022, azal: 0, gok: 0 }, g: { poz: 1.62, tasma: .24, tasEsik: .8, kontrast: 1.14, doygun: .98, vinyet: .40, gren: .016, ao: .9, golgeTon: [.94, 1.0, 1.05], isikTon: [1.0, 1.01, .98] } },
  cati: { gok: "sehirAksam", don: 210, guc: .9, ortam: .95, yerRenk: [.12, .12, .13], gunes: { yon: [-.66, .24, .70], renk: [1, .62, .36], siddet: 4.4 }, golge: [14, 48, 150],
    sis: { renk: [.44, .46, .54], yakin: 90, uzak: 420, yogun: .0048, azal: .03, taban: -4, gok: .85, isin: .4 }, g: { poz: .64, tasma: .14, kontrast: 1.18, doygun: 1.14, golgeTon: [.92, .98, 1.09], isikTon: [1.07, 1.0, .91], huzme: .12, vinyet: .26 } },
  vadi: { gok: "dagBulut", ufukM: 4200, don: 0, guc: .92, ortam: .95, yerRenk: [.10, .115, .07], gunes: { yon: [.44, .60, .67], renk: [1, .90, .74], siddet: 10.5 }, golge: [18, 80, 330],
    sis: { renk: [.46, .60, .80], yakin: 160, uzak: 5200, yogun: .00050, azal: .006, taban: -10, gok: .55, isin: .22 }, g: { poz: .37, tasma: .10, tasEsik: 1.3, kontrast: 1.20, doygun: 1.14, golgeTon: [.93, .98, 1.08], isikTon: [1.05, 1.0, .93], huzme: .08 } }
};
const OYUN = { kosu: "orman", sovalye: "kale", araba: "aksamYol", motor: "sehirGunduz", boks: "spor", kayak: "karAksam", kano: "nehir", tank: "savas", kepce: "santiye", gokart: "pist", denizalti: "sualti", hokey: "bar", bowling: "bowl",
  ipcambazi: "kentAksam", ip: "kentAksam", karanliklabirent: "tunel", terkedilmishastane: "klinik", aglasalinis: "kentGece", yamac: "vadi" };
export const oyunTemasi = id => OYUN[id] || OYUN[id.replace(/2$/, "")] || "orman";

export default function atmosferKur(THREE, sahne, cizer) {
  const golge = golgeSisKur(THREE, sahne), V3 = THREE.Vector3;
  const gokIsigi = new THREE.HemisphereLight(0xffffff, 0x404040, 0); sahne.add(gokIsigi);      // yalnız gök fotoğrafı inene kadar dolgu verir
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { t: { value: null }, uDon: { value: 0 }, uGuc: { value: 0 }, uUst: { value: new THREE.Color() }, uOrta: { value: new THREE.Color() }, uAlt: { value: new THREE.Color() }, uSis: { value: new THREE.Color() }, uK: { value: new THREE.Vector4() }, uG: { value: new V3(0, 1, 0) }, uGr: { value: new THREE.Color() }, uEg: { value: 0 }, uBant: { value: 0 }, uSisGok: ORTAK.uSisGok, uSisA: ORTAK.uSisA, uSisGun: ORTAK.uSisGun, uSisRenk: ORTAK.uSisRenk, uSuK: ORTAK.uSuK, uSuR: ORTAK.uSuR },
    vertexShader: "varying vec3 vY; void main(){ vY = position; vec4 p = projectionMatrix * mat4( mat3( viewMatrix ) ) * vec4( position, 1. ); gl_Position = p.xyww; gl_Position.z *= .99999; }",
    // uK.x: 1 fotoğraf / 0 renk geçişi, uK.y: ufukta sis payı, uK.z: güneş diski
    fragmentShader: `varying vec3 vY; uniform sampler2D t; uniform float uDon; uniform float uGuc; uniform vec3 uUst; uniform vec3 uOrta; uniform vec3 uAlt; uniform vec3 uSis; uniform vec4 uK; uniform vec3 uG; uniform vec3 uGr; uniform float uEg; uniform float uBant; uniform sampler2D uSisGok; uniform vec4 uSisA; uniform vec4 uSisGun; uniform vec3 uSisRenk; uniform vec4 uSuK; uniform vec4 uSuR; ${SU_GLSL}
      // uEg: yamaç eğimi; dünya düz akar, gök öne doğru kalkar (yokuş aşağı inme hissi)
      void main(){ vec3 y = normalize( vY ), y0 = y; if ( uK.x > 1.5 ) { gl_FragColor = vec4( suRenk( y, cameraPosition.y ), 1. ); return; } float ce = cos( uEg ), se = sin( uEg ); y = vec3( y.x, y.y * ce + y.z * se, y.z * ce - y.y * se ); vec3 c;
        if ( uK.x > .5 ) { vec2 u = vec2( atan( y.z, y.x ) * .15915494 + .5 - uDon, asin( clamp( y.y, -1., 1. ) ) * .31830989 + .5 ); vec2 dx = dFdx( u ), dy = dFdy( u ); if ( abs( dx.x ) > .5 ) dx.x = 0.; if ( abs( dy.x ) > .5 ) dy.x = 0.;
          c = pow( texture2DGradEXT( t, u, dx, dy ).rgb, vec3( 2.2 ) ) * 4. * uGuc; }
        else c = y.y > 0. ? mix( uOrta, uUst, pow( y.y, .8 ) ) : mix( uOrta, uAlt, pow( - y.y, .5 ) );
        float s = max( dot( y0, uG ), 0. ); c += uGr * ( smoothstep( .99985, .99995, s ) * 40. + pow( s, 900. ) * 1.6 + pow( s, 60. ) * .12 ) * uK.z * smoothstep( -.02, .02, y.y );
        // Ufuk pusu: uzak nesnelerin sis rengiyle aynı (bulanık gök + güneş saçılması), dünya ile gök arasında çizgi kalmaz
        vec3 hs = uSis; if ( uSisA.w > 0. ) { vec3 g = normalize( vec3( y0.x, max( y0.y, 0. ) + .035, y0.z ) ); hs = mix( hs, texture2DLodEXT( uSisGok, vec2( atan( g.z, g.x ) * .15915494 + .5, asin( clamp( g.y, -1., 1. ) ) * .31830989 + .5 ), 4. ).rgb, uSisA.w ); } float s2 = s * s; s2 *= s2; hs += uSisRenk * uSisGun.w * s2 * s2;
        float hk = uK.y * exp( - max( y.y + .01, 0. ) * uK.w ); if ( uBant > 0. ) hk = max( hk, .97 * smoothstep( uBant, uBant * .2, y0.y ) ); c = mix( c, hs, hk );      // uBant: ufuk çizgisindeki fotoğraf tepeleri tamamen pusa gömülür
        gl_FragColor = vec4( c, 1. ); }` });
  const gok = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), mat); gok.frustumCulled = false; gok.renderOrder = 1; gok.name = "gok"; sahne.add(gok);
  // Fotoğrafı doğrusal HDR'ye açan küçük hedef: hem PMREM ortamının hem sis renginin kaynağı
  const kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sq = new THREE.Scene();
  const ac = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false, toneMapped: false, uniforms: { t: { value: null }, uDon: { value: 0 }, uYer: { value: new THREE.Vector4() }, uK: { value: 1 }, uLod: { value: 2 } }, vertexShader: "varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4( position.xy, 0., 1. ); }",
    fragmentShader: "varying vec2 vUv; uniform sampler2D t; uniform float uDon; uniform vec4 uYer; uniform float uK; uniform float uLod; void main(){ vec3 c = pow( texture2DLodEXT( t, vec2( vUv.x - uDon, vUv.y ), uLod ).rgb, vec3( 2.2 ) ) * 4. * uK; c = mix( c, uYer.rgb, uYer.w * smoothstep( .49, .40, vUv.y ) ); gl_FragColor = vec4( c, 1. ); }" });
  { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.Mesh(g, ac); m.frustumCulled = false; sq.add(m); }
  // Su altı ortamı: suyun yöne göre rengi + tepede yüzeyden giren gün ışığı penceresi (Snell konisi)
  const acSu = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false, toneMapped: false, uniforms: { uSuK: ORTAK.uSuK, uSuR: ORTAK.uSuR, uSisGun: ORTAK.uSisGun, uSisRenk: ORTAK.uSisRenk, uD: { value: 18 }, uPen: { value: new V3(1.1, 1.5, 1.8) } }, vertexShader: "varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4( position.xy, 0., 1. ); }",
    fragmentShader: `varying vec2 vUv; uniform vec4 uSuK; uniform vec4 uSuR; uniform vec4 uSisGun; uniform vec3 uSisRenk; uniform float uD; uniform vec3 uPen; ${SU_GLSL} void main(){ float a = ( vUv.x - .5 ) * 6.2831853, b = ( vUv.y - .5 ) * 3.14159265; vec3 y = vec3( cos( b ) * cos( a ), sin( b ), cos( b ) * sin( a ) ); vec3 c = suRenk( y, uSuK.w - uD ); { vec2 q = y.xz / max( y.y, .2 ) * 5.; float n = .5 + .5 * sin( q.x * 2.3 + 1.7 * sin( q.y * 1.9 ) ) * sin( q.y * 2.7 + 1.3 * sin( q.x * 1.5 + 2. ) ); n = n * .7 + .3 * ( .5 + .5 * sin( q.x * 6.1 + 2. * sin( q.y * 4.3 ) ) * sin( q.y * 5.3 + q.x ) ); float g = max( dot( y, uSisGun.xyz ), 0. ); c += ( uPen * ( .25 + 1.6 * n * n ) * smoothstep( .58, .76, y.y ) + vec3( 9., 8.6, 7.6 ) * pow( g, 160. ) ) * exp( - uSuK.xyz * uD / max( y.y, .4 ) ); } c = mix( c, c * .55 + vec3( .010, .020, .018 ), smoothstep( -.05, -.5, y.y ) ); gl_FragColor = vec4( c, 1. ); }` });
  const kayit = new Map(); let secim = null, dinle = null, istek = 0;
  const bekleyen = new Set();
  function fotoAl(ad) {      // → Promise<Texture>
    let k = kayit.get("f:" + ad); if (k) return k;
    k = new Promise((ok, hata) => new THREE.TextureLoader().load("assets/gok/" + ad + ".webp", t => { t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; ok(t); }, undefined, hata)); kayit.set("f:" + ad, k);
    bekleyen.add(k); k.catch(() => {}).finally(() => bekleyen.delete(k)); return k;
  }
  const HF = cizer.extensions.has("EXT_color_buffer_float") || cizer.extensions.has("EXT_color_buffer_half_float") ? THREE.HalfFloatType : THREE.UnsignedByteType;
  function ortamYap(ad, T, foto) {      // → { env, sis } (tema başına bir kez)
    let k = kayit.get("o:" + ad); if (k) return k;
    const rt = new THREE.WebGLRenderTarget(T.ic && !T.oda ? 512 : 1024, T.ic && !T.oda ? 256 : 512, { type: HF, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.mapping = THREE.EquirectangularReflectionMapping;
    sq.children[0].material = T.su ? acSu : ac; if (T.su) acSu.uniforms.uD.value = T.su.olcum;
    ac.uniforms.t.value = foto; ac.uniforms.uDon.value = (T.don || 0) / 360; ac.uniforms.uK.value = T.guc; ac.uniforms.uLod.value = T.oda ? 1 : 2; ac.uniforms.uYer.value.set(...(T.yerRenk || [0, 0, 0]), T.yerRenk ? .85 : 0);
    const e = cizer.getRenderTarget(), a = cizer.autoClear; cizer.autoClear = true; cizer.setRenderTarget(rt); cizer.render(sq, kam); cizer.setRenderTarget(e); cizer.autoClear = a;
    const pm = new THREE.PMREMGenerator(cizer), env = pm.fromEquirectangular(rt.texture); pm.dispose(); k = { env: env.texture, sis: rt.texture, sil() { env.dispose(); rt.dispose(); } }; kayit.set("o:" + ad, k); return k;
  }
  const c3 = (a, k = 1) => new THREE.Color().setRGB(a[0] * k, a[1] * k, a[2] * k, THREE.LinearSRGBColorSpace);
  function gunesYonu(T) { if (T.gunes.yon) return new V3(...T.gunes.yon).normalize(); const g = GOK[T.gok].gunes, a = Math.atan2(g[2], g[0]) + (T.don || 0) * Math.PI / 180, h = Math.hypot(g[0], g[2]); return new V3(Math.cos(a) * h, Math.max(.12, g[1]), Math.sin(a) * h).normalize(); }
  function sec(id) {
    const ad = TEMA[id] ? id : oyunTemasi(id); if (ad === secim) return; secim = ad; const T = TEMA[ad], no = ++istek, y = gunesYonu(T), s = T.sis, u = mat.uniforms;
    golge.S.golge = !!T.golge; golge.tema({ yon: y, renk: c3(T.gunes.renk), siddet: T.gunes.siddet, mesafe: T.golge || [9, 30, 95], yumusak: T.gunes.yumusak || 0 });
    sahne.fog.color.copy(c3(s.renk)); sahne.fog.near = s.yakin; sahne.fog.far = s.uzak;
    ORTAK.uSisA.value.set(s.yogun || 0, s.azal || 0, s.taban || 0, 0); ORTAK.uSisGun.value.set(y.x, y.y, y.z, s.isin || 0); ORTAK.uSisRenk.value.copy(c3(T.gunes.renk, Math.min(3, T.gunes.siddet) * .8));
    { const g = T.gunes.renk, k = T.gunes.siddet * .20, o = (T.karanlik ? .4 : 1.1) * T.ortam; ORTAK.uPar.value.set(g[0] * k + s.renk[0] * o, g[1] * k + s.renk[1] * o, g[2] * k + s.renk[2] * o); }
    if (T.su) { const q = T.su, d = q.derin.map(k => Math.exp(-k * q.olcum)), g = T.gunes.renk, k = T.gunes.siddet * .16; ORTAK.uSu.value.set(...q.kayip, 1); ORTAK.uSuK.value.set(...q.derin, q.yuzey); ORTAK.uSuR.value.set(...q.renk, q.kostik); ORTAK.uSuG.value.set(y.x / y.y, y.z / y.y, 1 / q.karo, q.olcum); ORTAK.uPar.value.set(...[0, 1, 2].map(i => (g[i] * k + q.renk[i] * 2.2) * d[i])); } else ORTAK.uSu.value.set(0, 0, 0, 0);
    if (T.oda) { ORTAK.uOdaA.value.set(...T.oda.kutu.slice(0, 3), 1); ORTAK.uOdaB.value.set(...T.oda.kutu.slice(3)); ORTAK.uOdaM.value.set(...T.oda.merkez); } else ORTAK.uOdaA.value.w = 0;
    const r = T.renkler || [s.renk, s.renk, s.renk.map(x => x * .5)]; u.uUst.value.copy(c3(r[0])); u.uOrta.value.copy(c3(r[1])); u.uAlt.value.copy(c3(r[2])); u.uK.value.set(T.su ? 2 : 0, 0, 0, 14); u.uSis.value.copy(sahne.fog.color); u.uG.value.copy(y); u.uGr.value.copy(c3(T.gunes.renk, T.gunes.siddet * .5)); u.uDon.value = (T.don || 0) / 360; u.uGuc.value = T.guc; u.uEg.value = T.egim || 0; u.uBant.value = T.ufukBant || 0;
    gokIsigi.color.copy(c3(r[0], 1)); gokIsigi.groundColor.copy(c3(T.yerRenk || r[2])); gokIsigi.intensity = 1.2 * T.ortam;
    dinle?.(ad, T);
    if (!T.gok && !T.su) return;
    (T.su ? Promise.resolve(null) : fotoAl(T.gok)).then(f => {
      const o = ortamYap(ad, T.su ? { ...T, ic: true } : T, f); if (no !== istek) return;
      sahne.environment = o.env; Api.env = o.env; gokIsigi.intensity = 0;
      if (T.gok && !T.ic) { u.t.value = f; u.uK.value.set(1, T.sis.gok > 0 ? Math.min(.92, (s.yogun || 0) * 60) : .6, T.gunes.siddet > 2.5 ? 1 : 0, T.ufukSis || 16); ORTAK.uSisGok.value = o.sis; ORTAK.uSisA.value.w = s.gok; }
      dinle?.(ad, T); for (const [a, q] of kayit) if (a !== "o:" + ad && a !== "f:" + T.gok) { kayit.delete(a); a[0] === "o" ? q.sil() : q.then(t => t.dispose(), () => {}); }      // önceki oyunun göğü bellekten çıkar
    }).catch(e => console.warn("gök yüklenemedi", e));
  }
  function izle(kamera) { gok.position.copy(kamera.position); golge.yerlestir(kamera); }
  const Api = { sec, izle, golge, gok, gokIsigi, TEMA, env: null, get tema() { return TEMA[secim]; }, get ad() { return secim; }, isikBagla(f) { dinle = f; if (secim) f(secim, TEMA[secim]); }, async bekle() { while (bekleyen.size) await Promise.allSettled([...bekleyen]); await new Promise(r => setTimeout(r)); } };
  return Api;
}
