import {useEffect,useRef,useState} from 'react'
import * as pdf from 'pdfjs-dist';import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import {PDFDocument,rgb,LineCapStyle} from 'pdf-lib'
import {F,myFiles,read,write,run} from './db'
pdf.GlobalWorkerOptions.workerSrc=worker
type Line={c:string;w:number;a:number;p:number[][]}
type Data={last:number;marks:number[];notes:Record<number,string>;lines:Record<number,Line[]>;texts?:Record<number,{x:number;y:number;s:string}[]>;seen?:number[]}
const blank=():Data=>({last:1,marks:[],notes:{},lines:{}})
function Thumb({doc,p,on,go}:{doc:pdf.PDFDocumentProxy;p:number;on:boolean;go:(p:number)=>void}){const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{let t:pdf.RenderTask|undefined,off=false;doc.getPage(p).then(g=>{if(off)return;const c=ref.current!,v=g.getViewport({scale:.15});c.width=v.width;c.height=v.height;t=g.render({canvasContext:c.getContext('2d')!,viewport:v});t.promise.catch(()=>{})});return()=>{off=true;t?.cancel()}},[doc])
 return <button className={on?'on':''} aria-label={'Thumbnail '+p} onClick={()=>go(p)}><canvas ref={ref}/><small>{p}</small></button>}
export function Reader({owner,ar,initial}:{owner:string;ar:boolean;initial?:F}){
 const L=(e:string,a:string)=>ar?a:e
 const [files,setFiles]=useState<F[]>([]),[file,setFile]=useState<F>(),[doc,setDoc]=useState<pdf.PDFDocumentProxy>(),[n,setN]=useState(1),[zoom,setZoom]=useState(1),[tool,setTool]=useState(''),[color,setColor]=useState('#e11d48'),[d,setD]=useState<Data>(blank),[err,setErr]=useState('')
 const canvas=useRef<HTMLCanvasElement>(null),line=useRef<Line|null>(null),[,redraw]=useState(0)
 const key=file?`${owner}:pdf:${file.name}:${file.blob.size}`:''
 const load=()=>myFiles(owner).then(a=>setFiles(a.filter(f=>/\.pdf$/i.test(f.name))))
 useEffect(()=>{load();if(initial)open(initial)},[])
 const [undone,setUndone]=useState<Record<number,Line[]>>({}),[q,setQ]=useState(''),[hits,setHits]=useState<number[]|null>(null)
 useEffect(()=>{if(doc&&!d.seen?.includes(n))save({...d,seen:[...(d.seen??[]),n]})},[doc,n,d])
 async function open(f:F){try{const x=await pdf.getDocument({data:await f.blob.arrayBuffer()}).promise,s:Data=await read(`${owner}:pdf:${f.name}:${f.blob.size}`)??blank();setFile(f);setD(s);setN(Math.min(s.last,x.numPages));setDoc(x);setErr('');setUndone({});setHits(null)}catch{setErr(L('This PDF could not be opened.','تعذّر فتح الملف.'))}}
 const save=(x:Data)=>{setD(x);write(key,x).catch(()=>setErr(L('Not saved','لم يتم الحفظ')))}
 const go=(p:number)=>{if(doc&&p>=1&&p<=doc.numPages){setN(p);save({...d,last:p})}}
 useEffect(()=>{if(!doc)return;let task:pdf.RenderTask|undefined,off=false
  doc.getPage(n).then(p=>{if(off)return;const c=canvas.current!,v=p.getViewport({scale:1.5});c.width=v.width;c.height=v.height;task=p.render({canvasContext:c.getContext('2d')!,viewport:v});task.promise.catch(()=>{})})
  return()=>{off=true;task?.cancel()}},[doc,n])
 const pt=(e:React.PointerEvent)=>{const r=e.currentTarget.getBoundingClientRect();return[(e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*1000]}
 const end=()=>{const l=line.current;line.current=null;if(l)setUndone({...undone,[n]:[]});if(l)save({...d,lines:{...d.lines,[n]:[...(d.lines[n]??[]),l]}})}
 async function exportPdf(){try{const out=await PDFDocument.load(await file!.blob.arrayBuffer());for(const [i,p] of out.getPages().entries())for(const x of d.texts?.[i+1]??[]){const c=document.createElement('canvas'),g=c.getContext('2d')!;g.font='28px sans-serif';c.width=g.measureText(x.s).width+20;c.height=44;g.font='28px sans-serif';g.fillStyle='#fff3a3';g.fillRect(0,0,c.width,44);g.fillStyle='#172033';g.fillText(x.s,10,31);const {width:W,height:H}=p.getSize();p.drawImage(await out.embedPng(c.toDataURL()),{x:x.x/1000*W,y:H-x.y/1000*H-22,width:c.width/2,height:22})}out.getPages().forEach((p,i)=>{const {width:W,height:H}=p.getSize();for(const l of d.lines[i+1]??[]){const c=rgb(...[1,3,5].map(j=>parseInt(l.c.slice(j,j+2),16)/255) as [number,number,number]);for(let j=1;j<l.p.length;j++){const at=(v:number[])=>({x:v[0]/1000*W,y:H-v[1]/1000*H});p.drawLine({start:at(l.p[j-1]),end:at(l.p[j]),thickness:l.w*.6,color:c,opacity:l.a,lineCap:LineCapStyle.Round})}}});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([new Uint8Array(await out.save())],{type:'application/pdf'}));a.download='annotated-'+file!.name;a.click()}catch{setErr(L('Export failed for this file.','تعذّر تصدير الملف.'))}}
 async function search(e:React.FormEvent){e.preventDefault();const found:number[]=[];for(let i=1;q&&i<=doc!.numPages;i++){const t=await(await doc!.getPage(i)).getTextContent();if(t.items.map((x:any)=>x.str).join(' ').toLowerCase().includes(q.toLowerCase()))found.push(i)}setHits(found);if(found[0])go(found[0])}
 return <div>
  <div className="row"><select aria-label="PDF" value={file?.key??''} onChange={e=>{const f=files.find(x=>x.key===+e.target.value);if(f)open(f)}}><option value="">{L('Choose a PDF from UniDrive','اختر ملف PDF من ملفاتك')}</option>{files.map(f=><option key={f.key} value={f.key}>{f.name}</option>)}</select>
   <label>{L('Or upload','أو ارفع')} <input type="file" accept="application/pdf" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;const k=await run('files','readwrite',s=>s.add({owner,name:f.name,blob:f}));await load();open({key:k,owner,name:f.name,blob:f})}}/></label></div>
  <p role="status">{err}</p>
  {doc&&<><div className="row tools"><button onClick={()=>go(n-1)}>{L('Previous','السابق')}</button><input type="number" aria-label="Page" value={n} onChange={e=>go(+e.target.value)}/>/ {doc.numPages}<button onClick={()=>go(n+1)}>{L('Next','التالي')}</button>
    <button onClick={()=>setZoom(Math.max(.5,zoom-.25))}>−</button><button onClick={()=>setZoom(1)}>{L('Fit width','ملء العرض')}</button><button onClick={()=>setZoom(Math.min(3,zoom+.25))}>+</button>
    {[['pen',L('Pen','قلم')],['mark',L('Highlight','تظليل')],['under',L('Underline','تسطير')],['arrow',L('Arrow','سهم')],['rect',L('Box','مستطيل')],['text',L('Text note','ملاحظة نصية')]].map(([k,v])=><button key={k} className={tool===k?'primary':''} onClick={()=>setTool(tool===k?'':k)}>{v}</button>)}
    <input type="color" aria-label="Color" value={color} onChange={e=>setColor(e.target.value)}/>
    <button onClick={()=>{const a=d.lines[n]??[];if(!a.length)return;setUndone({...undone,[n]:[...(undone[n]??[]),a[a.length-1]]});save({...d,lines:{...d.lines,[n]:a.slice(0,-1)}})}}>{L('Undo','تراجع')}</button>
    <button onClick={()=>{const u=undone[n]??[];if(!u.length)return;setUndone({...undone,[n]:u.slice(0,-1)});save({...d,lines:{...d.lines,[n]:[...(d.lines[n]??[]),u[u.length-1]]}})}}>{L('Redo','إعادة')}</button>
    <button onClick={exportPdf}>{L('Export PDF','تصدير PDF')}</button>
    <button onClick={()=>save({...d,marks:d.marks.includes(n)?d.marks.filter(x=>x!==n):[...d.marks,n].sort((a,b)=>a-b)})}>{d.marks.includes(n)?'★':'☆'} {L('Bookmark','إشارة مرجعية')}</button></div>
   <form className="row" onSubmit={search}><input aria-label="Search" value={q} onChange={e=>setQ(e.target.value)} placeholder={L('Search inside PDF','ابحث داخل الملف')}/><button>{L('Search','بحث')}</button>{hits&&(hits.length?hits.map(x=><button type="button" key={x} onClick={()=>go(x)}>{L('Page','صفحة')} {x}</button>):<span>{L('No match','لا نتائج')}</span>)}</form>
   <div className="thumbs" dir="ltr">{Array.from({length:Math.min(doc.numPages,40)},(_,i)=><Thumb key={file!.name+i} doc={doc} p={i+1} on={n===i+1} go={go}/>)}</div>
   <div className="page"><div style={{width:zoom*100+'%',position:'relative'}} dir="ltr"><canvas ref={canvas}/>
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{touchAction:tool?'none':'auto'}} onPointerDown={e=>{if(!tool)return;if(tool==='text'){const [x,y]=pt(e),s=window.prompt(L('Note text','نص الملاحظة'));if(s)save({...d,texts:{...d.texts,[n]:[...(d.texts?.[n]??[]),{x,y,s}]}});return};e.currentTarget.setPointerCapture(e.pointerId);line.current={c:color,w:tool==='mark'?16:3,a:tool==='mark'?.35:1,p:[pt(e)]}}} onPointerMove={e=>{const l=line.current;if(!l)return;const b=pt(e),a=l.p[0];if(tool==='pen'||tool==='mark')l.p.push(b);else if(tool==='under')l.p=[a,[b[0],a[1]]];else if(tool==='rect')l.p=[a,[b[0],a[1]],b,[a[0],b[1]],a];else{const g=Math.atan2(b[1]-a[1],b[0]-a[0]),h=(o:number)=>[b[0]-25*Math.cos(g+o),b[1]-25*Math.sin(g+o)];l.p=[a,b,h(.5),b,h(-.5)]}redraw(x=>x+1)}} onPointerUp={end} onPointerCancel={end}>
     {[...(d.lines[n]??[]),...(line.current?[line.current]:[])].map((l,i)=><polyline key={i} points={l.p.join(' ')} fill="none" stroke={l.c} strokeWidth={l.w} opacity={l.a} strokeLinecap="round" vectorEffect="non-scaling-stroke"/>)}</svg>{(d.texts?.[n]??[]).map((x,i)=><button key={i} className="sticky" title={L('Click to remove','اضغط للحذف')} style={{left:x.x/10+'%',top:x.y/10+'%'}} onClick={()=>save({...d,texts:{...d.texts,[n]:d.texts![n].filter((_,j)=>j!==i)}})}>{x.s}</button>)}</div></div>
   <textarea placeholder={L('Notes for this page','ملاحظات هذه الصفحة')} value={d.notes[n]??''} onChange={e=>save({...d,notes:{...d.notes,[n]:e.target.value}})}/>
   <div className="row">{L('Bookmarks:','الإشارات:')}{d.marks.map(m=><button key={m} onClick={()=>go(m)}>{m}</button>)}</div></>}
 </div>}
