import {useEffect,useState} from 'react'
const init=()=>[1,2,3].map(id=>({id,up:true,n:0}))
export function Balancer({lang}:{lang:string}){
 const ar=lang==='ar',[s,set]=useState({nodes:init(),turn:0,failed:0}),[on,setOn]=useState(false)
 useEffect(()=>{if(!on)return;const x=setInterval(()=>set(v=>{const up=v.nodes.filter(n=>n.up);if(!up.length)return{...v,failed:v.failed+1};const id=up[v.turn%up.length].id;return{...v,turn:v.turn+1,nodes:v.nodes.map(n=>n.id===id?{...n,n:n.n+1}:n)}}),400);return()=>clearInterval(x)},[on])
 return <><p>{ar?'محاكاة تعليمية: توزيع دوري (Round Robin). أوقف خادمًا وشاهد إعادة التوزيع.':'Educational simulation: Round Robin sends each request to the next healthy server. Disable one and watch.'}</p>
  <button className="primary" onClick={()=>setOn(!on)}>{on?(ar?'إيقاف':'Stop'):(ar?'ابدأ':'Start')}</button> <button onClick={()=>{setOn(false);set({nodes:init(),turn:0,failed:0})}}>{ar?'إعادة':'Reset'}</button>
  <div className="grid">{s.nodes.map(n=><div className="card" key={n.id}><b>Server {n.id}</b><meter max={Math.max(1,s.turn)} value={n.n}/><p>{n.n} {ar?'طلب':'requests'}</p><button onClick={()=>set(v=>({...v,nodes:v.nodes.map(x=>x.id===n.id?{...x,up:!x.up}:x)}))}>{n.up?(ar?'تعطيل':'Disable'):(ar?'تفعيل':'Enable')}</button></div>)}</div>
  <p>{ar?'المعالجة':'Processed'}: {s.turn} | {ar?'الفاشلة':'Failed'}: {s.failed}</p></>}
