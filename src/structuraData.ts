// @ts-nocheck
export const TYPES=[
 {name:'균열',color:'#d93542',unit:'m',mode:'line'},
 {name:'박리',color:'#e08a25',unit:'㎡',mode:'area'},
 {name:'박락',color:'#943fc7',unit:'㎡',mode:'area'},
 {name:'누수',color:'#237ad1',unit:'m',mode:'line'},
 {name:'백태',color:'#159b83',unit:'㎡',mode:'area'},
 {name:'철근 노출',color:'#795548',unit:'m',mode:'point'},
 {name:'기타',color:'#53657b',unit:'개',mode:'point'}
]
export const uid=()=>crypto.randomUUID()
export const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export const num=(n)=>Number.isFinite(Number(n))?Number(n):0
export const damageType=(s)=>TYPES.find(t=>t.name===s)||TYPES.at(-1)
export const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))
export const svgURL=(s)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)
export const code=(d)=>'DM-'+d.id.slice(0,8).toUpperCase()
export const dataURL=(file)=>new Promise((res,rej)=>{const reader=new FileReader();reader.onload=()=>res(reader.result);reader.onerror=rej;reader.readAsDataURL(file)})
export const download=(name,content,mime)=>{const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}
const drawSVG=(tunnel)=>{
 const parts=tunnel?
 `<path d="M185 650 L185 397 C185 57 1015 57 1015 397 L1015 650 M232 650 L232 400 C232 116 968 116 968 400 L968 650" stroke-width="3"/><path d="M185 650H1015 M142 686H1058 M600 115V690" stroke-dasharray="12 5"/><path d="M232 400H968 M348 218L382 260 M495 158L509 210 M705 158L691 210 M852 218L818 260 M232 520H968" stroke-width="1.7"/><path d="M232 650H968 M295 650L420 580H780L905 650 M380 585H820" stroke-width="2"/><text fill="#334155" x="600" y="350" text-anchor="middle">천 장 부 / CROWN</text><text fill="#334155" x="265" y="546">좌측벽</text><text fill="#334155" x="840" y="546">우측벽</text><text fill="#334155" x="600" y="635" text-anchor="middle">노 면</text>`:
 `<path d="M100 300H1100V340H100Z M100 348H1100V372H100Z M120 280H1080 M100 290H1100" stroke-width="3"/><path d="M130 372V560H210V372 M420 372V570H500V372 M700 372V570H780V372 M990 372V560H1070V372" stroke-width="3"/><path d="M110 560H230V580H110Z M390 570H530V590H390Z M670 570H810V590H670Z M970 560H1090V580H970Z" stroke-width="2"/><path d="M100 625H1100 M460 235V610 M740 235V610 M170 235V610 M1030 235V610" stroke-dasharray="7 6"/><path d="M170 235H1030 M170 225V245 M460 225V245 M740 225V245 M1030 225V245 M170 235L180 230M460 235L450 240 M740 235L730 240 M1030 235L1020 240"/><text fill="#334155" x="315" y="220" text-anchor="middle">경간 S1</text><text fill="#334155" x="600" y="220" text-anchor="middle">경간 S2</text><text fill="#334155" x="885" y="220" text-anchor="middle">경간 S3</text><text fill="#334155" x="170" y="610">A1</text><text fill="#334155" x="460" y="610">P1</text><text fill="#334155" x="740" y="610">P2</text><text fill="#334155" x="1030" y="610">A2</text><text fill="#334155" x="600" y="325" text-anchor="middle">상부 슬래브 / SLAB</text>`
 return svgURL(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" stroke="#e6edf3" fill="none"/></pattern></defs><rect width="1200" height="800" fill="white"/><rect x="32" y="32" width="1136" height="736" fill="url(#grid)" stroke="#34495e" stroke-width="2"/><rect x="45" y="45" width="1110" height="710" fill="none" stroke="#b0b8c1"/><g fill="none" stroke="#334155" stroke-width="1.6" font-family="Arial, sans-serif" font-size="16" stroke-linejoin="round">${parts}</g><g font-family="Arial, sans-serif" fill="#24364d"><text x="65" y="81" font-size="22" font-weight="bold">${tunnel?'터널 표준 단면도':'교량 측면도'}</text><text x="65" y="105" font-size="13">STRUCTURA | SAMPLE ENGINEERING DRAWING</text><text x="65" y="736" font-size="12">시연용 가상 도면 · 실측 및 구조평가에 사용 금지</text><rect x="830" y="700" width="325" height="55" fill="white" stroke="#334155"/><path d="M830 727H1155 M990 700V755" stroke="#334155"/><text x="844" y="719" font-size="12">도면번호 ${tunnel?'ST-T-001':'ST-B-001'}</text><text x="1003" y="719" font-size="12">SHEET 01</text><text x="844" y="745" font-size="12">외관조사망도</text><text x="1003" y="745" font-size="12">NTS / DEMO</text></g></svg>`)
}
export function seed(){
 const names=['김민준','이서준','박지훈','최유진','정하준','강민서','조현우','윤서연','장서준','임서윤','한지우','오민재','신지훈','서현진','권도윤','황지원','안서우','송민지','류현준','전은우','홍지민','고은서','문지환','양서아','손민호','배유나','백승현','허서현','남현수','심윤서']
 const users=names.map((name,i)=>({id:'U'+(i+1),name,role:i===0?'관리자':i===1?'책임 점검자':'현장 점검자',enabled:true}))
 const projects=[
 {id:'ST-2026-001',name:'한강 교량 정밀안전점검',type:'교량',location:'서울특별시 영등포구',manager:'U1',members:['U1','U3','U5','U7'],due:'2026-12-28',progress:82,status:'진행 중'},
 {id:'ST-2026-002',name:'남산 제2터널 외관조사',type:'터널',location:'서울특별시 용산구',manager:'U2',members:['U2','U4','U6','U8'],due:'2026-12-30',progress:65,status:'진행 중'},
 {id:'ST-2026-003',name:'금강 교량 정기안전점검',type:'교량',location:'충청남도 공주시',manager:'U3',members:['U3','U9','U10','U11'],due:'2026-12-18',progress:100,status:'완료'},
 {id:'ST-2026-004',name:'도심 지하차도 점검',type:'터널',location:'경기도 하남시',manager:'U4',members:['U4','U12','U13','U14'],due:'2027-01-12',progress:24,status:'진행 중'}
 ]
 const drawings=projects.map((p,i)=>({id:'SAMPLE-'+(i+1),projectId:p.id,title:p.type==='교량'?'교량 측면도 · 경간 및 교각':'터널 단면도 · 천장 및 측벽',fileName:p.type==='교량'?'sample-bridge.svg':'sample-tunnel.svg',format:'SAMPLE',source:drawSVG(p.type==='터널'),pages:1,created:today(),notes:'시연용 가상 도면'}))
 const make=(id,projectId,drawingId,type,mode,points,part,qty,unit,author)=>({id,projectId,drawingId,page:1,type,mode,points,part,quantity:qty,unit,length:'',width:'',severity:'보통',note:'시연용 예시 손상',photo:'',author,created:today(),updated:new Date().toISOString()})
 const damages=[
 make('d0000001','ST-2026-001','SAMPLE-1','균열','line',[[.28,.443],[.29,.46],[.315,.45],[.33,.47]],'상부 슬래브 S1',2.4,'m','U1'),
 make('d0000002','ST-2026-001','SAMPLE-1','박리','area',[[.365,.51],[.398,.57]],'교각 P1',.8,'㎡','U3'),
 make('d0000003','ST-2026-002','SAMPLE-2','누수','line',[[.49,.25],[.51,.28],[.53,.31]],'천장부',1.2,'m','U2'),
 make('d0000004','ST-2026-002','SAMPLE-2','백태','area',[[.19,.56],[.24,.63]],'좌측벽',3.5,'㎡','U4')
 ]
 return {version:2,projects,drawings,damages,users,sessions:[],reports:[]}
}
let dbPromise
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('STRUCTURA-V2',1);r.onupgradeneeded=()=>r.result.createObjectStore('workspace');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return dbPromise}
export async function readStore(){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('workspace').objectStore('workspace').get('main');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function writeStore(value){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('workspace','readwrite');tx.objectStore('workspace').put(value,'main');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
export function groupDamage(list){const map=new Map();list.forEach(d=>{const key=d.type+'|'+d.unit;const a=map.get(key)||{type:d.type,unit:d.unit,count:0,quantity:0};a.count++;a.quantity+=num(d.quantity);map.set(key,a)});return [...map.values()]}
export function verifyBackup(v){
 if(v?.version!==2||!['projects','drawings','damages','users','sessions','reports'].every(k=>Array.isArray(v[k])))return false
 if(!v.projects.every(x=>x.id&&x.name&&Array.isArray(x.members))||!v.users.every(x=>x.id&&x.name)||!v.drawings.every(x=>x.id&&x.projectId&&typeof x.source==='string'&&x.source.startsWith('data:'))||!v.damages.every(x=>x.id&&Array.isArray(x.points)&&x.points.length>0&&x.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))return false
 return true
}
