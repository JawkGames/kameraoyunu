// Model tarifleri. kay: kaynak, don: [x,y,z] derece ön dönüş, boy/eksen veya enb: gerçek ölçü (m), taban: "alt" (varsayılan) | "orta" | "ust",
// tri: üçgen hedefi, kademe: [L1, L2] uzak sürüm üçgenleri, parca: { ad: /düğüm adı/ } ayrı kalacak parçalar, sil / tut / silMat: süzgeç, doku: piksel, oyun: varlik-model.js'e geçecek ayar.
export const TARIF = {
  // ---- FPS kollar ----
  "kol-ceket": { kay: "obj:8416c380", iskelet: 1, doku: 1024 },
  "kol-siyah": { kay: "obj:e3c42c05", iskelet: 1, doku: 1024 },
  "kol-deri": { kay: "obj:99ff0b0e", iskelet: 1, doku: 1024 },
  "gaz-lambasi": { kay: "ph:vintage_oil_lamp", boy: .36, taban: "ust", doku: 1024 }
};
