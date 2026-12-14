import {useEffect,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {BookOpen,Layers,PlayCircle,ClipboardList,Brain,Users,ArrowLeft,RefreshCw,CheckCircle2,CircleDashed,ShieldCheck} from 'lucide-react';

type Props={supabase:SupabaseClient|null;role:'admin'|'teacher';courses:any[];onNavigate:(tab:string)=>void};
type Counts={units:number|null;lessons:number|null;assignments:number|null;questions:number|null;enrollments:number|null};
const tasks=[
 {key:'course',title:'إنشاء أول كورس',description:'حدد الصف والمستوى واسم المسار التعليمي.',tab:'courses',icon:BookOpen},
 {key:'units',title:'تقسيم الكورس إلى وحدات',description:'نظّم المنهج إلى وحدات ودروس متتابعة.',tab:'studio',icon:Layers},
 {key:'lessons',title:'إضافة الدروس والمحتوى',description:'ارفع الشرح والملفات واربط كل درس بوحدته.',tab:'studio',icon:PlayCircle},
 {key:'questions',title:'تجهيز بنك الأسئلة',description:'أضف أسئلة أصلية ومفاتيح إجابة وملاحظات.',tab:'question-bank',icon:Brain},
 {key:'assignments',title:'نشر واجب أو اختبار',description:'حدد التعليمات والدرجة وموعد التسليم.',tab:'assignment-studio',icon:ClipboardList},
 {key:'enrollments',title:'تفعيل التحاق الطلاب',description:'اربط الطلاب بالكورسات والمجموعات المناسبة.',tab:'groups',icon:Users}
];
export default function AcademyTeacherLaunchpad({supabase,role,courses,onNavigate}:Props){
 const [counts,setCounts]=useState<Counts>({units:null,lessons:null,assignments:null,questions:null,enrollments:null});
 const [loading,setLoading]=useState(true),[updated,setUpdated]=useState('');
 async function load(){
  if(!supabase){setLoading(false);return}
  setLoading(true);
  const tables=['course_units','lessons','assignments','question_bank','enrollments'] as const;
  const results=await Promise.all(tables.map(table=>supabase.from(table).select('id',{count:'exact',head:true})));
  const next:Counts={units:null,lessons:null,assignments:null,questions:null,enrollments:null};
  const keys: (keyof Counts)[]=['units','lessons','assignments','questions','enrollments'];
  results.forEach((r,i)=>{if(!r.error)next[keys[i]]=r.count??0});
  setCounts(next);setUpdated(new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}));setLoading(false);
 }
 useEffect(()=>{void load()},[supabase,role]);
 const courseCount=courses.length,published=courses.filter(c=>c.published).length;
 const values:Record<string,number|null>={course:courseCount,units:counts.units,lessons:counts.lessons,questions:counts.questions,assignments:counts.assignments,enrollments:counts.enrollments};
 const ready=(key:string)=>values[key]!==null&&Number(values[key])>0;
 const completed=tasks.filter(t=>ready(t.key)).length;
 return <section className="teacher-launchpad" dir="rtl" aria-label="لوحة تشغيل المدرس">
  <header className="teacher-launchpad-head">
   <div><span className="eyebrow">ACADEMY OPERATIONS · {role==='admin'?'OWNER':'TEACHER'}</span><h3>مركز تشغيل الأكاديمية</h3><p>خطوات عملية لتجهيز تجربة تعليمية متكاملة، والحالة مبنية على بيانات قاعدة الأكاديمية المتاحة.</p></div>
   <button type="button" className="secondary" onClick={()=>void load()} disabled={loading}><RefreshCw size={15}/>{loading?'جارٍ التحديث':'تحديث البيانات'}</button>
  </header>
  <div className="teacher-launchpad-stats">
   <article><BookOpen/><b>{courseCount}</b><small>كورس مسجل</small></article>
   <article><ShieldCheck/><b>{published}</b><small>كورس منشور</small></article>
   <article><PlayCircle/><b>{loading?'…':counts.lessons??'—'}</b><small>درس مسجل</small></article>
   <article><ClipboardList/><b>{loading?'…':counts.assignments??'—'}</b><small>واجب أو اختبار</small></article>
  </div>
  <div className="teacher-launchpad-progress"><div><b>جاهزية الإعداد</b><strong>{loading?'جارٍ الفحص':completed+' من '+tasks.length+' خطوات لها بيانات'}</strong></div><div className="teacher-launchpad-track"><i style={{width:(loading?0:completed/tasks.length*100)+'%'}}/></div><small>الخطوة تُحسب مكتملة عند وجود سجل فعلي، وليس لمجرد فتح القسم.</small></div>
  <div className="teacher-launchpad-grid">{tasks.map((task,index)=>{const done=ready(task.key),value=values[task.key];const Icon=task.icon;return <article key={task.key} className={done?'is-ready':''}><div className="teacher-launchpad-task-icon"><Icon size={19}/></div><div className="teacher-launchpad-task-copy"><div><b>{index+1}. {task.title}</b><span className={done?'launch-status done':'launch-status'}>{done?<><CheckCircle2 size={13}/> توجد بيانات</>:<><CircleDashed size={13}/>{value===null?'لم يتأكد الفحص':'لم يبدأ بعد'}</>}</span></div><p>{task.description}</p></div><button type="button" onClick={()=>onNavigate(task.tab)} aria-label={'فتح '+task.title}><ArrowLeft size={17}/></button></article>})}</div>
  <footer>{updated?'آخر فحص: '+updated:'تعذر الاتصال بقاعدة البيانات.'} · الأرقام غير المتاحة لا تُعرض على أنها صفر.</footer>
 </section>;
}
