// @ts-nocheck
import {code,groupDamage,num,download,damageType} from './structuraData'
import {preview} from './structuraRender'
const name=(users,id)=>users.find(u=>u.id===id)?.name||id
export async function exportWorkbook(list,users,projects,drawings){
 const {Workbook}=await import('exceljs');const wb=new Workbook();wb.creator='STRUCTURA';wb.created=new Date()
 const summary=wb.addWorksheet('손상물량 집계'),detail=wb.addWorksheet('손상 상세')
 summary.addRow(['프로젝트','손상 유형','단위','건수','합계 물량'])
 for(const p of projects)for(const r of groupDamage(list.filter(d=>d.projectId===p.id)))summary.addRow([p.name,r.type,r.unit,r.count,r.quantity])
 detail.addRow(['손상번호','프로젝트','도면','페이지','손상 유형','부재','물량','단위','길이(m)','폭(mm)','관찰','작성자','작성일','메모','사진','좌표 (정규화)'])
 for(const d of list)detail.addRow([code(d),projects.find(p=>p.id===d.projectId)?.name||d.projectId,drawings.find(x=>x.id===d.drawingId)?.title||d.drawingId,d.page,d.type,d.part,num(d.quantity),d.unit,d.length===''?null:num(d.length),d.width===''?null:num(d.width),d.severity,name(users,d.author),d.created,d.note,d.photo?'있음':'없음',JSON.stringify(d.points)])
 for(const [ws,widths] of [[summary,[33,20,12,12,16]],[detail,[20,33,36,10,16,20,12,10,12,12,13,16,15,38,10,42]]]){
  ws.views=[{state:'frozen',ySplit:1}];ws.autoFilter={from:'A1',to:ws.getRow(1).getCell(widths.length).address};widths.forEach((w,i)=>ws.getColumn(i+1).width=w)
  ws.getRow(1).eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF294B70'}};c.alignment={vertical:'middle'}});ws.getRow(1).height=24
  ws.eachRow((r,i)=>{if(i>1)r.eachCell(c=>{c.alignment={vertical:'middle',wrapText:true};if(i%2===0)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF1F5F9'}}})})
 }
 const buffer=await wb.xlsx.writeBuffer();download('STRUCTURA-손상물량표.xlsx',buffer,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
}
const loadImage=src=>new Promise((ok,fail)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>fail(new Error('이미지 렌더링 실패'));i.src=src})
async function png(src,records=[]){const im=await loadImage(src),s=Math.min(1,1600/Math.max(im.width,im.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(im.width*s));canvas.height=Math.max(1,Math.round(im.height*s));const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.fillStyle='#fff';c.fillRect(0,0,w,h);c.drawImage(im,0,0,w,h)
 for(const d of records){const ps=d.points.map(p=>[p[0]*w,p[1]*h]);if(!ps.length)continue;const color=damageType(d.type).color,[x,y]=ps[0],q=ps.at(-1);c.strokeStyle=color;c.fillStyle=color;c.lineWidth=Math.max(2,w/250);c.beginPath();if(d.mode==='area'&&ps.length>1){c.globalAlpha=.18;c.fillRect(x,y,q[0]-x,q[1]-y);c.globalAlpha=1;c.strokeRect(x,y,q[0]-x,q[1]-y)}else if(d.mode==='line'&&ps.length>1){c.moveTo(x,y);ps.slice(1).forEach(p=>c.lineTo(...p));c.stroke()}else{c.arc(x,y,Math.max(5,w/130),0,Math.PI*2);c.stroke()}c.font='bold '+Math.max(12,w/63)+'px sans-serif';c.strokeStyle='white';c.lineWidth=3;c.strokeText(code(d),x+8,Math.max(15,y-10));c.fillText(code(d),x+8,Math.max(15,y-10))}
 const blob=await new Promise(ok=>canvas.toBlob(ok,'image/png'));return {data:new Uint8Array(await blob.arrayBuffer()),width:w,height:h}
}
export async function exportWord({project,drawings,list,users,actor,heading,template,client,reportDate,includePhotos,includeMaps}){
 const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,HeadingLevel,ImageRun,PageBreak}=await import('docx')
 const p=(s,opts={})=>new Paragraph({children:[new TextRun({text:String(s??'—'),font:'Arial',...opts})],spacing:{after:100}})
 const h=s=>new Paragraph({text:s,heading:HeadingLevel.HEADING_1,spacing:{before:250,after:150}})
 const table=(headers,rows)=>new Table({width:{size:100,type:WidthType.PERCENTAGE},rows:[new TableRow({tableHeader:true,children:headers.map(v=>new TableCell({shading:{fill:'294B70'},children:[p(v,{bold:true,color:'FFFFFF',size:19})]}))}),...rows.map(r=>new TableRow({children:r.map(v=>new TableCell({children:[p(v,{size:18})]}))}))]})
 const children=[new Paragraph({text:heading,heading:HeadingLevel.TITLE}),p(template+' | '+reportDate),h('1. 점검 개요'),table(['항목','내용'],[['프로젝트',project.id],['시설물',project.type],['현장',project.location],['발주처',client||'미입력'],['책임 점검자',name(users,project.manager)],['작성자',name(users,actor)]]),h('2. 손상물량 집계'),table(['유형','단위','건수','물량'],groupDamage(list).map(r=>[r.type,r.unit,r.count,r.quantity.toFixed(4)])),h('3. 손상 상세'),table(['손상번호','도면 / 페이지','유형','부재','물량','작성자','메모'],list.map(d=>[code(d),(drawings.find(x=>x.id===d.drawingId)?.title||d.drawingId)+' / '+d.page,d.type,d.part,d.quantity+' '+d.unit,name(users,d.author),d.note]))]
 const appendImage=(im,maxW,maxH)=>{const scale=Math.min(maxW/im.width,maxH/im.height);children.push(new Paragraph({children:[new ImageRun({type:'png',data:im.data,transformation:{width:Math.max(1,Math.round(im.width*scale)),height:Math.max(1,Math.round(im.height*scale))}})]}))}
 let section=4
 if(includeMaps){children.push(h(section+++'. 외관조사망도'));for(const d of drawings.filter(d=>d.projectId===project.id&&list.some(r=>r.drawingId===d.id))){for(const page of [...new Set(list.filter(r=>r.drawingId===d.id).map(r=>r.page))].sort((a,b)=>a-b)){const pv=await preview(d,page);children.push(p(d.title+' / '+page+' 페이지',{bold:true}));appendImage(await png(pv.src,list.filter(r=>r.drawingId===d.id&&r.page===page)),580,390)}}}
 if(includePhotos){children.push(h(section+'. 현장 사진대지'));for(const d of list.filter(r=>r.photo)){children.push(p(code(d)+' · '+d.type+' · '+d.part,{bold:true}));appendImage(await png(d.photo),490,295);children.push(p(d.note||'—'))}if(!list.some(r=>r.photo))children.push(p('첨부 사진 없음'))}
 children.push(p('시연용 기본 양식 · 공식 안전등급 자동 산정 없음.',{color:'667788',size:18}))
 const doc=new Document({creator:'STRUCTURA',title:heading,sections:[{properties:{page:{margin:{top:850,right:850,bottom:850,left:850}}},children}]})
 const blob=await Packer.toBlob(doc);download('STRUCTURA-'+project.id+'-외관조사.docx',blob,'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
}
