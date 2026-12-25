import {useEffect,useRef,useState} from 'react'
import {read,myFiles} from './db'
import {Scaling} from './Tools'
import {Balancer} from './Balancer'
export function Home({owner,name,courses,ar}:{owner:string;name:string;courses:number;ar:boolean}){
 const L=(e:string,a:string)=>ar?a:e,svg=useRef<SVGSVGElement>(null),drag=useRef({i:-1,moved:false})
 const [nodes,set]=useState([[90,150,'Users'],[270,150,'Balancer'],[480,55,'Web 1'],[480,150,'Web 2'],[480,245,'Web 3'],[650,150,'Database']].map(([x,y,n])=>({x:+x,y:+y,n:String(n),up:true})))
 const [lab,setLab]=useState('scale')
 const [load,setLoad]=useState(300),[stat,setStat]=useState({files:0,tasks:0})
 useEffect(()=>{Promise.all([myFiles(owner),read(owner+':tasks')]).then(([f,t])=>setStat({files:f.length,tasks:(t??[]).filter((x:any)=>!x.done).length}))},[])
 const web=nodes.slice(2,5).filter(n=>n.up).length,ok=nodes[1].up&&nodes[5].up&&web>0,each=ok?Math.round(load/web):0
 const links=[[0,1],[1,2],[1,3],[1,4],[2,5],[3,5],[4,5]]
 return <><div className="hero"><p>{L('Welcome','أهلًا')}, {name}</p><h2>{L('Your Academic World. In One Cloud.','عالمك الأكاديمي في سحابة واحدة.')}</h2>
  <p>{L('Drag the parts of this cloud. Click a server to break it.','اسحب أجزاء السحابة، واضغط على خادم لتعطيله.')}</p>
  <svg ref={svg} viewBox="0 0 740 300" direction="ltr" onPointerMove={e=>{const {i}=drag.current;if(i<0)return;const r=svg.current!.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*740,y=(e.clientY-r.top)/r.height*300;if(Math.hypot(x-nodes[i].x,y-nodes[i].y)>4)drag.current.moved=true;if(drag.current.moved)set(v=>v.map((n,j)=>j===i?{...n,x,y}:n))}} onPointerUp={()=>drag.current.i=-1}>
   {links.map(([a,b])=>{const A=nodes[a],B=nodes[b],live=ok&&A.up&&B.up,d=`M${A.x} ${A.y}L${B.x} ${B.y}`;return <g key={a+'-'+b}><path d={d} stroke="#ffffff55" strokeWidth="2"/>{live&&<circle r="5" fill="#7ef0c0"><animateMotion path={d} dur={Math.max(.4,600/(load+1))+'s'} repeatCount="indefinite"/></circle>}</g>})}
   {nodes.map((n,i)=><g key={n.n} className="node" transform={`translate(${n.x} ${n.y})`} onPointerDown={e=>{drag.current={i,moved:false};svg.current!.setPointerCapture(e.pointerId)}} onClick={()=>{}} onPointerUp={()=>{if(!drag.current.moved)set(v=>v.map((m,j)=>j===i&&i>0?{...m,up:!m.up}:m))}}><circle r="34" fill={n.up?'#fff':'#ff8787'}/><text textAnchor="middle" y="4">{n.n}</text></g>)}
  </svg>
  <label>{L('Traffic','حركة الطلبات')}: {load} req/s <input type="range" min="50" max="900" value={load} onChange={e=>setLoad(+e.target.value)}/></label>
  <p role="status">{ok?`${L('Online. Each web server handles','تعمل. كل خادم يعالج')} ${each} req/s${each>200?L(' (overloaded)',' (حمل زائد)'):''}`:L('Service is down. Click a red part to restore it.','الخدمة متوقفة. اضغط على الجزء الأحمر لإصلاحه.')} | {L('Simulation','محاكاة')}</p></div>
  <div className="grid">{[[courses,L('Courses','المواد'),'My Courses'],[stat.files,L('Files in UniDrive','ملفاتك'),'UniDrive'],[stat.tasks,L('Open tasks','مهام مفتوحة'),'Study Planner'],['▶',L('Auto scaling lab','مختبر التوسع'),'Auto Scaling']].map(([v,l,p])=><a className="card stat" key={p} href={'#'+p}><b>{v}</b>{l}</a>)}</div>
  <div className="card"><h2>{L('Try a lab right here','جرّب مختبرًا من هنا')}</h2><div className="row">{[['scale',L('Auto scaling','التوسع التلقائي')],['lb',L('Load balancing','موازنة الأحمال')]].map(([k,v])=><button key={k} className={lab===k?'primary':''} onClick={()=>setLab(k)}>{v}</button>)}</div>{lab==='scale'?<Scaling ar={ar}/>:<Balancer lang={ar?'ar':'en'}/>}</div></>}
