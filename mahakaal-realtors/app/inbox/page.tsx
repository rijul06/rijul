'use client'
import {useState,useEffect} from 'react'
import {defaults,dial} from '../contact'
type Lead={id:number,name:string,phone:string,subject:string,details:string,received:string}
export default function Inbox(){
 const [leads,set]=useState<Lead[]>([]),[contact,C]=useState(defaults),[status,S]=useState('Loading…'),[message,M]=useState('')
 async function load(){
 try{const res=await fetch('/api/inbox',{cache:'no-store'})
 if(res.status===403){S('Sign in with the ChatGPT account that owns this website.');return}
 if(!res.ok)throw Error()
 const data=await res.json() as {rows:Lead[],contact:typeof defaults};set(data.rows);C(data.contact);S('')}catch{S('Unable to load enquiries. Please refresh.')}
 }
 useEffect(()=>{load()},[])
 async function save(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault()
 const f=new FormData(e.currentTarget)
 const fields={phone:String(f.get('phone')).replace(/[ ()-]/g,''),office:String(f.get('office')).trim(),email:String(f.get('email')).trim(),whatsapp:f.has('whatsapp')}
 M('Saving…')
 try{const res=await fetch('/api/inbox',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)})
 if(res.ok){C(fields);M('Contact details published.')}else M('Check the contact details and your sign-in.')}catch{M('Could not save. Please retry.')}
 }
 return <main className="inbox"><a href="/">Mahakaal Realtors · View website</a><h2>Broker inbox</h2>
 {status?<><p>{status}</p>{status.startsWith('Sign')&&<a className="solid" target="_top" href="/signin-with-chatgpt?return_to=%2Finbox">Sign in with ChatGPT</a>}</>:<>
 <details><summary>Edit public contact details</summary><form onSubmit={save}><label>Business phone with country code<input name="phone" type="tel" defaultValue={contact.phone} placeholder="+91"/></label><label><input type="checkbox" name="whatsapp" defaultChecked={contact.whatsapp}/>Show WhatsApp for this number</label><label>Business email<input type="email" name="email" defaultValue={contact.email}/></label><label>Office address<input name="office" defaultValue={contact.office} maxLength={300}/></label><button className="solid">Publish contact details</button><p role="status">{message}</p></form></details>
 <div className="row"><h3>Enquiries ({leads.length})</h3><button onClick={load}>Refresh</button></div>
 {!leads.length&&<p>New enquiries and owner submissions will appear here.</p>}
 {leads.map(l=><article key={l.id}><small>{new Date(l.received).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</small><h3>{l.subject}</h3><p>{l.details}</p><strong>{l.name}</strong><a href={'tel:+'+dial(l.phone)}>{l.phone}</a></article>)}</>}</main>
}
