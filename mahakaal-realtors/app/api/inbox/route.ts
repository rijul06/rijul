import {env} from 'cloudflare:workers'
import {body,reveal,validPost} from '../security'
import {getChatGPTUser} from '../../chatgpt-auth'
import {getDb} from '../../../db'
import {enquiries,contacts} from '../../../db/schema'
import {desc} from 'drizzle-orm'
import {defaults} from '../../contact'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'private, no-store'}
async function owner(){
 const u=await getChatGPTUser()
 return !!u&&!!env.BROKER_EMAIL&&u.email.trim().toLowerCase()===env.BROKER_EMAIL.trim().toLowerCase()

}
export async function GET(){
 if(!await owner())return new Response(null,{status:403,headers})
 const db=getDb()
 const records=await db.select().from(enquiries).orderBy(desc(enquiries.id))
 const rows=await Promise.all(records.map(reveal))
 const contact=(await db.select().from(contacts).limit(1))[0]||defaults
 return Response.json({rows,contact},{headers})
}
export async function POST(req:Request){
 if(!await owner()||!validPost(req))return new Response(null,{status:403,headers})
 const data=await body(req)
 if(!data)return new Response(null,{status:400,headers})
 const {phone,email,office,whatsapp}=data
 if(typeof phone!=='string'||(phone&&!/^\+?\d{8,15}$/.test(phone))||typeof email!=='string'||(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))||email.length>180||typeof office!=='string'||office.length>300||typeof whatsapp!=='boolean')return new Response(null,{status:400,headers})
 const fields={phone,email,office,whatsapp}
 await getDb().insert(contacts).values({id:1,...fields}).onConflictDoUpdate({target:contacts.id,set:fields})
 return Response.json({ok:true},{headers})
}
