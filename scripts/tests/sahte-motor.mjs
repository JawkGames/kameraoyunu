// Testler için ekran kartsız motor: O.V modelleri boş grup, malzemeleri düz malzeme döndürür.
import * as THREE from "three";
export function sahteO() {
  const bos = () => new THREE.Group(), mal = () => new THREE.MeshStandardMaterial();
  const V = new Proxy({ GURULTU: "", kopya: bos, pbr: mal, detay: m => m, notr: () => new THREE.Color(), model: () => new Promise(() => {}), modelVar: () => null, izlenen: a => a, pisir: g => g, sacilim: () => ({ g: bos(), koy() {}, guncelle() {}, kirlet() {} }) }, { get: (h, k) => k in h ? h[k] : () => null });
  return { THREE, sahne: new THREE.Scene(), V };
}
