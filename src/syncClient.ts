// @ts-nocheck
export const KINDS=['projects','drawings','damages','users','sessions','reports']
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null)
const key=(k,id)=>k+':'+id
const maps=d=>Object.fromEntries(KINDS.map(k=>[k,Object.fromEntries(d[k].map(v=>[v.id,v]))]))
export async function api(route,body,token){
 const r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(45000)})
 const j=await r.json().catch(()=>({error:'동기화 서버를 실행해 주세요 (npm run demo).'}))
 if(!r.ok)throw Object.assign(new Error(j.error||'서버 오류'),{status:r.status});return j
}
const meta=(snap,old)=>({serverId:snap.serverId,base:snap.items,revision:snap.revision,lastSync:new Date().toISOString(),conflicts:[],audit:snap.audit||[],paused:old?.paused||false})
export function join(data,snap){const next={...data,sync:meta(snap,data.sync)};for(const k of KINDS)next[k]=Object.values(snap.items[k]).map(e=>e.value).filter(Boolean);return next}
export function changes(data,includeBlocked=false){
 if(!data?.sync?.base)return []
 const local=maps(data),base=data.sync.base,blocked=new Set((data.sync.conflicts||[]).map(c=>key(c.kind,c.id))),result=[]
 for(const k of KINDS)for(const id of new Set([...Object.keys(local[k]),...Object.keys(base[k]||{})])){
  const value=local[k][id]??null, prev=base[k]?.[id]
  if(!same(value,prev?.value)&& (includeBlocked||!blocked.has(key(k,id))))result.push({kind:k,id,baseRev:prev?.rev||0,value})
 }
 // Create parents before children; delete children before parents, users first for permissions.
 const order=['users','projects','drawings','damages','sessions','reports']
 return result.sort((a,b)=>(a.value===null?20-order.indexOf(a.kind):order.indexOf(a.kind))-(b.value===null?20-order.indexOf(b.kind):order.indexOf(b.kind)))
}
export function reconcile(sent,current,res){
 if(current.sync?.serverId!==res.snapshot.serverId)return current
 const snap=res.snapshot, next={...current,sync:meta(snap,current.sync)}, before=maps(sent), now=maps(current), conflicts=new Map((current.sync.conflicts||[]).map(c=>[key(c.kind,c.id),c]))
 for(const c of [...(res.conflicts||[]),...(res.rejected||[])])conflicts.set(key(c.kind,c.id),c)
 for(const k of KINDS){
  const remote=snap.items[k], oldBase=sent.sync.base[k];next[k]=[]
  for(const id of new Set([...Object.keys(remote),...Object.keys(now[k]),...Object.keys(oldBase)])){
   const currentV=now[k][id]??null,sentV=before[k][id]??null,remoteV=remote[id]?.value??null,oldRemote=oldBase[id]?.value??null,ck=key(k,id)
   const changedWhileSending=!same(currentV,sentV)
   if(changedWhileSending&&!same(oldRemote,remoteV)&&!same(sentV,remoteV)&&!same(currentV,remoteV))conflicts.set(ck,{kind:k,id,reason:'전송 도중 원격 기록이 변경됨'})
   if(same(currentV,remoteV))conflicts.delete(ck)
   let value=(conflicts.has(ck)||changedWhileSending)?currentV:remoteV
   if(value)next[k].push(value)
  }
 }
 next.sync.conflicts=[...conflicts.values()].map(c=>({...c,server:snap.items[c.kind][c.id]?.value??null}))
 return next
}
export function resolveConflict(data,c,choice){
 const next={...data,sync:{...data.sync,conflicts:data.sync.conflicts.filter(x=>key(x.kind,x.id)!==key(c.kind,c.id))}}
 if(choice==='server'){next[c.kind]=data[c.kind].filter(x=>x.id!==c.id);if(c.server)next[c.kind].push(c.server)}
 return next
}
