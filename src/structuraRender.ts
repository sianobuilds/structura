// @ts-nocheck
import * as pdfjs from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.mjs?url'
import {cadInfo} from './cadEngine'
import {svgURL,esc,dataURL} from './structuraData'
pdfjs.GlobalWorkerOptions.workerSrc=worker
const loadImg=(src)=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve({src,width:img.naturalWidth,height:img.naturalHeight});img.onerror=()=>reject(new Error('도면 이미지를 읽을 수 없습니다.'));img.src=src})
const pdfOpen=async(src)=>{const root=new URL('pdfjs/',document.baseURI);return pdfjs.getDocument({data:new Uint8Array(await (await fetch(src)).arrayBuffer()),cMapUrl:new URL('cmaps/',root).href,cMapPacked:true,standardFontDataUrl:new URL('standard_fonts/',root).href,wasmUrl:new URL('wasm/',root).href})}
export async function preview(d,page=1){
 if(!d)throw new Error('도면이 없습니다.')
 if(d.format!=='PDF')return loadImg(d.rendered||d.source)
 const task=await pdfOpen(d.source)
 try{const pdf=await task.promise;const p=await pdf.getPage(page);const base=p.getViewport({scale:1});const scale=Math.min(2.2,1800/Math.max(base.width,base.height));const viewport=p.getViewport({scale});const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await p.render({canvas,canvasContext:canvas.getContext('2d'),viewport}).promise;return {src:canvas.toDataURL('image/png'),width:canvas.width,height:canvas.height}}finally{await task.destroy()}
}
export async function convertFile(file){
 const ext=file.name.split('.').pop().toLowerCase()
 if(!['pdf','png','jpg','jpeg','webp','dxf','dwg'].includes(ext))throw new Error('지원 파일: PDF, PNG, JPG, WEBP, ASCII DXF, DWG')
 if(file.size>40*1024*1024)throw new Error('시연 버전은 파일당 40MB까지 지원합니다.')
 const source=await dataURL(file)
 if(ext==='pdf'){const task=await pdfOpen(source);try{const doc=await task.promise;return {source,pages:doc.numPages,format:'PDF',notes:''}}finally{await task.destroy()}}
 if(ext==='dwg'){const bytes=await file.arrayBuffer();const text=await new Promise((resolve,reject)=>{const w=new Worker(new URL('./dwgWorker.ts',import.meta.url),{type:'module'});const timer=setTimeout(()=>{w.terminate();reject(new Error('DWG 변환 시간 초과'))},90000);const finish=(e,v)=>{clearTimeout(timer);w.terminate();e?reject(new Error(e)):resolve(v)};w.onmessage=e=>finish(e.data.error,e.data.text);w.onerror=e=>finish(e.message||'DWG 엔진 초기화 실패');w.postMessage(bytes,[bytes])});return {source,pages:1,format:'DWG',...cadInfo(text),convertedSource:await dataURL(new Blob([text],{type:'application/dxf'})),conversion:'LibreDWG → ASCII DXF'}}
 if(ext==='dxf')return {source,pages:1,format:'DXF',...cadInfo(await file.text())}
 await loadImg(source)
 return {source,pages:1,format:ext.toUpperCase(),notes:''}
}
