import type React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { BookOpenCheck, CalendarClock, CheckCircle2, ClipboardList, Plus, RefreshCw, Sparkles, Target, Users, XCircle } from 'lucide-react';

type Props={profile:{id:string;full_name:string;academy_role:string};supabase:any;onMessage:(s:string)=>void;onError:(s:string)=>void};
type Mistake={id:string;skill:string;error_type:string;incorrect_text:string;corrected_text:string;explanation:string;mastery_status:string;next_review_at:string;occurrence_count:number};
type Skill={skill:string;mastery:number};
const skillNames:Record<string,string>={grammar:'Grammar',vocabulary:'Vocabulary',reading:'Reading',listening:'Listening',writing:'Writing',speaking:'Speaking'};

export default function AcademyMasterInnovation({profile,supabase,onMessage,onError}:Props){
 const [mistakes,setMistakes]=useState<Mistake[]>([]),[reviews,setReviews]=useState<any[]>([]),[skills,setSkills]=useState<Skill[]>([]),[library,setLibrary]=useState<any[]>([]);
 const [reports,setReports]=useState<any[]>([]),[templates,setTemplates]=useState<any[]>([]),[events,setEvents]=useState<any[]>([]),[students,setStudents]=useState<any[]>([]);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [incorrect,setIncorrect]=useState(''),[corrected,setCorrected]=useState(''),[explanation,setExplanation]=useState(''),[skill,setSkill]=useState('grammar');
 const [templateTitle,setTemplateTitle]=useState(''),[templateBody,setTemplateBody]=useState('');
 const [reportStudent,setReportStudent]=useState(''),[reportSummary,setReportSummary]=useState('');
 const role=profile.academy_role,studentMode=role==='student',parentMode=role==='parent',staffMode=role==='admin'||role==='teacher';
 const load=useCallback(async()=>{
  setLoading(true);setError('');
  const tasks:any[]=[];
  if(studentMode){
   tasks.push(supabase.from('academy_mistake_vault').select('*').eq('student_id',profile.id).order('next_review_at').limit(80));
   tasks.push(supabase.from('academy_spaced_reviews').select('*').eq('student_id',profile.id).order('due_at').limit(30));
   tasks.push(supabase.from('skill_progress').select('skill,mastery_percent').eq('student_id',profile.id));
   tasks.push(supabase.from('academy_error_library').select('id,level,skill,incorrect_text,corrected_text,explanation,contrast_note').eq('active',true).limit(40));
  } else if(staffMode){
   tasks.push(supabase.from('academy_weekly_reports').select('id,student_id,week_start,parent_summary,status,created_at').order('week_start',{ascending:false}).limit(40));
   tasks.push(supabase.from('academy_feedback_templates').select('*').order('created_at',{ascending:false}).limit(40));
   tasks.push(supabase.from('academy_calendar_events').select('*').order('starts_at').limit(30));
   tasks.push(supabase.from('academy_question_import_jobs').select('*').order('created_at',{ascending:false}).limit(20));
   tasks.push(supabase.from('academy_group_members').select('student_id,group_id').limit(300));
  } else if(parentMode) {
   const links=await supabase.from('parent_student_links').select('student_id').eq('parent_id',profile.id).eq('approved',true);
   if(links.error){setError(links.error.message);setLoading(false);return;}
   const ids=(links.data||[]).map((x:any)=>x.student_id);
   if(ids.length){const r=await supabase.from('academy_weekly_reports').select('id,student_id,week_start,parent_summary,strengths,focus_areas,teacher_message,status,created_at').in('student_id',ids).order('week_start',{ascending:false}).limit(30);if(r.error)setError(r.error.message);setReports(r.data||[]);}
   else setReports([]);
  }
  const results=await Promise.all(tasks);
  const failed=results.find(r=>r.error);
  if(failed){setError(failed.error.message||'تعذر تحميل بعض البيانات. تأكد من تطبيق تحديث قاعدة البيانات.');}
  if(studentMode){setMistakes(results[0]?.data||[]);setReviews(results[1]?.data||[]);setSkills((results[2]?.data||[]).map((x:any)=>({skill:x.skill,mastery:Number(x.mastery_percent||0)})));setLibrary(results[3]?.data||[]);}
  else if(staffMode){setReports(results[0]?.data||[]);setTemplates(results[1]?.data||[]);setEvents(results[2]?.data||[]);setStudents(results[4]?.data||[]);}
  else setReports(results[0]?.data||[]);
  setLoading(false);
 },[profile.id,role,supabase,studentMode,staffMode,parentMode]);
 useEffect(()=>{void load()},[load]);
 async function addMistake(e:React.FormEvent){e.preventDefault();if(!incorrect.trim()||!corrected.trim())return;setBusy(true);const {error}=await supabase.from('academy_mistake_vault').insert({student_id:profile.id,created_by:profile.id,skill,error_type:skill==='grammar'?'grammar':'practice',incorrect_text:incorrect.trim(),corrected_text:corrected.trim(),explanation:explanation.trim(),source:'student'});setBusy(false);if(error)onError(error.message);else{setIncorrect('');setCorrected('');setExplanation('');onMessage('تم حفظ الخطأ في دفتر المراجعة.');void load()}}
 async function reviewMistake(item:Mistake,mastered:boolean){setBusy(true);const days=mastered?14:1;const {error}=await supabase.from('academy_mistake_vault').update({mastery_status:mastered?'mastered':'learning',last_seen_at:new Date().toISOString(),next_review_at:new Date(Date.now()+days*86400000).toISOString(),occurrence_count:item.occurrence_count+1,updated_at:new Date().toISOString()}).eq('id',item.id).eq('student_id',profile.id);setBusy(false);if(error)onError(error.message);else{onMessage(mastered?'تم تسجيل إتقان الخطأ.':'تم تحديد مراجعة قريبة.');void load()}}
 async function addTemplate(e:React.FormEvent){e.preventDefault();setBusy(true);const {error}=await supabase.from('academy_feedback_templates').insert({created_by:profile.id,title:templateTitle.trim(),body:templateBody.trim()});setBusy(false);if(error)onError(error.message);else{setTemplateTitle('');setTemplateBody('');onMessage('تم حفظ قالب التعليق.');void load()}}
 async function createReport(e:React.FormEvent){e.preventDefault();if(!reportStudent)return;setBusy(true);const {error}=await supabase.from('academy_weekly_reports').insert({student_id:reportStudent,author_id:profile.id,week_start:new Date().toISOString().slice(0,10),parent_summary:reportSummary.trim(),status:'draft'});setBusy(false);if(error)onError(error.message);else{setReportSummary('');onMessage('تم إنشاء مسودة التقرير. يلزم اعتماد المدرس قبل الإرسال.');void load()}}
 const due=mistakes.filter(m=>new Date(m.next_review_at)<=new Date()).length;
 return <section className="master-innovation">
  <div className="master-hero"><div><span className="eyebrow">ACADEMY INTELLIGENCE SYSTEM</span><h2>مركز الابتكار والتطوير</h2><p>{studentMode?'تعلم من أخطائك، وراجع في الوقت المناسب، وشاهد تطور مهاراتك.':parentMode?'تقارير واضحة تساعدك على متابعة تقدم ابنك والخطوة التالية.':'لوحة عمل تربط تقدم الطلاب بملاحظات المدرس والتقارير وخطة التحسين.'}</p></div><div className="master-hero-icon"><Sparkles size={38}/></div></div>
  {error&&<div className="master-alert"><b>تنبيه قاعدة البيانات</b><span>{error}</span><small>قد تحتاج إلى تطبيق migration: 20261213030000_master_innovation_pack.sql من مجلد Supabase.</small></div>}
  {loading?<div className="master-loading"><RefreshCw className="spin" size={20}/> جارٍ تحميل بياناتك...</div>:null}
  {studentMode&&<>
   <div className="master-stats"><article><Target/><b>{mistakes.length}</b><span>أخطاء محفوظة</span></article><article><CalendarClock/><b>{due}</b><span>مراجعات مستحقة</span></article><article><BookOpenCheck/><b>{reviews.length}</b><span>بطاقات مراجعة</span></article></div>
   <div className="master-section"><div className="master-section-head"><div><h3>Skill Map · خريطة المهارات</h3><p>تقدمك في المهارات الست، بناءً على نتائج مسجلة.</p></div></div><div className="master-skills">{(['grammar','vocabulary','reading','listening','writing','speaking']).map(k=>{const v=skills.find(x=>x.skill===k)?.mastery||0;return <div className="master-skill" key={k}><div><b>{skillNames[k]}</b><strong>{v}%</strong></div><div className="master-track"><i style={{width:v+'%'}}/></div></div>})}</div></div>
   <div className="master-columns"><div className="master-section"><div className="master-section-head"><div><h3>دفتر الأخطاء الحي</h3><p>راجع الخطأ ثم حدّد إذا أتقنته أم يحتاج تدريبًا آخر.</p></div></div>{mistakes.length?mistakes.map(m=><article className="master-item" key={m.id}><div className="master-item-top"><span className="master-tag">{skillNames[m.skill]||m.skill}</span><span className="master-muted">{m.mastery_status==='mastered'?'متقن':'يحتاج مراجعة'}</span></div><p className="wrong-text">{m.incorrect_text}</p><p className="right-text">{m.corrected_text}</p>{m.explanation&&<small>{m.explanation}</small>}<div className="master-actions"><button disabled={busy} onClick={()=>reviewMistake(m,false)}>راجع مرة أخرى</button><button className="master-positive" disabled={busy} onClick={()=>reviewMistake(m,true)}>أتقنت الخطأ</button></div></article>):<p className="master-empty">دفتر الأخطاء فارغ حاليًا. أضف أول خطأ لتبدأ المراجعة.</p>}
    <form className="master-form" onSubmit={addMistake}><h4><Plus size={17}/> أضف خطأً جديدًا</h4><label>المهارة<select value={skill} onChange={e=>setSkill(e.target.value)}>{Object.entries(skillNames).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><label>الجملة أو الإجابة الخاطئة<input required value={incorrect} onChange={e=>setIncorrect(e.target.value)} placeholder="I am agree."/></label><label>التصحيح الصحيح<input required value={corrected} onChange={e=>setCorrected(e.target.value)} placeholder="I agree."/></label><label>سبب الخطأ<textarea value={explanation} onChange={e=>setExplanation(e.target.value)} placeholder="اكتب ملاحظة قصيرة..."/></label><button className="primary" disabled={busy}>حفظ في دفتر الأخطاء</button></form>
   </div><div className="master-section"><div className="master-section-head"><div><h3>بنك أخطاء المتحدث العربي</h3><p>أمثلة تعليمية أولية قابلة للتوسيع بمحتوى المدرس.</p></div></div>{library.map(x=><article className="master-item" key={x.id}><span className="master-tag">{x.level} · {skillNames[x.skill]||x.skill}</span><p className="wrong-text">{x.incorrect_text}</p><p className="right-text">{x.corrected_text}</p><small>{x.explanation}</small>{x.contrast_note&&<small className="master-arabic-note">{x.contrast_note}</small>}</article>)}</div></div>
  </>}
  {staffMode&&<>
   <div className="master-stats"><article><Users/><b>{students.length}</b><span>عضويات مجموعات محمّلة</span></article><article><ClipboardList/><b>{reports.length}</b><span>تقارير أسبوعية</span></article><article><CalendarClock/><b>{events.length}</b><span>مواعيد قادمة</span></article></div>
   <div className="master-columns"><div className="master-section"><div className="master-section-head"><div><h3>قوالب التعليقات السريعة</h3><p>تعليقات موحدة توفر وقت التصحيح.</p></div></div><form className="master-form" onSubmit={addTemplate}><label>اسم القالب<input required value={templateTitle} onChange={e=>setTemplateTitle(e.target.value)} placeholder="مثال: راجع زمن المضارع"/></label><label>التعليق<input required value={templateBody} onChange={e=>setTemplateBody(e.target.value)} placeholder="انتبه لتصريف الفعل مع he/she/it."/></label><button className="primary" disabled={busy}>حفظ القالب</button></form>{templates.map(t=><article className="master-item" key={t.id}><b>{t.title}</b><p>{t.body}</p></article>)}</div>
   <div className="master-section"><div className="master-section-head"><div><h3>تقارير أولياء الأمور</h3><p>المسودات لا تُرسل تلقائيًا؛ يجب مراجعتها واعتمادها.</p></div></div><form className="master-form" onSubmit={createReport}><label>معرّف الطالب المرتبط بمجموعتك<input required value={reportStudent} onChange={e=>setReportStudent(e.target.value)} placeholder="Student UUID"/></label><label>ملخص ولي الأمر<textarea value={reportSummary} onChange={e=>setReportSummary(e.target.value)} placeholder="ماذا تحسن؟ وما الخطوة القادمة؟"/></label><button className="primary" disabled={busy}>إنشاء مسودة تقرير</button></form>{reports.map(r=><article className="master-item" key={r.id}><div className="master-item-top"><b>{r.week_start}</b><span className="master-tag">{r.status}</span></div><p>{r.parent_summary||'لا يوجد ملخص بعد.'}</p></article>)}</div></div>
   <div className="master-section"><h3>مراجعة استيراد الأسئلة</h3><p>أي أسئلة مستخرجة من PDF أو Word تظل في قائمة مراجعة المدرس قبل نشرها في بنك الأسئلة.</p><p className="master-empty">تظهر مهام الاستيراد هنا عند رفع ملف من أداة الاستيراد المتصلة.</p></div>
  </>}
  {parentMode&&<div className="master-section"><div className="master-section-head"><div><h3>التقرير الأسبوعي</h3><p>ملخصات يعتمدها المدرس قبل مشاركتها مع الأسرة.</p></div></div>{reports.length?reports.map(r=><article className="master-item" key={r.id}><div className="master-item-top"><b>أسبوع {r.week_start}</b><span className="master-tag">{r.status}</span></div><p>{r.parent_summary}</p>{r.strengths&&<small>نقاط القوة: {r.strengths}</small>}{r.focus_areas&&<small>يحتاج إلى: {r.focus_areas}</small>}{r.teacher_message&&<p>{r.teacher_message}</p>}</article>):<p className="master-empty">لا توجد تقارير منشورة لولي الأمر حتى الآن.</p>}</div>}
  <div className="master-footer-note"><CheckCircle2 size={17}/> البيانات مرتبطة بقاعدة الأكاديمية وتخضع لصلاحيات الحساب. <button onClick={()=>void load()}><RefreshCw size={14}/> تحديث</button></div>
 </section>;
}
