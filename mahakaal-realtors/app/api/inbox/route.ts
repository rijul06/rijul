import {getChatGPTUser} from '../../chatgpt-auth'
import {getDb} from '../../../db'
import {enquiries,contacts} from '../../../db/schema'
import {desc} from 'drizzle-orm'
import {defaults} from '../../contact'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'private, no-store'}
async function owner(){
 const u=await getChatGPTUser()
 if(!u)return false
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(u.email.trim().toLowerCase()))
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("")==="CONFIGURE_OWNER_EMAIL_SHA256"
}
export async function GET(){
 if(!await owner())return new Response(null,{status:403,headers})
 const db=getDb()
 const rows=await db.select().from(enquiries).orderBy(desc(enquiries.id))
 const contact=(await db.select().from(contacts).limit(1))[0]||defaults
 return Response.json({rows,contact},{headers})
}
export async function POST(req:Request){
 if(!await owner()||!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return new Response(null,{status:403,headers})
 const data=await req.json() as typeof defaults
 const {phone,email,office,whatsapp}=data
 if(typeof phone!=='string'||(phone&&!/^\+?\d{8,15}$/.test(phone))||typeof email!=='string'||(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))||email.length>180||typeof office!=='string'||office.length>300||typeof whatsapp!=='boolean')return new Response(null,{status:400,headers})
 const fields={phone,email,office,whatsapp}
 await getDb().insert(contacts).values({id:1,...fields}).onConflictDoUpdate({target:contacts.id,set:fields})
 return Response.json({ok:true},{headers})
}
