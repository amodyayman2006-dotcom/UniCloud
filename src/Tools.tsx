import {useEffect,useState} from 'react'
import {read,write,myFiles,run} from './db'
type T={id:number;title:string;due:string;done:boolean}
export function Planner({owner,ar}:{owner:string;ar:boolean}){
 const [list,set]=useState<T[]|null>(null),[left,setLeft]=useState(1500),[end,setEnd]=useState(0),k=owner+':tasks'
 useEffect(()=>{read(k).then(v=>set(v??[]))},[])
 useEffect(()=>{if(!end)return;const i=setInterval(()=>{const s=Math.max(0,Math.round((end-Date.now())/1000));setLeft(s);if(!s)setEnd(0)},500);return()=>clearInterval(i)},[end])
 if(!list)return null
 const save=(v:T[])=>{set(v);write(k,v)},today=new Date().toLocaleDateString('en-CA')
 return <><div className="card"><h2 dir="ltr">{String(left/60|0).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</h2><button className="primary" onClick={()=>setEnd(end?0:Date.now()+(left||1500)*1000)}>{end?(ar?'إيقاف':'Pause'):(ar?'ابدأ التركيز':'Start focus')}</button> <button onClick={()=>{setEnd(0);setLeft(1500)}}>{ar?'إعادة':'Reset'}</button></div>
  <form className="row" onSubmit={(e:any)=>{e.preventDefault();const f=e.target;save([...list,{id:Date.now(),title:f.title_.value,due:f.due.value,done:false}]);f.reset()}}><input name="title_" required placeholder={ar?'مهمة جديدة':'New task'}/><input name="due" type="date" required/><button>{ar?'إضافة':'Add task'}</button></form>
  {[...list].sort((a,b)=>a.due.localeCompare(b.due)).map(t=><div className="row" key={t.id}><input type="checkbox" checked={t.done} onChange={()=>save(list.map(x=>x.id===t.id?{...x,done:!x.done}:x))}/><span>{t.title}</span><small>{!t.done&&t.due<=today?(t.due<today?(ar?'متأخرة ':'Overdue '):(ar?'اليوم ':'Due today ')):''}{t.due}</small><button onClick={()=>save(list.filter(x=>x.id!==t.id))}>{ar?'حذف':'Delete'}</button></div>)}</>}
export function Scaling({ar}:{ar:boolean}){
 const [load,set]=useState(100),[max,setMax]=useState(8),n=Math.min(max,Math.max(1,Math.ceil(load/140))),cpu=Math.round(load/(n*200)*100)
 return <><p>{ar?'محاكاة تعليمية: كل خادم يتحمل 200 طلب/ثانية ويستهدف 70%. التكلفة افتراضية.':'Educational simulation: each server handles 200 requests/s and the target is 70% CPU. Prices are made up.'}</p>
  <label>{ar?'الطلبات في الثانية':'Requests per second'}: {load}<br/><input type="range" min="0" max="2000" step="20" value={load} onChange={e=>set(+e.target.value)}/></label><br/>
  <label>{ar?'أقصى عدد خوادم':'Maximum servers'} <input type="number" min="1" max="20" value={max} onChange={e=>setMax(Math.min(20,Math.max(1,+e.target.value)))}/></label>
  <p>CPU {Math.min(cpu,100)}% | ${(n*.05).toFixed(2)}/h {cpu>100&&(ar?'| حمل زائد، طلبات مفقودة':'| Overloaded, requests are being dropped')}</p>
  <div className="grid">{Array.from({length:n},(_,i)=><div className="card" key={i}>Server {i+1}<meter max="100" high={85} value={Math.min(cpu,100)}/></div>)}</div></>}
export function Backup({owner,ar}:{owner:string;ar:boolean}){
 const [msg,set]=useState('')
 const url=(b:Blob)=>new Promise<string>(ok=>{const r=new FileReader();r.onload=()=>ok(r.result as string);r.readAsDataURL(b)})
 const keys=async():Promise<string[]>=>(await run('kv','readonly',s=>s.getAllKeys())).filter((k:string)=>k.startsWith(owner+':'))
 async function out(){const kv=[];for(const k of await keys())kv.push([k.slice(owner.length),await read(k)]);const files=[];for(const f of await myFiles(owner,true))files.push({name:f.name,folder:f.folder,trashed:f.trashed,fav:f.fav,data:await url(f.blob)})
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,kv,files})]));a.download='unicloud-backup.json';a.click();set(ar?'تم إنشاء النسخة':'Backup created')}
 async function restore(e:any){try{const b=JSON.parse(await e.target.files[0].text());if(b.version!==1)throw 0
   const have=await myFiles(owner,true),old=await keys()
   for(const f of b.files){const blob=new File([await(await fetch(f.data)).blob()],f.name);if(!have.some(x=>x.name===f.name&&x.blob.size===blob.size))await run('files','readwrite',s=>s.add({owner,name:f.name,blob,folder:f.folder,trashed:f.trashed,fav:f.fav}))}
   for(const [k,v] of b.kv)if(!old.includes(owner+k))await write(owner+k,v)
   set(ar?'تمت الاستعادة':'Restored. Existing data was kept.')}catch{set(ar?'ملف غير صالح':'Invalid backup file')}}
 return <div className="stack"><button onClick={out}>{ar?'تصدير نسخة احتياطية':'Export backup'}</button><label>{ar?'استعادة':'Restore backup'} <input type="file" accept=".json" onChange={restore}/></label><p>{msg}</p></div>}
