// ELMAS: yuvarlak pırlanta kesim (tabla, taç, kuşak, külah façetaları) + ışığı taşın içinde kırıp renklerine ayıran gölgelendirici.
import { ortakUniform } from "./golge-sis.js";

export function elmasTasi(THREE) {
  const P = [], N8 = 8, A = Math.PI / N8, n = (r, a, y) => new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), uc = (a, b, c) => { for (const v of [a, b, c]) P.push(v.x, v.y, v.z); };
  const tb = .55, ty = .33, ky = .035, my = .20, mr = .80, dip = new THREE.Vector3(0, -.86, 0), T0 = new THREE.Vector3(0, ty, 0), py = -.30, pr = .60;
  for (let i = 0; i < N8; i++) {
    const a = i * 2 * A, b = a + 2 * A, o = a + A, t1 = n(tb, a, ty), t2 = n(tb, b, ty), m = n(mr, o, my), g1 = n(1, a, ky), g2 = n(1, b, ky), go = n(1, o, ky), h1 = n(1, a, -ky), h2 = n(1, b, -ky), ho = n(1, o, -ky), q = n(pr * .985, o, py);
    const m0 = n(mr, a - A, my);
    uc(T0, t2, t1); uc(t1, t2, m); uc(t1, m, g1); uc(t1, g1, m0); uc(m, go, g1); uc(m, g2, go);
    for (const [u, v, w, z] of [[g1, go, h1, ho], [go, g2, ho, h2]]) { uc(u, v, w); uc(v, z, w); }
    const q0 = n(pr * .985, a - A, py); uc(h1, ho, q); uc(ho, h2, q); uc(h1, q, dip); uc(h1, dip, q0);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.scale(.62, .62, .62); geo.translate(0, .12, 0); geo.computeVertexNormals();
  const malz = new THREE.MeshStandardMaterial({ name: "elmas", color: 0xf4fbff, roughness: .02, metalness: 0, envMapIntensity: 1 });
  malz.customProgramCacheKey = () => "elmas";
  malz.onBeforeCompile = s => {
    ortakUniform(s);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vEp; varying mat3 vEm;").replace("#include <begin_vertex>", `#include <begin_vertex>
      vEp = position; mat3 _em = mat3( modelMatrix );
      #ifdef USE_INSTANCING
        _em = _em * mat3( instanceMatrix );
      #endif
      vEm = mat3( normalize( _em[ 0 ] ), normalize( _em[ 1 ] ), normalize( _em[ 2 ] ) );`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vEp; varying mat3 vEm;
      // Taşın iç façetası: ışın külahın düzlemlerinden yansır (8 dilim), sonra taçtan çıkar
      vec3 _facet( vec3 d, float dil, float eg ){ float a = atan( d.z, d.x ), k = 6.2831853 / dil; a = ( floor( a / k ) + .5 ) * k; return normalize( vec3( cos( a ), eg, sin( a ) ) ); }
      vec3 _icYol( vec3 v, vec3 n, float ior ){ vec3 d = refract( v, n, 1. / ior ); vec3 f1 = _facet( vEp * .6 + d, 8., -.88 ); d = reflect( d, - f1 ); vec3 f2 = _facet( - vEp * .8 + d * 1.3, 16., -.80 ); d = reflect( d, - f2 ); vec3 f3 = _facet( vEp + d, 8., 1.1 ); vec3 o = refract( d, - f3, ior ); return dot( o, o ) < .01 ? reflect( d, - f3 ) : o; }`)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        #ifdef ENVMAP_TYPE_CUBE_UV
        { mat3 ters = transpose( vEm ); vec3 v = ters * inverseTransformDirection( - normalize( vViewPosition ), viewMatrix ), g = ters * inverseTransformDirection( normal, viewMatrix ); vec3 c; vec3 q;
          q = vEm * _icYol( v, g, 2.34 ); c.r = textureCubeUV( envMap, q, .03 ).r; q = vEm * _icYol( v, g, 2.42 ); c.g = textureCubeUV( envMap, q, .03 ).g; q = vEm * _icYol( v, g, 2.52 ); c.b = textureCubeUV( envMap, q, .03 ).b;
          float p = pow( max( max( c.r, c.g ), c.b ), 1.7 ); reflectedLight.indirectSpecular = reflectedLight.indirectSpecular * .6 + ( c * .34 + min( p, 3. ) * .10 * vec3( .8, 1., 1.25 ) ); reflectedLight.indirectDiffuse *= .06; reflectedLight.directDiffuse *= .06;
          #if NUM_DIR_LIGHTS > 0
            vec3 L = ters * inverseTransformDirection( directionalLights[ 0 ].direction, viewMatrix ); float kv = pow( saturate( dot( normalize( _icYol( v, g, 2.42 ) ), L ) ), 90. ); reflectedLight.directSpecular += directionalLights[ 0 ].color * kv * 2.;
          #endif
        }
        #endif`);
  };
  return { geo, malz };
}
