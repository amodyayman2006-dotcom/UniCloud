import {Cloud,Database,Server,Lock,Wifi,HardDrive} from 'lucide-react'
export function Intro({skip,ar}:{skip:()=>void;ar:boolean}){
 return <div className="stage">{Array.from({length:24},(_,i)=><s key={i} style={{left:(i*41)%100+'%',animationDelay:-(i*.37)+'s',animationDuration:4+i%5+'s'}}/>)}
  <div className="orbit">{[Cloud,Database,Server,Lock,Wifi,HardDrive].map((I,i)=><span key={i} style={{'--a':i*60+'deg'} as React.CSSProperties}><i><I size={20}/></i></span>)}<img src="./logo.png" alt="UniCloud"/></div>
  <h1 dir="ltr">{[...'UNICLOUD'].map((c,i)=><em key={i} style={{animationDelay:.9+i*.09+'s'}}>{c}</em>)}</h1><p dir="ltr">YOUR ACADEMIC WORLD. IN ONE CLOUD.</p><button onClick={skip}>{ar?'تخطي':'Skip'}</button></div>}
export function Welcome({name,guest,done,ar}:{name:string;guest:boolean;done:()=>void;ar:boolean}){
 return <div className="stage welcome">{[0,1,2].map(i=><u key={i} style={{animationDelay:i*.7+'s'}}/>)}
  <div className="avatar">{guest?<Cloud size={48}/>:name[0]}</div>
  <p>{guest?(ar?'أهلًا بك':'WELCOME'):(ar?'أهلًا بعودتك':'WELCOME BACK')}</p><h1>{guest?(ar?'ضيفنا العزيز':'EXPLORER'):name}</h1>
  <p>{ar?'عالمك الأكاديمي جاهز.':'YOUR ACADEMIC WORLD IS READY.'}</p><button onClick={done}>{ar?'ادخل':'Continue'}</button></div>}
