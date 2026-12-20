import {getDb} from '../../../db'
import {enquiries} from '../../../db/schema'
import {allowed,body,protect,validPost} from '../security'
export async function POST(req:Request){
 if(!validPost(req))return new Response(null,{status:403})
 const data=await body(req)
 if(!data||!['name','phone','subject','details'].every(k=>typeof data[k]==='string'&&data[k].trim().length>0&&data[k].length<=2000)||data.name.length>90||data.subject.length>80||!/^\+?[\d ()-]{8,18}$/.test(data.phone))return new Response(null,{status:400})
 const phone=data.phone.replace(/\D/g,'')
 if(phone.length<8||phone.length>15||/^(\d)\1+$/.test(phone))return new Response(null,{status:400})
 try{
  if(!await allowed(req,phone))return new Response(null,{status:429,headers:{'Retry-After':'600'}})
  const row=await protect({name:data.name.trim(),phone,subject:data.subject,details:data.details,received:new Date().toISOString()})
  await getDb().insert(enquiries).values(row)
  return Response.json({ok:true})
 }catch{return new Response(null,{status:503})}
}
