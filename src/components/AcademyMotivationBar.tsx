import {useEffect,useMemo,useState} from 'react';
import {Flame,Zap,Trophy,Target,BookOpen,RefreshCw,Sparkles} from 'lucide-react';

type Props={studentId:string;supabase:any;onOpen:(tab:string)=>void};
type LedgerRow={points:number;created_at:string};
const rankFor=(xp:number)=>{
 const ranks=[{name:'المستكشف',min:0,next:100},{name:'بداية قوية',min:100,next:300},{name:'صانع التقدم',min:300,next:700},{name:'المثابر',min:700,next:1500},{name:'نجم الأكاديمية',min:1500,next:3000},{name:'أسطورة التعلّم',min:3000,next:3000}];
 return ranks.slice().reverse().find(r=>xp>=r.min)||ranks[0];
};
function dayKey(value:string|Date){const d=new Date(value);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function getStreak(rows:LedgerRow[]){
 const days=new Set(rows.filter(r=>Number(r.points)>0&&r.created_at).map(r=>dayKey(r.created_at)));
 const today=dayKey(new Date()),cursor=new Date();
 if(!days.has(today))cursor.setDate(cursor.getDate()-1);
 let count=0;
 while(days.has(dayKey(cursor))&&count<365){count++;cursor.setDate(cursor.getDate()-1)}
 return count;
}
const encouragements=['كل تدريب صغير بيقربك من مستوى أقوى.','استمر على مهلك؛ الثبات أهم من السرعة.','راجع خطأ واحد النهارده، وهتلاحظ الفرق.','خطوة النهارده هي إنجاز بكرة.','ابدأ بمهمة بسيطة وخلي التقدم يتراكم.','مش لازم تخلص كل حاجة مرة واحدة؛ اختار خطوة واحدة وابدأ.','الغلط مش نهاية المحاولة، ده دليل يوضح لك تراجع إيه.','كل صفحة بتفهمها بتضيف لك خبرة جديدة.','خد استراحة مناسبة وارجع لما تكون جاهز.','التقدم الحقيقي بيظهر لما تلاحظ إن حاجة كانت صعبة وبقت أسهل.','رتّب أولوياتك، وسيب مساحة للراحة.','مفيش مقارنة مطلوبة؛ ركّز على تقدمك أنت.','ابدأ بالأهم، وبعدها كمل خطوة بخطوة.','سؤال واحد فهمته النهارده ممكن يفرق في امتحان بكرة.','أنت مش مطالب بالكمال؛ المطلوب محاولة منتظمة.','راجع إجابة غلط وافهم سببها، ودي مكسب مهم.','خلي هدفك واضح ومهمتك صغيرة.','كل مرة بترجع فيها للمذاكرة بتبني عادة مفيدة.','لو الجدول تقيل، قلل المهام وخليه واقعي.','خمس وعشرين دقيقة تركيز ممكن تكون بداية ممتازة.','استعن بالشرح والملخص والأسئلة، واختار الطريقة اللي تفهمك.','اسأل لما تقف قدام نقطة مش واضحة.','إنجازك مش رقم بس؛ الفهم كمان إنجاز.','اقفل مهمة واحدة واحتفل بخطوتك الصغيرة.','المراجعة القصيرة المنتظمة بتساعدك تثبت المعلومات.','ابدأ من مكانك الحالي، مش من المكان اللي تتمنى تكون فيه.','خصص وقتًا للنوم والراحة؛ الاتزان جزء من التعلم.','كل مادة ليها وقتها، ونقدر نقسمها بدون ضغط.','لو يوم فات، ارجع بخطة أبسط من غير لوم.','أنت بتتعلم، وكل محاولة فرصة جديدة.'];
export default function AcademyMotivationBar({studentId,supabase,onOpen}:Props){
 const [rows,setRows]=useState<LedgerRow[]>([]),[loading,setLoading]=useState(true),[failed,setFailed]=useState(false);
 async function load(){
  setLoading(true);setFailed(false);
  const {data,error}=await supabase.from('academy_points_ledger').select('points,created_at').eq('student_id',studentId);
  if(error){setFailed(true);setRows([])}else setRows((data||[]) as LedgerRow[]);
  setLoading(false);
 }
 useEffect(()=>{load()},[studentId,supabase]);
 const today=dayKey(new Date());
 const xp=useMemo(()=>rows.reduce((sum,row)=>sum+Number(row.points||0),0),[rows]);
 const todayXp=useMemo(()=>rows.filter(row=>row.created_at&&dayKey(row.created_at)===today).reduce((sum,row)=>sum+Math.max(0,Number(row.points||0)),0),[rows,today]);
 const streak=useMemo(()=>getStreak(rows),[rows]);
 const rank=rankFor(Math.max(0,xp));
 const progress=rank.name==='أسطورة التعلّم'?100:Math.max(0,Math.min(100,((Math.max(0,xp)-rank.min)/(rank.next-rank.min))*100));
 const phrase=encouragements[(studentId.split('').reduce((n,c)=>n+c.charCodeAt(0),0)+new Date().getDate())%encouragements.length];
 return <section className="motivation-bar" dir="rtl" aria-label="ملخص تقدمك وتحفيزك">
  <div className="motivation-message"><div className="motivation-spark"><Sparkles size={18}/></div><div><b>{phrase}</b><small>{failed?'تعذر تحديث رصيد النقاط الآن.':'رحلتك في الإنجليزية بتتقدم مع كل نشاط تعليمي.'}</small></div><button type="button" className="motivation-refresh" onClick={load} disabled={loading} aria-label="تحديث النقاط"><RefreshCw size={15}/></button></div>
  <div className="motivation-metrics">
   <article className="motivation-metric streak"><span><Flame size={17}/></span><div><b>{loading?'—':streak}</b><small>أيام إنجاز متتالية</small></div></article>
   <article className="motivation-metric xp"><span><Zap size={17}/></span><div><b>{loading?'—':xp.toLocaleString('ar-EG')} XP</b><small>إجمالي نقاطك</small></div></article>
   <article className="motivation-metric rank"><span><Trophy size={17}/></span><div><b>{rank.name}</b><small>رتبة الأكاديمية</small></div></article>
   <article className="motivation-metric daily"><span><Target size={17}/></span><div><b>{loading?'—':todayXp.toLocaleString('ar-EG')} XP</b><small>إنجازات اليوم</small></div></article>
  </div>
  <div className="motivation-rank-progress"><div className="motivation-rank-label"><span>التقدم نحو الرتبة التالية</span><b>{loading?'—':rank.name==='أسطورة التعلّم'?'وصلت للقمة':Math.round(progress)+'%'}</b></div><div className="motivation-track"><i style={{width:(loading?0:progress)+'%'}}/></div><button type="button" onClick={()=>onOpen('practice')}><BookOpen size={14}/> ابدأ تدريبًا قصيرًا</button></div>
 </section>;
}
