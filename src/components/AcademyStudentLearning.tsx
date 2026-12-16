import {useEffect,useMemo,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {BookOpen,RefreshCw,PlayCircle,LockKeyhole,ArrowLeft,FileText} from 'lucide-react';
import AcademyMediaPlayer from './AcademyMediaPlayer';

type Course={id:string;title:string;description:string|null;grade_level:string|null};
type Unit={id:string;course_id:string;title:string;description:string|null;sort_order:number};
type QualitySource={label:string;url:string};
type Lesson={id:string;unit_id:string;title:string;lesson_type:'video'|'text'|'audio'|'live'|'file';content:string|null;media_path:string|null;duration_seconds:number|null;sort_order:number;quality_sources?:QualitySource[]|null;subtitle_ar_path?:string|null;subtitle_en_path?:string|null};
type LessonProgress={lesson_id:string;last_position_seconds:number|null;duration_seconds:number|null;completed_at:string|null};
type Props={supabase:SupabaseClient;studentId:string;onBrowseCourses:()=>void};

export default function AcademyStudentLearning({supabase,studentId,onBrowseCourses}:Props){
 const [courses,setCourses]=useState<Course[]>([]);
 const [units,setUnits]=useState<Unit[]>([]);
 const [lessons,setLessons]=useState<Lesson[]>([]);
 const [progress,setProgress]=useState<LessonProgress[]>([]);
 const [activeCourse,setActiveCourse]=useState('');
 const [activeLesson,setActiveLesson]=useState('');
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [refreshKey,setRefreshKey]=useState(0);

 useEffect(()=>{
  let alive=true;
  async function load(){
   setLoading(true);
   setError('');
   const enrollment=await supabase.from('enrollments').select('course_id').eq('student_id',studentId).eq('status','active');
   if(enrollment.error){
    if(alive){setError('تعذر تحميل الكورسات الملتحق بها: '+enrollment.error.message);setLoading(false);}
    return;
   }
   const courseIds=[...new Set((enrollment.data||[]).map((x:any)=>x.course_id).filter(Boolean))];
   if(!courseIds.length){
    if(alive){setCourses([]);setUnits([]);setLessons([]);setProgress([]);setActiveCourse('');setActiveLesson('');setLoading(false);}
    return;
   }
   const courseResult=await supabase.from('courses').select('id,title,description,grade_level').in('id',courseIds).eq('published',true).order('created_at',{ascending:false});
   const progressResult=await supabase.from('academy_lesson_progress').select('lesson_id,last_position_seconds,duration_seconds,completed_at').eq('student_id',studentId);
   if(progressResult.error){if(alive){setError('تعذر تحميل تقدمك الدراسي: '+progressResult.error.message);setLoading(false)}return}
   if(courseResult.error){
    if(alive){setError('تعذر تحميل بيانات الكورسات: '+courseResult.error.message);setLoading(false);}
    return;
   }
   const unitResult=await supabase.from('course_units').select('id,course_id,title,description,sort_order').in('course_id',courseIds).order('sort_order');
   if(unitResult.error){
    if(alive){setError('تعذر تحميل وحدات الكورس: '+unitResult.error.message);setLoading(false);}
    return;
   }
   const unitIds=(unitResult.data||[]).map((x:any)=>x.id);
   let lessonRows:any[]=[];
   if(unitIds.length){
    const lessonResult=await supabase.from('lessons').select('id,unit_id,title,lesson_type,content,media_path,duration_seconds,sort_order,quality_sources,subtitle_ar_path,subtitle_en_path,published').in('unit_id',unitIds).eq('published',true).order('sort_order');
    if(lessonResult.error){
     if(alive){setError('تعذر تحميل الدروس المنشورة: '+lessonResult.error.message);setLoading(false);}
     return;
    }
    lessonRows=lessonResult.data||[];
   }
   if(alive){
    const courseRows=(courseResult.data||[]) as Course[];
    setCourses(courseRows);
    setUnits((unitResult.data||[]) as Unit[]);
    setLessons(lessonRows as Lesson[]);
    setProgress((progressResult.data||[]) as LessonProgress[]);
    setActiveCourse(current=>courseRows.some(c=>c.id===current)?current:courseRows[0]?.id||'');
    setActiveLesson(current=>lessonRows.some(l=>l.id===current)?current:lessonRows[0]?.id||'');
    setLoading(false);
   }
  }
  void load();
  return()=>{alive=false;};
 },[supabase,studentId,refreshKey]);

 const courseUnits=useMemo(()=>units.filter(u=>u.course_id===activeCourse),[units,activeCourse]);
 const unitIds=useMemo(()=>new Set(courseUnits.map(u=>u.id)),[courseUnits]);
 const courseLessons=useMemo(()=>lessons.filter(l=>unitIds.has(l.unit_id)),[lessons,unitIds]);
 const lesson=courseLessons.find(l=>l.id===activeLesson)||courseLessons[0]||null;
 const courseProgress=courseLessons.length?Math.round(courseLessons.filter(l=>progress.some(p=>p.lesson_id===l.id&&p.completed_at)).length/courseLessons.length*100):0;
 const activeProgress=lesson?progress.find(p=>p.lesson_id===lesson.id):undefined;
 const completedLessons=courseLessons.filter(l=>progress.some(p=>p.lesson_id===l.id&&p.completed_at)).length;
 const course=courses.find(c=>c.id===activeCourse)||null;
 const duration=(value:number|null)=>{if(!value)return '';const m=Math.floor(value/60);return m?m+' دقيقة':value+' ثانية';};

 if(loading)return <div className="academy-media-state"><RefreshCw size={17}/> جارٍ تحميل دروسك من الكورسات الملتحق بها…</div>;

 return (
  <section className="student-learning-room" dir="rtl">
   <div className="section-head">
    <div><span className="eyebrow">MY LEARNING ROOM</span><h3><BookOpen size={20}/> دروسي ومحاضراتي</h3><p>تظهر هنا الدروس المنشورة في الكورسات التي تم تفعيل التحاقك بها.</p></div>
    <button type="button" className="ws-action" onClick={()=>setRefreshKey(v=>v+1)}><RefreshCw size={15}/> تحديث</button>
   </div>
   {error&&<p className="academy-media-state academy-media-error" role="alert">{error}</p>}
   {!courses.length ? (
    <div className="ws-card" style={{textAlign:'center',padding:24}}>
     <LockKeyhole size={30}/>
     <h3>لسه مفيش كورسات مفعّلة لحسابك</h3>
     <p>لما الإدارة أو المدرس يفعّل التحاقك بكورس منشور، هتظهر الوحدات والدروس هنا تلقائيًا.</p>
     <button type="button" className="primary" onClick={onBrowseCourses}>تصفح الكورسات <ArrowLeft size={16}/></button>
    </div>
   ) : (
    <>
     <div className="student-learning-courses">
      {courses.map(c=>(
       <button type="button" key={c.id} className={'student-learning-course'+(activeCourse===c.id?' active':'')} onClick={()=>{
        setActiveCourse(c.id);
        const first=lessons.find(l=>units.some(u=>u.id===l.unit_id&&u.course_id===c.id));
        setActiveLesson(first?.id||'');
       }}>
        <b>{c.title}</b><small>{c.grade_level||'مسار الأكاديمية'}</small>
       </button>
      ))}
     </div>
     {course&&(
      <div className="student-learning-layout">
       <aside className="student-learning-outline">
        <h4>{course.title}</h4><div className="student-course-progress"><div><span>تقدمك في الكورس</span><b>{completedLessons}/{courseLessons.length} درس · {courseProgress}%</b></div><div className="student-course-progress-track"><i style={{width:courseProgress+'%'}}/></div></div>
        {course.description&&<p>{course.description}</p>}
        {courseUnits.map(unit=>(
         <div className="student-learning-unit" key={unit.id}>
          <b>{unit.title}</b>
          {courseLessons.filter(l=>l.unit_id===unit.id).map(l=>(
           <button type="button" key={l.id} className={'student-learning-lesson'+(activeLesson===l.id?' active':'')} onClick={()=>setActiveLesson(l.id)}>
            <PlayCircle size={15}/><span>{l.title}</span><small>{duration(l.duration_seconds)}</small>
           </button>
          ))}
         </div>
        ))}
        {!courseLessons.length&&<p className="muted">لم ينشر المدرس دروسًا في هذا الكورس بعد.</p>}
       </aside>
       <main className="student-learning-content">
        {lesson ? (
         <>
          <div className="section-head">
           <div><span className="eyebrow">LESSON</span><h3>{lesson.title}</h3><p>{course.title}</p></div>
           <span className="pill">{lesson.lesson_type==='video'?'فيديو':lesson.lesson_type==='audio'?'صوت':lesson.lesson_type==='text'?'شرح نصي':lesson.lesson_type==='live'?'بث مباشر':'ملف'}</span>
          </div>
          {(lesson.lesson_type==='video'||lesson.lesson_type==='audio')&&lesson.media_path ? (
           <AcademyMediaPlayer key={lesson.id} title={lesson.title} mediaPath={lesson.media_path} lessonType={lesson.lesson_type} supabase={supabase} qualitySources={Array.isArray(lesson.quality_sources)?lesson.quality_sources:[]} subtitleArPath={lesson.subtitle_ar_path} subtitleEnPath={lesson.subtitle_en_path} lessonId={lesson.id} studentId={studentId}/>
           {lesson.content&&<article className="ws-card student-lesson-summary"><h4>ملخص الدرس وملاحظات المدرس</h4><p>{lesson.content}</p></article>}
          ) : (
           <article className="ws-card student-learning-text">
            <FileText size={20}/>
            <div>{lesson.content||'سيظهر محتوى الدرس هنا عندما يضيفه المدرس.'}</div>{activeProgress&&<small className="muted">{activeProgress.completed_at?'تم إكمال هذا الدرس':activeProgress.duration_seconds?'آخر موضع محفوظ: '+Math.floor(Number(activeProgress.last_position_seconds||0)/60)+' دقيقة من '+Math.floor(Number(activeProgress.duration_seconds)/60)+' دقيقة':'تم حفظ تقدم المشاهدة'}</small>}
            {lesson.media_path&&<small>المرفق: {lesson.media_path.split('/').pop()}</small>}
           </article>
          )}
         </>
        ) : (
         <div className="ws-card"><h3>اختر درسًا من القائمة</h3><p>حدد وحدة ثم درسًا لبدء المشاهدة.</p></div>
        )}
       </main>
      </div>
     )}
    </>
   )}
  </section>
 );
}
