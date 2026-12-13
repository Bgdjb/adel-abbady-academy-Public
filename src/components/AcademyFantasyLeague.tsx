import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {Award,Crown,Medal,Star,Trophy,Plus,RefreshCw,Flame,ShieldCheck,ChevronUp,Users} from 'lucide-react';

const GRADES=[
'الصف الأول الإعدادي','الصف الثاني الإعدادي','الصف الثالث الإعدادي',
'الصف الأول الثانوي العام','الصف الثاني الثانوي العام','الصف الثالث الثانوي العام',
'الأول الثانوي بكالوريا','الثاني الثانوي بكالوريا'
];
type Season={id:string;grade_level:string;season_name:string;starts_at:string;ends_at:string|null;active:boolean;created_at:string};
type Player={student_id:string;full_name:string;grade_level:string;quiz_points:number;challenge_points:number;bonus_points:number;total_points:number;perfect_exams:number;featured:boolean;badge_title:string|null;featured_note:string|null};
export default function AcademyFantasyLeague({supabase,profile,onMessage,onError}:{supabase:any;profile:any;onMessage:(s:string)=>void;onError:(s:string)=>void}){
 const isAdmin=profile?.academy_role==='admin';
 const [grade,setGrade]=useState(profile?.academy_role==='student'?(profile.grade_level||GRADES[0]):GRADES[0]);
 const [seasons,setSeasons]=useState<Season[]>([]);
 const [players,setPlayers]=useState<Player[]>([]);
 const [loading,setLoading]=useState(false);
 const [seasonName,setSeasonName]=useState('موسم جديد');
 const [bonusStudent,setBonusStudent]=useState('');
 const [bonus,setBonus]=useState('10');
 const [reason,setReason]=useState('');
 const [featuredStudent,setFeaturedStudent]=useState('');
 const [badgeTitle,setBadgeTitle]=useState('نجم الأكاديمية');
 const [featuredNote,setFeaturedNote]=useState('');
 const [showBonus,setShowBonus]=useState(false);
 const [showFeature,setShowFeature]=useState(false);
 const [students,setStudents]=useState<any[]>([]);
 const [courses,setCourses]=useState<any[]>([]);
 const [examStudent,setExamStudent]=useState('');
 const [examCourse,setExamCourse]=useState('');
 const [examTitle,setExamTitle]=useState('امتحان إنجليزي');
 const [examScore,setExamScore]=useState('');
 const [examMax,setExamMax]=useState('100');
 const [examDate,setExamDate]=useState(new Date().toISOString().slice(0,10));
 const activeSeason=useMemo(()=>seasons.filter(s=>s.grade_level===grade&&s.active).sort((a,b)=>b.created_at?.localeCompare(a.created_at||'')||0)[0],[seasons,grade]);
 const load=useCallback(async()=>{
  if(!supabase)return;setLoading(true);
  const {data:seasonData,error:seasonError}=await supabase.from('academy_fantasy_seasons').select('*').eq('grade_level',grade).order('created_at',{ascending:false});
  if(seasonError){onError(seasonError.message);setLoading(false);return;}
  setSeasons(seasonData||[]);
  const [studentRows,courseRows]=await Promise.all([
   supabase.from('academy_profiles').select('id,full_name,grade_level').eq('academy_role','student').eq('grade_level',grade).order('full_name'),
   supabase.from('courses').select('id,title').order('title')
  ]);
  if(studentRows.error)onError(studentRows.error.message);else setStudents(studentRows.data||[]);
  if(courseRows.error)onError(courseRows.error.message);else setCourses(courseRows.data||[]);
  const {data:board,error:boardError}=await supabase.rpc('academy_fantasy_leaderboard',{p_grade_level:grade});
  if(boardError)onError(boardError.message);else setPlayers((board||[]) as Player[]);
  setLoading(false);
 },[supabase,grade,onError]);
 useEffect(()=>{load()},[load]);
 const sorted=useMemo(()=>[...players].sort((a,b)=>Number(b.total_points)-Number(a.total_points)||a.full_name.localeCompare(b.full_name,'ar')),[players]);
 const leaders=sorted.slice(0,3);
 async function addSeason(){
  if(!isAdmin||!seasonName.trim())return;
  setLoading(true);
  const {error}=await supabase.from('academy_fantasy_seasons').update({active:false}).eq('grade_level',grade);
  if(error){onError(error.message);setLoading(false);return;}
  const finalSeasonName=seasons.some(s=>s.season_name===seasonName.trim())?`${seasonName.trim()} · ${Date.now()}`:seasonName.trim();
  const {error:insertError}=await supabase.from('academy_fantasy_seasons').insert({grade_level:grade,season_name:finalSeasonName,active:true,created_by:profile.id});
  setLoading(false);
  if(insertError){onError(insertError.message);return;}
  onMessage('تم إنشاء موسم جديد لهذا الصف.');setSeasonName('موسم جديد');load();
 }
 async function addManualExamResult(){
  if(!isAdmin||!examStudent||!examCourse||!examTitle.trim())return;
  const score=Number(examScore),max=Number(examMax);
  if(!Number.isFinite(score)||!Number.isFinite(max)||max<=0||score<0||score>max){onError('راجع الدرجة والدرجة النهائية.');return;}
  setLoading(true);
  const submittedAt=new Date(examDate+'T12:00:00').toISOString();
  const inserted=await supabase.from('quiz_attempts').insert({
   student_id:examStudent,course_id:examCourse,title:examTitle.trim(),
   score,max_score:max,started_at:submittedAt,submitted_at:submittedAt
  }).select('id').single();
  if(inserted.error){setLoading(false);onError('تعذر حفظ درجة الامتحان: '+inserted.error.message);return;}
  const awarded=await supabase.rpc('award_academy_quiz_points',{p_attempt_id:inserted.data.id});
  let note=awarded.error?'تم حفظ الدرجة، لكن تعذر تحديث نقاط الدوري تلقائيًا: '+awarded.error.message:'تم حفظ الدرجة وتحديث نقاط الدوري تلقائيًا.';
  if(score===max){
   const code='ADEL-PERF-'+crypto.randomUUID().slice(0,8).toUpperCase();
   const cert=await supabase.from('academy_certificates').insert({
    student_id:examStudent,course_id:examCourse,title:'شهادة التميّز في اللغة الإنجليزية · '+examTitle.trim(),
    certificate_code:code,issued_by:profile.id,exam_attempt_id:inserted.data.id,score,max_score:max,design_theme:'noir-gold'
   });
   if(cert.error)note+=' تعذر إصدار الشهادة تلقائيًا: '+cert.error.message;
   else {
    await supabase.from('academy_notifications').insert({user_id:examStudent,title:'🏆 شهادة تقدير جديدة!',body:'مبروك! حصلت على الدرجة النهائية في '+examTitle.trim()+'. تم إصدار شهادة التميّز في اللغة الإنجليزية من ADEL ABBADY ENGLISH ACADEMY.',notification_type:'achievement'});
    note+=' وتم إصدار شهادة تقدير تلقائيًا للدرجة النهائية.';
   }
  }
  setLoading(false);setExamScore('');onMessage(note);load();
 }
 async function addBonus(){
  if(!activeSeason||!bonusStudent||!reason.trim())return;
  const points=Number(bonus);
  if(!Number.isInteger(points)||points===0||Math.abs(points)>500){onError('اكتب نقاطًا صحيحة من 1 إلى 500 أو من -1 إلى -500.');return;}
  setLoading(true);
  const {error}=await supabase.from('academy_fantasy_adjustments').insert({season_id:activeSeason.id,student_id:bonusStudent,points,reason:reason.trim(),created_by:profile.id});
  setLoading(false);if(error){onError(error.message);return;}
  onMessage('تم تسجيل النقاط في جدول الدوري.');setReason('');setShowBonus(false);load();
 }
 async function setFeatured(){
  if(!activeSeason||!featuredStudent)return;
  setLoading(true);
  const {error}=await supabase.from('academy_fantasy_featured').upsert({season_id:activeSeason.id,student_id:featuredStudent,badge_title:badgeTitle.trim()||'طالب مميز',note:featuredNote.trim()||null,created_by:profile.id},{onConflict:'season_id,student_id'});
  setLoading(false);if(error){onError(error.message);return;}
  onMessage('تمت إضافة الطالب إلى قائمة المميزين.');setFeaturedNote('');setShowFeature(false);load();
 }
 async function removeFeatured(studentId:string){
  if(!activeSeason)return;setLoading(true);
  const {error}=await supabase.from('academy_fantasy_featured').delete().eq('season_id',activeSeason.id).eq('student_id',studentId);
  setLoading(false);if(error)onError(error.message);else{onMessage('تم تحديث قائمة المميزين.');load()}
 }
 return <section className="fantasy-page" dir="rtl">
  <div className="fantasy-hero">
   <div className="fantasy-hero-top"><span className="fantasy-kicker">ADEL ACADEMY · CHAMPIONS LEAGUE</span><span className="fantasy-season-chip">🏆 موسم المنافسة</span></div>
   <h1>دوري أبطال الأكاديمية</h1><p>كل امتحان فرصة للصعود. اجمع نقاطك ونافس على قمة صفك.</p>
   <div className="fantasy-stats"><div><Trophy/><b>{sorted.length}</b><small>متسابق في الصف</small></div><div><Crown/><b>{sorted[0]?.total_points??0}</b><small>نقاط المتصدر</small></div><div><Star/><b>{sorted.filter(p=>p.featured).length}</b><small>طلاب مميزون</small></div></div>
  </div>
  <div className="fantasy-toolbar">
   <label>اختر السنة الدراسية<select value={grade} disabled={profile?.academy_role==='student'} onChange={e=>setGrade(e.target.value)}>{GRADES.map(g=><option key={g} value={g}>{g}</option>)}</select></label>
   <div className="fantasy-toolbar-actions">{activeSeason&&<span className="fantasy-active-season">{activeSeason.season_name}</span>}<button className="fantasy-refresh" onClick={load} disabled={loading}><RefreshCw size={15}/> تحديث</button></div>
  </div>
  {isAdmin&&<div className="fantasy-admin-panel">
   <div className="fantasy-admin-heading"><Award/><div><b>تسجيل نتيجة امتحان يدويًا</b><small>اكتب الدرجة بعد التصحيح؛ نقاط الدوري تُحسب تلقائيًا، والدرجة النهائية تصدر شهادة تقدير.</small></div></div>
   <div className="fantasy-admin-grid"><div className="fantasy-admin-card"><b>نتيجة امتحان جديد</b><div className="fantasy-form">
    <select value={examStudent} onChange={e=>setExamStudent(e.target.value)}><option value="">اختر الطالب</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name}</option>)}</select>
    <select value={examCourse} onChange={e=>setExamCourse(e.target.value)}><option value="">اختر الكورس</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select>
    <input value={examTitle} onChange={e=>setExamTitle(e.target.value)} placeholder="اسم الامتحان"/>
    <div className="fantasy-score-fields"><input type="number" min="0" value={examScore} onChange={e=>setExamScore(e.target.value)} placeholder="درجة الطالب"/><input type="number" min="1" value={examMax} onChange={e=>setExamMax(e.target.value)} placeholder="من كام؟"/></div>
    <input type="date" value={examDate} onChange={e=>setExamDate(e.target.value)}/>
    <button onClick={addManualExamResult} disabled={loading||!examStudent||!examCourse||!examScore}>حفظ الدرجة وتحديث الدوري</button>
   </div></div></div>
  </div>}
  {isAdmin&&<div className="fantasy-admin-panel">
   <div className="fantasy-admin-heading"><ShieldCheck/><div><b>لوحة تحكم المدرّس</b><small>أنت تتحكم في المواسم والنقاط وقائمة الطلاب المميزين.</small></div></div>
   <div className="fantasy-admin-grid">
    <div className="fantasy-admin-card"><b>إنشاء موسم جديد</b><input value={seasonName} onChange={e=>setSeasonName(e.target.value)} placeholder="اسم الموسم"/><button onClick={addSeason} disabled={loading}>إنشاء موسم للصف المحدد</button></div>
    <div className="fantasy-admin-card"><b>إضافة أو خصم نقاط</b><button className="fantasy-secondary" onClick={()=>setShowBonus(v=>!v)}>+ إدارة نقاط طالب</button>{showBonus&&<div className="fantasy-form"><select value={bonusStudent} onChange={e=>setBonusStudent(e.target.value)}><option value="">اختر الطالب</option>{sorted.map(p=><option key={p.student_id} value={p.student_id}>{p.full_name}</option>)}</select><input type="number" value={bonus} onChange={e=>setBonus(e.target.value)} placeholder="عدد النقاط"/><input value={reason} onChange={e=>setReason(e.target.value)} placeholder="سبب النقاط"/><button onClick={addBonus} disabled={loading}>حفظ النقاط</button></div>}</div>
    <div className="fantasy-admin-card"><b>إضافة طالب مميز</b><button className="fantasy-secondary" onClick={()=>setShowFeature(v=>!v)}>★ إدارة المميزين</button>{showFeature&&<div className="fantasy-form"><select value={featuredStudent} onChange={e=>setFeaturedStudent(e.target.value)}><option value="">اختر الطالب</option>{sorted.map(p=><option key={p.student_id} value={p.student_id}>{p.full_name}</option>)}</select><input value={badgeTitle} onChange={e=>setBadgeTitle(e.target.value)} placeholder="اسم الوسام"/><input value={featuredNote} onChange={e=>setFeaturedNote(e.target.value)} placeholder="سبب التميز (اختياري)"/><button onClick={setFeatured} disabled={loading}>إضافة لقائمة المميزين</button></div>}</div>
   </div>
  </div>}
  <div className="fantasy-section-title"><div><span className="fantasy-kicker">THE TOP THREE</span><h2>منصة التتويج</h2></div><span>أعلى نقاط في الصف</span></div>
  <div className="fantasy-podium">{leaders.length?leaders.map((p,i)=><article key={p.student_id} className={'fantasy-podium-card rank-'+(i+1)}><div className="fantasy-podium-medal">{i===0?'👑':i===1?'🥈':'🥉'}</div><span className="fantasy-podium-rank">المركز {i+1}</span><b>{p.full_name}</b><strong>{p.total_points} <small>نقطة</small></strong>{p.featured&&<em>★ {p.badge_title||'مميز'}</em>}</article>):<div className="fantasy-empty">لسه مفيش نتائج في هذا الصف. أول ما تتسجل نتائج الامتحانات هتبدأ المنافسة.</div>}</div>
  <div className="fantasy-section-title"><div><span className="fantasy-kicker">LEAGUE TABLE</span><h2>جدول ترتيب السنة</h2></div><span>الترتيب حسب مجموع النقاط</span></div>
  <div className="fantasy-table-wrap"><table className="fantasy-table"><thead><tr><th>المركز</th><th>الطالب</th><th>الامتحانات</th><th>التحديات</th><th>نقاط إضافية</th><th>الإجمالي</th></tr></thead><tbody>{sorted.map((p,i)=><tr key={p.student_id} className={p.featured?'is-featured':''}><td><span className={'fantasy-rank rank-'+(i+1)}>{i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</span></td><td><b>{p.full_name}</b>{p.featured&&<small className="fantasy-feature-tag">★ {p.badge_title||'طالب مميز'}</small>}</td><td>{p.quiz_points}</td><td>{p.challenge_points}</td><td>{p.bonus_points}</td><td><strong>{p.total_points}</strong></td></tr>)}</tbody></table>{!sorted.length&&<div className="fantasy-empty">لا يوجد طلاب نشطون مسجلون في هذا الصف بعد.</div>}</div>
  {sorted.some(p=>p.featured)&&<><div className="fantasy-section-title"><div><span className="fantasy-kicker">SPECIAL PLAYERS</span><h2>نجوم الأكاديمية</h2></div><span>اختيارات المدرّس</span></div><div className="fantasy-stars-grid">{sorted.filter(p=>p.featured).map(p=><article key={p.student_id}><div>✦</div><b>{p.full_name}</b><strong>{p.badge_title||'طالب مميز'}</strong><small>{p.featured_note||'من نجوم هذا الصف'}</small>{isAdmin&&<button onClick={()=>removeFeatured(p.student_id)}>إزالة من المميزين</button>}</article>)}</div></>}
  <div className="fantasy-rules"><h3>كيف تُحسب النقاط؟</h3><p>نقاط الامتحانات والتحديات تأتي من النتائج المسجلة في الأكاديمية، وتُضاف أو تُخصم النقاط الإدارية بواسطة المدرّس. لقب «طالب مميز» تكريم منفصل ولا يغيّر ترتيب النقاط. النقاط تعليمية فقط ولا يوجد دفع أو مراهنات.</p></div>
 </section>
}
