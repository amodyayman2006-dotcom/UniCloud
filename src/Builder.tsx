import {useEffect,useRef,useState} from 'react'
import {read,write} from './db'
const kinds:Record<string,[string,string,number]>={users:['Users','#475569',0],gateway:['Gateway','#0e7490',18],firewall:['Firewall','#b91c1c',20],router:['Router','#7c3aed',10],lb:['Load Balancer','#4263eb',22],vm:['Virtual Machine','#2563eb',35],fn:['Serverless','#c2410c',5],db:['Database','#047857',60],storage:['Object Storage','#a16207',8],backup:['Backup','#4d7c0f',12],monitor:['Monitoring','#be185d',9]}
type N={id:number;k:string;x:number;y:number;name:string};type D={nodes:N[];edges:number[][]}
const make=(rows:string[][],links:string):D=>{let id=0;const nodes=rows.flatMap((r,c)=>r.map((k,i)=>({id:++id,k,x:80+c*(740/Math.max(1,rows.length-1)),y:250+(i-(r.length-1)/2)*110,name:kinds[k][0]})));return{nodes,edges:links.split(' ').map(l=>l.split('-').map(Number))}}
const templates:Record<string,D>={'Basic web app':make([['users'],['vm'],['db']],'1-2 2-3'),'Three-tier':make([['users'],['lb'],['vm','vm'],['db']],'1-2 2-3 2-4 3-5 4-5'),'High availability':make([['users'],['lb','lb'],['vm','vm'],['db','db']],'1-2 1-3 2-4 2-5 3-4 3-5 4-6 4-7 5-6 5-7'),'Serverless':make([['users'],['gateway'],['fn','fn'],['db','storage']],'1-2 2-3 2-4 3-5 4-5 3-6 4-6'),'Backup & recovery':make([['users'],['firewall'],['vm'],['db'],['backup','monitor']],'1-2 2-3 3-4 4-5 3-6')}
function reach(d:D,down:number[]){const seen=new Set(d.nodes.filter(n=>n.k==='users'&&!down.includes(n.id)).map(n=>n.id)),q=[...seen]
 while(q.length){const a=q.pop()!;for(const [x,y] of d.edges){const b=x===a?y:y===a?x:0;if(b&&!seen.has(b)&&!down.includes(b)){seen.add(b);q.push(b)}}}
 return d.nodes.some(n=>seen.has(n.id)&&['db','storage','fn'].includes(n.k))}
export function Builder({owner,ar}:{owner:string;ar:boolean}){
 const L=(e:string,a:string)=>ar?a:e,key=owner+':arch'
 const [d,setD]=useState<D>(templates['Three-tier']),[ready,setReady]=useState(false),[saved,setSaved]=useState<Record<string,D>>({}),[mode,setMode]=useState('move'),[sel,setSel]=useState(0),[down,setDown]=useState<number[]>([]),[view,setView]=useState({x:0,y:0,z:1}),[name,setName]=useState('')
 const svg=useRef<SVGSVGElement>(null),drag=useRef<{id:number;x:number;y:number}|null>(null)
 useEffect(()=>{Promise.all([read(key+':now'),read(key)]).then(([c,s])=>{if(c)setD(c);setSaved(s??{});setReady(true)})},[])
 useEffect(()=>{if(ready)write(key+':now',d)},[d,ready])
 const at=(e:React.PointerEvent)=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());return{x:p.x,y:p.y}}
 const press=(e:React.PointerEvent,n:N)=>{e.stopPropagation()
  if(mode==='link'){if(sel&&sel!==n.id){if(!d.edges.some(([a,b])=>a+b===sel+n.id&&(a===sel||b===sel)))setD({...d,edges:[...d.edges,[sel,n.id]]});setSel(0)}else setSel(n.id)}
  else if(mode==='chaos')setDown(down.includes(n.id)?down.filter(x=>x!==n.id):[...down,n.id])
  else{setSel(n.id);drag.current={id:n.id,...at(e)};svg.current!.setPointerCapture(e.pointerId)}}
 const move=(e:React.PointerEvent)=>{const g=drag.current;if(!g)return;const p=at(e),dx=p.x-g.x,dy=p.y-g.y
  if(!g.id)setView(v=>({...v,x:v.x-dx,y:v.y-dy}));else{g.x=p.x;g.y=p.y;setD(v=>({...v,nodes:v.nodes.map(n=>n.id===g.id?{...n,x:n.x+dx,y:n.y+dy}:n)}))}}
 const add=(k:string)=>{const id=Math.max(0,...d.nodes.map(n=>n.id))+1;setD({...d,nodes:[...d.nodes,{id,k,x:view.x+150+(id*67)%500,y:view.y+80+(id*53)%330,name:kinds[k][0]}]});setSel(id)}
 const load=(x:D)=>{setD(x);setDown([]);setSel(0);setView({x:0,y:0,z:1})}
 const online=reach(d,down),spof=reach(d,[])?d.nodes.filter(n=>n.k!=='users'&&!reach(d,[n.id])):[]
 const has=(k:string)=>d.nodes.some(n=>n.k===k&&d.edges.some(e=>e.includes(n.id)))
 const exposed=d.edges.some(e=>{const k=e.map(i=>d.nodes.find(n=>n.id===i)?.k);return k.includes('users')&&k.includes('db')})
 const tips=[!reach(d,[])&&L('Users cannot reach any data or function.','المستخدمون لا يصلون إلى أي بيانات.'),spof.length&&L('Single points of failure: ','نقاط فشل وحيدة: ')+spof.map(n=>n.name).join(', '),exposed&&L('The database is directly exposed to users.','قاعدة البيانات مكشوفة للمستخدمين مباشرة.'),!has('firewall')&&L('Add a firewall.','أضف جدارًا ناريًا.'),!has('backup')&&L('Add a backup.','أضف نسخًا احتياطيًا.'),!has('monitor')&&L('Add monitoring.','أضف نظام مراقبة.')].filter(Boolean) as string[]
 const score=Math.max(0,100-(reach(d,[])?0:50)-Math.min(30,spof.length*10)-(exposed?20:0)-['firewall','backup','monitor'].filter(k=>!has(k)).length*7)
 const file=(href:string,n:string)=>{const a=document.createElement('a');a.href=href;a.download=n;a.click()}
 const png=()=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=1800;c.height=1000;const x=c.getContext('2d')!;x.fillStyle='#fff';x.fillRect(0,0,1800,1000);x.drawImage(i,0,0,1800,1000);file(c.toDataURL(),'architecture.png')};const s=svg.current!.cloneNode(true) as SVGSVGElement;s.setAttribute('width','1800');s.setAttribute('height','1000');i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s))}
 return <><div className="row">{Object.keys(templates).map(t=><button key={t} onClick={()=>load(templates[t])}>{t}</button>)}</div>
  <div className="row">{Object.entries(kinds).map(([k,[n,c]])=><button key={k} style={{borderColor:c,borderWidth:2}} onClick={()=>add(k)}>+ {n}</button>)}</div>
  <div className="row">{[['move',L('Move','تحريك')],['link',L('Connect','توصيل')],['chaos',L('Break it','اختبار الأعطال')]].map(([m,v])=><button key={m} className={mode===m?'primary':''} onClick={()=>{setMode(m);setSel(0)}}>{v}</button>)}
   <button disabled={!sel} onClick={()=>{setD({nodes:d.nodes.filter(n=>n.id!==sel),edges:d.edges.filter(e=>!e.includes(sel))});setSel(0)}}>{L('Delete','حذف')}</button>
   <input disabled={!sel} aria-label="Node name" placeholder={L('Node name','اسم العنصر')} value={d.nodes.find(n=>n.id===sel)?.name??''} onChange={e=>setD({...d,nodes:d.nodes.map(n=>n.id===sel?{...n,name:e.target.value}:n)})}/>
   <button onClick={()=>setView({...view,z:Math.min(2.5,view.z*1.25)})}>+</button><button onClick={()=>setView({...view,z:Math.max(.5,view.z/1.25)})}>−</button><button onClick={()=>load({nodes:[],edges:[]})}>{L('Clear','مسح')}</button></div>
  <svg ref={svg} className="canvas" xmlns="http://www.w3.org/2000/svg" direction="ltr" viewBox={`${view.x} ${view.y} ${900/view.z} ${500/view.z}`} onPointerDown={e=>{drag.current={id:0,...at(e)};setSel(0);svg.current!.setPointerCapture(e.pointerId)}} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
   {d.edges.map(([a,b])=>{const A=d.nodes.find(n=>n.id===a),B=d.nodes.find(n=>n.id===b);if(!A||!B)return null;const bad=down.includes(a)||down.includes(b),p=`M${A.x} ${A.y}L${B.x} ${B.y}`;return <g key={a+'-'+b}><path d={p} stroke={bad?'#fca5a5':'#94a3b8'} strokeWidth="3"/>{!bad&&<circle r="5" fill="#4263eb"><animateMotion path={p} dur="1.8s" repeatCount="indefinite"/></circle>}</g>})}
   {d.nodes.map(n=><g key={n.id} data-node={n.k} transform={`translate(${n.x} ${n.y})`} onPointerDown={e=>press(e,n)} style={{cursor:'pointer'}}><rect x="-62" y="-30" width="124" height="60" rx="16" fill={down.includes(n.id)?'#9ca3af':kinds[n.k][1]} stroke={sel===n.id?'#f59e0b':'none'} strokeWidth="5"/><text textAnchor="middle" y="5" fill="#fff" fontSize="13" fontFamily="sans-serif">{down.includes(n.id)?'✕ ':''}{n.name}</text></g>)}
  </svg>
  <div className="grid"><div className="card"><h2>{score}/100</h2>{L('Resilience score (teaching rules)','درجة المتانة (قواعد تعليمية)')}<meter max="100" low={50} high={80} optimum={100} value={score}/></div>
   <div className="card"><h2>{online?L('Online','تعمل'):L('Offline','متوقفة')}</h2>{down.length} {L('parts broken','عناصر معطلة')}</div><div className="card"><h2>${d.nodes.reduce((s,n)=>s+kinds[n.k][2],0)}</h2>{L('Per month, made-up demo prices','شهريًا، أسعار تجريبية')}</div></div>
  {tips.map(t=><p key={t}>• {t}</p>)}
  <div className="row"><input placeholder={L('Design name','اسم التصميم')} value={name} onChange={e=>setName(e.target.value)}/><button onClick={()=>{const s={...saved,[name||'Design '+(Object.keys(saved).length+1)]:d};setSaved(s);write(key,s)}}>{L('Save design','حفظ التصميم')}</button>{Object.keys(saved).map(k=><button key={k} onClick={()=>load(saved[k])}>↺ {k}</button>)}
   <button onClick={png}>{L('Export image','تصدير صورة')}</button><button onClick={()=>file('data:application/json,'+encodeURIComponent(JSON.stringify(d)),'architecture.json')}>JSON</button></div></>}
