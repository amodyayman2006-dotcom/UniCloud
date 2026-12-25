import {useEffect,useState} from 'react'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import * as pdf from 'pdfjs-dist';import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import {read,write,myFiles,F} from './db'
pdf.GlobalWorkerOptions.workerSrc=worker
type L={ar:boolean;owner:string}
export async function logVisit(owner:string,page:string){await write(owner+':activity',[{page,at:Date.now()},...(await read(owner+':activity')??[])].slice(0,500))}
export function Profile({owner,ar,name,courses,photo,onPhoto,onName}:L&{onName:(n:string)=>void;name:string;courses:string[];photo:string;onPhoto:(p:string)=>void}){
 const T=(e:string,a:string)=>ar?a:e,[pre,setPre]=useState(''),[s,set]=useState({mb:'0',files:[] as string[],log:[] as any[],marks:[] as number[],ach:[] as [string,boolean][]})
 useEffect(()=>{(async()=>{const f=await myFiles(owner),g=(k:string)=>read(owner+':'+k),pdfs=await Promise.all(['cloud','x'].slice(0,1).map(async()=>{const size=(await(await fetch('./intro-cloud.pdf')).blob()).size;return g('pdf:Introduction to Cloud Computing.pdf:'+size)}))
  const d=pdfs[0],vm=await g('lab:vm'),db=await g('lab:db'),dr=await g('lab:dr'),arch=await g('arch'),tasks=await g('tasks')??[]
  set({mb:(f.reduce((n,x)=>n+x.blob.size,0)/1048576).toFixed(2),files:f.slice(-5).map(x=>x.name),log:(await g('activity')??[]).slice(0,8),marks:d?.marks??[],ach:[[T('Finished the sample lecture','أنهيت المحاضرة التجريبية'),d?.seen?.length>=4],[T('Created a virtual machine','أنشأت جهازًا افتراضيًا'),!!vm?.length],[T('Saved an architecture','حفظت بنية سحابية'),!!arch&&Object.keys(arch).length>0],[T('Changed a database','عدّلت قاعدة بيانات'),!!db&&(db.students?.rows.length!==2||Object.keys(db).length>1)],[T('Survived a disaster','تعافيت من كارثة'),!!dr?.log.length],[T('Completed a task','أنجزت مهمة'),tasks.some((t:any)=>t.done)],[T('Uploaded a file','رفعت ملفًا'),f.length>0]]})})()},[])
 const pick=(f?:File)=>{if(!f)return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),m=Math.min(i.width,i.height);c.width=c.height=256;c.getContext('2d')!.drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,256,256);setPre(c.toDataURL('image/jpeg',.85))};i.src=URL.createObjectURL(f)}
 const save=(p:string)=>{write(owner+':photo',p);onPhoto(p);setPre('')},got=s.ach.filter(a=>a[1]).length
 return <><div className="card profile">{pre||photo?<img src={pre||photo} alt=""/>:<div className="avatar">{name[0]}</div>}<h2>{name}</h2>{owner!=='guest'&&<form className="row" onSubmit={(e:any)=>{e.preventDefault();const v=e.target.dn.value.trim();if(v){write(owner+':name',v);onName(v)}}}><input name="dn" defaultValue={name} aria-label="Display name"/><button>{T('Save name','حفظ الاسم')}</button></form>}
   <label>{T('Change photo','تغيير الصورة')} <input type="file" accept="image/*" onChange={e=>pick(e.target.files?.[0])}/></label>
   <div className="row">{pre&&<button className="primary" onClick={()=>save(pre)}>{T('Save photo','حفظ الصورة')}</button>}{photo&&<button onClick={()=>save('')}>{T('Remove photo','إزالة الصورة')}</button>}</div></div>
  <h2>{T('Achievements','الإنجازات')} {got}/{s.ach.length}</h2><div className="grid">{s.ach.map(([n,ok])=><div className={'card badge'+(ok?' won':'')} key={n}>{ok?'🏆':'🔒'} {n}</div>)}</div>
  <div className="grid"><div className="card"><b>{T('Courses','المواد')}</b>{courses.map(c=><p key={c}>{c}</p>)}</div><div className="card"><b>{T('Storage','التخزين')}: {s.mb} MB</b>{s.files.map((f,i)=><p key={i}>{f}</p>)}</div>
   <div className="card"><b>{T('Sample lecture bookmarks','إشارات المحاضرة التجريبية')}</b><p>{s.marks.join(', ')||'-'}</p></div><div className="card"><b>{T('Recent activity','آخر النشاطات')}</b>{s.log.map(x=><p key={x.at}><a href={'#'+x.page}>{x.page}</a> <small>{new Date(x.at).toLocaleTimeString(ar?'ar':'en')}</small></p>)}</div></div></>}
export function Analytics({owner,ar}:L){
 const T=(e:string,a:string)=>ar?a:e,[log,set]=useState<any[]>([]),[days,setD]=useState(7),[n,setN]=useState<[string,number][]>([])
 useEffect(()=>{(async()=>{set(await read(owner+':activity')??[]);const f=await myFiles(owner);setN([[T('Files','الملفات'),f.length],[T('Folders used','المجلدات'),new Set(f.map(x=>x.folder??'University')).size],['VMs',(await read(owner+':lab:vm'))?.length??0],[T('Architectures','البنى'),Object.keys(await read(owner+':arch')??{}).length],[T('Function calls','استدعاءات'),(await read(owner+':lab:fn'))?.length??0]])})()},[])
 const since=days===1?new Date().setHours(0,0,0,0):days?Date.now()-days*864e5:0,count:Record<string,number>={};for(const x of log)if(x.at>=since)count[x.page]=(count[x.page]??0)+1
 const data=Object.entries(count).map(([page,visits])=>({page,visits}))
 return <><div className="grid">{n.map(([l,v])=><div className="card stat" key={l}><b>{v}</b>{l}</div>)}</div><div className="row">{[[1,T('Today','اليوم')],[7,T('7 days','7 أيام')],[30,T('30 days','30 يومًا')],[0,T('All time','الكل')]].map(([d,l])=><button key={d} className={d===days?'primary':''} onClick={()=>setD(+d)}>{l}</button>)}</div>
  <p>{T('Page visits recorded in this browser.','زيارات الصفحات المسجلة في هذا المتصفح.')}</p><div className="card" dir="ltr"><ResponsiveContainer width="100%" height={Math.max(220,data.length*36)}><BarChart data={data} layout="vertical"><XAxis type="number" allowDecimals={false}/><YAxis type="category" dataKey="page" width={120} tick={{fontSize:11}}/><Tooltip/><Bar dataKey="visits" fill="#4263EB" radius={6}/></BarChart></ResponsiveContainer></div></>}
const words=(s:string):string[]=>s.toLowerCase().match(/[\p{L}]{4,}/gu)??[]
export function Assistant({owner,ar}:L){
 const T=(e:string,a:string)=>ar?a:e,[files,setF]=useState<F[]>([]),[src,setS]=useState<{p:number;t:string}[]>([]),[q,setQ]=useState(''),[mode,setM]=useState(''),[flip,setFlip]=useState<number[]>([]),[busy,setB]=useState(false),[err,setE]=useState('')
 useEffect(()=>{myFiles(owner).then(a=>setF(a.filter(f=>/\.pdf$/i.test(f.name))))},[])
 async function load(v:string){setS([]);setM('');setE('');if(!v)return;setB(true);try{const blob=v==='demo'?await(await fetch('./intro-cloud.pdf')).blob():files.find(f=>f.key===+v)!.blob,doc=await pdf.getDocument({data:await blob.arrayBuffer()}).promise,out=[] as {p:number;t:string}[]
  for(let p=1;p<=doc.numPages;p++){const c=await(await doc.getPage(p)).getTextContent();for(const t of c.items.map((x:any)=>x.str).join(' ').split(/(?<=[.?!؟])\s+/))if(words(t).length>3&&t.length<260&&!t.includes('not official'))out.push({p,t})}
  setS(out);if(!out.length)setE(T('No readable text in this file.','لا يوجد نص قابل للقراءة.'))}catch{setE(T('Could not read this file.','تعذّرت قراءة الملف.'))}setB(false)}
 const freq:Record<string,number>={};for(const s of src)for(const w of words(s.t))freq[w]=(freq[w]??0)+1
 const score=(s:{t:string})=>words(s.t).reduce((a,w)=>a+freq[w],0)/words(s.t).length,top=[...src].sort((a,b)=>score(b)-score(a)).slice(0,6).sort((a,b)=>a.p-b.p)
 const found=q?src.map(s=>({s,n:words(q).filter(w=>s.t.toLowerCase().includes(w)).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,5).map(x=>x.s):[]
 const card=(s:string)=>{const k=words(s).sort((a,b)=>b.length-a.length)[0];return[s.replace(new RegExp(k,'i'),'_____'),k]}
 return <><p>{T('A local study helper that searches your PDF text. It is not an AI model.','مساعد محلي يبحث في نص ملفاتك، وليس نموذج ذكاء اصطناعي.')}</p>
  <select aria-label="Source" onChange={e=>load(e.target.value)}><option value="">{T('Choose a document','اختر ملفًا')}</option><option value="demo">Introduction to Cloud Computing</option>{files.map(f=><option key={f.key} value={f.key}>{f.name}</option>)}</select>
  <p role="status">{busy?T('Reading…','جارٍ القراءة…'):err}</p>
  {src.length>0&&<><div className="row"><input aria-label="Question" value={q} placeholder={T('Ask about a term, e.g. elasticity','اسأل عن مصطلح')} onChange={e=>{setQ(e.target.value);setM('')}}/><button className="primary" onClick={()=>{setM('sum');setQ('')}}>{T('Summarise','تلخيص')}</button><button onClick={()=>{setM('cards');setQ('');setFlip([])}}>{T('Flashcards','بطاقات مراجعة')}</button></div>
   {(q?found:mode==='sum'?top:[]).map((s,i)=><div className="card bubble" key={i}>{s.t} <small>{T('Page','صفحة')} {s.p}</small></div>)}{q&&!found.length&&<p>{T('No matching sentence.','لا توجد جملة مطابقة.')}</p>}
   {mode==='cards'&&<div className="grid">{top.map((s,i)=>{const [front,back]=card(s.t);return <button className="card flash" key={i} onClick={()=>setFlip(flip.includes(i)?flip.filter(x=>x!==i):[...flip,i])}>{flip.includes(i)?back:front}</button>})}</div>}</>}</>}
