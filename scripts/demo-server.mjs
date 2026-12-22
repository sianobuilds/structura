import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import {randomUUID} from 'node:crypto'
const port=Number(process.env.PORT||5173),host=process.env.HOST||'127.0.0.1'
const dir=path.resolve(process.env.STRUCTURA_DATA||'.structura-data'),file=path.join(dir,'workspace.json'),root=path.resolve('dist')
const kinds=['projects','drawings','damages','users','sessions','reports']
const fresh=()=>Object.fromEntries(kinds.map(k=>[k,{}]))
await fs.mkdir(dir,{recursive:true})
let state
try{state=JSON.parse(await fs.readFile(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;state={serverId:randomUUID(),revision:0,items:fresh(),audit:[]};await persist(state)}
async function persist(s){const temp=file+'.tmp';await fs.writeFile(temp,JSON.stringify(s),{mode:0o600});await fs.rename(temp,file)}
const tokens=new Map(), pin=process.env.STRUCTURA_DEMO_PIN||'246810'
const snapshot=()=>({serverId:state.serverId,revision:state.revision,items:state.items,audit:state.audit.slice(-30)})
const respond=(r,n,v)=>{r.writeHead(n,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});r.end(JSON.stringify(v))}
const err=(status,message)=>Object.assign(new Error(message),{status})
const validId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id)
async function body(req){let size=0;const chunks=[];for await(const c of req){size+=c.length;if(size>180*1024*1024)throw err(413,'요청 크기 제한 180MB');chunks.push(c)}try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw err(400,'JSON 형식 오류')}}
function user(id){return state.items.users[id]?.value}
function auth(req){const t=tokens.get(req.headers.authorization?.replace(/^Bearer /,''));if(!t||t.expires<Date.now())throw err(401,'세션이 만료되었습니다. 다시 연결하세요.');const u=user(t.actor);if(state.revision&&(!u||!u.enabled))throw err(403,'비활성 사용자입니다.');return {id:t.actor,role:u?.role||(t.actor==='U1'?'관리자':'현장 점검자')}}
const can=(actor,k,old,value,items)=>{if(actor.role==='관리자')return true;if(k==='users'||k==='projects')return false;const record=value||old, p=items.projects[record?.projectId]?.value;if(!p||!p.members.includes(actor.id))return false;if(k==='drawings')return p.manager===actor.id;if(k==='sessions')return record.userId===actor.id&&(!old||old.userId===actor.id);if(k==='damages'||k==='reports')return (p.manager===actor.id||record.author===actor.id)&&(!old||old.author===actor.id||p.manager===actor.id);return false}
const equal=(x,y)=>JSON.stringify(x??null)===JSON.stringify(y??null)
let queue=Promise.resolve()
const serial=fn=>{const next=queue.then(fn);queue=next.catch(()=>{});return next}
async function api(req,res){
 const url=new URL(req.url,'http://localhost')
 if(req.method!=='POST')throw err(405,'POST 요청만 지원합니다.')
 const b=await body(req)
 if(url.pathname==='/api/login'){
  if(b.pin!==pin||!validId(b.actor))throw err(401,'사용자 또는 PIN을 확인하세요.')
  if(state.revision? !user(b.actor)?.enabled : b.actor!=='U1')throw err(403,'최초 초기화는 U1 관리자가 진행해야 합니다.')
  const token=randomUUID();tokens.set(token,{actor:b.actor,expires:Date.now()+12*3600000});return respond(res,200,{token,snapshot:snapshot()})
 }
 const actor=auth(req)
 if(url.pathname==='/api/bootstrap')return serial(async()=>{
  if(actor.role!=='관리자'||state.revision)throw err(409,'이미 초기화된 서버이거나 초기화 권한이 없습니다.')
  const items=fresh()
  for(const k of kinds){if(!Array.isArray(b.data?.[k]))throw err(400,'작업 데이터 형식 오류');for(const v of b.data[k]){if(!validId(v?.id))throw err(400,'기록 ID 오류');items[k][v.id]={rev:1,value:v}}}
  if(items.users.U1?.value?.role!=='관리자'||!items.users.U1?.value?.enabled)throw err(400,'활성 관리자 U1이 필요합니다.')
  const next={...state,revision:1,items,audit:[{revision:1,actor:actor.id,at:new Date().toISOString(),kind:'초기화',id:'workspace'}]};await persist(next);state=next;respond(res,200,{snapshot:snapshot()})
 })
 if(url.pathname==='/api/sync')return serial(async()=>{
  // Recheck authorization inside transaction.
  const a=auth(req);if(!state.revision)throw err(409,'서버 초기화가 필요합니다.')
  if(b.serverId!==state.serverId)throw err(409,'서버 ID가 변경되었습니다. 백업 후 다시 연결하세요.')
  if(!Array.isArray(b.ops)||b.ops.length>5000)throw err(400,'변경 목록 형식 오류')
  if(!b.ops.length&&b.knownRevision===state.revision)return respond(res,200,{unchanged:true,conflicts:[],rejected:[]})
  let revision=state.revision;const items=Object.fromEntries(kinds.map(k=>[k,{...state.items[k]}])),audit=[...state.audit],conflicts=[],rejected=[]
  for(const op of b.ops){
   if(!kinds.includes(op.kind)||!validId(op.id)||!Number.isInteger(op.baseRev)||(op.value!==null&&op.value?.id!==op.id))throw err(400,'변경 항목 형식 오류')
   const current=items[op.kind][op.id],old=current?.value??null
   if(equal(old,op.value))continue
   if(!can(a,op.kind,old,op.value,items)){rejected.push({kind:op.kind,id:op.id,reason:'서버 수정 권한 없음'});continue}
   if((current?.rev||0)!==op.baseRev){conflicts.push({kind:op.kind,id:op.id,reason:'다른 단말의 변경이 먼저 저장됨'});continue}
   if(op.value===null&&(op.kind==='projects'||op.kind==='drawings')){
    const children=(op.kind==='projects'?['drawings','damages','sessions','reports']:['damages']).some(k=>Object.values(items[k]).some(x=>x.value?.[op.kind==='projects'?'projectId':'drawingId']===op.id));
    if(children){conflicts.push({kind:op.kind,id:op.id,reason:'다른 작업자의 하위 기록이 연결되어 삭제할 수 없음'});continue}
   }
   // IDs immutable; no orphan links when adding or modifying records.
   if(op.value&&['drawings','damages','sessions','reports'].includes(op.kind)&&!items.projects[op.value.projectId]?.value){rejected.push({kind:op.kind,id:op.id,reason:'연결 프로젝트가 없음'});continue}
   if(op.value&&op.kind==='damages'&&items.drawings[op.value.drawingId]?.value?.projectId!==op.value.projectId){rejected.push({kind:op.kind,id:op.id,reason:'연결 도면이 없음'});continue}
   revision++;items[op.kind][op.id]={rev:revision,value:op.value};audit.push({revision,actor:a.id,at:new Date().toISOString(),kind:op.kind,id:op.id,action:op.value===null?'삭제':old?'수정':'등록'})
  }
  if(revision!==state.revision){const next={...state,revision,items,audit:audit.slice(-500)};await persist(next);state=next}
  respond(res,200,{snapshot:snapshot(),conflicts,rejected})
 })
 throw err(404,'API 없음')
}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.wasm':'application/wasm','.png':'image/png','.woff2':'font/woff2'}
http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost')
 if(url.pathname.startsWith('/api/'))return await api(req,res)
 if(req.method!=='GET'&&req.method!=='HEAD')throw err(405,'Method not allowed')
 const rel=decodeURIComponent(url.pathname),target=path.resolve(root,'.'+(rel==='/'?'/index.html':rel))
 if(!target.startsWith(root+path.sep))throw err(403,'Forbidden')
 let content;try{content=await fs.readFile(target)}catch(e){if(e.code==='ENOENT')throw err(404,'File not found');throw e}
 res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:content)
 }catch(e){if(!res.headersSent)respond(res,e.status||500,{error:e.status?e.message:'서버 처리 실패'});if(!e.status)console.error(e)}}).listen(port,host,()=>console.log('STRUCTURA V4 · http://'+host+':'+port+' · 데이터 '+dir))
