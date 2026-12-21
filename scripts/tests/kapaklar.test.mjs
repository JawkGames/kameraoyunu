import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import menuKapagi, { fotoKapakKonumu } from "../../assets/ui/kart-kapak.js";
import { fotoKapakKonumlari } from "../../assets/ui/kapak-foto-listesi.js";

test("98 kart benzersiz 3×3 hücresinde; tek ve çift kişilik kartlar farklı",()=>{
  const rows=Object.entries(fotoKapakKonumlari);
  assert.equal(rows.length,98);
  assert.equal(new Set(rows.map(([,v])=>v.join(":"))).size,98);
  for(const [id,[s,x,y]] of rows){
    assert.match(s,/^[a-k]$/);
    assert([0,1,2].includes(x)&&[0,1,2].includes(y));
    assert.match(menuKapagi({id}),new RegExp("/kapak-foto/"+s+"\\.webp$"));
  }
  for(const [one,two] of [["araba","araba2"],["denizalti","denizalti2"],["ipcambazi","ip2"],["ip","ip2"]])
    assert.notDeepEqual(fotoKapakKonumu(one),fotoKapakKonumu(two));
  assert.match(menuKapagi({id:"araba"},true),/^data:image\/svg/);
  assert.match(menuKapagi({id:"gelecekteki-oyun"}),/^data:image\/svg/);
});
test("Albüm ve oyun 11 aynı WebP atlasını kullanır; toplam 3 MiB altında",()=>{
  const dir=new URL("../../assets/ui/kapak-foto/",import.meta.url);
  const files=readdirSync(dir);assert.equal(files.length,11);
  const total=files.reduce((sum,filename)=>{
    const raw=readFileSync(new URL(filename,dir));
    assert.equal(raw.toString("ascii",0,4),"RIFF");
    assert.equal(raw.toString("ascii",8,12),"WEBP");
    return sum+raw.length;
  },0);
  assert(total<3*1024*1024,total);
  const album=readFileSync(new URL("../../kapaklar.html",import.meta.url),"utf8");
  assert.equal((album.match(/<section>/g)||[]).length,11);
  assert.equal((album.match(/<figure>/g)||[]).length,99);
});
