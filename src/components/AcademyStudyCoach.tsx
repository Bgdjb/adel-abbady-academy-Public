import {useEffect,useState} from 'react';
import {Brain,CalendarClock,Target,ArrowRight,RefreshCw} from 'lucide-react';
type Props={studentId:string;supabase:any;onOpen:(tab:string)=>void};
const skillNames:Record<string,string>={grammar:'القواعد',vocabulary:'المفردات',reading:'القراءة',writing:'الكتابة',listening:'الاستماع',speaking:'المحادثة'};
export default function AcademyStudyCoach({studentId,supabase,onOpen}:Props){
 const [items,setItems]=useState<{title:string;detail:string;kind:string;action:string;priority:number}[]>([]),[loading,setLoading]=useState(true);
 async function load(){setLoading(true);try{
  const [en,skills]=await Promise.all([supabase.from('enrollments').select('course_id').eq('student_id',studentId).eq('status','active'),supabase.from('skill_progress').select('skill,mastery_percent').eq('student_id',studentId)]);
  if(en.error)throw en.error;if(skills.error)throw skills.error;
  const ids=(en.data||[]).map((x:any)=>x.course_id);let next:any[]=[];
  if(ids.length){const [a,sub]=await Promise.all([supabase.from('assignments').select('id,title,due_at,course_id').in('course_id',ids).eq('published',true).order('due_at',{ascending:true}).limit(30),supabase.from('submissions').select('assignment_id').eq('student_id',studentId)]);if(a.error)throw a.error;if(sub.error)throw sub.error;const submitted=new Set((sub.data||[]).map((x:any)=>x.assignment_id));next=(a.data||[]).filter((x:any)=>!submitted.has(x.id)).slice(0,3).map((x:any)=>({title:x.title,detail:x.due_at?'موعد التسليم: '+new Date(x.due_at).toLocaleDateString('ar-EG'):'واجب منشور بدون موعد محدد',kind:'واجب',action:'my-assignments',priority:x.due_at?new Date(x.due_at).getTime():Number.MAX_SAFE_INTEGER}));}
  const progress=(skills.data||[]).slice().sort((a:any,b:any)=>Number(a.mastery_percent)-Number(b.mastery_percent));
  if(progress.length){const weak=progress[0];next.push({title:'راجع '+(skillNames[weak.skill]||weak.skill),detail:'نسبة الإتقان المسجلة: '+Math.round(Number(weak.mastery_percent))+'% · خصص 15–20 دقيقة للتدريب',kind:'مهارة تحتاج مراجعة',action:'skills',priority:0});}
  if(!next.length)next.push({title:'ابدأ جلسة تدريب قصيرة',detail:'اختر مهارة واحدة، وتدرّب عليها لمدة 15 دقيقة ثم راجع تقدمك.',kind:'اقتراح يومي',action:'practice',priority:0});
  setItems(next.sort((a,b)=>a.priority-b.priority).slice(0,4));
 }catch{setItems([{title:'ابدأ بخطوة صغيرة',detail:'افتح خطتك اليومية وحدد مهمة واحدة قابلة للإنجاز.',kind:'اقتراح',action:'study-plan',priority:0}])}finally{setLoading(false)}}
 useEffect(()=>{load()},[studentId,supabase]);
 return <section className="ws-card"><div className="section-head"><div><span className="eyebrow">SMART STUDY ROUTE</span><h3><Brain size={18}/> ماذا تذاكر بعد ذلك؟</h3><p>اقتراحات مبنية على واجباتك وتقدم المهارات المسجل في الأكاديمية.</p></div><button className="ws-action" onClick={load}><RefreshCw size={15}/> تحديث</button></div>{loading?<p className="muted">جارٍ تحليل تقدمك...</p>:items.map((x,i)=><article className="ws-row" key={x.title+i}><div className="list-icon">{x.kind==='واجب'?<CalendarClock size={18}/>:<Target size={18}/>}</div><div className="grow"><small>{x.kind}</small><b>{x.title}</b><p>{x.detail}</p></div><button className="ws-action" onClick={()=>onOpen(x.action)}>ابدأ <ArrowRight size={14}/></button></article>)}<small className="muted">هذه توصيات إرشادية مبنية على البيانات المتاحة، وليست تقييمًا آليًا لمستواك.</small></section>
}
