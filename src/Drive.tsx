import {useEffect,useState} from 'react'
import {run,myFiles,F} from './db'
import {Reader} from './Reader'
export function Drive({owner,lang}:{owner:string;lang:string}){
 const [files,set]=useState<F[]>([]),[q,setQ]=useState(''),[dir,setDir]=useState('University'),[err,setErr]=useState(''),[see,setSee]=useState<{f:F;url:string;text:string}>(),ar=lang==='ar',L=(e:string,a:string)=>ar?a:e
 const [made,setMade]=useState<string[]>(()=>JSON.parse(localStorage['uc:dirs:'+owner]??'[]'))
 const load=()=>myFiles(owner,true).then(set)
 useEffect(()=>{load()},[])
 const change=async(fn:(s:IDBObjectStore)=>IDBRequest)=>{try{await run('files','readwrite',fn);setErr('');await load()}catch{setErr(L('Could not save. Storage may be full.','تعذّر الحفظ'))}}
 const dirs=[...new Set(['University','Documents','Projects','Personal','Images','Videos',...made,...files.map(f=>f.folder??'University')])],bin=dir==='bin',stars=dir==='fav'
 const add=async(l:FileList|null)=>{for(const f of Array.from(l??[]))await change(s=>s.add({owner,name:f.name,blob:f,folder:bin||stars?'University':dir}))}
 const download=(f:F)=>{const a=document.createElement('a');a.href=URL.createObjectURL(f.blob);a.download=f.name;a.click()}
 const preview=async(f:F)=>{const e=f.name.split('.').pop()!.toLowerCase(),type=({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',wav:'audio/wav',pdf:'application/pdf'} as Record<string,string>)[e]??'';setSee({f,url:type?URL.createObjectURL(new Blob([f.blob],{type})):'',text:['txt','csv','md','json'].includes(e)?(await f.blob.text()).slice(0,20000):''})}
 const shown=files.filter(f=>(bin?f.trashed:!f.trashed&&(q||(stars?f.fav:(f.folder??'University')===dir)))&&f.name.toLowerCase().includes(q.toLowerCase()))
 return <div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.files)}}>
  {see&&<div className="card"><div className="row"><span>{see.f.name}</span><button onClick={()=>{if(see.url)URL.revokeObjectURL(see.url);setSee(undefined)}}>{L('Close preview','إغلاق المعاينة')}</button></div>
   {/\.pdf$/i.test(see.f.name)?<Reader key={see.f.key} owner={owner} ar={ar} initial={see.f}/>:/\.(png|jpe?g|gif|webp)$/i.test(see.f.name)?<img className="media" src={see.url} alt={see.f.name}/>:/\.(mp4|webm)$/i.test(see.f.name)?<video className="media" src={see.url} controls/>:/\.(mp3|wav)$/i.test(see.f.name)?<audio src={see.url} controls/>:see.text?<pre className="media">{see.text}</pre>:<p>{L('No preview for this type. Download it instead.','لا معاينة لهذا النوع، قم بتنزيله.')}</p>}</div>}
  <div className="row">{dirs.map(x=><button key={x} className={x===dir?'primary':''} onClick={()=>setDir(x)}>📁 {x}</button>)}<button className={stars?'primary':''} onClick={()=>setDir('fav')}>★ {L('Favorites','المفضلة')}</button><button className={bin?'primary':''} onClick={()=>setDir('bin')}>🗑 {L('Trash','المحذوفات')}</button>
   <button onClick={()=>{const n=prompt(L('Folder name','اسم المجلد'))?.trim();if(n&&n!=='bin'&&n!=='fav'){const v=[...made,n];localStorage['uc:dirs:'+owner]=JSON.stringify(v);setMade(v);setDir(n)}}}>+ {L('New folder','مجلد جديد')}</button></div>
  {!bin&&<label className="drop">{L('Drop files here or choose them','اسحب الملفات هنا أو اخترها')}<input type="file" multiple onChange={e=>add(e.target.files)}/></label>}
  <input placeholder={L('Search all files','ابحث في كل الملفات')} value={q} onChange={e=>setQ(e.target.value)}/><p>{(files.reduce((n,f)=>n+f.blob.size,0)/1048576).toFixed(2)} MB / 2 GB {err}</p>
  {!shown.length&&<p>{L('Nothing here yet.','لا توجد ملفات هنا.')}</p>}
  {shown.map(f=><div className="row" key={f.key}><span>{f.name}</span>{bin?<>
    <button onClick={()=>change(s=>s.put({...f,trashed:false}))}>{L('Restore','استعادة')}</button><button onClick={()=>confirm(L('Delete permanently?','حذف نهائي؟'))&&change(s=>s.delete(f.key!))}>{L('Delete forever','حذف نهائي')}</button></>:<>
    <button aria-label="Favorite" onClick={()=>change(s=>s.put({...f,fav:!f.fav}))}>{f.fav?'★':'☆'}</button><button onClick={()=>preview(f)}>{L('Preview','معاينة')}</button><button onClick={()=>download(f)}>{L('Download','تنزيل')}</button><button onClick={()=>{const n=prompt(L('New name','الاسم الجديد'),f.name);if(n)change(s=>s.put({...f,name:n}))}}>{L('Rename','تسمية')}</button>
    <select aria-label="Move" value={f.folder??'University'} onChange={e=>change(s=>s.put({...f,folder:e.target.value}))}>{dirs.map(x=><option key={x}>{x}</option>)}</select>
    <button onClick={()=>change(s=>s.put({...f,trashed:true}))}>{L('Delete','حذف')}</button></>}</div>)}</div>}
