// @ts-nocheck
import DxfParser from 'dxf-parser'
import {esc,svgURL,code,download} from './structuraData'
const layerStyle={
 'SHEET':{light:'#74808c',dark:'#77828d',weight:.75},
 'STRUCTURE':{light:'#20364b',dark:'#d2e0eb',weight:1.65},
 'DETAIL':{light:'#567080',dark:'#9eb8c8',weight:1.0},
 'GRID':{light:'#8298a7',dark:'#637b8b',weight:.65,dash:'7 5'},
 'DIM':{light:'#3d7585',dark:'#7ac2c0',weight:.75},
 'HIDDEN':{light:'#8794a0',dark:'#6b8191',weight:.75,dash:'4 4'},
 'REBAR':{light:'#a26331',dark:'#e2aa77',weight:1.0},
 'WATER':{light:'#3d83a6',dark:'#6ab6dc',weight:.9},
 'TEXT':{light:'#354e64',dark:'#bdcbd6',weight:.7},
 'HATCH':{light:'#a3b1bd',dark:'#566e7e',weight:.65}
}
const palette=['#637b8b','#c8524b','#b29d45','#32836e','#4c91af','#5277bd','#a772b3','#74818e']
export function styleForLayer(name,theme='light',index=7){const key=Object.keys(layerStyle).find(k=>name.toUpperCase().includes(k));if(key){const s=layerStyle[key];return {color:s[theme],weight:s.weight,dash:s.dash}}return {color:index===7?(theme==='dark'?'#d2e0eb':'#25374b'):palette[Math.abs(index)%palette.length],weight:1.15}}
const pt=(v)=>[Number(v?.x),Number(v?.y)]
const finite=p=>p.length===2&&p.every(Number.isFinite)
const rotate=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)]
function arcPoints(center,r,a,b){if(!finite(center)||!Number.isFinite(a+b+r)||r<=0)return [];while(b<a)b+=Math.PI*2;const n=Math.min(256,Math.max(12,Math.ceil((b-a)*26)));return Array.from({length:n+1},(_,i)=>[center[0]+r*Math.cos(a+(b-a)*i/n),center[1]+r*Math.sin(a+(b-a)*i/n)])}
function bulgeSegment(a,b,bulge){if(!bulge||!finite(a)||!finite(b))return[a,b];const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(!len)return[a];const offset=len*(1-bulge*bulge)/(4*bulge),c=[(a[0]+b[0])/2-dy/len*offset,(a[1]+b[1])/2+dx/len*offset],theta=4*Math.atan(bulge),start=Math.atan2(a[1]-c[1],a[0]-c[0]),r=Math.hypot(a[0]-c[0],a[1]-c[1]),n=Math.max(6,Math.ceil(Math.abs(theta)*24));return Array.from({length:n+1},(_,i)=>[c[0]+r*Math.cos(start+theta*i/n),c[1]+r*Math.sin(start+theta*i/n)])}
export function parseCad(text){
 if(typeof text!=='string'||text.includes('AutoCAD Binary DXF'))throw new Error('바이너리 DXF는 ASCII DXF로 변환 후 등록해 주세요.')
 const parsed=new DxfParser().parseSync(text),objects=[],skipped={},layers={},entityTypes={}
 const table=parsed.tables?.layer?.layers||{}
 const countSkip=t=>{skipped[t]=(skipped[t]||0)+1}
 const accept=(e,kind,points,transform,layer,extra={})=>{
  if(!points.length||!points.every(finite)){countSkip(e.type+'(좌표)');return}
  const p=points.map(transform);if(!p.every(finite)){countSkip(e.type+'(변환)');return}
  const color=table[layer]?.colorIndex||e.colorIndex||7
  objects.push({kind,points:p,layer,color,...extra});layers[layer]=(layers[layer]||0)+1;entityTypes[e.type]=(entityTypes[e.type]||0)+1
 }
 function walk(entities,transform=(p=>p),depth=0,parentLayer='0',textRotation=0,textScale=1){
   if(depth>7){countSkip('INSERT(depth)');return}
   for(const e of entities||[]){
    if(objects.length>=50000){countSkip('객체 한도');return}
    const layer=e.layer&&e.layer!=='0'?e.layer:parentLayer
    const t=e.type
    if(t==='LINE'||t==='LWPOLYLINE'||t==='POLYLINE'){
      const vs=e.vertices||[],closed=!!(e.shape||e.closed),ps=[]
      if(!vs.length){countSkip(t);continue}
      for(let i=0;i<vs.length-(closed?0:1);i++){const a=vs[i],b=vs[(i+1)%vs.length];ps.push(...bulgeSegment(pt(a),pt(b),a.bulge||0).slice(0,-1))}
      ps.push(pt(closed?vs[0]:vs.at(-1)));accept(e,'poly',ps,transform,layer,{closed})
    }else if(t==='CIRCLE'||t==='ARC'){
      const a=t==='CIRCLE'?0:Number(e.startAngle),b=t==='CIRCLE'?Math.PI*2:Number(e.endAngle)
      accept(e,'poly',arcPoints(pt(e.center),Number(e.radius),a,b),transform,layer,{closed:t==='CIRCLE'})
    }else if(t==='ELLIPSE'){
      const c=pt(e.center),m=pt(e.majorAxisEndPoint),r=Math.hypot(...m),ratio=Number(e.axisRatio),a=e.startAngle??0,b=e.endAngle??Math.PI*2
      if(!finite(c)||!finite(m)||!Number.isFinite(ratio)){countSkip(t);continue}
      const ps=arcPoints([0,0],1,a,b).map(p=>[c[0]+m[0]*p[0]-m[1]*ratio*p[1],c[1]+m[1]*p[0]+m[0]*ratio*p[1]])
      accept(e,'poly',ps,transform,layer,{closed:Math.abs(b-a)>=6.27})
    }else if(t==='TEXT'||t==='MTEXT'){
      const value=String(e.text||'').replace(/\\P/g,' ').replace(/\\[A-Za-z][^;]*;/g,'').replace(/[{}]/g,'')
      accept(e,'text',[pt(e.startPoint||e.position||e.insertionPoint)],transform,layer,{value,height:(Number(e.textHeight||e.height)||2.5)*textScale,rotation:(Number(e.rotation)||0)+textRotation})
    }else if(t==='POINT'){accept(e,'point',[pt(e.position||e.location)],transform,layer)}
    else if(t==='SOLID'||t==='3DFACE'){const vs=e.points||e.vertices||[];accept(e,'poly',vs.map(pt),transform,layer,{closed:true})}
    else if(t==='INSERT'){
      const block=parsed.blocks?.[e.name],origin=pt(e.position),base=pt(block?.position||{x:0,y:0}),sx=Number(e.xScale)||1,sy=Number(e.yScale)||1,rot=(Number(e.rotation)||0)*Math.PI/180
      if(!block||!finite(origin)||!finite(base)){countSkip(t);continue}
      const cols=Math.min(20,Math.max(1,Number(e.columnCount)||1)),rows=Math.min(20,Math.max(1,Number(e.rowCount)||1))
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)walk(block.entities,p=>{const q=rotate([(p[0]-base[0])*sx+c*(e.columnSpacing||0),(p[1]-base[1])*sy+r*(e.rowSpacing||0)],rot);return transform([q[0]+origin[0],q[1]+origin[1]])},depth+1,layer,textRotation+(Number(e.rotation)||0),textScale*Math.sqrt(Math.abs(sx*sy)))
    }else countSkip(t)
   }
 }
 walk(parsed.entities)
 if(!objects.length)throw new Error('표시 가능한 기본 2D CAD 객체가 없습니다.')
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity
 for(const e of objects)for(const [x,y] of e.points){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}
 const sx=Math.max(1,maxX-minX),sy=Math.max(1,maxY-minY),scale=Math.min(1920/sx,1250/sy),pad=28
 const width=Math.ceil(sx*scale+pad*2),height=Math.ceil(sy*scale+pad*2)
 return {objects,layers:Object.entries(layers).map(([name,count])=>({name,count,color:table[name]?.colorIndex||7})).sort((a,b)=>a.name.localeCompare(b.name)),entityTypes,skipped,extent:{minX,minY,maxX,maxY},width,height,scale,pad,insUnits:parsed.header?.$INSUNITS??0,acadVer:parsed.header?.$ACADVER||'—'}
}
export function renderCad(model,theme='light',hidden=[]){
 const {objects,width,height,scale,pad,extent:{minX,maxY}}=model
 const x=p=>pad+(p[0]-minX)*scale,y=p=>pad+(maxY-p[1])*scale
 const visible=new Set(hidden)
 const body=objects.filter(f=>!visible.has(f.layer)).map(f=>{
  const p=f.points[0],style=styleForLayer(f.layer,theme,f.color),stroke=style.color,weight=style.weight*(width/1200)
  if(f.kind==='text'){const sz=Math.max(5,Math.min(100,f.height*scale));return `<text x="${x(p)}" y="${y(p)}" font-family="Arial, sans-serif" font-size="${sz}" fill="${stroke}" transform="rotate(${-f.rotation||0} ${x(p)} ${y(p)})">${esc(f.value)}</text>`}
  if(f.kind==='point')return `<circle cx="${x(p)}" cy="${y(p)}" r="2.3" fill="${stroke}"/>`
  return `<${f.closed?'polygon':'polyline'} points="${f.points.map(v=>x(v).toFixed(3)+','+y(v).toFixed(3)).join(' ')}" stroke="${stroke}" stroke-width="${weight.toFixed(2)}" ${style.dash?'stroke-dasharray="'+style.dash+'"':''} fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
 }).join('')
 return svgURL(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${theme==='dark'?'#17232e':'#fff'}"/>${body}</svg>`)
}
export function cadInfo(text){const model=parseCad(text);const skips=Object.entries(model.skipped);return {cad:model,rendered:renderCad(model),notes:skips.length?'미지원 객체: '+skips.map(([k,v])=>k+' '+v+'개').join(', ')+' · 원본과 대조 필요':''}}
export function worldPoint(model,p){return [model.extent.minX+(p[0]*model.width-model.pad)/model.scale,model.extent.maxY-(p[1]*model.height-model.pad)/model.scale]}
export function normalizedPoint(model,p){return [(model.pad+(p[0]-model.extent.minX)*model.scale)/model.width,(model.pad+(model.extent.maxY-p[1])*model.scale)/model.height]}
export function downloadOriginal(d){const a=document.createElement('a');a.href=d.source;a.download=d.fileName;a.click()}
export function exportOverlay(d,records){
 const m=d.cad
 if(!m)throw new Error('레이어 DXF는 V3 벡터 CAD 도면에서 지원합니다.')
 if(!records.length)throw new Error('내보낼 손상 기록이 없습니다.')
 const colors={'균열':1,'박리':30,'박락':6,'누수':5,'백태':4,'철근 노출':2,'기타':8}
 const ids={'균열':'CRACK','박리':'DELAMINATION','박락':'SPALLING','누수':'LEAKAGE','백태':'EFFLORESCENCE','철근 노출':'EXPOSED_REBAR','기타':'OTHER'}
 const entities=[],pair=(...x)=>x.join('\n')+'\n'
 const used=new Set(records.map(r=>r.type))
 const head=pair(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,m.insUnits||0,0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,used.size)+[...used].map(t=>pair(0,'LAYER',2,'ST_'+(ids[t]||'OTHER'),70,0,62,colors[t]||7,6,'CONTINUOUS')).join('')+pair(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES')
 const line=(a,b,l,c)=>pair(0,'LINE',8,l,62,c,10,a[0],20,a[1],30,0,11,b[0],21,b[1],31,0)
 const size=Math.max(0.0001,(m.extent.maxX-m.extent.minX)/150)
 for(const r of records){
  let ps=r.points.map(p=>worldPoint(m,p));const l='ST_'+(ids[r.type]||'OTHER'),c=colors[r.type]||7
  if(r.mode==='area'&&ps.length>1){const a=ps[0],b=ps.at(-1);ps=[a,[b[0],a[1]],b,[a[0],b[1]],a]}
  if(r.mode==='point'||ps.length===1){entities.push(pair(0,'CIRCLE',8,l,62,c,10,ps[0][0],20,ps[0][1],30,0,40,size))}
  else for(let i=1;i<ps.length;i++)entities.push(line(ps[i-1],ps[i],l,c))
  entities.push(pair(0,'TEXT',8,l,62,c,10,ps[0][0]+size,20,ps[0][1]+size,30,0,40,size,1,code(r)+' '+(ids[r.type]||'OTHER')))
 }
 download(d.fileName.replace(/\.[^.]+$/,'')+'_STRUCTURA_overlay.dxf',head+entities.join('')+pair(0,'ENDSEC',0,'EOF'),'application/dxf')
}
