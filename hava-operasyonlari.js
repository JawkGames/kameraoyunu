// Şehirde halat parkuru, sivil vinç kurtarma ve kanat tulumuyla yamaç parkuru.
import ortakKur from "./yeniOrtak.js";
import { pbrSeti } from "./asinma-dokulari.js";

export default function havaOperasyonlari(O) {
  const K=ortakKur(O), C=K.cevre;
  const {THREE,p,PI}=O, {ag,kutu,silL,kureL,grupYap,hud,hudSifirla,PZ}=K;
  const clamp=O.sinirla, mix=THREE.MathUtils.lerp, damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
  const GATE=0xe0be80, PAPER=0xcfc0a6, GRAPH=0x343a3a, RED=0xb85239;
  const T=O.t;
  const lineColor=new THREE.LineBasicMaterial({color:0xe1d8bf,transparent:true,opacity:.91});
  const beaconMaterial=new THREE.MeshBasicMaterial({color:0xe0b675});
  const beaconGeometry=new THREE.SphereGeometry(.14,8,6);
  const terrain=new THREE.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.94});
  O.triplanarPbrUygula?.(terrain, { olcek: 0.28, ton: 0.16, puruz: 0.20, kabarti: 0.036, ao: 0.14, anahtar: "havaTerrain" });
  const markerMaterial=new THREE.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.74,emissive:0x927044,emissiveIntensity:.19});
  const crates=[
    [-12,.2,23],[12,1.7,41],[-10,1,58],[1,3,78],[15,.4,95],[-13,2.9,114]
  ];
  const roofHeights=[14,15,14.3,17.6,17.2,15.4,18.4,17.2,19,16.4,18.2,17.7];
  const roofX=i=>Math.sin(i*1.04)*4.9;
  const roofZ=i=>i*23;
  const finishSwing=roofZ(roofHeights.length-1);
  const gates=Array.from({length:12},(_,i)=>({x:Math.sin(i*.82+.37)*10.6,y:55-i*3.42+Math.sin(i*1.19)*2,z:26+i*22}));
  let pbr=null, fuselagePbr=null;
  function stoneMaterial(){
    if(!pbr){pbr=terrain.clone();const d=pbrSeti(THREE,"pistBeton",1,1);Object.assign(pbr,{map:d.map,roughnessMap:d.roughnessMap,normalMap:d.normalMap,roughness:.92,normalScale:new THREE.Vector2(.58,.58)});}
    return pbr;
  }
  function fitUV(mesh,s=.16){
    const uv=mesh.geometry.getAttribute("uv");if(uv)for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*s,uv.getY(i)*s);
    return mesh;
  }
  function scenery(l, parent, textured=false){
    const m=textured?fitUV(new THREE.Mesh(O.birlestir(l,true),stoneMaterial())):ag(l,false,terrain);m.receiveShadow=true;parent.add(m);return m;
  }
  function cable(g){
    const a=new THREE.Float32BufferAttribute(new Float32Array(3*16),3), b=new THREE.BufferGeometry();b.setAttribute("position",a);
    const mesh=new THREE.Line(b,lineColor);mesh.frustumCulled=false;mesh.visible=false;g.add(mesh);
    return {mesh,a,set:(x0,y0,z0,x1,y1,z1,bow=0)=>{
      for(let i=0;i<a.count;i++){const t=i/(a.count-1);a.setXYZ(i,mix(x0,x1,t),mix(y0,y1,t)-Math.sin(t*PI)*bow,mix(z0,z1,t));}a.needsUpdate=true;mesh.visible=true;
    }};
  }
  const cyl=(l, color, x0,y0,z0,x1,y1,z1,r)=>C.boruL(l,color,x0,y0,z0,x1,y1,z1,r);
  function flare(g,x,y,z){
    const m=new THREE.Mesh(beaconGeometry,beaconMaterial);m.position.set(x,y,z);g.add(m);return m;
  }
  function pad(g,x,y,z,s=1,finish=false){
    const l=[];
    const w=s*2.4; // helipad paint + corner edge markers
    for(const side of [-1,1]){
      kutu(l,PAPER,x+side*w*.86,y,z,w*.12,.027,w*1.8);
      kutu(l,PAPER,x,y,z+side*w*.87,w*1.8,.027,w*.10);
      kutu(l,finish?PAPER:GATE,x+side*w*.22,y,z,w*.074,.029,w*.73);
      for(const zside of [-1,1])kutu(l,GRAPH,x+side*w*.84,y+.055,z+zside*w*.83,w*.07,.11,w*.07);
    }
    kutu(l,finish?PAPER:GATE,x,y,z,w*.44,.03,w*.08);
    scenery(l,g);
  }
  function city(g){
    const roadPbr=pbrSeti(THREE,"pistAsfalt",14,48);
    const road=new THREE.Mesh(new THREE.PlaneGeometry(109,392),new THREE.MeshStandardMaterial({color:0x767a7d,map:roadPbr.map,normalMap:roadPbr.normalMap,normalScale:new THREE.Vector2(.78,.78),roughnessMap:roadPbr.roughnessMap,roughness:.41,metalness:.16,envMapIntensity:.85}));
    road.rotation.x=-PI/2;road.position.set(0,-.02,126);road.receiveShadow=true;g.add(road);
    const paints=[0x81796d,0x945f51,0x657072,0x777c74,0x766e67,0x59696e,0x9b816f];
    const glass=[0x485b61,0x35444a,0x29373e,0x394648,0x726347];
    const cityGlow=[], cityGlass=[], lamp=[], urbanSteel=[], puddles=[];
    const nightGlass=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.37,envMapIntensity:.85});
    const officeLight=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66,emissive:0xdbb889,emissiveIntensity:.39});
    const facade=(body,detail,x,z,w,h,d,type,near)=>{
      const tone=paints[type%paints.length],metal=type%3===1,loft=type%3===2;
      kutu(body,tone,x,h*.50,z,w,h,d);
      const roofY=h+.11;
      kutu(body,0x5e625b,x,roofY,z,w+.24,.22,d+.24);
      if(!near) {
        kutu(body,mixTone(tone,.79),x,h+.60,z+d*.13,w*.69,1.10,d*.43);
        return;
      }
      for(const face of [-1,1]){
        const f=z+face*(d*.5+.029);
        if(metal){
          const depth=d*.5+.035;
          for(let j=-1;j<=1;j++){
            const lx=j*w*.26;
            kutu(cityGlass,glass[(j+type+4)%4],x+lx,h*.53,z+face*depth,w*.239,h*.80,.036);
            if(j!==1)kutu(detail,0x778080,x+lx+w*.09,h*.53,z+face*(depth+.015),.047,h*.82,.024);
          }
          for(let y=2.75;y<h-.8;y+=3.15)kutu(detail,0x666c65,x,y,f,w*.89,.106,.06);
        } else{
          const cols=loft?3:Math.max(2,Math.min(4,Math.round(w/3.1))), step=w*.85/cols;
          for(let row=0,y=2.42;y<h-.64;y+=loft?3.70:2.91,row++){
            if(loft)kutu(detail,0x6e6254,x,y-1.05,f,w+.12,.145,.137);
            for(let col=0;col<cols;col++){
              const u=x+((col+.5)/cols-.5)*w*.87;
              const lit=(row*11+col*7+type+face+1)%9<2;
              const ww=step*(loft?.77:.57), hh=loft?1.93:1.35;
              kutu(lit?cityGlow:cityGlass,lit?(row%2?0xb2986f:0x977648):glass[(row+col+type)%4],u,y,f,ww,hh,.038);
              if(lit)kutu(detail,0x5f5548,u,y,f+face*.023,.049,hh,.025);
              if(loft)kutu(detail,0x7e7567,u,y,f+face*.023,.054,1.98,.045);
            }
          }
        }
        // Across the sides, wide bands or recesses are enough at oblique angles.
        for(let y=3.0;y<h-1;y+=3.7){
          const tx=x+face*(w*.5+.033);
          kutu(detail,glass[(type+face+3)%4],tx,y,z,.052,.76,d*(metal?.83:.69));
          if(near&&metal)for(let j=-1;j<=1;j++)kutu(detail,0x6a726c,tx+face*.03,y,z+j*d*.22,.04,.81,.093);
        }
      }
      kutu(detail,mixTone(tone,.75),x+w*.23,h+.63,z-d*.23,w*.25,1.04,d*.21);
    };
    const mixTone=(t,k)=>new THREE.Color(t).multiplyScalar(k).getHex();
    for(let i=-1;i<roofHeights.length;i++){
      const l=[],detail=[],z=roofZ(i),x=roofX(i),h=roofHeights[i]||13;
      facade(l,detail,x,z,13,h,12.8,(i+7)%7,true);
      const az=z+4.4, ay=h+13.5;
      if(i>=0){
        const shape=i%3, start=shape===2?x-3.8:x-8.83, end=shape===1?x+3.8:x+8.83;
        for(const side of shape===0?[-1,1]:shape===1?[-1]:[1]){
          const tx=x+side*8.8;
          cyl(detail,GRAPH,tx,h-2,az,tx,ay,az,.16);
          cyl(detail,0x65706b,tx,ay-.74,az,tx-side*2.2,ay-3.0,az,.073);
          cyl(detail,GRAPH,tx,h-.65,az-.87,tx,ay,az,.082);
        }
        cyl(detail,GRAPH,start,ay,az,end,ay,az,.17);
        cyl(detail,0x5e625b,start,ay-.62,az,end,ay-.62,az,.087);
        const count=Math.round((end-start)/1.2);
        for(let j=0;j<count;j++)cyl(detail,0x696d61,mix(start,end,j/count),ay-.62,az,mix(start,end,(j+1)/count),ay,az,.046);
        kutu(detail,0xb59a68,x,ay-.22,az,.78,.64,.49);
        flare(g,x,ay-.79,az);
      }
      for(const side of [-1,1]){
        kutu(detail,0x66665c,x+side*6.39,h+.39,z,.17,.36,12.7);
        const ox=x+side*(3.7+Math.sin(i+side)*.45), oz=z-2.25+Math.cos(i+side)*2.6;
        if((i+side)%3===0){
          kutu(detail,0x585e57,ox,h+.65,oz,1.5,.79,1.62);
          kutu(detail,0x6d7064,ox,h+1.07,oz,1.62,.105,1.74);
          for(let j=0;j<6;j++)kutu(detail,0x464947,ox-.52+j*.21,h+1.131,oz,.070,.030,1.08);
          cyl(detail,0x8e8270,ox,h+.43,oz+.84,ox,h+.43,z+3,.053);
        }else if((i+side)%3===1){
          kutu(detail,0x807665,ox,h+.31,oz,1.36,.17,1.28);
          silL(detail,0x626b64,ox,h+.89,oz,.31,1.15,0,0,12);
          silL(detail,0x858379,ox,h+1.46,oz,.38,.115,0,0,12);
        }
        for(let j=0;j<3;j++)kutu(detail,j===1?0x8b7650:0xaaaa98,x+side*(1.40+j*.52),h+.234,z+4.7,.37,.016,.145);
      }
      if(i===0||i%3===2){
        const bx=x-4.5,bz=z-4.67;
        kutu(l,0x747165,bx,h+1.03,bz,1.77,1.84,1.7);
        kutu(detail,0x464847,bx,h+.93,bz+.87,.72,1.36,.09);
        kutu(detail,0x999287,bx+.26,h+.93,bz+.936,.079,.039,.071);
      }
      for(const side of [-1,1]){
        const type=(i*2+side+25)%7, sx=side*(18.5+Math.sin(i*1.3+side)*3);
        const height=10+((i*7+side*4+42)%16), sz=z+Math.sin(i*.9+side)*5.0;
        facade(l,detail,sx,sz,8+(i+1)%4,height,11+(i+3)%5,type,true);
        const back=side*(39+(i%3)*4.4);
        facade(l,detail,back,z-5+Math.sin(i*.82+side)*4.6,14,14+((i*13+side*6+54)%17),17,type+2,false);
        if(i%2===0)facade(l,detail,side*53,z+4,12,21+(i%5)*2.9,15,type+4,false);
      }
      for(const laneEdge of [-9.8,9.8])for(let j=0;j<3;j++)kutu(detail,0x827a62,laneEdge,.022,z-8+j*7,.11,.023,2.75);
      if(i>=0){
        for(const side of [-1,1]){
          const u=side*(11.7+Math.sin(i)*.28),v=z+(i%2?-5:5);
          cyl(urbanSteel,0x404c50,u,.04,v,u,5.8,v,.081);
          cyl(urbanSteel,0x586067,u,5.8,v,u-side*1.46,5.38,v,.056);
          kutu(urbanSteel,0x56514a,u-side*1.35,5.37,v,.46,.115,.22,0,0,side*.12);
          kutu(lamp,0xd7a866,u-side*1.40,5.30,v,.33,.03,.16);
          const span=2.4+(i%4)*.6;
          kutu(puddles,side===1?0x7c7662:0x667582,u-side*1.14,-.012,v-span,.79,.005,span,0,side*.14);
        }
      }
      scenery(l,g,true);scenery(detail,g);
    }
    g.add(ag(cityGlass,false,nightGlass),ag(cityGlow,false,officeLight),ag(urbanSteel,false,terrain),
      ag(lamp,false,new THREE.MeshBasicMaterial({vertexColors:true})),
      ag(puddles,false,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.19,metalness:.22,transparent:true,opacity:.31})));
    pad(g,roofX(roofHeights.length-1),roofHeights.at(-1)+.247,finishSwing,1,true);
  }

  // The tree line stays at least 33 m from the rescue path. A tapered, irregular
  // crown is useful at that distance; the near-tree branch meshes are not.
  let shorelineCrown;
  function shorePine(l,x,z,scale,seed){
    if(!shorelineCrown){
      const mesh=new THREE.ConeGeometry(1,1,9,1),a=mesh.attributes.position;
      for(let i=0;i<a.count;i++){
        const u=a.getX(i),v=a.getZ(i),y=a.getY(i),ang=Math.atan2(v,u);
        const r=1+.165*Math.sin(ang*5+.48)+.085*Math.cos(ang*3);
        a.setXYZ(i,u*r,y+(y<0?.08*Math.sin(ang*3):0),v*r);
      }
      mesh.computeVertexNormals();shorelineCrown=mesh;
    }
    silL(l,0x454839,x,1.46*scale,z,.12*scale,2.90*scale,0,seed*.03,7);
    for(let j=0;j<6;j++){
      const a=seed*1.8+j*2.1, r=1.25*(1-j/6)**1.25;
      l.push(p(shorelineCrown,[0x374d40,0x405749,0x495e4e][j%3],x+Math.sin(a)*.13*scale,(1.19+j*.50)*scale,z+Math.cos(a)*.19*scale,.07,a,.04,r*scale,(1.38-j*.12)*scale,r*scale*.87));
    }
  }

  function helipadWorld(g){
    const mud=new THREE.MeshStandardMaterial({color:0x77796b,roughness:.94});
    C.kaplama.uygula(mud,"toprak");
    const main=new THREE.Mesh(new THREE.PlaneGeometry(128,216),mud);
    main.rotation.x=-PI/2;main.position.set(0,-.035,58);main.receiveShadow=true;g.add(main);
    const l=[], shore=[], outerRock=[], treeBlocks=new Map(), flooded=new THREE.PlaneGeometry(1,1,1,56);
    const vv=flooded.getAttribute("position"),streamX=z=>Math.sin(z*.058-1.7)*18-5;
    for(let i=0;i<vv.count;i++){
      const z=vv.getY(i)*194+71,t=vv.getX(i)*2,half=8.1+Math.sin(z*.13)*2.31+Math.sin(z*.25)*.91;
      vv.setXYZ(i,streamX(z)+t*half,.012,z);
    }
    flooded.computeVertexNormals();
    const doku=C.suDoku(5,18), water=C.suMalzeme(doku,{color:0x6b7e78,roughness:.60,bumpScale:.046,envMapIntensity:.19,side:THREE.DoubleSide});
    g.add(new THREE.Mesh(flooded,water));
    const shelf=new THREE.Mesh(new THREE.PlaneGeometry(110,232),C.suMalzeme(C.suDoku(13,19),
      {color:0x536b78,roughness:.31,normalScale:new THREE.Vector2(.40,.40),bumpScale:.061,envMapIntensity:.49}));
    shelf.rotation.x=-PI/2;shelf.position.set(-81,.008,64);g.add(shelf);
    // Breakers cling to the outer ledge rather than the flyable rescue pads.
    const foam=[];
    const crest=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);
    for(let j=0;j<89;j++){
      const z=-17+j*2.0, x=-27.3-(j%3)*1.44+Math.sin(j*.78)*1.3;
      foam.push(p(crest,[0xa2b6b9,0x829caa,0x6f8c9e][j%3],x,.024,z,0,Math.sin(j)*.36,0,.29+(j%5)*.11,1,.90+(j%4)*.52));
    }
    g.add(ag(foam,false,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.48,depthWrite:false})));
    for(let j=0;j<45;j++){
      const z=7+j*3.0, x=streamX(z), w=8.8+Math.sin(z*.13)*2.32+Math.sin(z*.25)*.94;
      for(const s of [-1,1]){
        if(j%2===0)shore.push(p(C.tasGeo,[0x606253,0x53574e,0x656b5b][j%3],x+s*w,-.22,z,.07,j*1.4,0,1.2+.45* Math.sin(j),.46,2+j%3*.47));
        else C.cayirL(shore,x+s*(w+1.1),z,1.1+(j%4)*.22);
      }
    }
    if(shore.length)scenery(shore,g);
    for(const side of [-1,1])for(let i=0;i<15;i++){
      const z=i*10+Math.sin(i*3)*3,x=side*(48+i%3*4);
      const rock=fragments(),color=[0x77786f,0x868173,0x787b73][i%3];
      outerRock.push(p(rock,color,x,-1.5+i%3,z,.1,i*.71,.12,11+i%3*3,8+i%4*2,15));
      outerRock.push(p(rock,0x7b776c,x-side*7,-1.7,z+2,.13,.6-i*.38,-.1,5.2+i%3,4.6+i%4,8.4));
      if(i%3===0)outerRock.push(p(rock,0x77746a,x+side*5,3.5,z-2,.22,i*.44,.1,9.4,7.2,12.1));
      const xx=side*(33+(i*7)%11), zone=side+":"+Math.floor(z/32);
      if(!treeBlocks.has(zone))treeBlocks.set(zone,[]);
      const trees=treeBlocks.get(zone);
      shorePine(trees,xx,z,.85+i%4*.19,i+.2*side);
      if(i%3===0)trees.push(p(rock,0x676b61,side*25,.28,z,.09,i*.71,.24,1.41,.59,1.28));
    }
    for(let i=0;i<10;i++){
      const z=-17+i*12.5;
      kutu(l,0x6d6d64,31,.04,z,5.8,.07,12.65);
      kutu(l,0x9e917c,31,.084,z,.1,.023,3.2);
      if(i%3===0){C.binaL(l,38,z-3,7.1,4.3+i%2,7.7,[0x8a8b7a,0x978779,0x767e7e][i%3],0,0,false);}
    }
    const padAsf=pbrSeti(THREE,"pistAsfalt",3,4), padBet=pbrSeti(THREE,"pistBeton",2,2);
    const asphalt=new THREE.Mesh(new THREE.PlaneGeometry(18,26),new THREE.MeshStandardMaterial({color:0x9c9e98,map:padAsf.map,normalMap:padAsf.normalMap,normalScale:new THREE.Vector2(.8,.8),roughnessMap:padAsf.roughnessMap,roughness:.90}));
    asphalt.rotation.x=-PI/2;asphalt.position.set(0,.012,-7);asphalt.receiveShadow=true;g.add(asphalt);pad(g,0,.045,-5,1.24);
    C.binaL(l,-16,-6,8,4.9,14,0xc3b6a1,0,0,true);
    C.binaL(l,15,-13,4,3.2,9,0xb4a890,0,0,true);
    scenery(l,g);
    for(const block of treeBlocks.values())scenery(block,g);
    g.add(fitUV(new THREE.Mesh(O.birlestir(outerRock,true),cliffSurface()),.13));
    return crates.map(([x,y,z],i)=>{
      const at=new THREE.Group(), hoist=new THREE.Group(),pl=[],load=[];
      const flat=new THREE.Mesh(new THREE.CylinderGeometry(2.91,3.45,Math.max(.12,y),24),new THREE.MeshStandardMaterial({color:0xa8aba2,map:padBet.map,normalMap:padBet.normalMap,normalScale:new THREE.Vector2(.75,.75),roughnessMap:padBet.roughnessMap,roughness:.94}));
      for(let k=0;k<5;k++){const a=k*2.4+z;pl.push(p(C.tasGeo,k%2?0x6c6a60:0x868477,x+Math.sin(a)*3.06,Math.max(.03,y*.23) ,z+Math.cos(a)*3.06,.18,a,.1,.47,.53+y*.12,.77));}
      const rim=new THREE.Mesh(new THREE.RingGeometry(2.6,2.85,40),new THREE.MeshBasicMaterial({color:GATE,side:THREE.DoubleSide}));
      flat.position.set(x,y*.5-.017,z);rim.rotation.x=-PI/2;rim.position.set(x,y+.026,z);g.add(flat,rim);
      if(i%2){kutu(load,0x8d6845,x,y+.43,z,1.32,.86,.93);for(const s of [-1,1])kutu(load,0xa69572,x+s*.37,y+.51,z,.11,.9,1);}
      else{
        // Depersonalized orange emergency suit, anatomy-sized and independent from the selectable playable character.
        kureL(load,0x584b3c,x,y+1.53,z,.155,.16,.145,10);
        kutu(load,RED,x,y+1.12,z,.33,.55,.24);
        for(const side of [-1,1]){
          cyl(load,RED,x+side*.13,y+1.30,z,x+side*.31,y+1.06,z,.069);
          cyl(load,GRAPH,x+side*.11,y+.84,z,x+side*.145,y+.12,z,.078);
        }
        kutu(load,PAPER,x,y+1.15,z-.127,.26,.09,.012);
      }
      for(let n=0;n<4;n++){const a=n*PI/2+PI/4;const u=x+Math.sin(a)*2.5,v=z+Math.cos(a)*2.5;silL(pl,GRAPH,u,y+.18,v,.105,.32);flare(at,u,y+.36,v);}
      scenery(pl,at);scenery(load,hoist);g.add(at,hoist);return {g:at,hoist,ring:rim,x,y,z};
    });
  }
  function helicopter(color){
    const g=new THREE.Group(),l=[],win=[],rotor=new THREE.Group(),tail=new THREE.Group();
    const hull=O.govde([{z:-1.64,y:.49,w:.41,h:.34},{z:-.89,y:.37,w:.65,h:.52},{z:.4,y:.39,w:.76,h:.56},{z:1.18,y:.36,w:.64,h:.47},{z:1.74,y:.31,w:.38,h:.31},{z:1.86,y:.31,w:.12,h:.15}],{n:3,adim:16,seg:26});
    l.push(p(hull,0xb8b4a5));
    const glass=O.govde([{z:.63,y:.55,w:.62,h:.31},{z:1.03,y:.57,w:.59,h:.32},{z:1.60,y:.43,w:.40,h:.26},{z:1.854,y:.37,w:.19,h:.12}],{n:2.7,seg:22});
    win.push(p(glass,0x536d75));
    for(const s of [-1,1]){
      kutu(l,color,s*.659,.27,-.18,.13,.30,1.54);
      kutu(l,GRAPH,s*.67,.57,-.38,.091,.36,.59);
      kutu(l,0xe0ded1,s*.707,.59,-.38,.017,.365,.046);
      kutu(l,0x3a4142,s*.713,.161,-.22,.025,.083,.69);
      kutu(l,0x6b7170,s*.737,.38,-.58,.024,.041,.19);
      for(const z of [-.69,.45])cyl(l,0x808681,s*.728,.13,z,s*.728,.49,z,.017);
      cyl(l,0x455458,s*.745,-.013,.41,s*.745,-.013,.91,.039);
      kutu(l,0xb38758,s*.713,.174,-.19,.073,.085,1.69);
      for(let k=0;k<4;k++)kutu(l,0x343731,s*.653,.62,-.91+k*.083,.058,.12,.039);
      kureL(l,0x6c6960,s*.35,.80,-.54,.15,.123,.56,13);
      for(const z of [-.88,.86])cyl(l,0x616661,s*.50,.04,z,s*.73,-.47,z,.042);
      cyl(l,0x434846,s*.75,-.48,-1.32,s*.75,-.48,1.21,.059);
      cyl(l,0x434846,s*.75,-.48,1.21,s*.75,-.26,1.5,.056);
      kureL(l,s<0?0x9c5539:0x6b835c,s*.76,.43,-.82,.071,.075,.12,9);
    }
    cyl(l,color,0,.53,-.90,0,.69,-3.45,.16);
    kutu(l,0x777365,0,.82,-2.78,1.27,.075,.49);
    kutu(l,color,0,1.08,-3.39,.11,.78,.44,-.31);
    silL(l,GRAPH,0,1.20,-.3,.112,.63);
    const blades=[];
    for(let i=0;i<4;i++){const a=i*PI/2;kutu(blades,i%2?0x4f504e:0x63645d,Math.sin(a)*1.36,0,Math.cos(a)*1.36,.145,.029,2.55,a);kutu(blades,PAPER,Math.sin(a)*2.62,0,Math.cos(a)*2.62,.15,.03,.17,a);}
    rotor.add(ag(blades,false,terrain));rotor.position.set(0,1.48,-.3);
    const tb=[];kutu(tb,GRAPH,0,0,0,.08,.056,1.02);kutu(tb,GRAPH,0,0,0,.08,1.02,.056);tail.add(ag(tb,false,terrain));tail.position.set(.09,1.19,-3.48);
    if(!fuselagePbr){
      const d=pbrSeti(THREE,"denizCelik",1,1);
      fuselagePbr=new THREE.MeshStandardMaterial({vertexColors:true,map:d.map,roughnessMap:d.roughnessMap,
        normalMap:d.normalMap,normalScale:new THREE.Vector2(.38,.38),roughness:.63,metalness:.22,envMapIntensity:.53});
    }
    const body=fitUV(new THREE.Mesh(O.birlestir(l,true),fuselagePbr),.21);
    body.castShadow=true;body.receiveShadow=true;
    g.add(body,ag(win,false,O.mCam),rotor,tail);
    return {g,rotor,tail};
  }
  function ridgeHeight(x,z){
    const center=Math.sin(z*.022)*5, dx=Math.abs(x-center), valley=58-z*.156-10.1;
    const rock=Math.max(0,dx-12.5), rib=1+Math.sin(z*.073+x*.15)*.30+Math.sin(z*.158-x*.28)*.19;
    return valley+Math.min(39,Math.pow(rock,1.22)*.46*rib)+Math.sin(z*.6+x*.41)*Math.min(1.7,.13+rock*.085)+Math.sin(z*.21+x*.77)*.59;
  }
  let cliffMat=null, screeGeo=null;
  function cliffSurface(){
    if(cliffMat)return cliffMat;
    const mat=terrain.clone(), tex=pbrSeti(THREE,"tankTas",1,1);
    Object.assign(mat,{map:tex.map,roughnessMap:tex.roughnessMap,normalMap:tex.normalMap,roughness:.98,normalScale:new THREE.Vector2(.73,.73)});
    // Horizontal mineral beds follow world elevation; broken joints make irregular plates.
    mat.customProgramCacheKey=()=>"yamaç tabakaları 1";
    mat.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vStratum;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvStratum = (modelMatrix * vec4(transformed,1.)).xyz;");
      shader.fragmentShader=shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vStratum;")
        .replace("#include <map_fragment>", `#include <map_fragment>
         float bend = sin(vStratum.z*.077)*.56 + sin(vStratum.x*.24+vStratum.z*.12)*.19;
         float rockY = vStratum.y + vStratum.x*.163 + bend;
         float bed = smoothstep(.20,.33,fract(rockY*.66)) * (1.0-smoothstep(.79,.95,fract(rockY*.66)));
         float seam = (1.0-smoothstep(.014,.091,abs(fract(rockY*.39+.24)-.45)));
         float talus = sin((vStratum.x+vStratum.z*.51)*.63)*sin(vStratum.z*.22-rockY*.67);
         vec3 surfaceN = normalize(cross(dFdx(vStratum),dFdy(vStratum)));
         float slope = .13+.87*(1.0-smoothstep(.22,.87,abs(surfaceN.y)));
         vec3 stoneTint = mix(vec3(.78,.79,.79),vec3(1.02,.965,.89),bed);
         diffuseColor.rgb *= mix(vec3(1.),stoneTint * (1.0-.18*seam+.11*talus),slope);`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + .18*seam - .13*bed, .66, 1.);");
    };
    cliffMat=mat;return mat;
  }
  function fragments(){
    if(screeGeo)return screeGeo;
    const rock=new THREE.DodecahedronGeometry(1,0),v=rock.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
      const n=1+.17*Math.sin(x*13.3+y*8.19+z*19.2)+.05*Math.cos(y*21.5-x*12);
      v.setXYZ(i,x*n,Math.sign(y)*Math.min(Math.abs(y),.74)*n,z*n);
    }
    rock.computeVertexNormals();screeGeo=rock;return rock;
  }
  function cliffWorld(g){
    const geom=new THREE.PlaneGeometry(220,390,96,100).rotateX(-PI/2);
    const a=geom.attributes.position, rgb=[], col=new THREE.Color();
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),z=a.getZ(i)+132, land=ridgeHeight(x,z);
      a.setXYZ(i,x,land,z);
      const uv=geom.attributes.uv;uv.setXY(i,(x+land*.67)*.24,(z+land*.44)*.24);
      const wet=.46+.21*Math.sin(z*.05+x*.18)+.19*Math.cos(z*.23+x*.20);
      const snow=clamp((Math.abs(x)-25)*.04,0,.68)*clamp(.21+.48*Math.sin(x*.08+z*.19)+.32*Math.sin(z*.37),0,.78);
      col.set(0xa09b8f).lerp(new THREE.Color(0x686d65),clamp(wet+.095*Math.sin(land*2+z*.48),0,1))
        .lerp(new THREE.Color(0xc2c9cd),snow).toArray(rgb,rgb.length);
    }
    geom.computeVertexNormals();geom.setAttribute("color",new THREE.Float32BufferAttribute(rgb,3));
    const rockMat=cliffSurface();
    const b=new THREE.Mesh(geom,rockMat);b.receiveShadow=true;g.add(b);
    // The canyon stream is cut into the rendered valley only; authored gate and collision surfaces are unchanged.
    const stream=new THREE.PlaneGeometry(1,1,4,131),sv=stream.getAttribute("position");
    for(let j=0;j<sv.count;j++){
      const z=sv.getY(j)*316+126, w=1.56+.66*Math.sin(z*.08)+.40*Math.cos(z*.19);
      const x=Math.sin(z*.022)*5+Math.sin(z*.057)*2.05+sv.getX(j)*2*w;
      sv.setXYZ(j,x,ridgeHeight(x,z)+.14,z);
      stream.attributes.uv.setXY(j,sv.getX(j)*.23,z*.19);
    }
    stream.computeVertexNormals();
    g.add(new THREE.Mesh(stream,C.suMalzeme(C.suDoku(3,20),{color:0x6d8991,roughness:.39,bumpScale:.061,metalness:.12,side:THREE.DoubleSide})));
    for(let k=0;k<7;k++){
      const l=[], talus=[];
      for(let i=0;i<10;i++){const s=i%2?1:-1,x=s*(17+i%3*6),z=k*43+Math.sin(i*1.93)*19;
        const rs=fragments(),base=ridgeHeight(x,z);
        talus.push(p(rs,[0x857c6d,0x766f65,0x8a8476][i%3],x,base-.23,z,.17,i*.9,.1,2.0+i%3*.75,1.0+i%4*.77,2.4+i%3*1.16));
        for(let j=0;j<4;j++){
          const u=x+s*(j+1)*.64,v=z+j*.82-.9;
          talus.push(p(rs,[0x8c8172,0x726b5d,0x8c8577][(i+j)%3],u,ridgeHeight(u,v)+.08,v,j*.18,i*2.1+j*1.9,-.32,.43+j*.29,.20+j*.083,.62+j*.24));
        }
        if(i%3===0){const temp=[];C.camAgacParca(temp,x*.82,z,.70+(i%4)*.15);for(const q of temp){q.y+=48-z*.156;l.push(q);}}
      }
      if(l.length)scenery(l,g);
      const debris=fitUV(new THREE.Mesh(O.birlestir(talus,true),rockMat),.16);debris.receiveShadow=true;g.add(debris);
    }
    return gates.map(({x,y,z})=>{
      const arch=new THREE.Group(),l=[];
      const r=2.44;
      l.push(p(O.simit(r,.061,PI*2,42),PAPER,0,0,0));
      for(let j=0;j<8;j++)l.push(p(O.simit(r,.101,.27,7),j%2?GATE:0xb87648,0,0,0,0,0,j*PI/4));
      arch.add(ag(l,false,markerMaterial));arch.position.set(x,y,z);g.add(arch);return arch;
    });
  }
  function suit(color){
    const pkg=new THREE.Group(),l=[];
    const wing=(side)=>{
      const b=new THREE.BufferGeometry(), xyz=[];
      const c=[[0,.15,1.04],[side*1.34,.14,.48],[side*1.16,-.02,-.12],[side*.24,-.10,-1.02],[side*.37,.03,.06]];
      for(let i=0;i<3;i++){const a=c[i],d=c[i+1];xyz.push(...a,...d,...c[4],...a,...c[4],...d);}
      b.setAttribute("position",new THREE.Float32BufferAttribute(xyz,3));b.computeVertexNormals();return b;
    };
    const frame=[];
    for(const s of [-1,1]){
      l.push(p(wing(s),s===1?new THREE.Color(color).lerp(new THREE.Color(0x7f5c46),.48).getHex():0x53514b,0,0,0));
      cyl(frame,color,s*.51,.151,.555,s*1.34,.146,.474,.073);
      cyl(frame,GRAPH,s*.14,.144,.62,s*.53,.15,.55,.069);
      cyl(frame,color,s*1.19,.052,-.045,s*.47,.012,-.72,.046);
      cyl(frame,PAPER,s*.99,.018,.14,s*.34,-.06,-.82,.026);
      cyl(frame,GRAPH,s*.12,-.03,.16,s*.25,-.09,-.96,.094);
    }
    kureL(frame,0x303637,0,.12,.34,.24,.17,.48,14);
    kureL(frame,0x474744,0,.19,.91,.146,.138,.197,12);
    kureL(frame,0x88918a,0,.18,1.036,.105,.092,.047,9);
    kutu(frame,0x857663,0,.30,.23,.29,.13,.37);
    pkg.add(ag(l,false,terrain),ag(frame,true,terrain));return pkg;
  }

  const STYLES={
    swing:{id:"aglasalinis",name:"Ağla Salınış",race:"Ağla Salınış Yarışı",length:76, hint:"Eller yukarı: halatı kancaya tak. İndir: ivmeyle sonraki çatıya atıl. Yana eğil: hizalan. Klavye: W/↑ halat, A D/← → yön.", emoji:"↗", fov:68},
    heli:{id:"helikurtarma",name:"Helikopter Kurtarma",race:"Helikopter Kurtarma Yarışı",length:114, hint:"Yumruklarla yana, sağ el daha yüksekken ileri, sol el daha yüksekken geri git. İki eli birlikte kaldırıp indirerek yüksekliği ayarla. Hedefin üstünde sabitken kolları yana açıp vinci tut. Klavye: oklar veya WASD, Q/E ya da U/O yükseklik, Boşluk/Enter vinç.",emoji:"🚁",fov:65},
    wing:{id:"yamac",name:"Yamaç Geçişi",race:"Yamaç Geçişi Yarışı",length:50, hint:"Yana eğilerek halkalara hizalan. Eller yukarı: hava freni, irtifayı koru. Eller aşağı: dalış. Klavye: A D/← → yön, W/↑ fren, S/↓ dalış.",emoji:"◈",fov:71}
  };
  // Real Pointer Events per button, not the single shared canvas pointer: two players
  // can hold independent directions/actions on one touchscreen without stealing input.
  const touchSpecs={
    swing:[["left","◀","Sola"],["hold","Halat","Halatı tut / bırak"],["right","▶","Sağa"]],
    heli:[["up","↑","İleri"],["down","↓","Geri"],["raise","+","Yüksel"],["lower","−","Alçal"],
      ["left","◀","Sola"],["win","Vinç","Vinci tut"],["right","▶","Sağa"]],
    wing:[["left","◀","Sola"],["hold","Fren","Hava freni"],["dive","Dalış","Dalış"],["right","▶","Sağa"]]
  };
  function createTouch(kind,two,players,id){
    const shell=document.createElement("aside");
    shell.id="hava-touch-"+id;
    shell.style.cssText="display:none;position:fixed;inset:auto 0 calc(var(--alt,0px) + max(7px,env(safe-area-inset-bottom))) 0;justify-content:space-around;align-items:flex-end;z-index:9;direction:ltr;pointer-events:none";
    shell.setAttribute("aria-label",T("Dokunmatik kontroller"));
    const accent="rgba(160,126,74,.92)", clear="rgba(26,33,34,.78)";
    for(const s of players){
      const layout=document.createElement("div");
      layout.setAttribute("role","group");
      layout.setAttribute("aria-label",two?("P"+(s.i+1)):T("Dokunmatik kontroller"));
      layout.style.cssText="display:grid;grid-template-columns:repeat("+Math.min(4,touchSpecs[kind].length)+",minmax(44px,auto));gap:4px;pointer-events:none";
      shell.append(layout);
      s.touch=new Map();
      for(const [act,caption,label] of touchSpecs[kind]){
        const b=document.createElement("button");
        b.type="button";
        b.textContent=T(caption);
        b.setAttribute("data-gesture",act);
        b.setAttribute("aria-label",T(label));
        b.style.cssText="min-width:44px;min-height:44px;padding:0 8px;border-radius:9px;background:"+clear+";border:1px solid rgba(224,207,170,.61);color:#fff4df;font:650 13px system-ui;box-shadow:0 3px 8px #0005;touch-action:none;user-select:none;pointer-events:auto";
        if(kind==="heli"&&act==="win")b.style.gridColumn="span 2";
        const active=new Set(), paint=()=>{b.style.background=active.size?accent:clear;};
        b.addEventListener("pointerdown",e=>{
          e.preventDefault();
          if(O.kameraKontrol())return;
          active.add(e.pointerId);s.touch.set(e.pointerId,act);b.setPointerCapture?.(e.pointerId);paint();
        });
        const end=e=>{active.delete(e.pointerId);if(s.touch.get(e.pointerId)===act)s.touch.delete(e.pointerId);paint();};
        for(const event of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(event,end);
        b.addEventListener("contextmenu",e=>e.preventDefault());
        b.__touchReset=()=>{active.clear();paint();};
        layout.append(b);
      }
    }
    document.body.append(shell);
    function toggle(visible){
      const show=visible?"flex":"none";
      if(shell.style.display===show)return;
      shell.style.display=show;
      if(!visible){
        players.forEach(s=>s.touch.clear());
        shell.querySelectorAll("button").forEach(b=>b.__touchReset?.());
      }
    }
    return toggle;
  }
  function make(kind,two){
    const cfg=STYLES[kind], n=two?2:1;
    let g, players=[], views=[], time=0, doneAt=-1, ended=false, touchUI=null;
    const id=cfg.id+(two?"2":"");
    const coarse=typeof navigator!=="undefined"&&(navigator.maxTouchPoints>0||globalThis.matchMedia?.("(pointer: coarse)").matches);
    const mobile=()=>coarse&&!O.kameraKontrol();
    const noTouch=new Set();
    const sign=i=>two?(i===0?1:-1):0;
    const lane=i=>sign(i)*(kind==="heli"?66:kind==="wing"?124:55);
    const initial=(s)=>{const i=s.i;
      Object.assign(s,{x:kind==="swing"?roofX(0):0,z:kind==="heli"?-4:0,y:kind==="swing"?roofHeights[0]+.31:kind==="heli"?5:59,
        vx:0,vy:0,vz:kind==="heli"?0:kind==="wing"?12:7,score:0,done:false,checkpoint:0,lastAnchor:-1,snap:null,
        winch:0,condition:"",target:0,airoff:0,lean:0,hand:.48,shift:0,open:false,cam:0,holdPrev:false,grace:0,bank:0});
      s.cable.mesh.visible=false;
      s.markerMesh.visible=false;
      s.anchors?.forEach(o=>o.visible=true);
      s.targets?.forEach(o=>{o.g.visible=o.hoist.visible=o.ring.visible=true;o.hoist.position.set(0,0,0);});
    };
    function avatar(i){
      const g=new THREE.Group(),l=[], arms=[],legs=[];
      const work=two?O.boya(i):0x785d45, coat=0x4a4a42, pants=0x32383a, harness=0x272d2c;
      const body=O.govde([{z:0,w:.223,h:.118,y:0},{z:.19,w:.233,h:.133,y:0},{z:.37,w:.174,h:.101,y:0},{z:.55,w:.142,h:.104,y:0}],{n:2.4,seg:19});
      body.rotateX(-PI/2); // broad shoulders, taper toward the hip
      l.push(p(body,coat,0,1.50,0,0,0,PI));
      kureL(l,0x77786c,0,1.63,.015,.151,.172,.151,16);
      kureL(l,0x566267,0,1.627,.119,.107,.057,.059,12);
      kutu(l,harness,0,1.22,-.127,.260,.32,.105);
      kutu(l,work,0,1.17,-.191,.156,.096,.019);
      for(const side of [-1,1]){
        cyl(l,harness,side*.168,1.42,-.102,side*.126,.99,-.119,.024);
        const arm=new THREE.Group(),limb=[];
        cyl(limb,coat,0,0,0,side*.08,-.25,0,.074);
        cyl(limb,coat,side*.08,-.25,0,side*.066,-.45,.085,.060);
        kureL(limb,0x292d2b,side*.066,-.46,.098,.051,.071,.067,9);
        arm.add(ag(limb,false,terrain));arm.position.set(side*.219,1.41,0);arms.push(arm);g.add(arm);
        const leg=new THREE.Group(),shoe=[];
        cyl(shoe,pants,0,0,0,side*.041,-.34,.015,.106);
        cyl(shoe,pants,side*.041,-.34,.015,side*.062,-.72,-.01,.086);
        kutu(shoe,0x303332,side*.062,-.755,.045,.164,.135,.251);
        leg.add(ag(shoe,false,terrain));leg.position.set(side*.115,.845,0);legs.push(leg);g.add(leg);
      }
      kutu(l,work,0,.998,.0,.409,.057,.244);
      g.add(ag(l,false,terrain));return {g,arms,legs};
    }
    function key(s){
      const t=O.tus, k=(...names)=>names.some(x=>t[x]), a=s.i===0;
      const left=two?(a?k("a"):k("ArrowLeft")):k("a","ArrowLeft"), right=two?(a?k("d"):k("ArrowRight")):k("d","ArrowRight");
      const up=two?(a?k("w"):k("ArrowUp")):k("w","ArrowUp"), down=two?(a?k("s"):k("ArrowDown")):k("s","ArrowDown");
      if(O.kameraKontrol()){
        const active=s.cam>0;
        return {x:active?-s.lean:0,hold:active&&s.hand>.65, dive:active&&s.hand<.22, fore:active?clamp(s.shift,-1,1):0, lift:active?clamp((s.hand-.50)*2.4,-1,1):0,win:active&&s.open};
      }
      const touch=s.touch?.size?new Set(s.touch.values()):noTouch, L=left||touch.has("left"), R=right||touch.has("right");
      const upMv=up||touch.has("up"), downMv=down||touch.has("down");
      const keyLift=two&&!a?(k("o","PageUp")?1:0)-(k("u","PageDown")?1:0):(k("e")?1:0)-(k("q")?1:0);
      return {x:(L?1:0)-(R?1:0),hold:up||touch.has("hold"),dive:down||touch.has("dive"),
        fore:(upMv?1:0)-(downMv?1:0),lift:clamp(keyLift+(touch.has("raise")?1:0)-(touch.has("lower")?1:0),-1,1),
        win:touch.has("win")||(two&&!a?k("Enter"):k(" ","Enter","Space"))};
    }
    function swing(s,in_,dt){

      const anchor=(i)=>({i,x:roofX(i),y:roofHeights[i]+12.75,z:roofZ(i)+4.4});
      if(!in_.hold){s.snap=null;s.holdPrev=false;}
      if(in_.hold&&(!s.holdPrev||(!s.snap&&s.grace>0))){
        for(let i=Math.max(0,s.lastAnchor+1);i<roofHeights.length;i++){
          const a=anchor(i),d=Math.hypot(s.x-a.x,s.y+1-a.y,s.z-a.z);
          if(a.z>=s.z-.5&&a.z<s.z+26&&d<29){
            s.snap={...a,len:clamp(d*.74,6.6,16.8)};s.lastAnchor=i;s.vy=Math.max(s.vy,1.7);s.holdPrev=true;s.grace=0;O.cal("halka",.33,.81);break;
          }
        }
      }
      const fly=!!s.snap;
      s.vx=damp(s.vx,in_.x*(fly?8.7:7.0),fly?2:4,dt);
      s.vy-=15.8*dt;s.vz=fly?Math.min(22,s.vz+2.5*dt):Math.max(5.7,s.vz*Math.exp(-.17*dt));
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
      if(fly){
        const a=s.snap,dx=s.x-a.x,dy=s.y+1-a.y,dz=s.z-a.z, len=Math.hypot(dx,dy,dz);
        if(len>a.len){
          const r=a.len/len; s.x=a.x+dx*r;s.y=a.y+dy*r-1;s.z=a.z+dz*r;
          const v=(s.vx*dx+s.vy*dy+s.vz*dz)/len;
          if(v>0){s.vx-=dx*v/len;s.vy-=dy*v/len;s.vz-=dz*v/len;}
        }
        if(s.z>a.z+7.8){s.snap=null;s.vz=Math.max(s.vz,12);s.vy=Math.max(s.vy,2.1);}
      }
      const on=roofHeights.findIndex((_,j)=>Math.abs(s.z-roofZ(j))<6.2&&Math.abs(s.x-roofX(j))<6.2);
      if(on>=0&&s.y<roofHeights[on]+.29&&s.y>roofHeights[on]-.85){
        s.y=roofHeights[on]+.29;if(s.vy<0)s.vy=0;
        if(on>s.checkpoint){s.checkpoint=on;s.score=Math.max(s.score,on*20);s.grace=2;}
      }
      if(s.y<Math.max(3,roofHeights[s.checkpoint]-6.2)||Math.abs(s.x)>21){
        s.score=Math.max(0,s.score-5);s.x=roofX(s.checkpoint);s.y=roofHeights[s.checkpoint]+.31;s.z=roofZ(s.checkpoint)-2;
        s.snap=null;s.lastAnchor=s.checkpoint-1;s.vz=7;s.vy=0;s.grace=2;s.holdPrev=false;O.cal("kusCarp",.27,.73);
      }
      s.bank=damp(s.bank,in_.x*.18,5,dt);s.condition=fly?T("Halat takılı"):T("Çatı")+" "+(s.checkpoint+1)+"/"+roofHeights.length;
      if(s.checkpoint===roofHeights.length-1){s.done=true;s.score+=100;O.cal("kazan",.58);}
    }
    function heli(s,in_,dt){
      const target=s.targets[s.target];
      if(!target){s.done=true;return;}
      const dx=s.x-target.x,dz=s.z-target.z,alt=s.y-target.y;
      const eligible=Math.hypot(dx,dz)<2.25&&alt>=2.4&&alt<=7.2&&Math.hypot(s.vx,s.vz)<1.7;
      const factor=in_.win?.31:1;
      s.vx=damp(s.vx,in_.x*8.8*factor,3.6,dt);s.vz=damp(s.vz,in_.fore*10.0*factor,3.1,dt);
      s.vy=damp(s.vy,in_.lift*5.8*factor,4.4,dt);
      s.x=clamp(s.x+s.vx*dt,-27,27);s.z=clamp(s.z+s.vz*dt,-13,126);
      const floor=Math.max(2.7,...s.targets.map(q=>Math.hypot(s.x-q.x,s.z-q.z)<3.2?q.y+1.8:0));
      s.y=clamp(s.y+s.vy*dt,floor,27);
      s.bank=damp(s.bank,-s.vx*.045,6,dt);
      if(eligible&&in_.win)s.winch=Math.min(1.75,s.winch+dt);
      else s.winch=Math.max(0,s.winch-dt*1.5);
      if(s.winch>=1.75){
        target.g.visible=target.hoist.visible=target.ring.visible=false;s.target++;s.score+=75;s.winch=0;O.cal("ayKristal",.67,.94+s.target*.025);
        if(s.target===s.targets.length)s.done=true;
      }
      s.condition=s.winch?Math.floor(s.winch/1.75*100)+"%":eligible?T("Vinç hazır"):Math.round(Math.hypot(dx,dz))+" m · "+Math.max(0,Math.round(alt))+" m ↕";
    }
    function wing(s,in_,dt){
      s.vz=damp(s.vz,in_.hold?8.8:in_.dive?22:14.9,2.8,dt);
      s.vx=damp(s.vx,in_.x*(in_.hold?8.2:10.5),3.3,dt);
      s.x=clamp(s.x+s.vx*dt,-18,18);s.z+=s.vz*dt;
      s.airoff=clamp(s.airoff+dt*(in_.hold?1.42:in_.dive?-3.1:-.14),-5.3,5.4);
      const prevY=s.y;
      s.y=damp(s.y,59-.156*s.z+s.airoff,3.8,dt);
      s.vy=damp(s.vy,(s.y-prevY)/Math.max(dt,1/240),5,dt);
      s.bank=damp(s.bank,in_.x*.37,4.5,dt);
      while(s.target<gates.length&&s.z>=gates[s.target].z){
        const q=gates[s.target],hit=Math.hypot(s.x-q.x,s.y-q.y)<2.95;
        if(hit){s.score+=45;O.cal("halka",.58,.86+s.target*.018);}
        if(s.anchors[s.target])s.anchors[s.target].visible=false;
        s.target++;
      }
      const center=Math.sin(s.z*.022)*5;
      if(s.y<ridgeHeight(s.x,s.z)+1.1&&s.grace<=0){
        s.grace=1.65;s.score=Math.max(0,s.score-9);s.airoff=1;s.x=mix(s.x,center,.45);s.y=Math.max(s.y,ridgeHeight(s.x,s.z)+1.35);s.vz*=.55;O.cal("kusCarp",.55,.74);
      }
      s.condition=(in_.hold?T("Fren"):"")+" "+Math.round(s.vz*3.6)+" km/sa";
      if(s.z>gates.at(-1).z+9){s.done=true;s.score+=Math.max(0,Math.round(time));}
    }
    function frame(dt){
      for(const s of players){
        const x=s.x+s.lane, y=s.y, z=s.z;
        s.visual.position.set(x,y,z);
        s.markerMesh.visible=false;s.cable.mesh.visible=false;
        if(kind==="swing"){
          s.visual.rotation.set(s.snap?clamp(-s.vy*.043,-.47,.50):-.13,0,s.bank);
          s.model.arms.forEach((arm,i)=>{const side=i?1:-1;arm.rotation.x=s.snap?-2.65:Math.sin(s.z*1.4+i*PI)*.74;arm.rotation.z=side*(s.snap?.19:.08);});
          s.model.legs.forEach((leg,i)=>{leg.rotation.x=s.snap?-.32+i*.23:Math.sin(s.z*1.4+i*PI+PI)*.59;});
          if(s.snap){const a=s.snap;s.cable.set(x,y+1.27,z,a.x+s.lane,a.y,a.z,.16);}
          const j=Math.min(roofHeights.length-1,Math.max(s.checkpoint,s.lastAnchor+1));
          s.markerMesh.position.set(roofX(j)+s.lane,roofHeights[j]+13.03,roofZ(j)+4.4);s.markerMesh.visible=true;
        } else if(kind==="heli"){
          s.visual.rotation.set(s.vz*.035,clamp(s.vx*.073,-.7,.7),s.bank);
          s.model.rotor.rotation.y+=dt*35;s.model.tail.rotation.x+=dt*42;
          const q=s.targets[s.target];
          if(q){
            const h=Math.max(.1,s.y-q.y-.54);
            const extension=s.winch<.71?clamp(s.winch/.71,0,1):1-clamp((s.winch-.71)/1.04,0,1)*.87;
            const raised=Math.max(0,h-1.08)*clamp((s.winch-.71)/1.04,0,1), rise=raised/Math.max(1,h);
            q.hoist.position.set((s.x-q.x)*rise,raised,(s.z-q.z)*rise);
            if(s.winch>0)s.cable.set(x,y-.44,z,mix(x,q.x+s.lane,extension),y-.44-h*extension,z+(q.z-z)*extension,.04);
            s.markerMesh.position.set(q.x+s.lane,q.y+.05,q.z);s.markerMesh.visible=true;
            s.markerMesh.rotation.x=-PI/2;s.markerMesh.scale.setScalar(1+Math.sin(O.zaman()*2)*.044);
          }
        } else s.visual.rotation.set(clamp(-s.vy*.049,-.23,.24),Math.atan2(s.vx,Math.max(1,s.vz))*.89,s.bank);
        const camera=views[s.i], dx=kind==="heli"?0:s.vx*.23;
        camera.poz.set(x-dx,y+(kind==="heli"?6.7:kind==="wing"?3.2:3.5),z-(kind==="heli"?12:kind==="wing"?10.2:8.8));
        camera.bak.set(x+dx,y+(kind==="heli"?-3:kind==="wing"?-.9:1.4),z+(kind==="heli"?12:kind==="wing"?15:11));
      }
      O.hPoz.copy(views[0].poz);O.hBak.copy(views[0].bak);
      if(two){
        O.ikiTakip({x:players[0].x+players[0].lane,z:players[0].z},{x:players[1].x+players[1].lane,z:players[1].z},{hep:true,bol:true,kameralar:views,y:6,geri:10,ileri:10});
      }
    }
    function redraw(){
      const read=s=>kind==="swing"?s.checkpoint+"/"+(roofHeights.length-1)+"  "+s.condition:kind==="heli"?s.target+"/"+crates.length+"  "+s.condition:s.score+"  "+s.condition;
      if(two){O.solYaz(O.oyuncuAdlari[0]+"  "+read(players[0]));O.sagYaz(O.oyuncuAdlari[1]+"  "+read(players[1]));}
      hud("⏱ "+Math.ceil(Math.max(0,time))+(two?"":"  "+cfg.emoji+" "+read(players[0])));
    }
    return {
      id,esi:two?cfg.id:undefined,ad:two?cfg.race:cfg.name,ikiKisi:two,elSerbest:true,elGerek:true,ipucu:cfg.hint,
      ogretici:kind==="swing"?[{tr:"Elleri yukarı kaldır: halata tutun",a:PZ.yukari,b:PZ.yukari,efekt:"↗",sonuc:"İndirince ivmeyle ileri uçarsın"}]:kind==="wing"?[{tr:"Vücudunu yana yatır: uçuşu yönlendir",a:PZ.direL,b:PZ.direR,efekt:"◈",sonuc:"Eller yukarı hava frenini açar"}]:[{tr:"Kolları yana aç: vinci indir",a:O.PZ.yana,b:O.PZ.yana,efekt:"🚁",sonuc:"İşaretin tam üstünde bir süre sabit dur"}],
      kur(){
        g=grupYap();players=[];views=[];
        for(let i=0;i<n;i++){
          const laneX=lane(i),world=new THREE.Group();
          world.position.x=laneX;g.add(world);
          const model=kind==="swing"?avatar(i):kind==="heli"?helicopter(O.boya(i)):{g:suit(two?O.boya(i):RED)};
          const target=kind==="heli"?helipadWorld(world):null,anchors=kind==="wing"?cliffWorld(world):null;
          if(kind==="swing")city(world);
          const markerMesh=new THREE.Mesh(new THREE.TorusGeometry(kind==="heli"?2.05:.75,.055,8,36),new THREE.MeshBasicMaterial({color:GATE}));
          g.add(model.g,markerMesh);
          players.push({i,lane:laneX,visual:model.g,model,targets:target,anchors,markerMesh,cable:cable(g)});
          views.push(K.kamYeni());
        }
      },
      ac(){
        O.zeminGoster(false);g.visible=true;hudSifirla();O.fov(cfg.fov);
        players.forEach(initial);
        const ch=two?O.oyuncular():[O.karakter()];
        ch.forEach(q=>{q.kok.visible=false;});
        touchUI?.(false);
        time=cfg.length*(O.Z().kolay?1.13:O.Z().zor?.88:1);doneAt=-1;ended=false;frame(0);redraw();
      },
      kapat(){g.visible=false;touchUI?.(false);O.zeminGoster(true);O.sesDongu("ruzgar",0);O.sesDongu("uzayMotor",0);},
      bekle(dt){frame(dt);},
      guncelle(dt){
        if(doneAt>=0){
          touchUI?.(false);doneAt+=dt;frame(dt);
          if(doneAt>1.25&&!ended){
            ended=true;O.sesDongu("ruzgar",0);O.sesDongu("uzayMotor",0);
            const [a,b]=players;
            if(two)O.bitir(1,{baslik:a.score===b.score?T("Berabere"):"🏆 "+O.oyuncuAdlari[a.score>b.score?0:1]+" "+T("kazandı!"),satir:a.score+" • "+b.score});
            else O.bitir(a.score,{baslik:a.done?T("Tamamlandı!"):T("Süre doldu!"),satir:cfg.emoji+" "+a.score});
          }
          return 0;
        }
        const showTouch=mobile();
        if(showTouch&&!touchUI)touchUI=createTouch(kind,two,players,id);
        touchUI?.(showTouch);
        time-=dt;
        for(const s of players){
          if(s.done)continue;
          s.cam-=dt;s.grace=Math.max(0,s.grace-dt);
          const input=key(s);
          if(kind==="swing")swing(s,input,dt);
          else if(kind==="heli")heli(s,input,dt);else wing(s,input,dt);
        }
        O.sesDongu(kind==="heli"?"uzayMotor":"ruzgar",kind==="heli"?.13:.10,kind==="heli"?.73:.99);
        if(time<=0||players.every(s=>s.done)){O.cal(time<=0?"sureBitti":"kazan",.6);doneAt=0;}
        frame(dt);redraw();return 0;
      },
      tus(){},dokun(){},
      poz(P,dt){
        const H=two?O.ikiP():[P];
        players.forEach((s,i)=>{
          if(!H[i]?.var)return;const q=H[i];
          s.cam=.45;
          s.lean=clamp((kind==="heli"?(O.direksiyon(q)??O.yatis(q)):O.yatis(q))||0,-1,1);
          const l=O.elYuk(q,q.sol),r=O.elYuk(q,q.sag);
          if(l==null||r==null)return;
          s.hand=damp(s.hand,(l+r)*.5,9,dt||.033);
          const o=q.oran||1.78,spread=q.sol?.g>.4&&q.sag?.g>.4?Math.abs(q.sol.x-q.sag.x)*o/Math.max(.10,q.tgovde||.21):0;
          s.open=spread>2.24&&s.hand>.16&&s.hand<.67;
          // When flying a helicopter, unequal hand heights give forward/back without disturbing collective height.
          s.shift=damp(s.shift,clamp((r-l)*3.2,-1,1),7,dt||.033);
        });
      },
      onizle(){this.ac();players.forEach(s=>{if(kind==="swing"){s.z=7;s.y=roofHeights[0]+3.4;s.snap={x:roofX(0),y:roofHeights[0]+12.75,z:4.4};}else if(kind==="heli"){s.x=crates[0][0];s.z=crates[0][2]-2;s.y=5;s.winch=.62;}else{s.z=12;s.x=2;s.y=56;s.bank=.21;}});frame(.019);redraw();}
    };
  }
  return ["swing","heli","wing"].flatMap(k=>[make(k,false),make(k,true)]);
}
