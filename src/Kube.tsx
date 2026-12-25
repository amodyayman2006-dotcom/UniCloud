import {useEffect,useState} from 'react'
type Pod={id:number;v:number;age:number}
export function Kube({ar}:{ar:boolean}){
 const T=(e:string,a:string)=>ar?a:e,[s,set]=useState({want:3,v:1,next:4,pods:[1,2,3].map(id=>({id,v:1,age:2})) as Pod[],log:[] as string[]})
 useEffect(()=>{const i=setInterval(()=>set(c=>{let pods=c.pods.map(p=>({...p,age:p.age+1})),next=c.next,log=c.log;const old=pods.find(p=>p.v!==c.v),ready=pods.every(p=>p.age>1)
   if(pods.length<c.want){log=[`+ pod-${next} (v${c.v})`,...log];pods=[...pods,{id:next++,v:c.v,age:0}]}else if(pods.length>c.want){const p=old??pods[pods.length-1];log=[`- pod-${p.id}`,...log];pods=pods.filter(x=>x!==p)}else if(old&&ready){log=[`↻ pod-${old.id} → pod-${next} (v${c.v})`,...log];pods=[...pods.filter(x=>x!==old),{id:next++,v:c.v,age:0}]}
   return{...c,pods,next,log:log.slice(0,6)}}),900);return()=>clearInterval(i)},[])
 return <><p>{T('Kubernetes simulation. Tap a pod to kill it and watch the cluster heal itself.','محاكاة Kubernetes: اضغط على Pod لتعطيله وشاهد النظام يصلح نفسه.')}</p>
  <div className="row">{T('Replicas','النسخ')}: <button onClick={()=>set(c=>({...c,want:Math.max(1,c.want-1)}))}>−</button><b>{s.want}</b><button onClick={()=>set(c=>({...c,want:Math.min(10,c.want+1)}))}>+</button><button className="primary" onClick={()=>set(c=>({...c,v:c.v+1}))}>🚀 {T('Deploy new version','نشر إصدار جديد')} v{s.v+1}</button></div>
  <div className="pods">{s.pods.map(p=><button key={p.id} className={'pod v'+p.v%3+(p.age<2?' starting':'')} onClick={()=>set(c=>({...c,pods:c.pods.filter(x=>x.id!==p.id),log:[`💥 pod-${p.id}`,...c.log]}))}>pod-{p.id}<small>v{p.v} {p.age<2?'⏳':'✓'}</small></button>)}</div>
  <div className="card" dir="ltr">{s.log.map((l,i)=><div key={i}>{l}</div>)}</div></>}
const qs:[string,string,number][]=[['You rent an empty virtual machine and install everything.','تستأجر جهازًا افتراضيًا فارغًا وتثبّت كل شيء.',0],['You upload your code and the platform runs it.','ترفع الكود فقط والمنصة تشغّله.',1],['You write email in a web browser.','تكتب بريدك من المتصفح.',2],['A university rents raw disks and networks.','جامعة تستأجر أقراصًا وشبكات خام.',0],['A managed database: you only design tables.','قاعدة بيانات مُدارة: تصمم الجداول فقط.',1],['Students edit a shared document online.','طلاب يحررون مستندًا مشتركًا على الإنترنت.',2]]
export function Models({ar}:{ar:boolean}){
 const [i,set]=useState(0),[score,setS]=useState(0),[pick,setP]=useState<number|null>(null),names=['IaaS','PaaS','SaaS'],q=qs[i]
 if(!q)return <div className="card stat"><b>{score}/{qs.length}</b><button className="primary" onClick={()=>{set(0);setS(0)}}>{ar?'العب مرة أخرى':'Play again'}</button></div>
 return <><div className="card"><small>{i+1}/{qs.length}</small><h2>{ar?q[1]:q[0]}</h2><div className="row">{names.map((n,j)=><button key={n} disabled={pick!==null} className={pick!==null&&j===q[2]?'primary':''} onClick={()=>{setP(j);if(j===q[2])setS(score+1)}}>{n}</button>)}</div>{pick!==null&&<><p>{pick===q[2]?'✅':'❌'} {names[q[2]]}</p><button onClick={()=>{setP(null);set(i+1)}}>{ar?'التالي':'Next'}</button></>}</div></>}
