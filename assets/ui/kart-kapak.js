import { fotoKapakKonumlari } from "./kapak-foto-listesi.js";
// Menu-only artwork. The retired thumbnails and 3D game worlds are left intact.
const road = 'M24 156l29-20 41-2 40-29 46-3 40-29 41-2 33-21M25 171l42-20 32-1 43-29 42-2 42-29 41-2 34-20';
const cover = {
 kosu:[0,'M51 137l42-48 13 6 36-39 29 28 18 1 39 46M203 127l13-15 14 6 8-31 30-16 28 8-2 12-21 4-9 20 15 15-20 9-18-11-20 4zM261 84h2'],
 araba:[1,'M59 125l13-23 31-12 30-31h57l41 30 40 7 12 31H59zm59-34h100m-88-27l-8 27m65-28l20 28M91 127a12 12 0 1 0 24 0m112 0a12 12 0 1 0 24 0'],
 motor:[1,'M84 133a21 21 0 1 0-1 0m158 0a21 21 0 1 0-1 0m-159-21 41-26 48 31 22-45h27l21 40m-118-25-10-15h27m33 43h-38m38 2 22-45m-5 3-9-20'],
 dans:[2,'M160 59a12 12 0 1 0 0-.1m0 14-10 29 26 18 11 37m-33-54-32 20-4 35m43-74-37 7-29-15m67 8 29 9 34-23M66 133l8-21m-2 33 10-14m142-20 12 19'],
 kayak:[3,'M49 125l58-52 22 16 41-51 81 91m-132-37l25 15 26-30 34 18m-123 52l136-16m-64 24 94-11'],
 yuzme:[3,'M42 138q20-10 40 0t40 0 40 0 40 0 40 0 40 0M42 154q20-10 40 0t40 0 40 0 40 0 40 0 40 0m-160-32 37-10 30-31-19-22-43 24m72 26a13 13 0 1 0 0-.1'],
 durkalk:[4,'M128 48h66v101h-66zm33 101v20m-13 0h26m-13-99a8 8 0 1 0 0-.1m0 27a8 8 0 1 0 0-.1m0 26a8 8 0 1 0 0-.1M67 131h31m124 0h32'],
 kano:[3,'M56 122h213l-47 30H105zm62-4l53-78m-46 65l-22 10-18 24 18 3 23-22m107 5-41-73'],
 dusman:[4,'M161 46l64 24v35c0 30-28 48-64 61-35-13-64-31-64-61V70zm0 29v56m-28-29h56'],
 kepce:[1,'M70 128h118v23H70zm27-12V76h44l28 25 1 27m-9-39l44-35 45 64m-50-57l39 63 43-5-11 22h-44m-130-24h69'],
 sumo:[4,'M78 107h164v41H78zm0 20h-23m210 0h-23M123 96V63h77v37m-38-37v33M96 142l12-29m25 29 12-29m25 29 12-29m25 29 12-29'],
 cim:[0,'M55 137l14-22 25 0 20 22h92l15-14 21 0 19 14m-165-17 18-20h66l16 21m-21-19l35-28 17 2m-102 25-7-21m-59 64 13 19m180-18 13 17'],
 ay:[3,'M62 133a99 99 0 0 1 196 0M62 133h196m-170-13 15-12 21 5 15-13 28 6 23-16 29 12 17-6m-115-46 4-12m89-4h5m-148 37h10'],
 gokart:[1,'M80 133h155l-13-32-31-17h-51l-26 27-31 6zm96-51 17-28m2 0h-24m-66 80a12 12 0 1 0 24 0m70 0a12 12 0 1 0 24 0'],
 balon:[0,'M161 42c-31 0-57 20-57 47 0 25 25 41 43 60h28c18-19 43-35 43-60 0-27-26-47-57-47Zm0 0c-15 15-23 33-23 47 0 20 9 43 17 60m6-107c15 15 23 33 23 47 0 20-9 43-17 60m-20 0v13h28v-13'],
 denizalti:[3,'M75 103c39-26 116-29 173 0v25c-41 24-124 24-173 0zm53-22V61h35v20m-17-19V48h23m-66 68h1m22 0h1m22 0h1m98 0 19-16m-19 16 19 16M45 113h21'],
 hafiza:[2,'M86 64h48v41H86zm100 0h48v41h-48zM86 119h48v41H86zm100 0h48v41h-48zM145 85h30m-30 55h30m-14-40v25'],
 hokey:[3,'M72 60h176v101H72zm88 0v101m1-67a16 16 0 1 0 0 32 16 16 0 1 0 0-32M72 91h31v39H72m176-39h-31v39h31'],
 ip:[2,'M51 146h218M160 58a11 11 0 1 0 0-.1m0 14v39m-58-29 58 7 58-7m-58 30-19 29m19-29 22 29m-59-58 76-13'],
 ipcambazi:[2,'M42 130h238M160 59a11 11 0 1 0 0-.1m0 14v37m-56-25 56 7 56-7m-56 24-15 20m15-20 27 19'],
 itfaiye:[4,'M88 104h151v38H88zm-24 8 24-8v38H64zm31-11h109m-83-10 85-36 7 11-84 38m-18 39a12 12 0 1 0 24 0m66 0a12 12 0 1 0 24 0'],
 kungfu:[4,'M105 73l56-18 55 18-6 31-18 31-31 22-32-22-18-31zm0 12 56 17 55-17m-71 22-21-8m53 8 21-8'],
 kus:[0,'M66 80c41 1 67 20 95 39 20-22 48-35 93-39-14 24-50 53-92 69-43-19-76-43-96-69zm79 68 17 11 21-13'],
 okcu:[4,'M126 45c41 16 55 64 29 100l-29 16zm0 0 29 100m-74-44h153m-21-14 21 14-21 14'],
 park:[1,'M62 66h93v90H62zm105 0h93v90h-93zM88 131h44m71-7 12-8 16 8m-22-49h-10v36h14m-14-36h20a9 9 0 0 1 0 18h-20'],
 pence:[2,'M160 44v37l-32 15-16 30 22 18m26-63 32 15 16 30-22 18m-26-44v27m-39 37h78'],
 sorf:[3,'M46 132c31-80 122-80 137-41 6 17-13 32-43 25 20 38 74 38 132 12m-177 22c25-13 38-14 68-9m37 1 41-19'],
 taksi:[1,'M64 125l23-36 33-4 18-25h55l25 29 32 3 16 33H64zm72-35h79m-64-37h37M90 127a12 12 0 1 0 24 0m105 0a12 12 0 1 0 24 0'],
 tank:[4,'M68 116h169v33H68zm47-3V89h82l21 22m-28-23 62-28 10 12-65 28m-104 31h119'],
 tekne:[3,'M65 120h195l-37 30H103zm56-4 38-65v65m8-69 55 69h-55m-111 44q20-10 40 0t40 0 40 0 40 0 40 0'],
 tirmanis:[0,'M57 148l86-104 33 39 25-23 64 88zm52-66 36 6 20-12 31 24 13-18m-69 21h30m-33 15h16'],
 tren:[1,'M65 112h183v36H65zm16 0V75h62v37m15 0V83h30v29m11 0V71h18v41m-113 37a9 9 0 1 0 18 0m36 0a9 9 0 1 0 18 0m35 0a9 9 0 1 0 18 0M61 166h197'],
 ucurtma:[0,'M162 44l55 42-55 45-55-45zm0 0v87m-55-45h110m-55 45c-18 7-18 21 1 28'],
 uzay:[3,'M161 43c18 18 27 41 27 60l27 32-31-5-23 27-23-27-31 5 27-32c0-19 9-42 27-60zm0 38a10 10 0 1 0 0-.1m-17 74-8 13m25-8v13m17-18 8 13'],
 yilan:[0,'M91 146c25 15 58 3 70-11 21-24-12-47-40-35-41 17-57-20-15-37 25-10 60-3 77 10 23 18 25 39 47 41l25-10-10-19-34-1m29 20h2'],
 ziplama:[0,'M160 54a10 10 0 1 0 0-.1m0 13-8 33 25 26m-22-28-24 28m24-45-23 1-17-17m44 16 24-9 21 16M79 147q42-15 80 0t82 0'],
 bowling:[2,'M74 126a22 22 0 1 0 0-.1m18-4h1m18 9h1m-12 13h1m89-57c-5-13-4-25 3-29s15-4 19 3c6 10 2 19-3 26 9 17 11 33 9 51h-39c-2-16 1-34 11-51m38 5c-2-12 0-25 8-29 9 2 11 13 7 27 12 12 14 32 10 47h-28'],
 kule:[1,'M105 155h112M120 155v-87h34v87m9 0V44h38v111m-71-72h14m-14 18h14m-14 18h14m30-60h15m-15 18h15m-15 18h15m-15 18h15'],
 kaleci:[3,'M71 135V62h178v73m-178 0h178m-135-50v31m47-31v31m47-31v31m-54 27a11 11 0 1 0 0-.1'],
 davul:[2,'M111 89h103v55H111zm0 55h103m-85-55v55m66-55v55m-97-91 51 28m79-28-51 28m-48 65-17 14m83-14 17 14'],
 boks:[4,'M105 136v-20l-21-18V73l9-13 18 2 10-17 16 2 10 11h20l21 20v25l-21 20v13zm0 0h62v18h-62m16-91v29m25-34v34'],
 duvar:[1,'M95 57h134v91H95zm0 30h134m-134 31h134m-85-61v30m43-30v30m-23 0v31m-21 0v30m42-30v30'],
 kovboy:[4,'M93 122q68 34 136 0l-43-13-7-33h-37l-8 33zM139 112h43m-126 30h210'],
 kirma:[4,'M85 129h150l-23 23H108zm58-75 24 24-20 18-27-22zM147 96l-31 28m59-41 11 13m-8 10 19 7'],
 gazete:[1,'M105 49h101v108H105zm15 25h71m-71 20h71m-71 18h37m-37 17h71'],
 saklambac:[0,'M82 118c20-29 46-42 78-42s58 13 78 42c-20 29-46 42-78 42s-58-13-78-42zm78 0a15 15 0 1 0 0-.1m72-75L87 167']
};
const themes = [
 ['#14262a','#2a4f43','#acd7ba'],['#222a30','#445962','#a8d4da'],['#26282c','#515340','#e0ce9b'],['#162637','#2d5066','#afdced'],['#282628','#553e3b','#e6bea9']
];
const fallback = [1,'M160 46l65 30v58l-65 29-65-29V76zm0 34v52m-25-35h50'];
const alias={savunma:"dusman",buz:"hokey",vurus:"kaleci",tenis:"hokey",surf:"sorf",kamp:"saklambac"};
// The v0.17 jobs and expeditions use the same editorial grid, but each has
// its own establishing shot. Three cheap vector layers keep the cards crisp.
const editorials = {
 sovalye: {
  colors:['#181517','#3e3633','#d69a4c'],
  far:'M0 112h28V68h18v18h14V68h18v44h164V68h18v18h14V68h18v44h28v76H0z',
  solid:'M0 90h64v98H0zM256 90h64v98h-64zM128 118h64v70h-64z',
  light:'M154 26l6-12 6 12v92h-12z',
  line:'M160 18v132m-24-30h48m-66 42l22-56h40l22 56M74 162v-48l18-16 18 16v48m118 0v-48l18-16 18 16v48',
  detail:'M144 134h32m-26 14h20M44 128v26m232-26v26'
 },
 karanliklabirent: {
  colors:['#10151b','#273642','#c4a171'],
  far:'M0 156l115-37h92l113 37V0h-36L207 61h-92L36 0H0z',
  solid:'M0 0h45l81 63v65L0 175zM320 0h-45l-81 63v65l126 47zM136 68h49v57h-49z',
  light:'M154 114h11l98 74H45z',
  line:'M26 25l113 52v50L26 161m268-136-113 52v50l113 34M150 117V84h21v33m-96-54v79m174-79v79m-100 16h21m-43 19h64',
  detail:'M46 45v103m17-94v86m43-64v47m166-78v103m-17-94v86m-43-64v47M77 172l45-17m75 0 45 17'
 },
 terkedilmishastane: {
  colors:['#111a1c','#344944','#c3ceaf'],
  far:'M0 0h320v30l-75 90h-170L0 35zM48 171l65-59h91l67 59z',
  solid:'M50 32v122l61-35V60zM270 32v122l-61-35V60zM134 71h52v63h-52z',
  light:'M104 34h106l-44 15h-12zM147 113h25l49 65H99z',
  line:'M42 31v124l69-37V66zm236 0v124l-69-37V66zM133 134V68h54v66m-15-4V80h-24v50m-66-49 18 6v25l-18 7zm154 0-18 6v25l18 7zM128 39h64m-92 122h120M51 125h67l20 15H66zm16 15v18m59-18v18m-65 0h12m47 0h12',
  detail:'M55 43l16 34-14 15 12 17m170-60 20 24-10 19 11 26m-25 25 14 7-8 10 17 7M68 168h23m143 0h19M157 42l-5 16m14-16 5 16'
 },
 aglasalinis: {
  colors:['#101b2a','#425163','#d6af8c'],
  far:'M0 108h26V71h20v47h11V79h24v40h15V67h16v57h18V83h20v53h43V75h27v55h13V57h23v75h19V82h27v32h18v74H0z',
  solid:'M0 44h56v144H0zM66 122h30v66H66zM226 101h31v87h-31zM268 66h52v122h-52z',
  light:'M162 145l24-68 10 7-18 87z',
  line:'M286 27Q185 38 155 86m0 0 18-10m-18 10-21 24 25 16 14 24m-39-40-15 27-30 5m69-37-24 5m22-9a8 8 0 1 0 0-.1M67 149h22m145-19h17m-217 34H10m291-54h-22',
  detail:'M12 66h32m-32 13h32m-32 13h32m-32 13h32m231-23h34m-34 14h34m-31 48h34m-34 17h34M89 165l25-8m71 5 23-17'
 },
 helikurtarma: {
  colors:['#101e27','#325562','#ced0a8'],
  far:'M0 147l39-48 19 15 38-55 43 59 38-12 30 19 35-54 32 37 21-14 25 37v57H0z',
  solid:'M73 83l42-17h69l23 21 49-14v14l-50 19H107L84 94zM0 161l80-25 95 22 145-19v49H0z',
  light:'M160 102h11l56 65H99z',
  line:'M66 82l53-16h62l24 21 48-16v13l-50 23h-96L77 94zm37-5 16 8h37V69m-17-11V46m-73 0h146m-98 63-10 13h83l12-8m-37 5v32m-9 0h18v11h-18z',
  detail:'M51 58h43m90 0h50M23 144l39-46 13 13m166-36 40 43m-31 20 50-13m-15 30h20M44 168h41'
 },
 yamac: {
  colors:['#142423','#435b57','#e3cba1'],
  far:'M0 156L61 57l42 55 32-28 26 23 37-53 34 49 26-24 62 74v35H0z',
  solid:'M0 94l76 7 27 46 27-16 78 57H0zM320 73l-67 49-39 66h106z',
  light:'M131 101l50-24 69 61-82-1z',
  line:'M156 75l-9-3-37-20-5 9 35 40 4 15-9 21 9 5 14-18 7 21 10-3 1-25 9-13 43-21-3-9-45 10-8-6m-16-3c-4-4-4-13 1-17s13-1 15 5l-1 13m-25 4 4 19 8 20m13-36-4 22-5 13m-18-3 33 4',
  detail:'M98 38l44 16m53 67 26 14m-104-46 14 8m-8 18 13 2m-22-69 20 7M24 139l35-12 13 17m203-20-24 32m-223 9 41-11 24 11'
 },
 limanvinci: {
  colors:['#17262c','#3c5c6a','#d8bc86'],
  far:'M0 110h45V95h24v31h18v-22h38v30h69v-15h20v9h28v-23h30V79h18v34h30v75H0z',
  solid:'M66 49h194v13H66zM70 58h18v99H70zM234 58h18v99h-18zM135 120h55v30h-55zM0 165h320v23H0z',
  light:'M157 75h12l46 84H111z',
  line:'M56 55l31-19h151l23 19zm18 2v100m16-100v100m143-100v100m15-100v100M90 58l18 21m123-21-19 21M152 57v12h21V57m-10 12v41m-14 10 14-12 14 12m-45 0h63v31h-63z',
  detail:'M141 124v22m10-22v22m11-22v22m11-22v22m11-22v22M5 172h27m18 0h34m139 0h32m15 0h42m-219-124 25-11 26 11 25-11 26 11 25-11 23 11'
 },
 ayirmahatti: {
  colors:['#161b1b','#4b5143','#d6c6a4'],
  far:'M0 25h320v100H0zM0 163l131-109h57l132 109v25H0z',
  solid:'M28 167l95-83h78l96 83zM122 43h78v42h-78z',
  light:'M129 72h64l27 55H98z',
  line:'M29 151l94-67h77l91 67v14H29zm5 0h252m-169-71V44h85v36m-68-28h51v17h-51zm8 42-44 52m80-52 44 52m-76-24h31v13h-31zm-31 16h35v11h-35zm58 0h35v11h-35z',
  detail:'M47 151v12m24-12v12m24-12v12m25-12v12m25-12v12m25-12v12m25-12v12m25-12v12m25-12v12m25-12v12M23 114h31m214 0h28'
 },
 cephebakimi: {
  colors:['#1f282b','#535a55','#dcc4a9'],
  far:'M0 151V67h43v47h19V89h26v99H0zM241 188v-65h33V91h21v29h25v68z',
  solid:'M72 0h178v188H72zM111 121h100v28H111z',
  light:'M105 24l116 43-21 91-91-41z',
  line:'M85 0v188m150-188v188M85 31h150M85 70h150M85 110h150M85 154h150m-111-154v110m71-110v110m-71 44v34m71-34v34m-77-142V22m84 24V22m-84 24v73m84-73v73m-94 0h104v27H108zm4 19h96m-87-11v10m78-10v10m-32-12 22-25m-29 21 6 5m14-25 13 10',
  detail:'M133 33l14-17m-9 32 21-22m12 15 13-14m-25 63 21-18m-41 30 9-12m35 8 20-17m-187 68h19m-19 10h19m254-21h19m-19 12h19'
 },
 fenernobeti: {
  colors:['#11202b','#29485a','#ddc193'],
  far:'M0 124l31-17 63 10 32-25 26 16 34-10 33 17 22-20 79 20v73H0z',
  solid:'M0 160l49-19 44 6 39-31h29l21 22 43 9 39 23 56-7v25H0zM142 63h31l10 66h-50z',
  light:'M169 64l133-24-20 75-113-38z',
  line:'M141 128l8-61m17 0 8 61m-39 0h45m-37-62V50h29v16zm-6-16 20-15 21 15h-41zm20 4v10m-17 22h34m-38 24h39m-17 2v10M40 159l47-6m-60 20 78-12m120 2 59-7m-50 23 69-13m-64-50h57l-11 10h-37zm17-2v-8h19l8 8',
  detail:'M236 53l27-7m-45 39 35 8m-150 51 31-14 26 4m-50 12 30-6 26 3m-130-15h21m213 6h20'
 },
 pitservisi: {
  colors:['#1a2127','#4c514c','#e4b889'],
  far:'M0 23h320v136H0zM0 99l74-55h177l69 53v91H0z',
  solid:'M0 0h320v25H0zM5 31h69v125H5zM249 31h66v125h-66zM66 145l22-27 26-6 23-31h53l28 30 31 10 16 24z',
  light:'M82 46h154l-35 61h-86z',
  line:'M66 147l16-24 32-11 22-32h55l27 31 29 9 15 27H66zm57-41 18-21h44l22 21zm-19 8 17 11h83l15-11m-141 24 34-2m103 0 33 2m-114 3h58m-101 7v9h23v-9m103 0v9h23v-9m-118 16a12 12 0 1 0 24 0 12 12 0 1 0-24 0m8 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0M231 163h35m-33 5h35',
  detail:'M34 45v110m-20-96h54m-54 18h54m-54 18h54m-54 18h54m184-54h55m-55 18h55m-55 18h55m-55 18h55M51 170h225m-188-137h139'
 }
};
function editorialKapak(entry, iki) {
  const [dark,light,ink]=entry.colors;
  const path=(d,attrs)=>'<path d="'+d+'" '+attrs+'/>';
  const stroke='fill="none" stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round"';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 188" width="320" height="188"><defs>'
   +'<linearGradient id="scene" x2=".88" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="'+dark+'"/><stop offset=".63" stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient>'
   +'<linearGradient id="beam" x2="1" y2=".85"><stop stop-color="'+ink+'" stop-opacity=".57"/><stop offset="1" stop-color="'+ink+'" stop-opacity="0"/></linearGradient>'
   +'<radialGradient id="fade" cx=".5" cy=".49" r=".7"><stop offset=".38" stop-color="'+dark+'" stop-opacity="0"/><stop offset="1" stop-color="#080d13" stop-opacity=".67"/></radialGradient>'
   +'<pattern id="grid" width="23" height="23" patternUnits="userSpaceOnUse">'+path('M0 23V0h23',stroke+' stroke-opacity=".11"')+'</pattern></defs>'
   +path('M0 0h320v188H0z','fill="url(#scene)"')
   +path(entry.far,'fill="'+ink+'" opacity=".13"')
   +path(entry.solid,'fill="'+dark+'" fill-opacity=".9"')
   +path(entry.light,'fill="url(#beam)"')
   +path(entry.detail,stroke+' stroke-width="1.2" opacity=".34"')
   +path(entry.line,'fill="none" stroke="#10161a" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" opacity=".62" transform="translate(0 1.4)"')
   +path(entry.line,stroke+' stroke-width="2.65" opacity=".92"')
   +path('M0 0h320v188H0z','fill="url(#fade)"')
   +path('M0 0h320v188H0z','fill="url(#grid)"')
   +path('M15 163v10h21m248 0h21v-10M15 25V15h21m248 0h21v10',stroke+' stroke-width=".9" opacity=".47"')
   +(iki?'<circle cx="287" cy="29" r="5" fill="'+ink+'"/><circle cx="301" cy="29" r="5" fill="'+ink+'" opacity=".62"/>':'')+'</svg>';
}
const cache=new Map();
export const fotoKapakKonumu = id => Object.hasOwn(fotoKapakKonumlari,id) ? fotoKapakKonumlari[id] : undefined;
export default function menuKapagi(o, yedek=false) {
  const foto = !yedek && fotoKapakKonumu(o.id);
  if (foto) return new URL("./kapak-foto/"+foto[0]+".webp",import.meta.url).href;
  const id=String(o.id||""); const cacheKey=id+(o.ikiKisi?'#2':'#1');
  if(cache.has(cacheKey))return cache.get(cacheKey);
  const k=id.replace(/2$/,'');
  if (Object.hasOwn(editorials,k)) {
    const out='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(editorialKapak(editorials[k],o.ikiKisi));
    cache.set(cacheKey,out);return out;
  }
  const [theme,line]=cover[k]||cover[alias[k]]||fallback;
  const [dark,light,ink]=themes[theme];
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 188" width="320" height="188"><defs><linearGradient id="a" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="'+dark+'"/><stop offset="1" stop-color="'+light+'"/></linearGradient><pattern id="g" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M0 23V0h23" fill="none" stroke="'+ink+'" stroke-opacity=".12"/></pattern></defs><path fill="url(#a)" d="M0 0h320v188H0z"/><path fill="url(#g)" d="M0 0h320v188H0z"/><path d="M0 163h320m0-125h-64M0 38h64" fill="none" stroke="'+ink+'" opacity=".23"/><path d="'+(theme===1?road:'M28 152l30-26 39 4 11-11m110 13 19-15 21 4 33-24')+'" fill="none" stroke="'+ink+'" opacity=".24" stroke-width="2"/><path d="'+line+'" fill="none" stroke="#0a1419" stroke-opacity=".58" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3)"/><path d="'+line+'" fill="none" stroke="'+ink+'" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'+(o.ikiKisi?'<circle cx="287" cy="29" r="5" fill="'+ink+'"/><circle cx="301" cy="29" r="5" fill="'+ink+'" opacity=".62"/>':'')+'</svg>';
  const out='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg); cache.set(cacheKey,out);return out;
}
