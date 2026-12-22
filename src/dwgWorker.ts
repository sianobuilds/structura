// @ts-nocheck
import {LibreDwg} from '@mlightcad/libredwg-web'
let engine
self.onmessage=async e=>{try{
 engine ||= await LibreDwg.create(new URL('cadwasm/',self.location.origin+'/').href)
 const out=engine.dwg_write_dxf(e.data)
 if(!out?.length)throw new Error('DWG 변환 결과가 비어 있습니다.')
 self.postMessage({text:new TextDecoder().decode(out)})
}catch(err){self.postMessage({error:err.message||String(err)})}}
