// @ts-nocheck
import {cadInfo,normalizedPoint} from './cadEngine'
import {today} from './structuraData'
const layers={SHEET:8,STRUCTURE:7,DETAIL:8,GRID:8,DIM:4,HIDDEN:9,REBAR:30,WATER:5,TEXT:7,HATCH:8}
const pair=(...a)=>a.join('\n')+'\n'
class Sheet{
 e=[]
 line(x1,y1,x2,y2,l='STRUCTURE'){this.e.push(pair(0,'LINE',8,l,10,x1,20,800-y1,30,0,11,x2,21,800-y2,31,0))}
 poly(ps,closed=false,l='STRUCTURE'){this.e.push(pair(0,'LWPOLYLINE',8,l,90,ps.length,70,closed?1:0,...ps.flatMap(([x,y])=>[10,x,20,800-y])))}
 rect(x,y,w,h,l='STRUCTURE'){this.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],true,l)}
 circle(x,y,r,l='DETAIL'){this.e.push(pair(0,'CIRCLE',8,l,10,x,20,800-y,30,0,40,r))}
 arc(x,y,r,a,b,l='STRUCTURE'){const start=((360-b)%360+360)%360,end=((360-a)%360+360)%360;this.e.push(pair(0,'ARC',8,l,10,x,20,800-y,30,0,40,r,50,start,51,end))}
 text(x,y,t,size=10,l='TEXT',angle=0){this.e.push(pair(0,'TEXT',8,l,10,x,20,800-y,30,0,40,size,1,String(t).replace(/[\r\n]/g,' '),50,angle))}
 dimH(x1,x2,y,label,fromY=y+21){this.line(x1,fromY,x1,y-7,'DIM');this.line(x2,fromY,x2,y-7,'DIM');this.line(x1,y,x2,y,'DIM');this.line(x1-4,y+4,x1+4,y-4,'DIM');this.line(x2-4,y+4,x2+4,y-4,'DIM');this.text((x1+x2)/2-label.length*2.5,y-5,label,8.5,'DIM')}
 dimV(x,y1,y2,label,fx=x+22){this.line(fx,y1,x-7,y1,'DIM');this.line(fx,y2,x-7,y2,'DIM');this.line(x,y1,x,y2,'DIM');this.line(x-4,y1+4,x+4,y1-4,'DIM');this.line(x-4,y2+4,x+4,y2-4,'DIM');this.text(x-6,(y1+y2)/2+label.length*2.5,label,8.5,'DIM',90)}
 axis(x,y1,y2,name){this.line(x,y1,x,y2,'GRID');this.circle(x,y1-9,9,'GRID');this.text(x-name.length*2.7,y1-7,name,7.5,'GRID')}
 leader(x,y,tx,ty,label){this.line(x,y,tx-7,ty-3,'DETAIL');this.line(tx-7,ty-3,tx+Math.max(28,label.length*4.6),ty-3,'DETAIL');this.text(tx,ty-6,label,8.5,'TEXT');this.circle(x,y,2,'DETAIL')}
 hatchRect(x,y,w,h,spacing=13){for(let t=-h;t<w;t+=spacing){const xa=Math.max(0,t),ya=Math.max(0,-t),xb=Math.min(w,t+h),yb=Math.min(h,w-t);if(xb>=xa&&yb>=ya)this.line(x+xa,y+ya,x+xb,y+yb,'HATCH')}}
 sectionMark(x,y,name){this.circle(x,y,13,'DIM');this.line(x-13,y,x+13,y,'DIM');this.text(x-4,y-3,name,9,'DIM');this.text(x-4,y+10,name,9,'DIM')}
 noteBox(x,y,w,h,lines){this.rect(x,y,w,h,'SHEET');lines.forEach((t,i)=>this.text(x+10,y+16+i*15,t,9,'TEXT'))}
 frame(code,title,project,discipline,revision='A'){
 this.rect(18,18,1164,764,'SHEET');this.rect(29,29,1142,742,'SHEET')
 for(let i=0;i<12;i++){const x=29+i*95.17;this.line(x,18,x,29,'SHEET');this.text(x+37,26,String(i+1),6,'SHEET')}
 for(let i=0;i<6;i++){const y=29+i*123.7;this.line(18,y,29,y,'SHEET');this.text(21,y+63,String.fromCharCode(65+i),6,'SHEET')}
 this.text(48,58,title.toUpperCase(),21,'TEXT');this.text(49,76,'STRUCTURAL INSPECTION   /   '+discipline.toUpperCase(),10,'DIM')
 this.line(29,687,1171,687,'SHEET');this.text(45,707,'GENERAL NOTES',10,'TEXT')
 this.text(45,724,'01  SYNTHETIC CAD REFERENCE FOR INSPECTION WORKFLOW DEMO.',8,'TEXT')
 this.text(45,740,'02  DIMENSIONS AND GEOMETRY ARE ILLUSTRATIVE. DO NOT USE FOR CONSTRUCTION.',8,'TEXT')
 this.text(45,756,'03  DAMAGE OVERLAYS ARE STORED SEPARATELY FROM ORIGINAL CAD ENTITIES.',8,'TEXT')
 this.rect(694,687,477,84,'SHEET');this.line(694,713,1171,713,'SHEET');this.line(694,744,1171,744,'SHEET');this.line(1003,687,1003,771,'SHEET');this.line(1089,713,1089,771,'SHEET')
 this.text(704,701,'STRUCTURA  /  '+project,10,'TEXT');this.text(704,708,'DEMO DRAWING REGISTER',6,'DIM');this.text(704,731,title.slice(0,44).toUpperCase(),12,'TEXT');this.text(704,757,'SOURCE: GENERATED ASCII DXF   /   NTS',8,'TEXT')
 this.text(1012,702,'DRAWING NO.',7,'SHEET');this.text(1012,728,code,12,'TEXT');this.text(1012,738,'REV',7,'SHEET');this.text(1099,738,revision,10,'TEXT');this.text(1012,759,'SHEET 01',8,'TEXT');this.text(1099,759,'NTS',8,'TEXT')
 }
 dxf(){return pair(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,4,0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,Object.keys(layers).length)+Object.entries(layers).map(([name,color])=>pair(0,'LAYER',2,name,70,0,62,color,6,'CONTINUOUS')).join('')+pair(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES')+this.e.join('')+pair(0,'ENDSEC',0,'EOF')}
}
function general(s,variant=0){
 const xs=[140,437,734,1031],deck=240+variant*12
 xs.forEach((x,i)=>s.axis(x,130,607,i===0?'A1':i===3?'A2':'P'+i))
 for(let i=0;i<3;i++){s.dimH(xs[i],xs[i+1],173,['28,000','32,000','28,000'][i],deck);s.text((xs[i]+xs[i+1])/2-32,198,'SPAN '+(i+1),11,'TEXT')}
 s.dimH(xs[0],xs[3],109,'88,000 OVERALL',194)
 s.rect(100,deck,970,20);s.rect(113,deck+26,944,39,'DETAIL');s.line(98,deck-8,1072,deck-8,'DETAIL');s.line(100,deck+5,1070,deck+5,'HIDDEN')
 for(let x=123;x<1065;x+=30){s.line(x,deck+26,x+14,deck+65,'DETAIL')}
 for(const [i,x] of xs.entries()){const y=deck+65;s.rect(x-44,y,88,17);s.rect(x-15,y-14,30,14,'DETAIL');const h=(i===0||i===3?208:256);s.poly([[x-28,y+17],[x+28,y+17],[x+23,y+h],[x-23,y+h]],true);s.rect(x-65,y+h,130,18);s.hatchRect(x-65,y+h,130,18,11);s.line(x-50,y+h+29,x+50,y+h+29,'HIDDEN');for(let j=-1;j<=1;j++)s.line(x+j*27,y+h+18,x+j*25,y+h+46,'HIDDEN');s.text(x-28,y+h+64,(i===0||i===3?'ABUTMENT':'PIER')+' '+(i+1),9)}
 s.line(73,570,1085,570,'GRID');s.poly([[60,530],[110,535],[140,572],[245,582],[370,584],[460,597],[650,591],[770,576],[940,556],[1040,553],[1115,523]],false,'DETAIL')
 s.leader(331,deck+31,284,deck+112,'PSC GIRDER');s.leader(734,deck+75,810,deck+130,'BEARING / CAP');s.leader(1031,deck+110,940,deck+194,'ABUTMENT STEM')
 s.dimV(1120,deck,deck+65,'2,100',1070);s.text(500,647,'ELEVATION - BRIDGE LONGITUDINAL',13)
}
function deckPlan(s,variant=0){
 const x0=118,x1=1081,y0=210,y1=550
 s.rect(x0,y0,x1-x0,y1-y0);s.rect(x0+12,y0+17,x1-x0-24,y1-y0-34,'DETAIL')
 for(let y=y0+42;y<y1;y+=43){s.line(x0+12,y,x1-12,y,'DETAIL');s.text(x0+18,y-5,'G'+Math.round((y-y0)/43),8)}
 for(const [i,x] of [x0,439,760,x1].entries()){
  s.axis(x,161,601,i===0?'A1':i===3?'A2':'P'+i);s.rect(x-7,y0+12,14,y1-y0-24,'HIDDEN')
  for(let y=y0+42;y<y1;y+=43){s.rect(x-15,y-7,30,14,'DETAIL');s.circle(x,y,3,'DETAIL')}
 }
 for(let x=x0+28;x<x1;x+=36){s.rect(x,y0+2,12,11,'DETAIL');s.rect(x,y1-13,12,11,'DETAIL')}
 s.line(x0-23,380,x1+20,380,'GRID');s.text(44,376,'CL',9,'GRID')
 s.dimH(x0,439,141,'28,000',198);s.dimH(439,760,141,'32,000',198);s.dimH(760,x1,141,'28,000',198);s.dimH(x0,x1,103,'88,000',170);s.dimV(1128,y0,y1,'12,400',x1)
 s.sectionMark(595,191,'A');s.sectionMark(595,568,'A');s.leader(788,252,817,183,'TRANSVERSE DIAPHRAGM');s.leader(630,425,656,485,'GIRDER WEB')
 s.text(426,638,'UNDERSIDE PLAN   /   SPAN AND GIRDER INDEX',13)
}
function crossDeck(s,variant=0){
 const x0=154,x1=1046,y=248
 s.poly([[x0,y],[x0+22,y-25],[x1-22,y-25],[x1,y],[x1,y+25],[x0,y+25]],true)
 s.poly([[x0+22,y-25],[x0+22,y-65],[x0+42,y-85],[x0+55,y-25]],false);s.poly([[x1-22,y-25],[x1-22,y-65],[x1-42,y-85],[x1-55,y-25]],false)
 for(let i=0;i<6;i++){const x=220+i*152;s.poly([[x-48,y+25],[x+48,y+25],[x+48,y+49],[x+18,y+64],[x+18,y+181],[x+45,y+197],[x+45,y+219],[x-45,y+219],[x-45,y+197],[x-18,y+181],[x-18,y+64],[x-48,y+49]],true);s.text(x-9,y+244,'G'+(i+1),10);s.line(x,y+35,x,y+215,'GRID');for(let j=-1;j<=1;j++)s.circle(x+j*11,y+205,3,'REBAR')}
 s.line(600,y-100,600,530,'GRID');s.text(606,y-91,'BRIDGE CL',9,'GRID');s.dimH(x0,x1,125,'12,400 OVERALL',y);for(let i=0;i<5;i++)s.dimH(220+i*152,220+(i+1)*152,510,'2,100',y+219);s.dimV(1105,y-25,y+219,'2,100',x1)
 s.leader(374,y+128,430,365,'PSC WEB');s.leader(750,y+10,778,185,'RC DECK SLAB');s.leader(922,y+204,925,467,'PRESTRESS TENDONS')
 s.noteBox(65,552,350,98,['SECTION A-A  /  SUPERSTRUCTURE','6 PSC GIRDERS AT NOMINAL SPACING','REINFORCEMENT SHOWN AS SCHEMATIC','CHECK DECK SOFFIT AND GIRDER WEBS'])
}
function pier(s,variant=0){
 s.text(105,120,'PIER ELEVATION',12);s.text(708,120,'COLUMN SECTION B-B',12)
 s.rect(114,188,450,67);s.hatchRect(114,188,450,67,20);s.rect(257,255,164,291);s.rect(185,546,307,45);s.hatchRect(185,546,307,45,18);s.rect(205,596,267,18,'HIDDEN')
 for(let i=0;i<8;i++)s.line(270+i*19,265,270+i*19,538,'REBAR')
 for(let i=0;i<17;i++)s.line(263,268+i*16,415,268+i*16,'DETAIL')
 for(let i=0;i<4;i++)s.rect(132+i*125,167,42,21,'DETAIL')
 s.axis(339,137,626,'CL');s.dimH(114,564,147,'5,800',188);s.dimV(82,255,546,'6,500',257);s.dimH(257,421,529,'2,000',546)
 s.sectionMark(239,392,'B');s.sectionMark(438,392,'B');s.leader(270,460,500,451,'VERTICAL BARS');s.leader(490,566,515,538,'FOOTING')
 s.circle(855,344,137);s.circle(855,344,120,'REBAR');s.circle(855,344,111,'DETAIL')
 for(let i=0;i<24;i++){const a=i*Math.PI*2/24;s.circle(855+114*Math.cos(a),344+114*Math.sin(a),4,'REBAR')}
 s.line(701,344,1009,344,'GRID');s.line(855,190,855,498,'GRID');s.dimH(718,992,167,'DIA 2,000',344);s.leader(936,257,980,229,'LONG. BAR');s.leader(767,419,685,482,'HOOP TIE')
 s.noteBox(680,539,420,74,['INSPECTION TARGET','COLUMN SURFACE / CAP BEAM / FOOTING','VERIFY ACTUAL REBAR COVER FROM FIELD DATA'])
}
function abutment(s,variant=0){
 s.text(112,119,'ABUTMENT SECTION',12);s.text(650,119,'FRONT ELEVATION',12)
 s.poly([[100,530],[500,530],[500,577],[100,577]],true);s.hatchRect(100,530,400,47)
 s.poly([[247,530],[320,530],[346,267],[492,267],[492,236],[326,236],[326,172],[270,172]],true);s.line(269,530,269,188,'DETAIL');s.line(308,530,331,270,'DETAIL')
 for(let y=282;y<510;y+=25)s.line(254,y,310,y,'REBAR')
 s.rect(337,214,145,17,'DETAIL');s.rect(360,194,95,17,'DETAIL');s.poly([[326,180],[492,180],[520,192],[560,210]],false,'DETAIL')
 for(let i=0;i<9;i++){s.line(110+i*15,490,235+i*2,369+i*13,'HATCH')}
 s.dimH(100,500,615,'5,200',577);s.dimV(65,172,530,'5,100',247);s.leader(326,239,391,158,'BEARING SEAT');s.leader(309,420,402,407,'BREAST WALL')
 s.rect(648,209,440,322);s.rect(648,192,440,17);s.rect(643,531,450,43);for(let x=680;x<1090;x+=73)s.line(x,209,x,530,'HIDDEN');for(let i=0;i<5;i++){s.rect(664+i*87,177,55,15,'DETAIL');s.circle(691+i*87,185,4,'DETAIL')}
 for(let x=666;x<1090;x+=50){s.circle(x,471,5,'WATER');s.text(x-4,487,'D',6,'WATER')}
 s.line(648,386,1088,386,'GRID');s.dimH(648,1088,157,'12,400',192);s.dimV(1125,209,531,'4,600',1088)
 s.noteBox(650,599,438,55,['CHECK WING WALL, DRAIN HOLES, BEARING SEAT','RECORD DAMAGE LOCATION RELATIVE TO CONTROL GRID'])
}
function bearing(s,variant=0){
 s.text(112,119,'BEARING ASSEMBLY SECTION',12);s.text(684,119,'BEARING PLAN',12)
 s.rect(115,185,460,35);s.hatchRect(115,185,460,35,17);s.rect(187,220,315,23,'DETAIL');s.rect(217,243,255,126);s.rect(187,369,315,24,'DETAIL');s.rect(115,393,460,72);s.hatchRect(115,393,460,72,18)
 for(let i=1;i<8;i++)s.rect(225,243+i*15,239,3,'DETAIL')
 for(const x of [204,485]){s.line(x,208,x,436,'REBAR');s.rect(x-11,201,22,8,'DETAIL');s.rect(x-11,436,22,8,'DETAIL')}
 s.axis(345,142,487,'CL');s.dimH(187,502,155,'450',185);s.dimV(541,243,369,'180',472);s.leader(472,312,492,336,'ELASTOMER');s.leader(499,383,512,407,'BASE PLATE')
 s.rect(704,190,323,275);s.rect(731,217,269,221,'DETAIL');s.rect(753,240,225,175,'DETAIL');s.line(865,168,865,491,'GRID');s.line(680,327,1051,327,'GRID')
 for(const [x,y] of [[722,208],[1009,208],[722,447],[1009,447]]){s.circle(x,y,11,'DETAIL');s.circle(x,y,4,'DETAIL')}
 s.dimH(704,1027,151,'450',190);s.dimV(1072,190,465,'380',1027)
 s.noteBox(113,551,912,89,['BEARING INSPECTION','CHECK RUBBER BULGING, SOLE PLATE CORROSION, ANCHOR BOLT CONDITION AND TRANSVERSE DISPLACEMENT.','SCHEMATIC DIMENSIONS ONLY.'])
}
function tunnelSection(s,variant=0){
 const cx=430,cy=390,r=238
 s.arc(cx,cy,r,180,360);s.arc(cx,cy,r-28,180,360);s.arc(cx,cy,r-40,180,360,'DETAIL');s.line(cx-r,cy,cx-r,608);s.line(cx+r,cy,cx+r,608);s.line(cx-r+28,cy,cx-r+28,608);s.line(cx+r-28,cy,cx+r-28,608);s.line(cx-r,608,cx+r,608);s.line(cx-r+28,584,cx+r-28,584)
 s.poly([[cx-r+48,555],[cx-r+83,536],[cx+r-83,536],[cx+r-48,555]],false,'DETAIL')
 for(let i=0;i<=12;i++){const a=(180+i*15)*Math.PI/180;s.line(cx+r*Math.cos(a),cy+r*Math.sin(a),cx+(r-28)*Math.cos(a),cy+(r-28)*Math.sin(a),'DETAIL')}
 for(let i=0;i<12;i++){const a=(185+i*15)*Math.PI/180;s.circle(cx+(r-13)*Math.cos(a),cy+(r-13)*Math.sin(a),3,'REBAR')}
 s.line(cx,112,cx,650,'GRID');s.line(cx-r-30,cy,cx+r+30,cy,'GRID');s.text(cx+8,123,'CL',9,'GRID');s.dimH(cx-r,cx+r,645,'10,800 CLEAR',608);s.dimV(131,cy-r,608,'7,600',cx-r)
 for(const x of [cx-r+40,cx+r-40]){s.rect(x-15,550,30,26,'WATER');s.circle(x,570,9,'WATER')}
 s.leader(cx+120,cy-188,731,182,'RC LINING');s.leader(cx+238,440,754,264,'SIDE WALL');s.leader(cx+193,565,755,474,'SIDE DRAIN')
 s.text(763,338,'SECTION A-A',17);s.noteBox(751,363,350,75,['LINING INSPECTION GRID','CROWN / HAUNCH / SIDEWALL','CHECK LEAKAGE AND EFFLORESCENCE'])
 s.rect(805,549,190,67);s.hatchRect(805,549,190,67,15);s.circle(900,580,23,'WATER');s.text(801,641,'DRAIN DETAIL  /  NTS',10)
}
function tunnelLong(s,variant=0){
 const x0=105,x1=1090,y0=200,y1=568
 s.rect(x0,y0,x1-x0,y1-y0);s.rect(x0,y0+27,x1-x0,y1-y0-54,'DETAIL')
 for(let i=0;i<=8;i++){const x=x0+(x1-x0)*i/8;s.axis(x,147,603,'S'+i);if(i<8)s.dimH(x,x+(x1-x0)/8,157,'12,000',y0);s.line(x,y0,x,y1,'DETAIL');s.rect(x-3,y0+30,6,y1-y0-60,'HIDDEN')}
 s.line(x0,y0+103,x1,y0+103,'GRID');s.line(x0,y0+236,x1,y0+236,'GRID')
 for(let i=0;i<8;i++){const x=x0+(x1-x0)*(i+.5)/8;s.rect(x-25,486,50,35,'DETAIL');s.circle(x,503,7,'WATER');s.text(x-20,541,'DRAIN '+(i+1),7,'TEXT')}
 s.line(x0,y0+305,x1,y0+305,'WATER');s.text(45,336,'CL',9,'GRID');s.text(468,235,'CROWN / LINING BLOCKS',12);s.text(464,414,'SIDE WALL SURFACE',12)
 s.dimH(x0,x1,109,'96,000 INSPECTION LENGTH',y0);s.dimV(1130,y0,y1,'TUNNEL ENVELOPE',x1)
 s.leader(720,302,758,275,'CONSTRUCTION JOINT');s.leader(900,503,935,471,'DRAIN OUTLET')
 s.noteBox(105,614,550,55,['DEVELOPED LONGITUDINAL SURFACE  /  CHAINAGE REFERENCE','INDEX DAMAGE BY LINING BLOCK AND CHAINAGE'])
}
function liningMap(s,variant=0){
 const x0=145,x1=1090,y0=141,y1=608,w=(x1-x0)/10,h=(y1-y0)/6
 s.rect(x0,y0,x1-x0,y1-y0)
 const rows=['LEFT WALL','LEFT HAUNCH','CROWN L','CROWN R','RIGHT HAUNCH','RIGHT WALL']
 for(let i=0;i<=6;i++){const y=y0+i*h;s.line(x0,y,x1,y,'DETAIL');if(i<6)s.text(45,y+h/2,rows[i],9,'TEXT')}
 for(let j=0;j<=10;j++){const x=x0+j*w;s.line(x,y0,x,y1,'GRID');s.text(x-12,y0-12,'K'+String(j).padStart(2,'0'),9,'DIM');if(j<10){s.dimH(x,x+w,111,'5,000',y0);for(let i=0;i<6;i++)s.text(x+7,y0+i*h+14,'L'+(i+1)+'-'+String(j+1).padStart(2,'0'),7,'GRID')}}
 for(let j=0;j<5;j++){const x=x0+w*(2*j+1);s.line(x,y0,x,y1,'HIDDEN')}
 for(let x=x0+40;x<x1;x+=110){s.circle(x,y0+h*.7,5,'WATER');s.circle(x,y1-h*.3,5,'WATER')}
 s.text(450,648,'UNWRAPPED LINING INSPECTION MAP',13,'TEXT');s.dimV(1128,y0,y1,'DEVELOPED WIDTH',x1)
}
function joint(s,variant=0){
 s.text(115,119,'LINING JOINT - SECTION',12);s.text(700,119,'JOINT DETAIL - PLAN',12)
 s.rect(115,188,180,350);s.rect(318,188,238,350);s.hatchRect(115,188,180,350,22);s.hatchRect(318,188,238,350,22)
 s.poly([[295,195],[303,224],[303,497],[295,531]],false,'DETAIL');s.poly([[318,195],[310,224],[310,497],[318,531]],false,'DETAIL')
 s.rect(299,253,15,220,'WATER');s.rect(289,285,35,10,'WATER');s.rect(289,438,35,10,'WATER')
 for(let y=213;y<530;y+=32){s.circle(278,y,3,'REBAR');s.circle(333,y,3,'REBAR')}
 s.dimH(295,318,153,'25',188);s.dimV(75,188,538,'LINING DEPTH',115);s.leader(306,335,360,318,'WATERSTOP');s.leader(318,202,370,175,'SEALANT')
 s.rect(671,187,430,350);s.line(871,187,871,537,'DETAIL');s.line(893,187,893,537,'DETAIL');s.rect(871,187,22,350,'WATER')
 for(let y=215;y<535;y+=48){s.line(671,y,871,y,'DETAIL');s.line(893,y,1101,y,'DETAIL');s.circle(882,y,5,'WATER')}
 s.dimH(871,893,154,'25',187);s.noteBox(672,580,429,62,['RECORD JOINT OPENING AND LEAKAGE LOCATION','NO AUTOMATIC DIMENSION APPROVAL'])
}
function drain(s,variant=0){
 s.text(118,119,'DRAINAGE CHANNEL SECTION',12);s.text(680,119,'DRAINAGE LONGITUDINAL DETAIL',12)
 s.poly([[106,205],[550,205],[550,532],[106,532]],true);s.hatchRect(106,205,86,327,17);s.hatchRect(463,205,87,327,17);s.hatchRect(192,446,271,86,17)
 s.rect(192,222,271,224,'DETAIL');s.rect(187,205,281,17,'DETAIL')
 for(let x=202;x<455;x+=16)s.line(x,205,x,222,'DETAIL')
 s.circle(328,383,46,'WATER');s.circle(328,383,37,'WATER');s.line(282,383,374,383,'GRID');s.line(328,337,328,429,'GRID');s.line(192,397,463,397,'WATER')
 s.dimH(192,463,165,'600',205);s.dimV(73,222,446,'500',192);s.leader(328,337,369,300,'DRAIN PIPE');s.leader(453,215,477,179,'GRATING')
 s.rect(650,200,455,336);s.line(650,265,1105,265,'DETAIL');s.line(650,470,1105,470,'DETAIL');s.line(650,430,1105,450,'WATER')
 for(let x=670;x<1105;x+=72){s.rect(x,265,30,205,'DETAIL');s.circle(x+15,420,9,'WATER');s.text(x+4,490,'D'+Math.round((x-650)/72+1),8,'TEXT')}
 s.dimH(650,1105,159,'12,000',200);s.leader(923,440,957,399,'DRAIN SLOPE')
 s.noteBox(113,589,992,57,['DRAINAGE INSPECTION: BLOCKAGE / LEAKAGE / GRATING CONDITION','VERIFY FLOW AND DIMENSIONS AT SITE.'])
}
function boxSection(s,variant=0){
 s.text(112,121,'BOX STRUCTURE - TYPICAL SECTION',12)
 s.rect(168,179,829,399);s.rect(198,209,769,339);s.rect(568,209,30,339);s.hatchRect(168,179,829,30,15);s.hatchRect(168,548,829,30,15);s.hatchRect(168,209,30,339,15);s.hatchRect(967,209,30,339,15)
 for(let x=211;x<965;x+=26){s.circle(x,191,3,'REBAR');s.circle(x,562,3,'REBAR')}
 s.line(583,146,583,626,'GRID');s.text(588,156,'CL',9,'GRID')
 s.poly([[198,508],[225,487],[540,487],[568,508]],false,'DETAIL');s.poly([[598,508],[627,487],[935,487],[967,508]],false,'DETAIL')
 s.dimH(168,997,136,'18,000 OVERALL',179);s.dimH(198,568,615,'8,000',548);s.dimH(598,967,615,'8,000',548);s.dimV(1055,179,578,'5,800',997)
 s.leader(386,209,434,264,'TOP SLAB SOFFIT');s.leader(583,355,615,343,'CENTER WALL');s.leader(967,425,877,420,'EXTERIOR WALL')
 s.text(350,407,'CELL 1',20,'GRID');s.text(746,407,'CELL 2',20,'GRID');s.text(440,650,'RC BOX - INSPECTION SECTION',13)
}
function portal(s,variant=0){
 s.text(112,120,'PORTAL FRONT ELEVATION',12);s.poly([[109,566],[159,280],[213,175],[987,175],[1046,280],[1100,566]],false);s.rect(193,205,813,361);s.rect(224,237,751,329);s.rect(577,237,44,329);s.hatchRect(193,205,813,32,15);s.hatchRect(193,237,31,329,15);s.hatchRect(975,237,31,329,15);s.hatchRect(577,237,44,329,15)
 for(let x=238;x<972;x+=45)s.line(x,205,x,237,'DETAIL')
 s.line(583,139,583,630,'GRID');s.dimH(193,1006,147,'18,000',205);s.dimV(1138,205,566,'5,400',1006);s.dimH(224,577,608,'7,900',566);s.dimH(621,975,608,'7,900',566)
 s.poly([[75,573],[159,566],[1046,566],[1127,573]],false,'GRID');s.leader(193,289,85,267,'WING WALL');s.leader(686,224,730,189,'LINTEL');s.leader(621,459,681,440,'CENTER PIER')
 s.text(346,492,'ENTRANCE 1',15,'GRID');s.text(742,492,'ENTRANCE 2',15,'GRID')
}
const sets=[
 {project:'ST-2026-001',label:'HG BRIDGE',sheets:[['B-101','교량 일반도 · 종단 입면','Bridge general arrangement','GENERAL',general],['B-102','상부구조 하부 평면도','Deck underside plan','SUPERSTRUCTURE',deckPlan],['B-103','교량 횡단면도','Superstructure cross section','SUPERSTRUCTURE',crossDeck],['B-201','교각 P1 입면 및 상세','Pier elevation and column section','SUBSTRUCTURE',pier],['B-202','교대 A1 상세','Abutment section and elevation','SUBSTRUCTURE',abutment],['B-301','교량 받침 상세','Bearing assembly detail','DETAILS',bearing]]},
 {project:'ST-2026-002',label:'NS TUNNEL',sheets:[['T-101','터널 라이닝 표준 단면도','Typical tunnel lining section','GENERAL',tunnelSection],['T-102','터널 종단 전개도','Longitudinal lining elevation','LINING',tunnelLong],['T-103','터널 라이닝 전개망도','Developed lining inspection map','LINING',liningMap],['T-201','이음부 방수 상세','Lining joint detail','DETAILS',joint],['T-301','측구 및 배수 상세','Drainage channel detail','DRAINAGE',drain]]},
 {project:'ST-2026-003',label:'KG BRIDGE',sheets:[['B-101','금강 교량 종단 입면','Bridge elevation','GENERAL',general],['B-102','슬래브 하부 평면도','Deck soffit plan','SUPERSTRUCTURE',deckPlan],['B-103','상부구조 횡단면','Deck cross section','SUPERSTRUCTURE',crossDeck],['B-201','하부 교각 상세','Pier structural detail','SUBSTRUCTURE',pier]]},
 {project:'ST-2026-004',label:'URBAN UNDERPASS',sheets:[['U-101','지하차도 RC 박스 단면','RC box typical section','GENERAL',boxSection],['U-102','지하차도 종단 전개도','Wall developed elevation','LINING',tunnelLong],['U-201','지하차도 갱구 입면','Portal front elevation','PORTAL',portal],['U-301','집수 및 배수 단면','Drainage detail','DRAINAGE',drain]]}
]
const sampleMarks={
 'ST-2026-001-B-101':[
 {type:'균열',mode:'line',points:[[440,390],[449,404],[440,425],[450,442],[441,455]],part:'P1 교각 몸체',quantity:1.45,unit:'m',length:'1.45',width:'0.25',severity:'주의'},
 {type:'박리',mode:'area',points:[[758,316],[787,340]],part:'P2 교각 상부',quantity:.18,unit:'㎡',length:'',width:'',severity:'보통'},
 {type:'누수',mode:'line',points:[[252,289],[266,305],[276,309]],part:'S1 거더 하단',quantity:.64,unit:'m',length:'.64',width:'',severity:'보통'}
 ],
 'ST-2026-001-B-102':[{type:'균열',mode:'line',points:[[350,328],[365,340],[382,332],[399,346]],part:'S1 G3 슬래브 하부',quantity:2.2,unit:'m',length:'2.2',width:'.3',severity:'주의'}],
 'ST-2026-002-T-101':[{type:'누수',mode:'line',points:[[455,154],[474,167],[481,186]],part:'천장부 라이닝',quantity:1.6,unit:'m',length:'1.6',severity:'주의'},{type:'백태',mode:'area',points:[[213,403],[242,464]],part:'좌측벽 L1',quantity:1.25,unit:'㎡',severity:'보통'}],
 'ST-2026-002-T-103':[{type:'균열',mode:'line',points:[[440,350],[467,368],[453,389],[486,407]],part:'L3-04 천장부',quantity:3.1,unit:'m',length:'3.1',width:'.4',severity:'주의'}],
 'ST-2026-003-B-201':[{type:'박리',mode:'area',points:[[256,411],[299,479]],part:'P1 교각',quantity:.48,unit:'㎡',severity:'주의'}],
 'ST-2026-004-U-101':[{type:'균열',mode:'line',points:[[322,198],[352,205],[374,197],[391,207]],part:'셀 1 상부 슬래브',quantity:2.6,unit:'m',length:'2.6',width:'.25',severity:'보통'}]
}
export function addCadSamples(value){
 if(value.cadSampleVersion===1)return value
 const docs=[],records=[]
 for(const set of sets){
  const project=value.projects.find(p=>p.id===set.project);if(!project)continue
  for(const [sheetNo,title,en,discipline,draw] of set.sheets){
   const sheet=new Sheet();sheet.frame(sheetNo,en,set.label,discipline);draw(sheet,set.project.endsWith('003')?1:0)
   const text=sheet.dxf(),info=cadInfo(text),id='CAD-'+set.project+'-'+sheetNo
   const doc={id,projectId:set.project,title,fileName:set.label.replace(/ /g,'_')+'_'+sheetNo+'_REV-A.dxf',sheetNo,discipline,revision:'A',format:'DXF',source:'data:application/dxf;charset=utf-8,'+encodeURIComponent(text),pages:1,created:today(),demo:true,...info}
   if(!value.drawings.some(x=>x.id===id))docs.push(doc)
   const marks=sampleMarks[set.project+'-'+sheetNo]||[]
   marks.forEach((m,i)=>{const rid=set.project.slice(-3)+sheetNo.replace('-','')+i+'-cadmark';if(!value.damages.some(d=>d.id===rid))records.push({...m,id:rid,drawingId:id,projectId:set.project,page:1,points:m.points.map(([x,y])=>normalizedPoint(info.cad,[x,800-y])),width:m.width||'',length:m.length||'',note:'시연용 가상 외관조사 기록',photo:'',author:project.manager,created:today(),updated:new Date().toISOString()})})
  }
 }
 return {...value,cadSampleVersion:1,drawings:[...docs,...value.drawings],damages:[...value.damages,...records]}
}
