import {useEffect,useState} from 'react'
import {Smartphone,Signpost,Globe,Shield,Split,Server,Zap,Database} from 'lucide-react'
export function Journey({ar}:{ar:boolean}){
 const T=(e:string,a:string)=>ar?a:e,[cdn,setC]=useState(true),[cache,setK]=useState(true),[far,setF]=useState(false),[file,setFile]=useState(false),[at,setAt]=useState(-1),[auto,setAuto]=useState(false),[ans,setAns]=useState('')
 const net=far?140:20,hit=file&&cdn
 const all:[any,string,number,string,boolean][]=[
  [Smartphone,T('Your phone','هاتفك'),5,T('You tap a lecture. The browser builds a request.','تضغط على محاضرة، فيجهّز المتصفح طلبًا.'),true],
  [Signpost,'DNS',25,T('DNS turns the site name into an IP address, like a phone book.','يحوّل DNS اسم الموقع إلى عنوان IP، مثل دليل الهاتف.'),true],
  [Globe,'CDN',hit?10:net,hit?T('The CDN has a copy near you, so the trip ends here.','عند CDN نسخة قريبة منك، فتنتهي الرحلة هنا.'):T('The CDN has no copy of this data and passes it on.','لا توجد نسخة لدى CDN فيمرر الطلب.'),cdn],
  [Shield,T('Firewall','جدار الحماية'),3,T('Only allowed traffic (HTTPS, port 443) gets through.','لا يمر إلا المسموح: HTTPS على المنفذ 443.'),!hit],
  [Split,T('Load balancer','موازن الأحمال'),net,T('It picks the least busy healthy server.','يختار الخادم السليم الأقل انشغالًا.'),!hit],
  [Server,T('App server','خادم التطبيق'),30,T('Your code checks who you are and prepares the answer.','يتحقق الكود من هويتك ويجهز الرد.'),!hit],
  [Zap,'Cache',4,T('Popular answers are kept in memory and returned at once.','الإجابات المتكررة محفوظة في الذاكرة وتعود فورًا.'),!hit&&cache],
  [Database,T('Database','قاعدة البيانات'),90,T('The data is read from disk. This is the slowest step.','تُقرأ البيانات من القرص، وهي أبطأ خطوة.'),!hit&&!cache]]
 const path=all.filter(x=>x[4]),total=path.reduce((s,x)=>s+x[2],0),end=at>=path.length-1,now=path[Math.min(at,path.length-1)]
 useEffect(()=>{if(!auto||end){if(end)setAuto(false);return}const t=setTimeout(()=>setAt(a=>a+1),900);return()=>clearTimeout(t)},[auto,at])
 const flip=(f:(x:boolean)=>void,v:boolean)=>{f(!v);setAt(-1);setAuto(false);setAns('')}
 return <><div className="hero"><h2>{T('The journey of one click','رحلة ضغطة واحدة')}</h2><p>{T('Follow your request through the cloud, change the design and watch the time change.','تتبّع طلبك داخل السحابة، غيّر التصميم وشاهد الزمن يتغير.')}</p></div>
  <div className="row">{([[T('Static file (PDF)','ملف ثابت PDF'),file,setFile],['CDN',cdn,setC],['Cache',cache,setK],[T('Server far away','الخادم بعيد'),far,setF]] as const).map(([l,v,f])=><button key={l} className={v?'primary':''} aria-pressed={v} onClick={()=>flip(f,v)}>{v?'✓ ':''}{l}</button>)}</div>
  <div className="journey">{path.map(([I,n],i)=><button key={n} className={'stop-node'+(i<=at?' done':'')+(i===at?' here':'')} onClick={()=>{setAuto(false);setAt(i)}}><I size={26}/><span>{n}</span></button>)}</div>
  <meter max={path.length} value={at+1}/>
  <div className="card" role="status">{at<0?T('Press Send to start.','اضغط إرسال لتبدأ.'):<><h2>{now[1]} <small>+{now[2]} ms</small></h2><p>{now[3]}</p></>}</div>
  <button className="primary" onClick={()=>{setAt(0);setAuto(true)}}>▶ {T('Send request','إرسال الطلب')}</button>
  {end&&<><div className="card stat"><b>{total} ms</b>{T('Total time (teaching estimate)','الزمن الكلي (تقدير تعليمي)')}</div>
   <div className="card"><p>{T('Question: which helps a far-away user download a lecture PDF most?','سؤال: ما الأكثر فائدة لمستخدم بعيد يحمّل ملف محاضرة؟')}</p><div className="row">{['CDN','Cache','Firewall'].map(x=><button key={x} onClick={()=>setAns(x)}>{x}</button>)}</div>{ans&&<p>{ans==='CDN'?T('✅ Correct: the CDN keeps a copy close to the user.','✅ صحيح: CDN يحفظ نسخة قريبة من المستخدم.'):T('❌ Try again.','❌ حاول مرة أخرى.')}</p>}</div></>}</>}
