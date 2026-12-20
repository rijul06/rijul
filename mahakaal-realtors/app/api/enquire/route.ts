import {getDb} from '../../../db'
import {enquiries} from '../../../db/schema'
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.includes('application/json')||Number(req.headers.get('content-length'))>16000)return new Response(null,{status:400})
 const data=await req.json().catch(()=>null) as Record<string,string>|null
 if(!data||!['name','phone','subject','details'].every(k=>typeof data[k]==='string'&&data[k].trim().length>0&&data[k].length<=2000)||!/^\+?[\d -]{8,18}$/.test(data.phone)||data.phone.replace(/\D/g,'').length<8)return new Response(null,{status:400})
 const {name,phone,subject,details}=data
 await getDb().insert(enquiries).values({received:new Date().toISOString(),name,phone,subject,details})
 return Response.json({ok:true})
}
