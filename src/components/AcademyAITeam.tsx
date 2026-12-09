import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Activity, Award, BookOpen, Brain, CalendarClock, CheckCircle2, ClipboardCheck, FileText, Headphones, Languages, Lightbulb, MessageCircle, Mic2, PenLine, Play, ShieldCheck, Sparkles, Target, Users, WandSparkles } from 'lucide-react';

type Props = { supabase: SupabaseClient; userId: string; onError: (message:string)=>void; onMessage: (message:string)=>void };
type Agent = { id:string; name:string; role:string; detail:string; icon:any; color:string; tasks:string[] };
const agents:Agent[] = [
 {id:'manager',name:'مدير الأكاديمية',role:'Academic Manager',detail:'يرتب خطة العمل اليومية ويتابع جودة المحتوى والمهام.',icon:Activity,color:'teal',tasks:['مراجعة خطة اليوم','تلخيص المهام المتأخرة','اقتراح أولويات الأسبوع']},
 {id:'grammar',name:'مدرس القواعد',role:'Grammar Coach',detail:'يشرح القواعد بأمثلة متدرجة ويكشف أنماط الأخطاء.',icon:Languages,color:'blue',tasks:['شرح قاعدة مع أمثلة','إنشاء تدريب متدرج','تحليل أخطاء القواعد']},
 {id:'vocabulary',name:'مدرب المفردات',role:'Vocabulary Coach',detail:'يبني قوائم كلمات حسب المستوى والسياق مع مراجعة ذكية.',icon:BookOpen,color:'amber',tasks:['كلمات حسب المستوى','اختبار استرجاع سريع','مراجعة الكلمات الصعبة']},
 {id:'reading',name:'مدرب القراءة',role:'Reading Coach',detail:'ينشئ نصوص فهم مقروء وأسئلة استنتاج ومفردات.',icon:FileText,color:'violet',tasks:['قطعة فهم مقروء','أسئلة الفكرة الرئيسية','تدريب الاستنتاج']},
 {id:'listening',name:'مدرب الاستماع',role:'Listening Coach',detail:'يجهز تدريبات استماع ونصوصًا وأسئلة فهم.',icon:Headphones,color:'cyan',tasks:['سيناريو استماع','أسئلة فهم','مفردات من السياق']},
 {id:'writing',name:'مدرب الكتابة',role:'Writing Coach',detail:'يراجع الكتابة وفق Rubric واضح ويقترح تحسينات تعليمية.',icon:PenLine,color:'rose',tasks:['موضوع كتابة','Rubric للتقييم','ملاحظات تحسين']},
 {id:'speaking',name:'مدرب المحادثة',role:'Speaking Coach',detail:'يصمم مواقف محادثة وأسئلة متابعة وتدريب نطق.',icon:Mic2,color:'green',tasks:['موقف محادثة','أسئلة متابعة','تدريب نطق']},
 {id:'exam',name:'خبير الامتحانات',role:'Exam Designer',detail:'يبني نماذج امتحانات متوازنة حسب المهارة والمستوى.',icon:ClipboardCheck,color:'indigo',tasks:['نموذج امتحان','توزيع الدرجات','مراجعة مستوى الصعوبة']},
 {id:'grader',name:'مصحح الواجبات',role:'Assessment Assistant',detail:'يساعد في تصحيح الإجابات وتفسير سبب الخطأ وفق نموذج إجابة.',icon:CheckCircle2,color:'orange',tasks:['تصحيح اختيار من متعدد','تفسير الإجابة','تقرير نقاط الضعف']},
 {id:'student',name:'مسؤول شؤون الطلاب',role:'Student Success',detail:'يتابع التقدم والغياب والتنبيهات ويقترح تدخلًا للمدرس.',icon:Users,color:'slate',tasks:['ملخص تقدم طالب','قائمة متابعة','رسالة تذكير مقترحة']}
];
export default function AcademyAITeam({supabase,userId,onError,onMessage}:Props){
 const [selected,setSelected]=useState('manager');
 const [task,setTask]=useState('مراجعة خطة اليوم');
 const [queue,setQueue]=useState<any[]>([]);
 const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true);
 const loadQueue=useCallback(async()=>{setLoading(true);const r=await supabase.from('academy_ai_tasks').select('id,agent_id,agent_name,task_title,status,created_at').order('created_at',{ascending:false}).limit(25);setLoading(false);if(r.error)onError(r.error.message);else setQueue(r.data||[])},[supabase,onError]);
 useEffect(()=>{loadQueue()},[loadQueue]);
 async function enqueueTask(){setBusy(true);const r=await supabase.from('academy_ai_tasks').insert({created_by:userId,agent_id:active.id,agent_name:active.name,task_title:task,task_type:active.id==='grader'?'grading':active.id==='exam'?'assessment':'content',payload:{source:'academy-ai-team'}}).select('id').single();setBusy(false);if(r.error)onError(r.error.message);else{onMessage('تم حفظ المهمة. تنتظر توصيل محرك الذكاء الاصطناعي لتنفيذها.');loadQueue()}}
 const active=useMemo(()=>agents.find(a=>a.id===selected)!,[selected]);
 const Icon=active.icon;
 return <section className="ai-team">
  <div className="ai-hero">
   <div className="ai-hero-copy"><span className="ai-kicker"><Sparkles size={14}/> ADEL AI WORKFORCE</span><h2>فريقك التعليمي الذكي</h2><p>10 مساعدين متخصصين لتجهيز المحتوى، التدريب، التقييم ومتابعة الطلاب — مع بقاء اعتماد المدرس للقرارات والدرجات النهائية.</p><div className="ai-hero-tags"><span><ShieldCheck size={14}/> مراجعة بشرية</span><span><CalendarClock size={14}/> مهام يومية مقترحة</span><span><Target size={14}/> حسب المستوى</span></div></div>
   <div className="ai-hero-art" aria-hidden="true"><div className="ai-orbit ai-orbit-a"/><div className="ai-orbit ai-orbit-b"/><div className="ai-core"><WandSparkles size={42}/></div><span className="ai-float ai-float-a"><Brain size={16}/> LEARN</span><span className="ai-float ai-float-b"><Award size={16}/> LEVEL UP</span></div>
  </div>
  <div className="ai-section-head"><div><span className="eyebrow">YOUR SPECIALIST TEAM</span><h3>اختار المساعد</h3></div><span className="ai-count">10 تخصصات</span></div>
  <div className="ai-agent-grid">{agents.map(a=>{const A=a.icon;return <button key={a.id} className={'ai-agent '+(selected===a.id?'selected':'')} onClick={()=>{setSelected(a.id);setTask(a.tasks[0])}}><span className={'ai-agent-icon '+a.color}><A size={20}/></span><span className="ai-agent-copy"><b>{a.name}</b><small>{a.role}</small></span><span className="ai-ready">جاهز للتوصيل</span></button>})}</div>
  <div className="ai-detail-grid">
   <div className="ai-detail-card"><div className="ai-detail-title"><span className={'ai-agent-icon '+active.color}><Icon size={22}/></span><div><small>المساعد المختار</small><h3>{active.name}</h3></div></div><p>{active.detail}</p><label htmlFor="ai-task">المهمة المقترحة</label><select id="ai-task" value={task} onChange={e=>setTask(e.target.value)}>{active.tasks.map(t=><option key={t}>{t}</option>)}</select><button className="primary" onClick={enqueueTask} disabled={busy}><Play size={15}/> {busy?'جارٍ الحفظ...':'حفظ المهمة في القائمة'}</button></div>
   <div className="ai-detail-card ai-queue"><div className="ai-queue-head"><div><small>WORK QUEUE</small><h3>قائمة المهام</h3></div><span>{queue.length} مهمة</span></div>{loading?<div className="ai-empty">جارٍ تحميل المهام المحفوظة...</div>:queue.length?queue.map(q=><div className="ai-queue-row" key={q.id}><span><CheckCircle2 size={16}/></span><b>{q.agent_name} — {q.task_title}</b><small>{q.status==='queued'?'محفوظة — تنتظر محرك التنفيذ':q.status==='completed'?'اكتملت':q.status==='failed'?'تعذر التنفيذ':q.status}</small></div>):<div className="ai-empty"><Lightbulb size={24}/><b>قائمة المهام جاهزة</b><small>اختار مساعد ومهمة لإضافتها هنا.</small></div>}</div>
  </div>
  <div className="ai-notice"><ShieldCheck size={19}/><div><b>توضيح مهم قبل التشغيل الفعلي</b><p>الواجهة وتنظيم التخصصات جاهزان، لكن تنفيذ المهام تلقائيًا، التصحيح بالذكاء الاصطناعي، والعمل اليومي المجدول يحتاج ربط نموذج AI من جهة الخادم، إعداد صلاحيات آمنة، وتحديد حدود الاستخدام. لن نعرض المساعد على أنه يعمل وهو غير متصل، ولن نعتمد الدرجات النهائية آليًا دون مراجعة المدرس.</p></div></div>
 </section>
}