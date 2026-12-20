import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { CanvasTexture } from "three";

const root = new URL("../../", import.meta.url);
const kod = await readFile(new URL("grafik-kalite.js", root), "utf8");
const { kareButcesiKur, dokuButcesiKur } = await import("data:text/javascript;base64,"+Buffer.from(kod).toString("base64"));
const sur = (butce, kademe, fps, sn, etkin=true) => {
  for (let i=0; i< Math.floor(sn*fps); i++) kademe=butce.olc(1/fps,kademe,etkin);
  return kademe;
};

test("30 FPS sabit kalır, yavaş makine hızlı düşer", () => {
  assert.equal(sur(kareButcesiKur(),1,30,15),1);
  assert.equal(sur(kareButcesiKur(),0,20,1.4),2);
  const k=kareButcesiKur();
  assert.equal(sur(k,1,28,2.9),2);
});
test("Titreşim ve menü duraklaması kaliteyi dalgalandırmaz; yükselme yavaştır", () => {
  const k=kareButcesiKur({enIyi:1});
  assert.equal(sur(k,2,60,5),2);
  assert.equal(sur(k,2,2,5,false),2);
  assert.equal(sur(k,2,60,5),2);
  assert.equal(sur(k,2,60,5),1);
  assert.equal(sur(k,1,60,40),1);
  const t=kareButcesiKur();
  assert.equal(t.olc(.45,1),1);
  assert.equal(sur(t,1,60,8),1);
});
test("Ortak dokular Low'da küçülür, geri yükseltilirken aynı doku kimliği korunur", () => {
  const tam={width:256,height:256};
  let ciz=0, dispose=0;
  const k=dokuButcesiKur((ref,width,height)=>{ assert.equal(ref,tam);ciz++;return {width,height}; });
  const d=new CanvasTexture(tam);
  d.addEventListener("dispose",()=>dispose++);
  assert.equal(k.kaydet(d),d);
  k.ayarla(1); assert.equal(d.image.width,256);
  k.ayarla(2); assert.equal(d.image.width,128);
  k.ayarla(3); assert.equal(d.image.width,64);
  k.ayarla(3); assert.equal(dispose,2);
  k.ayarla(2); assert.equal(d.image.width,128); assert.equal(ciz,2);
  k.ayarla(0); assert.equal(d.image,tam);
  k.ayarla(2);
  const yeni=new CanvasTexture(tam);
  k.kaydet(yeni);assert.equal(yeni.image.width,128);
});
test("Mobil paketlemede kalite modülü unutulmaz", async () => {
  assert.match(await readFile(new URL("scripts/hazirla.js",root),"utf8"),/"grafik-kalite\.js"/);
});
