import {env} from 'cloudflare:workers'
const enc=new TextEncoder()
const decode=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const encode=(a:Uint8Array)=>btoa(String.fromCharCode(...a))
export function validPost(req:Request){
 const origin=req.headers.get('origin')
 return origin===new URL(req.url).origin && (req.headers.get('sec-fetch-site')||'same-origin')==='same-origin' &&
 req.headers.get('content-type')?.split(';')[0].trim()==='application/json' &&
 !req.headers.has('content-encoding') && Number(req.headers.get('content-length'))<=12000
}
export async function body(req:Request){
 const reader=req.body?.getReader()
 if(!reader)return null
 const bytes=new Uint8Array(12000)
 let size=0
 while(true){
  const {value,done}=await reader.read()
  if(done)break
  if(size+value.length>bytes.length){await reader.cancel();return null}
  bytes.set(value,size);size+=value.length
 }
 try{return JSON.parse(new TextDecoder().decode(bytes.subarray(0,size)))}catch{return null}
}
async function key(){
 if(!env.LEAD_KEY_V1)throw Error('Missing storage configuration')
 return crypto.subtle.importKey('raw',decode(env.LEAD_KEY_V1),'AES-GCM',false,['encrypt','decrypt'])
}
type Data={name:string,phone:string,subject:string,details:string,received:string}
export async function protect(data:Data){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(data.received)},await key(),enc.encode(JSON.stringify(data)))
 return {received:data.received,name:'',phone:'',subject:'protected-v1',details:encode(iv)+'.'+encode(new Uint8Array(cipher))}
}
export async function reveal(row:Data & {id:number}){
 if(row.subject!=='protected-v1')return row
 const [iv,cipher]=row.details.split('.')
 const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv),additionalData:enc.encode(row.received)},await key(),decode(cipher))
 return {...JSON.parse(new TextDecoder().decode(clear)),id:row.id}
}
export async function allowed(req:Request,phone:string){
 if(!env.LIMIT_KEY||!env.DB)throw Error('Missing limit configuration')
 const secret=await crypto.subtle.importKey('raw',decode(env.LIMIT_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 const slot=Math.floor(Date.now()/600000)
 const ip=req.headers.get('cf-connecting-ip')
 const sources=['phone:'+phone.slice(-10)]
 if(ip)sources.push('ip:'+ip)
 const db=env.DB
 const queries=await Promise.all(sources.map(async source=>{
  const bucket=encode(new Uint8Array(await crypto.subtle.sign('HMAC',secret,enc.encode(slot+source))))
  return db.prepare('INSERT INTO submission_limits (bucket,expires,hits) VALUES (?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(bucket,slot+1)
 }))
 const result=await db.batch<{hits:number}>([...queries,db.prepare('DELETE FROM submission_limits WHERE expires<=?').bind(slot)])
 return Number(result[0].results[0].hits)<=5&&(!ip||Number(result[1].results[0].hits)<=25)
}
