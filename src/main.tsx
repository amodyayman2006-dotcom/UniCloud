import {useEffect,useState} from 'react';import {createRoot} from 'react-dom/client'
import {Instagram,Linkedin,Github,Ghost,MessageCircle,Menu} from 'lucide-react';import './style.css'
import {Home as Home2,Route,BookOpen,HardDrive,FileText,FlaskConical,Network,Gamepad2,TrendingUp,Scale,Calendar,Sparkles,Calculator,Users,BarChart3,User,Code2,Settings as Cog,Boxes,Layers,Send} from 'lucide-react'
import {Drop} from './Drop';import {Kube,Models} from './Kube';import {Journey} from './Journey'
import {Intro,Welcome} from './Splash';import {read} from './db';import {Profile,Analytics,Assistant,logVisit} from './Me';import {Game,Gpa} from './Game';import {student,hash} from './auth';import {Collab,TopBar} from './Social';import {Labs} from './Labs';import {Builder} from './Builder';import {Home} from './Home';import {Courses} from './Courses';import {Reader} from './Reader';import {Planner,Scaling,Backup} from './Tools';import {Drive} from './Drive';import {Balancer} from './Balancer'
type S={id:string;name:string;courses:string[]}
const get=(k:string,d:any)=>{try{return JSON.parse(localStorage['uc:'+k])}catch{return d}}
const set=(k:string,v:any)=>localStorage['uc:'+k]=JSON.stringify(v)
const pages=['Overview','UniDrop','Cloud Journey','Kubernetes','Cloud Models Game','Cloud Challenge','GPA Calculator','My Profile','My Courses','UniDrive','PDF Reader','Study Planner','Cloud Lab','Infrastructure Builder','Auto Scaling','Load Balancing','AI Study Assistant','Collaboration','Analytics','Developer','Settings']
const AR:Record<string,string>={'UniDrop':'النقل بين الأجهزة','Cloud Models Game':'لعبة النماذج السحابية','Cloud Journey':'رحلة الطلب','Cloud Labs':'مختبرات السحابة','Study Tools':'أدوات الدراسة','More':'المزيد','Cloud Challenge':'تحدي السحابة','GPA Calculator':'حاسبة المعدل','Enter a username and password.':'أدخل اسم المستخدم وكلمة المرور.','Collaboration':'التعاون','My Profile':'ملفي الشخصي','AI Study Assistant':'المساعد الدراسي','Analytics':'التحليلات','PDF Reader':'قارئ PDF','Study Planner':'مخطط الدراسة','Cloud Lab':'مختبر السحابة','Infrastructure Builder':'منشئ البنية السحابية','Auto Scaling':'التوسع التلقائي','Overview':'نظرة عامة','My Courses':'موادي','UniDrive':'ملفاتي','Load Balancing':'موازنة الأحمال','Developer':'المطوّر','Settings':'الإعدادات','Username':'اسم المستخدم','Password':'كلمة المرور','Sign in':'تسجيل الدخول','Create account':'إنشاء حساب','CONTINUE AS GUEST':'المتابعة كزائر','Import student list':'استيراد قائمة الطلبة','Wrong username or password':'اسم المستخدم أو كلمة المرور غير صحيحة','Welcome':'أهلًا','Sign out':'تسجيل الخروج','Dark theme':'المظهر الداكن','Change password':'تغيير كلمة المرور','Saved':'تم الحفظ','Guest':'زائر','Replay intro':'إعادة المقدمة','Data stays in this browser and does not sync between devices.':'تبقى البيانات في هذا المتصفح ولا تتزامن بين الأجهزة.','Demo sign-in only, not real security.':'دخول تجريبي فقط وليس حماية حقيقية.','courses':'مواد','Install App':'تثبيت التطبيق','Use your browser menu: Add to Home Screen / Install.':'من قائمة المتصفح: إضافة إلى الشاشة الرئيسية / تثبيت.','Sample resource, not official material':'مورد تجريبي وليس مادة رسمية'}
const icons:Record<string,any>={'UniDrop':Send,'Kubernetes':Boxes,'Cloud Models Game':Layers,'Overview':Home2,'Cloud Journey':Route,'My Courses':BookOpen,'UniDrive':HardDrive,'PDF Reader':FileText,'Cloud Lab':FlaskConical,'Infrastructure Builder':Network,'Cloud Challenge':Gamepad2,'Auto Scaling':TrendingUp,'Load Balancing':Scale,'Study Planner':Calendar,'AI Study Assistant':Sparkles,'GPA Calculator':Calculator,'Collaboration':Users,'Analytics':BarChart3,'My Profile':User,'Developer':Code2,'Settings':Cog}
let prompt:any;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e})
function App(){
 const [lang,setLang]=useState(get('lang','en')),[busy,setBusy]=useState(false)
 const [user,setUser]=useState<S|null>(null),[page,setPage]=useState(decodeURIComponent(location.hash.slice(1))||'Overview'),[open,setOpen]=useState(false),[intro,setIntro]=useState(!sessionStorage.seen),[msg,setMsg]=useState(''),[hello,setHello]=useState(false),[photo,setPhoto]=useState('')
 const t=(s:string)=>lang==='ar'?AR[s]??s:s
 const [accent,setAccent]=useState(get('accent','blue'))
 useEffect(()=>{const d=document.documentElement;d.lang=lang;d.dir=lang==='ar'?'rtl':'ltr';d.dataset.accent=accent;set('lang',lang);set('accent',accent)
  const color={blue:'#4263eb',violet:'#9333ea',green:'#059669',rose:'#e11d48'}[accent as 'blue'],q=(x:string)=>document.querySelector(x) as HTMLElement
  q('meta[name=theme-color]').setAttribute('content',color);q('link[rel=manifest]').setAttribute('href',accent==='blue'?'./manifest.webmanifest':`./${accent}.webmanifest`);q('link[rel=apple-touch-icon]').setAttribute('href',accent==='blue'?'./apple.png':`./${accent}-apple.png`)},[lang,accent])
 useEffect(()=>{const f=()=>setPage(decodeURIComponent(location.hash.slice(1))||'Overview');addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 useEffect(()=>{if(intro){const x=setTimeout(()=>{sessionStorage.seen=1;setIntro(false)},4200);return()=>clearTimeout(x)}},[intro])
 const sw=<button onClick={()=>setLang(lang==='en'?'ar':'en')}>{lang==='en'?'AR':'EN'}</button>
 const enter=(u:S)=>{setMsg('');setHello(true);setUser(u);read(u.id+':name').then(n=>{if(n)setUser({...u,name:n})}).catch(()=>{})}
 useEffect(()=>{if(hello){const x=setTimeout(()=>setHello(false),1800);return()=>clearTimeout(x)}},[hello])
 useEffect(()=>{setPhoto('');if(user)read(user.id+':photo').then(p=>setPhoto(p??''))},[user])
 useEffect(()=>{if(user)logVisit(user.id,page)},[user,page])
 function auth(e:any){e.preventDefault();const f=new FormData(e.target),u=String(f.get('u')).trim().replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))),p=String(f.get('p')).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))),create=e.nativeEvent.submitter?.value==='new'
  if(!u||!p)return setMsg('Enter a username and password.')
  setBusy(true);setMsg('');setTimeout(()=>{try{const s=student(u),accounts=get('accounts',{}),h=hash(p),a=accounts[u]
    if(create){if(p.length<4||s||a)setMsg('Choose a new username and a password of 4+ characters.');else{accounts[u]=h;set('accounts',accounts);enter({id:u,name:u,courses:[]})}}
    else if(a?a===h:s&&p==='0000')enter(s??{id:u,name:u,courses:[]});else setMsg('Wrong username or password')}catch{setMsg('Sign-in failed. Reload the page and try again.')}setBusy(false)},30)}
 const float=<div className="float">{sw}</div>
 if(intro)return <>{float}<Intro ar={lang==='ar'} skip={()=>{sessionStorage.seen=1;setIntro(false)}}/></>
 if(user&&hello)return <>{float}<Welcome ar={lang==='ar'} name={user.name} guest={user.id==='guest'} done={()=>setHello(false)}/></>
 if(!user)return <main className="login">{float}<img src="./logo.png" alt="UniCloud"/><h1>UniCloud</h1>
  <form onSubmit={auth}><input name="u" autoComplete="username" autoCapitalize="none" placeholder={t('Username')}/><input name="p" type="password" autoComplete="current-password" placeholder={t('Password')}/><p role="alert">{t(msg)}</p><button className="primary" disabled={busy}>{busy?'…':t('Sign in')}</button><button value="new" disabled={busy}>{t('Create account')}</button></form>
  <button onClick={()=>enter({id:'guest',name:t('Guest'),courses:['Cloud Computing','Database Systems','Operating Systems','Artificial Intelligence','Network Security']})}>{t('CONTINUE AS GUEST')}</button></main>
 return <div className="shell"><aside className={open?'open':''}><b><img src="./logo.png" alt=""/>UniCloud</b>{([['',['Overview','Cloud Journey','My Courses','UniDrive','UniDrop','PDF Reader','Developer']],['Cloud Labs',['Cloud Lab','Kubernetes','Cloud Models Game','Infrastructure Builder','Cloud Challenge','Auto Scaling','Load Balancing']],['Study Tools',['Study Planner','AI Study Assistant','GPA Calculator','Collaboration','Analytics']],['More',['My Profile','Settings']]] as [string,string[]][]).map(([g,list])=>{const links=list.map(p=>{const I=icons[p];return <a key={p} href={'#'+p} className={p===page?'on':''} onClick={()=>setOpen(false)}><I size={18}/>{t(p)}</a>});return g?<details key={g+(list.includes(page)?1:0)} open={list.includes(page)||g==='Cloud Labs'}><summary>{t(g)}</summary>{links}</details>:links})}</aside>
  <section><header><button className="burger" aria-label="Menu" onClick={()=>setOpen(!open)}><Menu size={18}/></button><TopBar key={user.id} owner={user.id} courses={user.courses} pages={pages} t={t} page={page} ar={lang==='ar'}/><span className="who">{photo?<img src={photo} alt=""/>:<i>{user.name[0]}</i>}{user.id==='guest'?t('Guest'):user.name}</span>{sw}<button onClick={()=>setUser(null)}>{t('Sign out')}</button></header>
  <main key={page}><h1>{t(page)}</h1>
  {page==='Overview'&&<a className="banner" href="#UniDrop">📲 {lang==='ar'?'انقل ملفاتك من الهاتف للحاسوب بكود':'Move files from phone to computer with a code'}</a>}
  {page==='Overview'&&<a className="banner" href="#Cloud Journey">🚀 {lang==='ar'?'جديد: تتبّع ضغطتك داخل السحابة':'New: follow your click through the cloud'}</a>}
  {page==='Overview'&&<Home key={user.id} owner={user.id} name={user.name} courses={user.courses.length} ar={lang==='ar'}/>}
  {page==='My Courses'&&<Courses key={user.id} owner={user.id} courses={user.courses} ar={lang==='ar'}/>}
  {page==='UniDrive'&&<Drive key={user.id} owner={user.id} lang={lang}/>}
  {page==='PDF Reader'&&<Reader key={user.id} owner={user.id} ar={lang==='ar'}/>}
  {page==='Study Planner'&&<Planner key={user.id} owner={user.id} ar={lang==='ar'}/>}
  {page==='Infrastructure Builder'&&<Builder key={user.id} owner={user.id} ar={lang==='ar'}/>}
  {page==='Cloud Lab'&&<Labs key={user.id} owner={user.id} ar={lang==='ar'}/>}
  {page==='My Profile'&&<Profile key={user.id} owner={user.id} ar={lang==='ar'} name={user.name} courses={user.courses} photo={photo} onPhoto={setPhoto} onName={n=>setUser({...user,name:n})}/>}
  {page==='Analytics'&&<Analytics key={user.id} owner={user.id} ar={lang==='ar'}/>}
  {page==='AI Study Assistant'&&<Assistant key={user.id} owner={user.id} ar={lang==='ar'}/>}
  {page==='Collaboration'&&<Collab key={user.id} owner={user.id} name={user.name} ar={lang==='ar'}/>}
  {page==='Cloud Challenge'&&<Game ar={lang==='ar'}/>}
  {page==='GPA Calculator'&&<Gpa key={user.id} owner={user.id} courses={user.courses} ar={lang==='ar'}/>}
  {page==='Cloud Journey'&&<Journey ar={lang==='ar'}/>}
  {page==='Kubernetes'&&<Kube ar={lang==='ar'}/>}
  {page==='Cloud Models Game'&&<Models ar={lang==='ar'}/>}
  {page==='UniDrop'&&<Drop key={user.id} owner={user.id} ar={lang==='ar'}/>}
  {page==='Auto Scaling'&&<Scaling ar={lang==='ar'}/>}
  {page==='Load Balancing'&&<Balancer lang={lang}/>}
  {page==='Developer'&&<div className="dev"><img src="./dev.png" alt="Ayman Amoudi"/><h2 dir="ltr">Ayman Amoudi</h2><nav>{([[Instagram,'Instagram','https://www.instagram.com/ay06an?knvt=dm1oM2o1N2hmNmcy'],[Linkedin,'LinkedIn','https://www.linkedin.com/in/ayman-amoudi-331872410?utm_source=share_via&utm_content=profile&utm_medium=member_ios'],[Github,'GitHub','https://github.com/amodyayman2006-dotcom'],[Ghost,'Snapchat','https://snapchat.com/t/F7WhzlU4'],[MessageCircle,'WhatsApp','https://wa.me/962792934245']] as const).map(([I,n,u])=><a key={n} href={u} aria-label={n} title={n} target="_blank" rel="noreferrer"><I/></a>)}</nav></div>}
  {page==='Settings'&&<div className="stack"><div className="row">{['blue','violet','green','rose'].map(c=><button key={c} aria-label={c} className={'swatch '+c} onClick={()=>setAccent(c)}>{c===accent?'✓':''}</button>)}</div><button onClick={()=>setIntro(true)}>{t('Replay intro')}</button>
   <button onClick={()=>prompt?prompt.prompt():setMsg('Use your browser menu: Add to Home Screen / Install.')}>{t('Install App')}</button>
   {user.id!=='guest'&&<form onSubmit={async(e:any)=>{e.preventDefault();const a=get('accounts',{});a[user.id]=hash(e.target.p.value);set('accounts',a);e.target.reset();setMsg('Saved')}}><input name="p" type="password" minLength={4} required placeholder={t('Password')}/><button>{t('Change password')}</button></form>}
   <Backup owner={user.id} ar={lang==='ar'}/><p role="status">{t(msg)}</p><p>{t('Data stays in this browser and does not sync between devices.')}</p></div>}
  </main></section></div>
}
if(import.meta.env.PROD)navigator.serviceWorker?.register('./sw.js')
createRoot(document.getElementById('root')!).render(<App/>)
