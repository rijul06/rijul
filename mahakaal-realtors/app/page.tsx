"use client"
import {useState,useEffect,useRef} from 'react'
import {defaults,dial} from './contact'
import {Phone,Mail,Search,MapPin,Heart,ChevronDown,ChevronLeft,ChevronRight,Building2,IndianRupee,Plus,Menu,X,BedDouble,Bath,Maximize,MessageCircle,CheckCircle,Camera} from 'lucide-react'
const ig='https://www.instagram.com/mahakal.realtors/'
const homes=[
{type:'Apartment',area:'Sector 150, Noida',bed:3,bath:2,size:1650,price:14500000},
{type:'Villa',area:'Sector 50, Gurugram',bed:4,bath:4,size:3400,price:42000000},
{type:'Apartment',area:'Dwarka, New Delhi',bed:2,bath:2,size:1250,price:9500000},
{type:'Penthouse',area:'Sector 65, Gurugram',bed:4,bath:4,size:3250,price:145000},
{type:'Villa',area:'Sector 44, Noida',bed:4,bath:3,size:2900,price:85000},
{type:'Apartment',area:'Saket, New Delhi',bed:2,bath:2,size:1100,price:42000}
].map((h,i)=>({...h,id:i,img:i===4?'/hero.webp':'/home'+(i%5)+'.webp',rent:i>=3}))
type Home=typeof homes[number]
const money=(n:number)=>'₹'+(n>=1e7?n/1e7+' Cr':n>=1e5?n/1e5+' Lakh':n.toLocaleString('en-IN'))
function Facts({h}:{h:Home}){return <div className="facts"><BedDouble/>{h.bed} beds <Bath/>{h.bath} baths <Maximize/>{h.size} sq ft</div>}
const brand=<a className="brand" href="#top"><img alt="" src="/favicon.svg"/><div>MAHAKAAL<small>REALTORS</small></div></a>
const insta=<a className="social" target="_blank" rel="noreferrer" href={ig}><Camera/>@mahakal.realtors</a>
export default function Page(){
 const [slide,S]=useState(0),[tab,T]=useState('Buy'),[loc,L]=useState(''),[kind,K]=useState(''),[max,M]=useState(0),[saved,H]=useState<number[]>([]),[only,O]=useState(false),[menu,N]=useState(false),[modal,D]=useState(''),[home,P]=useState(homes[0]),[status,A]=useState(''),[sort,F]=useState(''),[searched,R]=useState(false)
 const [contact,C]=useState(defaults)
 useEffect(()=>{fetch('/api/contact').then(r=>r.ok?r.json() as Promise<typeof defaults>:defaults).then(C).catch(()=>{})},[])
 const links=<div className="contactLinks">{contact.phone&&<a href={'tel:+'+dial(contact.phone)}><Phone/>{contact.phone}</a>}{contact.phone&&contact.whatsapp&&<a target="_blank" rel="noreferrer" href={'https://wa.me/'+dial(contact.phone)}><MessageCircle/>WhatsApp</a>}{contact.email&&<a href={'mailto:'+contact.email}><Mail/>{contact.email}</a>}{insta}{contact.office&&<span><MapPin/>{contact.office}</span>}</div>
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{try{H(JSON.parse(localStorage.getItem('mr-saved')||'[]'))}catch{}},[])
 function open(name:string){A('');N(false);D(name);dialog.current?.showModal();if(dialog.current)dialog.current.scrollTop=0}
 function save(id:number){const list=saved.includes(id)?saved.filter(i=>i!==id):[...saved,id];H(list);try{localStorage.setItem('mr-saved',JSON.stringify(list))}catch{}}
 function reset(){O(false);R(false);K('');L('');M(0);F('')}
 function jump(){N(false);document.getElementById('properties')?.scrollIntoView()}
 const rent=tab==='Rent',owner=modal==='List your property'
 const list=homes.filter(h=>only?saved.includes(h.id):h.rent===rent&&(!loc||h.area.includes(loc))&&(!kind||h.type===kind)&&(!max||h.price<=max)).sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:0)
 async function submit(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault()
 const data=new FormData(e.currentTarget),{name,phone,...fields}=Object.fromEntries(data)
 const details=(modal==='Enquire about similar homes'?'Sample reference — '+home.bed+' BHK '+home.type+', '+home.area+' ('+(home.rent?'rent':'buy')+')\n':'')+Object.entries(fields).map(([k,v])=>k+' — '+v).join('\n')
 A('Sending…')
 try{const res=await fetch('/api/enquire',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,phone,subject:modal,details})});A(res.ok?'done':res.status===429?'Too many requests. Try again in 10 minutes.':res.status===400?'Please check your name and phone number.':'Please retry or contact us on Instagram.')}catch{A('Please retry or contact us on Instagram.')}
 }
 return <main id="top">
 <section className="hero" style={{backgroundImage:'linear-gradient(90deg,rgba(2,26,32,.77),transparent 83%),linear-gradient(180deg,rgba(1,19,26,.58),transparent 39%,rgba(0,18,23,.26)),url('+['/hero.webp','/home3.webp','/home1.webp'][slide]+')'}}>
 <header>{brand}<nav className={menu?'shown':''}><a href="#top" onClick={()=>N(false)}>Home</a><button onClick={()=>{reset();jump()}}>Properties</button><a href="#services" onClick={()=>N(false)}>Our services</a><button onClick={()=>open('Contact us')}>Contact us</button></nav>
 <aside>{contact.phone&&<a className="direct" href={'tel:+'+dial(contact.phone)}><Phone/><span>{contact.phone}</span></a>}<button className="saved" aria-label={'Saved properties '+saved.length} onClick={()=>{O(true);jump()}}><Heart fill={saved.length?'currentColor':'none'}/>{saved.length||''}</button><button className="gold" onClick={()=>open('List your property')}><Plus/>List property</button><button className="hamb" aria-label="Menu" onClick={()=>N(!menu)}>{menu?<X/>:<Menu/>}</button></aside></header>
 <div className="intro"><div className="eyebrow">Independent property brokers</div>
 <h1>Find a place<br/><em>to call home.</em></h1>
 <p>Buy, rent or sell with trust by your side.</p></div>
 <div className="bottom"><div className="tabs">{['Buy','Rent'].map(x=><button key={x} aria-pressed={tab===x&&!only} onClick={()=>{T(x);reset()}}>{x}</button>)}<button onClick={()=>open('List your property')}>Sell</button></div>
 <div className="slides">{[0,1,2].map(i=><button aria-label={'Show photo '+(i+1)} key={i} className={slide===i?'lit':''} onClick={()=>S(i)}/>)}<button aria-label="Previous photo" onClick={()=>S((slide+2)%3)}><ChevronLeft/></button><button aria-label="Next photo" onClick={()=>S((slide+1)%3)}><ChevronRight/></button></div></div>
 <div className="search">
 <label><MapPin/><span>Location<select value={loc} onChange={e=>{O(false);L(e.target.value)}}><option value="">All locations</option>{['New Delhi','Gurugram','Noida'].map(x=><option key={x}>{x}</option>)}</select></span><ChevronDown/></label>
 <label><Building2/><span>Property type<select value={kind} onChange={e=>{O(false);K(e.target.value)}}><option value="">All types</option><option>Villa</option><option>Apartment</option><option>Penthouse</option></select></span><ChevronDown/></label>
 <label><IndianRupee/><span>{rent?'Monthly budget':'Budget'}<select value={max} onChange={e=>{O(false);M(+e.target.value)}}><option value={0}>Any budget</option>{(rent?[50000,100000,150000]:[1e7,2e7,5e7]).map(x=><option key={x} value={x}>Up to {money(x)}</option>)}</select></span><ChevronDown/></label>
 <button className="solid" onClick={()=>{O(false);R(true);jump()}}><Search/>Search</button></div></section>
 <section id="properties"><div className="row"><h2>{only?'Saved properties':searched?'Search results':'Featured properties'}</h2><aside>{(only||searched||loc||kind||max>0)&&<button onClick={reset}>Reset</button>}<div className="sort"><select aria-label="Sort properties" value={sort} onChange={e=>F(e.target.value)}><option value="">Sort by</option><option value="low">Price low to high</option><option value="high">Price high to low</option></select><ChevronDown/></div></aside></div>
 <p className="note">Sample listings only. Contact our brokers for current availability and prices.</p>
 <div className="grid">{list.map(h=><article key={h.id}><button className="card" onClick={()=>{P(h);open('Property details')}}><div className="pic"><img src={h.img} alt={h.type}/><b>{h.rent?'For rent':'For sale'}</b></div><h3>{h.bed} BHK {h.type}</h3><div className="place"><MapPin/>{h.area}</div><Facts h={h}/><strong>{money(h.price)}{h.rent?' / month':''}</strong></button><button className="fav" aria-label={'Save '+h.area} aria-pressed={saved.includes(h.id)} onClick={()=>save(h.id)}><Heart fill={saved.includes(h.id)?'currentColor':'none'}/></button></article>)}</div>
 {!list.length&&<p>{only?'Tap the heart on a property to save it here.':'No matches. Try a wider budget or ask our brokers to search for you.'}</p>}
 <button className="outline" onClick={()=>open('Request a property search')}>Tell us what you need</button></section>
 <section id="services"><div className="eyebrow">Brokerage services</div><h2>How we can help</h2><div className="grid">{[['Buy a home','Share your budget and preferred area. We’ll shortlist options, coordinate visits and negotiate with owners.','Buyer enquiry'],['Rent a home','Find a rental that fits your move-in date and discuss deposits and lease terms with a broker.','Rental enquiry'],['Sell or let your property','Send us the details for review. We’ll discuss advertising, buyer enquiries and viewings with you.','List your property']].map(([title,body,action])=><div key={title}><h3>{title}</h3><p>{body}</p><button className="gold" onClick={()=>open(action)}>{action}</button></div>)}</div></section>
 <footer>{brand}{links}<button onClick={()=>open('Contact us')}><MessageCircle/>Request a callback</button></footer>
 <dialog ref={dialog} onClose={()=>D('')} aria-label={modal}><button className="close" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button>
 {modal==='Property details'?<><img className="detail" alt={home.type} src={home.img}/><p>Sample listing · {money(home.price)}{home.rent?' / month':''}</p><h2>{home.bed} BHK {home.type}</h2><p>{home.area}</p><Facts h={home}/><button className="solid" onClick={()=>open('Enquire about similar homes')}>Enquire about similar homes</button></>:status==='done'?<><CheckCircle/><h2>Request received</h2><p>Mahakaal Realtors has your details for a callback.</p>{insta}</>:modal&&<form key={modal} onSubmit={submit}><h2>{modal}</h2>{links}
 {owner&&<><p>Send your property to our brokers for review before advertising.</p><label>Offer<select name="Offer"><option>For sale</option><option>For rent</option></select></label><label>Locality and city<input name="Location" required maxLength={100}/></label><label>Asking price or monthly rent (₹)<input name="Price" type="number" min="1" max="99999999999" required/></label></>}
 <label>{owner?'Property type, size and highlights':'How can we help?'}<textarea name="Message" required maxLength={1000} defaultValue={modal==='Enquire about similar homes'?'I would like to '+(home.rent?'rent':'buy')+' a '+home.bed+' BHK '+home.type+' near '+home.area+'. Please arrange a visit.':''} placeholder={owner?'3 BHK apartment, 1,600 sq ft, parking':'Preferred area, budget or visit dates'}/></label>
 <label>Your name<input name="name" autoComplete="name" maxLength={90} required/></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required minLength={8} maxLength={18}/></label><small>Mahakaal Realtors will use these details to contact you about this request.</small><button className="solid" disabled={status==='Sending…'}>{owner?'Submit for review':'Request callback'}</button><span role="status">{status}</span></form>}</dialog>
 </main>
}
