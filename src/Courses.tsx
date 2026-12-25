import {useEffect,useState} from 'react'
import {F,read,write,run,myFiles} from './db'
import {Reader} from './Reader'
import {Cloud,Database,Cpu,Brain,Shield,Bot,Network,Smartphone,Code2,Image,Sigma,Landmark,BookOpen,Binary,Infinity as InfinityIcon,BarChart3 as ChartColumn} from 'lucide-react'
const looks:[RegExp,any,number][]=[[/cloud|السحاب/i,Cloud,220],[/database|قواعد/i,Database,160],[/operating|التشغيل/i,Cpu,25],[/intelligence|الذكاء|الآلة/i,Brain,280],[/security|أمن|امن/i,Shield,350],[/robot|الروبوت/i,Bot,190],[/شبك|network|الأشياء|الاشياء|الموزعة/i,Network,200],[/الخلوية|mobile/i,Smartphone,315],[/برمج|تطوير|software/i,Code2,250],[/صور|رسم|الوسائط/i,Image,330],[/تراكيب/,Binary,130],[/الاحتسابية/,InfinityIcon,265],[/الاحصاء/,ChartColumn,15],[/جبر|رياضيات|الاحصاء|خوارزم|تراكيب|المنطق|الاحتسابية|البيانات|بيانات/i,Sigma,45],[/العسكرية|الوطنية|الحقوق|حقوق|الريادة|التنمية|الحياتية/i,Landmark,95]]
const demo='Introduction to Cloud Computing.pdf'
export function Courses({owner,courses,ar}:{owner:string;courses:string[];ar:boolean}){
 const L=(e:string,a:string)=>ar?a:e
 const [course,setCourse]=useState(''),[list,setList]=useState<F[]>([]),[file,setFile]=useState<F>(),[q,setQ]=useState(''),[pct,setPct]=useState(0),[note,setNote]=useState('')
 const cloud=/cloud|السحاب/i.test(course),k=`${owner}:course:${course}`
 async function load(){const names:string[]=await read(k)??[];let l=(await myFiles(owner)).filter(f=>names.includes(f.name))
  if(cloud){const b=await(await fetch('./intro-cloud.pdf')).blob();l=[{key:-1,owner,name:demo,blob:new File([b],demo,{type:'application/pdf'})},...l]
   const d=await read(`${owner}:pdf:${demo}:${b.size}`);setPct(Math.round((d?.seen?.length??0)/4*100))}
  setList(l);setNote(await read(k+':note')??'')}
 useEffect(()=>{if(course&&!file)load()},[course,file])
 async function add(f?:File){if(!f)return;await run('files','readwrite',s=>s.add({owner,name:f.name,blob:f}));await write(k,[...(await read(k)??[]),f.name]);load()}
 if(file)return <><button onClick={()=>setFile(undefined)}>{L('Back to course','العودة للمادة')}</button><Reader owner={owner} ar={ar} initial={file}/></>
 if(!course)return <div className="grid">{courses.map((c,i)=>{const [,I,h]=looks.find(x=>x[0].test(c))??[0,BookOpen,(i*55+225)%360];return <button className="course" style={{'--h':h} as React.CSSProperties} key={c} onClick={()=>{setList([]);setPct(0);setCourse(c)}}><I size={44} strokeWidth={1.5}/><b>{c}</b><span>{L('Open course','فتح المادة')}</span></button>})}</div>
 return <><button onClick={()=>setCourse('')}>{L('All courses','كل المواد')}</button><h2>{course}</h2>
  {cloud&&<p>{L('Sample lecture progress','التقدم في المحاضرة التجريبية')}: {pct}% <meter max="100" value={pct}/></p>}
  <input placeholder={L('Search course files','ابحث في ملفات المادة')} value={q} onChange={e=>setQ(e.target.value)}/>
  {list.filter(f=>f.name.toLowerCase().includes(q.toLowerCase())).map(f=><button className="row lecture" key={f.name} onClick={()=>setFile(f)}>{f.name}</button>)}
  {!list.length&&<p>{L('No lectures yet. Add a PDF below.','لا توجد محاضرات بعد. أضف ملف PDF.')}</p>}
  <label>{L('Add a PDF to this course','أضف ملف PDF للمادة')} <input type="file" accept="application/pdf" onChange={e=>add(e.target.files?.[0])}/></label>
  <textarea placeholder={L('Course notes','ملاحظات المادة')} value={note} onChange={e=>{setNote(e.target.value);write(k+':note',e.target.value)}}/></>}
