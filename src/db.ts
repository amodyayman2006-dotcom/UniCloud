export type F={key?:number;owner:string;name:string;blob:File;folder?:string;trashed?:boolean;fav?:boolean}
const db=new Promise<IDBDatabase>((ok,no)=>{const r=indexedDB.open('unicloud',2);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('files'))d.createObjectStore('files',{keyPath:'key',autoIncrement:true});if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv')};r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();location.reload()};ok(r.result)};r.onerror=()=>no(r.error)})
export const run=async(store:'files'|'kv',mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest)=>{const t=(await db).transaction(store,mode),r=fn(t.objectStore(store));return new Promise<any>((ok,no)=>{t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error)})}
export const read=(k:string)=>run('kv','readonly',s=>s.get(k))
export const write=(k:string,v:unknown)=>run('kv','readwrite',s=>s.put(v,k))
export const myFiles=async(o:string,all=false):Promise<F[]>=>(await run('files','readonly',s=>s.getAll())).filter((f:F)=>f.owner===o&&(all||!f.trashed))
