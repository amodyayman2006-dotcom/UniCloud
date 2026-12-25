import {useEffect,useState} from 'react'
import {Bell} from 'lucide-react'
import {read,write,myFiles} from './db'
type G={id:number;name:string;members:{name:string;role:string}[];tasks:{t:string;done:boolean}[];comments:{by:string;text:string}[]}
const valid=(g:any)=>g&&typeof g.name==='string'&&[g.members,g.tasks,g.comments].every(Array.isArray)
export function Collab({owner,name,ar}:{owner:string;name:string;ar:boolean}){
 const T=(e:string,a:string)=>ar?a:e,k=owner+':groups',[list,set]=useState<G[]|null>(null),[id,setId]=useState(0),[as,setAs]=useState(0),[msg,setMsg]=useState('')
 useEffect(()=>{read(k).then(v=>set(v??[]))},[])
 if(!list)return null
 const save=(v:G[])=>{set(v);write(k,v)},g=list.find(x=>x.id===id),up=(p:Partial<G>)=>save(list.map(x=>x.id===id?{...x,...p}:x))
 const role=g?.members[as]?.role??'Owner',edit=role!=='Viewer',own=role==='Owner'
 const form=(ph:string,f:(v:string)=>void,off=false)=><form className="row" onSubmit={(e:any)=>{e.preventDefault();const v=e.target.v.value.trim();if(v){f(v);e.target.reset()}}}><input name="v" placeholder={ph} disabled={off} required/><button disabled={off}>{T('Add','إضافة')}</button></form>
 const done=g?g.tasks.filter(t=>t.done).length:0
 return <><p>{T('A local demo: members are not online. Share a group by exporting it; live teamwork would need a server.','تجربة محلية: الأعضاء ليسوا متصلين. شارك المجموعة بتصديرها.')}</p>
  {form(T('New study group','مجموعة دراسية جديدة'),v=>{const n=Date.now();save([...list,{id:n,name:v,members:[{name,role:'Owner'}],tasks:[],comments:[]}]);setId(n);setAs(0)})}
  <label>{T('Import group','استيراد مجموعة')} <input type="file" accept=".json" onChange={async e=>{try{const x=JSON.parse(await e.target.files![0].text());if(!valid(x))throw 0;save([...list,{...x,id:Date.now()}]);setMsg(T('Imported','تم الاستيراد'))}catch{setMsg(T('Invalid group file','ملف غير صالح'))}}}/></label><p role="status">{msg}</p>
  <div className="row">{list.map(x=><button key={x.id} className={x.id===id?'primary':''} onClick={()=>{setId(x.id);setAs(0)}}>{x.name}</button>)}</div>
  {g&&<><label>{T('View as','العرض بصفة')} <select value={as} onChange={e=>setAs(+e.target.value)}>{g.members.map((m,i)=><option key={i} value={i}>{m.name} ({m.role})</option>)}</select></label>
   <div className="card"><h2>{T('Members','الأعضاء')}</h2>{g.members.map((m,i)=><div className="row" key={i}><span>{m.name}</span><select aria-label="Role" disabled={!own||i===0} value={m.role} onChange={e=>up({members:g.members.map((x,j)=>j===i?{...x,role:e.target.value}:x)})}>{['Owner','Editor','Viewer'].map(r=><option key={r}>{r}</option>)}</select></div>)}{form(T('Member name','اسم العضو'),v=>up({members:[...g.members,{name:v,role:'Editor'}]}),!own)}</div>
   <div className="card"><h2>{T('Project tasks','مهام المشروع')} {done}/{g.tasks.length}</h2><meter max={g.tasks.length||1} value={done}/>{g.tasks.map((t,i)=><label className="row" key={i}><input type="checkbox" disabled={!edit} checked={t.done} onChange={()=>up({tasks:g.tasks.map((x,j)=>j===i?{...x,done:!x.done}:x)})}/>{t.t}</label>)}{form(T('New task','مهمة جديدة'),v=>up({tasks:[...g.tasks,{t:v,done:false}]}),!edit)}</div>
   <div className="card"><h2>{T('Comments','التعليقات')}</h2>{g.comments.map((c,i)=><p key={i}><b>{c.by}:</b> {c.text}</p>)}{form(T('Write a comment','اكتب تعليقًا'),v=>up({comments:[...g.comments,{by:g.members[as].name,text:v}]}),!edit)}</div>
   <button onClick={()=>{const a=document.createElement('a');a.href='data:application/json,'+encodeURIComponent(JSON.stringify(g));a.download='study-group.json';a.click()}}>{T('Export group','تصدير المجموعة')}</button></>}</>}
export function TopBar({owner,courses,pages,t,page,ar}:{owner:string;courses:string[];pages:string[];t:(s:string)=>string;page:string;ar:boolean}){
 const [q,setQ]=useState(''),[items,setI]=useState<[string,string][]>([]),[due,setDue]=useState<any[]>([]),[open,setOpen]=useState(false)
 const tasks=async()=>(await read(owner+':tasks')??[]).filter((x:any)=>!x.done&&x.due<=new Date().toLocaleDateString('en-CA'))
 useEffect(()=>{setQ('');setOpen(false);tasks().then(setDue)},[page])
 const index=async()=>setI([...pages.map(p=>[t(p),p]),...courses.map(c=>[c,'My Courses']),...(await myFiles(owner)).map(f=>[f.name,'UniDrive']),...(await read(owner+':tasks')??[]).map((x:any)=>[x.title,'Study Planner']),...(await read(owner+':groups')??[]).map((x:any)=>[x.name,'Collaboration'])] as [string,string][])
 const hits=q?items.filter(i=>i[0].toLowerCase().includes(q.toLowerCase())).slice(0,8):[]
 return <><div className="search"><input aria-label="Search UniCloud" placeholder={ar?'ابحث في UniCloud':'Search UniCloud'} value={q} onFocus={index} onChange={e=>setQ(e.target.value)}/>{q&&<div className="drop-menu">{hits.map(([n,p],i)=><a key={i} href={'#'+p} onClick={()=>setQ('')}>{n}<small>{t(p)}</small></a>)}{!hits.length&&<span>{ar?'لا نتائج':'No results'}</span>}</div>}</div>
  <div className="bell"><button aria-label="Notifications" onClick={async()=>{setDue(await tasks());setOpen(!open)}}><Bell size={18}/>{due.length>0&&<sup>{due.length}</sup>}</button>{open&&<div className="drop-menu">{due.map(d=><a key={d.id} href="#Study Planner">{d.title}<small>{d.due}</small></a>)}{!due.length&&<span>{ar?'لا توجد إشعارات':'Nothing is due'}</span>}</div>}</div></>}
