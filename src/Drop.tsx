import {useEffect,useRef,useState} from 'react'
import Peer from 'peerjs'
import {run,myFiles,F} from './db'
const MAX=50*1048576
// default is the free public PeerJS matching server; 'uc:peer' can point to your own
const connect=(id?:string)=>{const o=JSON.parse(localStorage['uc:peer']??'{}');return id?new Peer(id,o):new Peer(o)}
export function Drop({owner,ar}:{owner:string;ar:boolean}){
 const T=(e:string,a:string)=>ar?a:e,[mine,setMine]=useState<F[]>([]),[pick,setPick]=useState<File[]>([]),[code,setCode]=useState(''),[input,setInput]=useState(''),[msg,setMsg]=useState(''),peer=useRef<Peer>()
 useEffect(()=>{myFiles(owner).then(setMine);return()=>peer.current?.destroy()},[])
 const stop=()=>{peer.current?.destroy();peer.current=undefined;setCode('')}
 const fail=(e:{type?:string})=>{stop();setMsg(e.type==='peer-unavailable'?T('No device is waiting with this code.','لا يوجد جهاز ينتظر بهذا الكود.'):T('Could not connect. Check the internet on both devices.','تعذّر الاتصال. تأكد من الإنترنت على الجهازين.'))}
 const choose=(f:File[])=>{stop();if(f.reduce((n,x)=>n+x.size,0)>MAX){setPick([]);setMsg(T('The limit is 50 MB per transfer.','الحد 50 ميغابايت لكل إرسال.'))}else{setPick(f);setMsg('')}}
 function send(){stop();const c=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000),p=peer.current=connect('unicloud-'+c);let used=false;setMsg(T('Preparing…','جارٍ التجهيز…'))
  p.on('error',fail);p.on('open',()=>{setCode(c);setMsg(T('Waiting for the other device. Keep this page open.','بانتظار الجهاز الآخر. أبقِ الصفحة مفتوحة.'))})
  p.on('connection',conn=>{if(used){conn.close();return}used=true;conn.on('open',async()=>{setMsg(T('Sending…','جارٍ الإرسال…'));conn.send(await Promise.all(pick.map(async f=>({name:f.name,type:f.type,data:await f.arrayBuffer()}))))});conn.on('data',()=>{stop();setMsg(T('✅ Delivered.','✅ وصلت الملفات.'))})})}
 function receive(e:React.FormEvent){e.preventDefault();stop();const c=input.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim();const p=peer.current=connect();setMsg(T('Connecting…','جارٍ الاتصال…'))
  p.on('error',fail);p.on('open',()=>{const conn=p.connect('unicloud-'+c,{reliable:true});conn.on('data',async d=>{try{const list=d as {name:string;type:string;data:ArrayBuffer}[];for(const f of list)await run('files','readwrite',s=>s.add({owner,name:f.name,folder:'Documents',blob:new File([f.data],f.name,{type:f.type})}));conn.send('ok');setMsg(T('✅ Saved in UniDrive, Documents folder: ','✅ حُفظت في مجلد Documents: ')+list.map(f=>f.name).join(', '));setTimeout(()=>p.destroy(),1500);setMine(await myFiles(owner))}catch{setMsg(T('Could not save the files.','تعذّر حفظ الملفات.'))}})})}
 return <><div className="hero"><h2>{T('Move files between your devices','انقل ملفاتك بين أجهزتك')}</h2><p>{T('Phone to lab computer, or to a classmate. Files travel encrypted, directly or through a relay, and are not stored online.','من الهاتف إلى حاسوب المختبر أو إلى زميلك. تنتقل الملفات مشفرة، مباشرة أو عبر وسيط، ولا تُخزَّن على الإنترنت.')}</p></div>
  <div className="grid"><div className="card"><h2>📤 {T('Send','إرسال')}</h2><input type="file" multiple onChange={e=>choose(Array.from(e.target.files??[]))}/>
    <select aria-label="From UniDrive" value="" onChange={e=>{const f=mine.find(x=>x.key===+e.target.value);if(f)choose([f.blob])}}><option value="">{T('or pick from UniDrive','أو اختر من ملفاتك')}</option>{mine.map(f=><option key={f.key} value={f.key}>{f.name}</option>)}</select>
    <p>{pick.map(f=>f.name).join(', ')}</p><button className="primary" disabled={!pick.length} onClick={send}>{T('Get a code','احصل على كود')}</button>{code&&<div className="code" dir="ltr">{code}</div>}</div>
   <form className="card" onSubmit={receive}><h2>📥 {T('Receive','استقبال')}</h2><input inputMode="numeric" aria-label="Code" required maxLength={6} placeholder={T('6-digit code','الكود من 6 أرقام')} value={input} onChange={e=>setInput(e.target.value)}/> <button className="primary">{T('Receive files','استقبل الملفات')}</button></form></div>
  <p role="status" className="card">{msg||T('1) Send on one device. 2) Type the code on the other.','1) أرسل من جهاز. 2) اكتب الكود على الجهاز الآخر.')}</p></>}
