// Çatıdan çatıya halatla salınış (Ağla Salınış) ve yamaç paraşütüyle vadi uçuşu (Yamaç Geçişi). Burada yalnız kurallar, girdi ve kamera vardır;
// dünyalar ayrı modüllerdedir: salin.js (kent çatıları) ve yamac.js (dağ vadisi).
import ortakKur from "./yeniOrtak.js";

export default function havaOperasyonlari(O) {
  const K=ortakKur(O);
  const {THREE,PI}=O, {grupYap,hud,hudSifirla,PZ}=K;
  const clamp=O.sinirla, mix=THREE.MathUtils.lerp, damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
  const T=O.t;
  const roofHeights=[14,15,14.3,17.6,17.2,15.4,18.4,17.2,19,16.4,18.2,17.7];
  const roofX=i=>Math.sin(i*1.04)*4.9;
  const roofZ=i=>i*23;
  const gates=Array.from({length:12},(_,i)=>({x:Math.sin(i*.82+.37)*10.6,y:55-i*3.42+Math.sin(i*1.19)*2,z:26+i*22}));
  // Vadinin çarpışma yüzeyi; görünen arazi (scripts/varlik/arazi.c) uçuş hattında buna bağlıdır
  function ridgeHeight(x,z){
    const center=Math.sin(z*.022)*5, dx=Math.abs(x-center), valley=58-z*.156-10.1;
    const rock=Math.max(0,dx-12.5), rib=1+Math.sin(z*.073+x*.15)*.30+Math.sin(z*.158-x*.28)*.19;
    return valley+Math.min(39,Math.pow(rock,1.22)*.46*rib)+Math.sin(z*.6+x*.41)*Math.min(1.7,.13+rock*.085)+Math.sin(z*.21+x*.77)*.59;
  }
  const STYLES={
    swing:{id:"aglasalinis",name:"Ağla Salınış",race:"Ağla Salınış Yarışı",length:76, hint:"Eller yukarı: halatı kancaya tak. İndir: ivmeyle sonraki çatıya atıl. Yana eğil: hizalan. Klavye: W/↑ halat, A D/← → yön.", emoji:"↗", fov:68},
    wing:{id:"yamac",name:"Yamaç Geçişi",race:"Yamaç Geçişi Yarışı",length:50, hint:"Yana eğilerek halkalara hizalan. Eller yukarı: hava freni, irtifayı koru. Eller aşağı: dalış. Klavye: A D/← → yön, W/↑ fren, S/↓ dalış.",emoji:"◈",fov:71}
  };
  // Real Pointer Events per button, not the single shared canvas pointer: two players
  // can hold independent directions/actions on one touchscreen without stealing input.
  const touchSpecs={
    swing:[["left","◀","Sola"],["hold","Halat","Halatı tut / bırak"],["right","▶","Sağa"]],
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
    let g, W=null, players=[], views=[], time=0, doneAt=-1, ended=false, touchUI=null; const yk=new THREE.Vector3();
    const id=cfg.id+(two?"2":"");
    const coarse=typeof navigator!=="undefined"&&(navigator.maxTouchPoints>0||globalThis.matchMedia?.("(pointer: coarse)").matches);
    const mobile=()=>coarse&&!O.kameraKontrol();
    const noTouch=new Set();
    const sign=i=>two?(i===0?1:-1):0;
    const lane=i=>sign(i)*(kind==="wing"?124:55);
    const initial=(s)=>{const i=s.i;
      Object.assign(s,{x:kind==="swing"?roofX(0):0,z:0,y:kind==="swing"?roofHeights[0]+.31:59,
        vx:0,vy:0,vz:kind==="wing"?12:7,score:0,done:false,checkpoint:0,lastAnchor:-1,snap:null,
        condition:"",target:0,airoff:0,lean:0,fren:0,hand:.48,shift:0,open:false,cam:0,holdPrev:false,grace:0,bank:0});
      s.haT=0;
      if(kind==="wing")W?.sifirla(i);
    };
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
      s.vx=damp(s.vx,in_.x*(fly?8.7:7.0),fly?4.5:7,dt);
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
      s.bank=damp(s.bank,in_.x*.18,18,dt);s.condition=fly?T("Halat takılı"):T("Çatı")+" "+(s.checkpoint+1)+"/"+roofHeights.length;
      if(s.checkpoint===roofHeights.length-1){s.done=true;s.score+=100;O.cal("kazan",.58);}
    }
    function wing(s,in_,dt){
      s.vz=damp(s.vz,in_.hold?10.5:in_.dive?31:19,5,dt);
      const fx=in_.x*(in_.hold?11:15)-s.vx;s.vx+=fx*O.uyumlu(fx,1.2,dt,9,34);      // v0.46: gövdeyle aynı anda yana kayar, dik dururken titremez
      s.x=clamp(s.x+s.vx*dt,-18,18);s.z+=s.vz*dt;
      s.airoff=clamp(s.airoff+dt*(in_.hold?2.3:in_.dive?-4.4:-.14),-5.3,5.4);
      const prevY=s.y;
      s.y=damp(s.y,59-.156*s.z+s.airoff,9,dt);
      s.vy=damp(s.vy,(s.y-prevY)/Math.max(dt,1/240),5,dt);
      s.bank=damp(s.bank,in_.x*.37,30,dt);
      s.fren=damp(s.fren||0,in_.hold?1:in_.dive?-1:0,24,dt);
      while(s.target<gates.length&&s.z>=gates[s.target].z){
        const q=gates[s.target],hit=Math.hypot(s.x-q.x,s.y-q.y)<2.95;
        if(hit){s.score+=45;O.cal("halka",.58,.86+s.target*.018);}
        W?.gecti(s.i,s.target);
        s.target++;
      }
      const center=Math.sin(s.z*.022)*5;
      if(s.y<ridgeHeight(s.x,s.z)+1.1&&s.grace<=0){
        s.grace=1.65;s.score=Math.max(0,s.score-9);s.airoff=1;s.x=mix(s.x,center,.45);s.y=Math.max(s.y,ridgeHeight(s.x,s.z)+1.35);s.vz*=.55;O.cal("kusCarp",.55,.74);
      }
      s.condition=(in_.hold?T("Fren"):"")+" "+Math.round(s.vz*3.6)+" "+T("km/sa");
      if(s.z>gates.at(-1).z+9){s.done=true;s.score+=Math.max(0,Math.round(time));}
    }
    function frame(dt){
      for(const s of players){
        const x=s.x+s.lane, y=s.y, z=s.z;
        s.visual.position.set(x,y,z);
        if(kind==="swing"){
          s.visual.rotation.set(s.snap?clamp(-s.vy*.043,-.47,.50):-.13,0,s.bank);
          s.haT=s.snap?Math.min(1,s.haT+dt/.13):0;
          W?.hedef?.(s.lane,s.snap?-1:Math.min(roofHeights.length-1,Math.max(s.checkpoint,s.lastAnchor+1)));
        } else s.visual.rotation.set(clamp(-s.vy*.049,-.23,.24),Math.atan2(s.vx,Math.max(1,s.vz))*.89,s.bank);
        const camera=views[s.i];
        if(kind==="wing"){camera.poz.set(x,y+.3,z);camera.bak.set(x+s.vx*.27,y-.9+s.fren*(s.fren<0?1.5:.8),z+12);}      // paraşütteki pilotun gözü: dalışta aşağı, frende yukarı bakar
        else {const goz=y+1.63;camera.poz.set(x,goz,z+.12);camera.bak.set(x+s.vx*.25,goz+(s.snap?1.1:-.3),z+10);}      // salınan oyuncunun gözü
      }
      W?.guncelle(dt,players.map(s=>({x:s.x+s.lane,y:s.y,z:s.z,serit:s.lane})));
      O.hPoz.copy(views[0].poz);O.hBak.copy(views[0].bak);
      if(two){
        O.ikiTakip({x:players[0].x+players[0].lane,z:players[0].z},{x:players[1].x+players[1].lane,z:players[1].z},{hep:true,bol:true,kameralar:views,y:6,geri:10,ileri:10});
      }
    }
    function redraw(){
      const read=s=>kind==="swing"?s.checkpoint+"/"+(roofHeights.length-1)+"  "+s.condition:s.score+"  "+s.condition;
      if(two){O.solYaz(O.oyuncuAdlari[0]+"  "+read(players[0]));O.sagYaz(O.oyuncuAdlari[1]+"  "+read(players[1]));}
      hud("⏱ "+Math.ceil(Math.max(0,time))+(two?"":"  "+cfg.emoji+" "+read(players[0])));
    }
    return {
      id,esi:two?cfg.id:undefined,ad:two?cfg.race:cfg.name,ikiKisi:two,elSerbest:true,elGerek:true,ipucu:cfg.hint,
      fpsPoz:(i,kam)=>{const s=players[i];if(!s)return undefined;if(kind==="wing")return O.ekipman.parasut.poz(s.fren||0,s.bank/.37,O.zaman());
        if(!s.snap||!kam)return {tutus:"salin",kosu:s.vy>-3&&!s.done};
        // Kancanın yeri oyun kamerasından kol katmanının izdüşümüne çevrilir: halat dünyadaki kancaya tam oturur
        kam.worldToLocal(yk.set(s.snap.x+s.lane,s.snap.y-.12,s.snap.z));const o=Math.tan((kam.aspect<1.25?58:50)*PI/360)/Math.tan(kam.fov*PI/360);yk.x*=o;yk.y*=o;
        return O.ekipman.halat.poz(yk,s.haT,O.zaman(),Math.hypot(s.vy,s.vz));},
      ogretici:kind==="swing"?[{tr:"Elleri yukarı kaldır: halata tutun",a:PZ.yukari,b:PZ.yukari,efekt:"↗",sonuc:"İndirince ivmeyle ileri uçarsın"}]:kind==="wing"?[{tr:"Vücudunu yana yatır: uçuşu yönlendir",a:PZ.direL,b:PZ.direR,efekt:"◈",sonuc:"Eller yukarı hava frenini açar"}]:[{tr:"Kolları yana aç: vinci indir",a:O.PZ.yana,b:O.PZ.yana,efekt:"🚁",sonuc:"İşaretin tam üstünde bir süre sabit dur"}],
      kur(){
        g=grupYap();players=[];views=[];
        for(let i=0;i<n;i++){
          const laneX=lane(i);
          const visual=new THREE.Group();      // iki oyun da birinci şahıs: gövde çizilmez, yalnız yeri tutulur
          players.push({i,lane:laneX,visual});
          views.push(K.kamYeni());
        }
        const serit=players.map(s=>s.lane);
        W=kind==="swing"?O.salin.dunya(g,{H:roofHeights,X:roofX,Z:roofZ,serit}):O.yamac.dunya(g,{halka:gates,serit});
      },
      ac(){
        O.zeminGoster(false);g.visible=true;W?.ac?.();hudSifirla();O.fov(cfg.fov);
        players.forEach(initial);
        const ch=two?O.oyuncular():[O.karakter()];
        ch.forEach(q=>{q.kok.visible=false;});
        touchUI?.(false);
        time=cfg.length*(O.Z().kolay?1.13:O.Z().zor?.88:1);doneAt=-1;ended=false;frame(0);redraw();
      },
      kapat(){g.visible=false;touchUI?.(false);O.zeminGoster(true);O.sesDongu("ruzgar",0);},
      bekle(dt){frame(dt);},
      guncelle(dt){
        if(doneAt>=0){
          touchUI?.(false);doneAt+=dt;frame(dt);
          if(doneAt>1.25&&!ended){
            ended=true;O.sesDongu("ruzgar",0);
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
          else wing(s,input,dt);
        }
        O.sesDongu("ruzgar",.10,.99);
        if(time<=0||players.every(s=>s.done)){O.cal(time<=0?"sureBitti":"kazan",.6);doneAt=0;}
        frame(dt);redraw();return 0;
      },
      tus(){},dokun(){},
      pozAra:true,poz(P,dt){
        const H=two?O.ikiP():[P];
        players.forEach((s,i)=>{
          if(!H[i]?.var)return;const q=H[i];
          s.cam=.45;
          s.lean=clamp(O.yatis(q)||0,-1,1);
          const l=O.elYuk(q,q.sol),r=O.elYuk(q,q.sag);
          if(l==null||r==null)return;
          s.hand=damp(s.hand,(l+r)*.5,34,dt||.033);
          const o=q.oran||1.78,spread=q.sol?.g>.4&&q.sag?.g>.4?Math.abs(q.sol.x-q.sag.x)*o/Math.max(.10,q.tgovde||.21):0;
          s.open=spread>2.24&&s.hand>.16&&s.hand<.67;
          s.shift=damp(s.shift,clamp((r-l)*3.2,-1,1),30,dt||.033);
        });
      },
      onizle(){this.ac();players.forEach(s=>{if(kind==="swing"){s.z=7;s.y=roofHeights[0]+3.4;s.snap={x:roofX(0),y:roofHeights[0]+12.75,z:4.4};}else{s.z=12;s.x=2;s.y=56;s.bank=.21;}});frame(.019);redraw();}
    };
  }
  return ["swing","wing"].flatMap(k=>[make(k,false),make(k,true)]);
}
