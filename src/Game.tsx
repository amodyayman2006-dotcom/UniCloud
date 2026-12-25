import {useEffect,useState} from 'react'
const start={time:60,servers:2,load:200,money:100,health:100,score:0,event:'',on:false}
export function Game({ar}:{ar:boolean}){
 const T=(e:string,a:string)=>ar?a:e,[g,set]=useState(start),best=+(localStorage['uc:best']??0)
 useEffect(()=>{if(!g.on)return;const i=setInterval(()=>set(s=>{let {load,servers,event}=s;const r=Math.random();event=''
   if(r<.12){load+=300;event='spike'}else if(r<.2&&servers>0){servers--;event='crash'}else load=Math.max(100,load+Math.round(Math.random()*120-55))
   const over=load>servers*200,health=Math.max(0,Math.min(100,s.health+(over?-9:3))),money=s.money+Math.min(load,servers*200)/100-servers*1.5,time=s.time-1,score=s.score+(over?0:10),on=time>0&&health>0&&money>0
   if(!on)localStorage['uc:best']=Math.max(+(localStorage['uc:best']??0),score)
   return{time,servers,load,money,health,score,event,on}}),1000);return()=>clearInterval(i)},[g.on])
 return <div className={'game '+g.event}><h2>{T('Keep the university site alive for 60 seconds','أبقِ موقع الجامعة يعمل 60 ثانية')}</h2>
  <p>{T('Each server handles 200 requests and costs money. Too few crash the site, too many empty the budget.','كل خادم يتحمل 200 طلب ويكلّف مالًا. القليل يُسقط الموقع والكثير يفرغ الميزانية.')}</p>
  <div className="grid">{[[T('Time','الوقت'),g.time],[T('Requests','الطلبات'),g.load],[T('Budget','الميزانية'),'$'+Math.round(g.money)],[T('Score','النقاط'),g.score],[T('Best','الأفضل'),Math.max(best,g.score)]].map(([l,v])=><div className="card stat" key={l}><b>{v}</b>{l}</div>)}</div>
  <p>{T('Site health','صحة الموقع')} <meter max="100" low={35} high={70} optimum={100} value={g.health}/></p>
  <p role="status" className="alert">{g.event==='spike'?T('⚡ Traffic spike!','⚡ ضغط مفاجئ!'):g.event==='crash'?T('💥 A server crashed!','💥 تعطّل خادم!'):!g.on&&g.time<60?(g.time===0&&g.health>0&&g.money>0?T('🏆 You saved the site!','🏆 أنقذت الموقع!'):g.health<=0?T('The site went down.','سقط الموقع.'):T('Out of budget.','نفدت الميزانية.')):''}</p>
  <div className="racks">{Array.from({length:g.servers},(_,i)=><span key={i} className={g.load>g.servers*200?'hot':''}>🖥</span>)}</div>
  <div className="row">{g.on?<><button className="primary" onClick={()=>set(s=>({...s,servers:Math.min(12,s.servers+1)}))}>+ {T('Server','خادم')}</button><button onClick={()=>set(s=>({...s,servers:Math.max(0,s.servers-1)}))}>− {T('Server','خادم')}</button></>:<button className="primary" onClick={()=>set({...start,on:true})}>{T('Start the challenge','ابدأ التحدي')}</button>}</div></div>}
export function Gpa({courses,ar,owner}:{courses:string[];ar:boolean;owner:string}){
 const k='uc:gpa:'+owner,[v,set]=useState<Record<string,{m:string;h:string}>>(()=>JSON.parse(localStorage[k]??'{}'))
 const up=(c:string,p:object)=>{const n={...v,[c]:Object.assign({m:'',h:'3'},v[c],p)};set(n);localStorage[k]=JSON.stringify(n)}
 const used=courses.filter(c=>v[c]?.m),hours=used.reduce((a,c)=>a+ +v[c].h,0),avg=hours?used.reduce((a,c)=>a+Math.min(100,+v[c].m)*+v[c].h,0)/hours:0
 return <><div className="card stat"><b>{avg.toFixed(2)}%</b>{ar?'المعدل الفصلي المتوقع':'Expected term average'}<meter max="100" value={avg}/></div>{courses.map(c=><div className="row" key={c}><span>{c}</span><input type="number" min="0" max="100" aria-label={'Mark '+c} placeholder={ar?'العلامة':'Mark'} value={v[c]?.m??''} onChange={e=>up(c,{m:e.target.value})}/><select aria-label={'Hours '+c} value={v[c]?.h??'3'} onChange={e=>up(c,{h:e.target.value})}>{[1,2,3,4].map(h=><option key={h} value={h}>{h} {ar?'ساعات':'h'}</option>)}</select></div>)}</>}
