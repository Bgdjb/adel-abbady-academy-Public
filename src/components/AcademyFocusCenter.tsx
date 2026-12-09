import {useEffect,useMemo,useState} from 'react';
import {AlarmClock,CheckCircle2,Circle,Clock3,Flame,Plus,RotateCcw,Target,Trash2,Zap} from 'lucide-react';

type Task={id:string;title:string;done:boolean;minutes:number};
type Props={studentId:string};
const presets=[{title:'مراجعة درس اليوم',minutes:20},{title:'حل تدريب قصير',minutes:15},{title:'مراجعة الأخطاء',minutes:10}];
export default function AcademyFocusCenter({studentId}:Props){
 const key='adel-focus-v1-'+studentId;
 const today=new Date().toLocaleDateString('en-CA');
 const [tasks,setTasks]=useState<Task[]>([]),[draft,setDraft]=useState(''),[minutes,setMinutes]=useState(20),[remaining,setRemaining]=useState(20*60),[running,setRunning]=useState(false),[sessionDone,setSessionDone]=useState(0),[loaded,setLoaded]=useState(false);
 useEffect(()=>{try{const raw=localStorage.getItem(key);const saved=raw?JSON.parse(raw):null;if(saved?.date===today){setTasks(saved.tasks||[]);setSessionDone(saved.sessionDone||0)}else setTasks(presets.map((p,i)=>({id:'starter-'+i,...p,done:false})))}catch{setTasks(presets.map((p,i)=>({id:'starter-'+i,...p,done:false})))}finally{setLoaded(true)}},[key,today]);
 useEffect(()=>{if(loaded)localStorage.setItem(key,JSON.stringify({date:today,tasks,sessionDone}))},[tasks,sessionDone,key,today,loaded]);
 useEffect(()=>{if(!running)return;const id=window.setInterval(()=>{setRemaining(s=>Math.max(0,s-1))},1000);return()=>window.clearInterval(id)},[running]);
 useEffect(()=>{if(running&&remaining===0){setRunning(false);setSessionDone(v=>v+1)}},[running,remaining]);
 const completed=tasks.filter(t=>t.done).length,percent=tasks.length?Math.round(completed/tasks.length*100):0;
 const clock=useMemo(()=>String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0'),[remaining]);
 function add(){const title=draft.trim();if(!title)return;setTasks(v=>[...v,{id:Date.now().toString(),title,minutes:15,done:false}]);setDraft('')}
 function start(){if(remaining===0)setRemaining(minutes*60);setRunning(true)}
 function reset(){setRunning(false);setRemaining(minutes*60)}
 return <section className="focus-center">
  <header className="focus-head"><div><span className="eyebrow">YOUR DAILY THINKING SPACE</span><h3><Target size={20}/> مساحة التركيز اليومية</h3><p>خطة بسيطة قابلة للتعديل. التقدم خطوة بخطوة، من غير ضغط.</p></div><div className="focus-score"><b>{percent}%</b><small>إنجاز اليوم</small></div></header>
  <div className="focus-layout">
   <div className="focus-tasks"><div className="focus-section-title"><b>مهام اليوم</b><span>{completed}/{tasks.length} مكتملة</span></div><div className="focus-progress"><i style={{width:percent+'%'}}/></div>
    {tasks.map(t=><div className={'focus-task'+(t.done?' is-done':'')} key={t.id}><button aria-label={t.done?'إلغاء إكمال المهمة':'إكمال المهمة'} onClick={()=>setTasks(v=>v.map(x=>x.id===t.id?{...x,done:!x.done}:x))}>{t.done?<CheckCircle2 size={20}/>:<Circle size={20}/>}</button><span>{t.title}<small><Clock3 size={12}/> {t.minutes} دقيقة</small></span><button className="focus-delete" aria-label="حذف المهمة" onClick={()=>setTasks(v=>v.filter(x=>x.id!==t.id))}><Trash2 size={15}/></button></div>)}
    <form className="focus-add" onSubmit={e=>{e.preventDefault();add()}}><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="أضف مهمة صغيرة..." maxLength={90}/><button type="submit" disabled={!draft.trim()}><Plus size={17}/> إضافة</button></form>
   </div>
   <div className="focus-timer"><div className="timer-label"><Zap size={15}/> جلسة تركيز</div><div className="timer-clock">{clock}</div><div className="timer-presets">{[15,20,25].map(n=><button key={n} className={minutes===n?'selected':''} disabled={running} onClick={()=>{setMinutes(n);setRemaining(n*60)}}>{n} د</button>)}</div><div className="timer-actions"><button className="timer-start" onClick={running?()=>setRunning(false):start}>{running?'إيقاف مؤقت':'ابدأ الجلسة'}</button><button className="timer-reset" onClick={reset} aria-label="إعادة ضبط"><RotateCcw size={16}/></button></div><small><AlarmClock size={13}/> {sessionDone} جلسة مكتملة اليوم</small></div>
  </div>
  <div className="focus-footer"><Flame size={15}/> اختار مهمة واحدة وابدأ بالوقت المناسب ليك. تقدر توقف أو تغيّر خطتك في أي وقت.</div>
 </section>
}
