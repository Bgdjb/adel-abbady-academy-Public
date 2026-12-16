import {useEffect,useMemo,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {BookOpen,RefreshCw,PlayCircle,LockKeyhole,ArrowLeft,FileText,ClipboardList,CheckCircle2,Clock3} from 'lucide-react';
import AcademyMediaPlayer from './AcademyMediaPlayer';
type Course={id:string;title:string;description:string|null;grade_level:string|null};
type Unit={id:string;course_id:string;title:string;description:string|null;sort_order:number};
type QualitySource={label:string;url:string};
type Lesson={id:string;unit_id:string;title:string;lesson_type:'video'|'text'|'audio'|'live'|'file';content:string|null;media_path:string|null;duration_seconds:number|null;sort_order:number;quality_sources?:QualitySource[]|null;subtitle_ar_path?:string|null;subtitle_en_path?:string|null};
type Assignment={id:string;course_id:string;lesson_id:string|null;title:string;instructions:string|null;due_at:string|null;max_score:number};
type Submission={id:string;assignment_id:string;score:number|null;teacher_feedback:string|null;submitted_at:string};
type LessonProgress={lesson_id:string;completed_at:string|null;last_position_seconds:number;duration_seconds:number};
type Props={supabase:SupabaseClient;studentId:string;onBrowseCourses:()=>void};
export default function AcademyStudentLearning({supabase,studentId,onBrowseCourses}:Props){
 const [courses,setCourses]=useState<Course[]>([]),[units,setUnits]=useState<Unit[]>([]),[lessons,setLessons]=useState<Lesson[]>([]);
 const [assignments,setAssignments]=useState<Assignment[]>([]),[submissions,setSubmissions]=useState<Submission[]>([]),[progress,setProgress]=useState<LessonProgress[]>([]);
 const [activeCourse,setActiveCourse]=useState(''),[activeLesson,setActiveLesson]=useState(''),[loading,setLoading]=useState(true),[error,setError]=useState(''),[refreshKey,setRefreshKey]=useState(0);
 useEffect(()=>{let alive=true;async function load(){
  setLoading(true);setError('');
  const enrollment=await supabase.from('enrollments').select('course_id').eq('student_id',studentId).eq('status','active');
  if(enrollment.error){if(alive){setError('تعذر تحميل الكورسات: '+enrollment.error.message);setLoading(false)}return}
  const ids=[...new Set((enrollment.data||[]).map((x:any)=>x.course_id).filter(Boolean))];
  if(!ids.length){if(alive){setCourses([]);setUnits([]);setLessons([]);setAssignments([]);setSubmissions([]);setProgress([]);setActiveCourse('');setActiveLesson('');setLoading(false)}return}
  const [cr,ur,ar,sr]=await Promise.all([
   supabase.from('courses').select('id,title,description,grade_level').in('id',ids).eq('published',true).order('created_at',{ascending:false}),
   supabase.from('course_units').select('id,course_id,title,description,sort_order').in('course_id',ids).order('sort_order'),
   supabase.from('assignments').select('id,course_id,lesson_id,title,instructions,due_at,max_score').in('course_id',ids).eq('published',true).order('due_at',{ascending:true}),
   supabase.from('submissions').select('id,assignment_id,score,teacher_feedback,submitted_at').eq('student_id',studentId).order('submitted_at',{ascending:false})
  ]);
  const failure=cr.error||ur.error||ar.error||sr.error;if(failure){if(alive){setError('تعذر تحميل غرفة الطالب: '+failure.message);setLoading(false)}return}
  const unitRows=(ur.data||[]) as Unit[],unitIds=unitRows.map(x=>x.id);let lessonRows:any[]=[];
  if(unitIds.length){const lr=await supabase.from('lessons').select('id,unit_id,title,lesson_type,content,media_path,duration_seconds,sort_order,quality_sources,subtitle_ar_path,subtitle_en_path,published').in('unit_id',unitIds).eq('published',true).order('sort_order');if(lr.error){if(alive){setError('تعذر تحميل الدروس: '+lr.error.message);setLoading(false)}return}lessonRows=lr.data||[]}
  let progressRows:any[]=[];if(lessonRows.length){const pr=await supabase.from('academy_lesson_progress').select('lesson_id,completed_at,last_position_seconds,duration_seconds').eq('student_id',studentId).in('lesson_id',lessonRows.map(x=>x.id));if(pr.error){if(alive){setError('تعذر تحميل تقدم الدروس: '+pr.error.message);setLoading(false)}return}progressRows=pr.data||[]}
  if(alive){const courseRows=(cr.data||[]) as Course[];setCourses(courseRows);setUnits(unitRows);setLessons(lessonRows as Lesson[]);setAssignments((ar.data||[]) as Assignment[]);setSubmissions((sr.data||[]) as Submission[]);setProgress(progressRows as LessonProgress[]);setActiveCourse(v=>courseRows.some(c=>c.id===v)?v:courseRows[0]?.id||'');setActiveLesson(v=>lessonRows.some(l=>l.id===v)?v:lessonRows[0]?.id||'');setLoading(false)}
 }void load();return()=>{alive=false}},[supabase,studentId,refreshKey]);
 const courseUnits=useMemo(()=>units.filter(u=>u.course_id===activeCourse),[units,activeCourse]);
 const unitIds=useMemo(()=>new Set(courseUnits.map(u=>u.id)),[courseUnits]);
 const courseLessons=useMemo(()=>lessons.filter(l=>unitIds.has(l.unit_id)),[lessons,unitIds]);
 const lesson=courseLessons.find(l=>l.id===activeLesson)||courseLessons[0]||null,course=courses.find(c=>c.id===activeCourse)||null;
 const courseAssignments=assignments.filter(a=>a.course_id===activeCourse),completed=courseLessons.filter(l=>progress.some(p=>p.lesson_id===l.id&&p.completed_at)).length;
 const percent=courseLessons.length?Math.round(completed/courseLessons.length*100):0;
 const duration=(v:number|null)=>{if(!v)return '';const m=Math.floor(v/60);return m?m+' دقيقة':v+' ثانية'};
 const latestSubmission=(id:string)=>submissions.filter(s=>s.assignment_id===id).sort((x,y)=>new Date(y.submitted_at).getTime()-new Date(x.submitted_at).getTime())[0];
 if(loading)return <div className="academy-media-state"><RefreshCw size={17}/> جارٍ تحميل دروسك…</div>;
 return <section className="student-learning-room" dir="rtl">
  <div className="section-head"><div><span className="eyebrow">MY LEARNING ROOM</span><h3><BookOpen size={20}/> غرفة الطالب ودروسي</h3><p>شاهد الدروس، راجع الملخصات، تابع الواجبات وتقدمك.</p></div><button type="button" className="ws-action" onClick={()=>setRefreshKey(v=>v+1)}><RefreshCw size={15}/> تحديث</button></div>
  {error&&<p className="academy-media-state academy-media-error" role="alert">{error}</p>}
  {!courses.length?<div className="ws-card" style={{textAlign:'center',padding:24}}><LockKeyhole size={30}/><h3>لسه مفيش كورسات مفعّلة لحسابك</h3><p>لما الإدارة أو المدرس يفعّل التحاقك بكورس منشور، هتظهر الوحدات والدروس هنا تلقائيًا.</p><button type="button" className="primary" onClick={onBrowseCourses}>تصفح الكورسات <ArrowLeft size={16}/></button></div>:<>
   <div className="student-learning-courses">{courses.map(c=><button type="button" key={c.id} className={'student-learning-course'+(activeCourse===c.id?' active':'')} onClick={()=>{setActiveCourse(c.id);const first=lessons.find(l=>units.some(u=>u.id===l.unit_id&&u.course_id===c.id));setActiveLesson(first?.id||'')}}><b>{c.title}</b><small>{c.grade_level||'مسار الأكاديمية'}</small></button>)}</div>
   {course&&<><div className="student-learning-progress"><div><b>تقدمك في {course.title}</b><span>{completed} من {courseLessons.length} دروس مكتملة · {percent}%</span></div><div className="ws-progress"><span style={{width:percent+'%'}}/></div></div>
    <div className="student-learning-layout"><aside className="student-learning-outline"><h4>{course.title}</h4>{course.description&&<p>{course.description}</p>}{courseUnits.map(unit=><div className="student-learning-unit" key={unit.id}><b>{unit.title}</b>{courseLessons.filter(l=>l.unit_id===unit.id).map(l=>{const done=progress.some(p=>p.lesson_id===l.id&&p.completed_at);return <button type="button" key={l.id} className={'student-learning-lesson'+(activeLesson===l.id?' active':'')} onClick={()=>setActiveLesson(l.id)}><PlayCircle size={15}/><span>{l.title}</span>{done?<CheckCircle2 size={14}/>:<small>{duration(l.duration_seconds)}</small>}</button>})}</div>)}{!courseLessons.length&&<p className="muted">لم ينشر المدرس دروسًا في هذا الكورس بعد.</p>}</aside>
     <main className="student-learning-content">{lesson?<><div className="section-head"><div><span className="eyebrow">LESSON</span><h3>{lesson.title}</h3><p>{course.title}</p></div><span className="pill">{lesson.lesson_type==='video'?'فيديو':lesson.lesson_type==='audio'?'صوت':lesson.lesson_type==='text'?'شرح نصي':lesson.lesson_type==='live'?'حصة مباشرة':'ملف'}</span></div>
      {(lesson.lesson_type==='video'||lesson.lesson_type==='audio')&&lesson.media_path?<AcademyMediaPlayer key={lesson.id} title={lesson.title} mediaPath={lesson.media_path} lessonType={lesson.lesson_type} supabase={supabase} qualitySources={Array.isArray(lesson.quality_sources)?lesson.quality_sources:[]} subtitleArPath={lesson.subtitle_ar_path} subtitleEnPath={lesson.subtitle_en_path} lessonId={lesson.id} studentId={studentId}/>:<article className="ws-card student-learning-text"><FileText size={20}/><div>{lesson.content||'سيظهر محتوى الدرس هنا عندما يضيفه المدرس.'}</div>{lesson.media_path&&<small>المرفق: {lesson.media_path.split('/').pop()}</small>}</article>}
      {lesson.content&&(lesson.lesson_type==='video'||lesson.lesson_type==='audio')&&<article className="ws-card student-learning-summary"><h4>ملخص وملاحظات الدرس</h4><p>{lesson.content}</p></article>}
     </>:<div className="ws-card"><h3>اختر درسًا من القائمة</h3><p>حدد وحدة ثم درسًا لبدء المشاهدة.</p></div>}</main></div>
    <section className="student-learning-assignments"><div className="section-head"><div><span className="eyebrow">YOUR HOMEWORK</span><h3><ClipboardList size={19}/> واجبات الكورس</h3></div><span className="pill">{courseAssignments.length} واجب منشور</span></div>
     {courseAssignments.length?courseAssignments.map(a=>{const sub=latestSubmission(a.id);return <article className="ws-card student-learning-assignment" key={a.id}><div><b>{a.title}</b><p>{a.instructions||'راجع تعليمات المدرس قبل التسليم.'}</p><small><Clock3 size={13}/> {a.due_at?'موعد التسليم: '+new Date(a.due_at).toLocaleString('ar-EG'):'بدون موعد محدد'} · {a.max_score} درجة</small></div><div><b>{sub?(sub.score===null?'تم التسليم · قيد التصحيح':'الدرجة '+sub.score+' / '+a.max_score):'لم يتم التسليم'}</b>{sub?.teacher_feedback&&<small>{sub.teacher_feedback}</small>}</div></article>}):<p className="muted">لا توجد واجبات منشورة لهذا الكورس حاليًا.</p>}
    </section>
   </>}
  </>}
 </section>;
}
