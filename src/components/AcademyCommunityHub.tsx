import {useEffect,useState} from 'react';
import {MessageCircle,Send,Users,Flag,Plus,RefreshCw,Clock3} from 'lucide-react';

type Profile={id:string;full_name:string;academy_role:string};
type Group={id:string;name:string;course_id:string|null};
type Post={id:string;group_id:string;author_id:string;body:string;created_at:string};
type Challenge={id:string;title:string;description:string|null;skill:string;difficulty:number;published:boolean;ends_at:string|null};type Attempt={id:string;challenge_id:string;student_id:string;answers:any;score:number|null;max_score:number|null;teacher_feedback:string|null;submitted_at:string;academy_challenges?:{title:string}|null};type Leader={student_id:string;student_name:string;total_points:number};

export default function AcademyCommunityHub({profile,supabase,onMessage,onError}:{profile:Profile;supabase:any;onMessage:(s:string)=>void;onError:(s:string)=>void}){
 const [groups,setGroups]=useState<Group[]>([]),[selected,setSelected]=useState(''),[posts,setPosts]=useState<Post[]>([]),[challenges,setChallenges]=useState<Challenge[]>([]),[attempts,setAttempts]=useState<Attempt[]>([]),[leaders,setLeaders]=useState<Leader[]>([]),[body,setBody]=useState(''),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[showCreate,setShowCreate]=useState(false),[title,setTitle]=useState(''),[description,setDescription]=useState(''),[skill,setSkill]=useState('grammar'),[difficulty,setDifficulty]=useState(1);
 const staff=['admin','teacher'].includes(profile.academy_role);
 async function load(){
  setLoading(true);onError('');
  try{
   let q=supabase.from('academy_groups').select('id,name,course_id').order('created_at',{ascending:false});
   if(profile.academy_role==='teacher')q=q.eq('teacher_id',profile.id);
   const {data:g,error:ge}=await q;
   if(ge)throw ge;
   let visible=(g||[]) as Group[];
   if(profile.academy_role==='student'){
    const {data:m,error:me}=await supabase.from('academy_group_members').select('group_id').eq('student_id',profile.id);
    if(me)throw me; const ids=(m||[]).map((x:any)=>x.group_id); visible=visible.filter(x=>ids.includes(x.id));
   }
   setGroups(visible); if(!selected&&visible[0])setSelected(visible[0].id);
   const {data:c,error:ce}=await supabase.from('academy_challenges').select('id,title,description,skill,difficulty,published,ends_at').eq('published',true).order('created_at',{ascending:false});
   if(ce)throw ce;setChallenges((c||[]) as Challenge[]);const attemptQuery=staff?supabase.from('academy_challenge_attempts').select('id,challenge_id,student_id,answers,score,max_score,teacher_feedback,submitted_at,academy_challenges(title)').order('submitted_at',{ascending:false}).limit(100):supabase.from('academy_challenge_attempts').select('id,challenge_id,student_id,answers,score,max_score,teacher_feedback,submitted_at').eq('student_id',profile.id).order('submitted_at',{ascending:false}).limit(100);const {data:a,error:ae}=await attemptQuery;if(ae)throw ae;setAttempts((a||[]) as Attempt[]);
  }catch(e:any){onError(e.message||'تعذر تحميل المجتمع والتحديات.')}finally{setLoading(false)}
 }
 async function loadLeaderboard(groupId:string){if(!groupId){setLeaders([]);return}const {data,error}=await supabase.rpc('get_academy_group_leaderboard',{p_group_id:groupId});if(error){setLeaders([]);return}setLeaders((data||[]) as Leader[])}
 async function loadPosts(groupId:string){
  if(!groupId){setPosts([]);return}
  const {data,error}=await supabase.from('academy_discussions').select('id,group_id,author_id,body,created_at').eq('group_id',groupId).order('created_at',{ascending:false}).limit(100);
  if(error){onError(error.message);return}setPosts((data||[]) as Post[]);
 }
 useEffect(()=>{load()},[profile.id]);
 useEffect(()=>{loadPosts(selected);loadLeaderboard(selected)},[selected]);
 async function sendPost(e:any){e.preventDefault();if(!body.trim()||!selected)return;setBusy(true);const {error}=await supabase.from('academy_discussions').insert({group_id:selected,author_id:profile.id,body:body.trim()});setBusy(false);if(error){onError(error.message);return}setBody('');onMessage('تم نشر رسالتك في المجموعة');loadPosts(selected)}
 async function createChallenge(e:any){e.preventDefault();setBusy(true);const {error}=await supabase.from('academy_challenges').insert({title:title.trim(),description:description.trim()||null,skill,difficulty,published:true,created_by:profile.id});setBusy(false);if(error){onError(error.message);return}setTitle('');setDescription('');setShowCreate(false);onMessage('تم نشر التحدي');load()}
 async function gradeAttempt(a:Attempt){const raw=window.prompt('أدخل الدرجة من 0 إلى 100',String(a.score??''));if(raw===null)return;const score=Number(raw);if(!Number.isFinite(score)||score<0||score>100){onError('أدخل درجة صحيحة من 0 إلى 100');return}const feedback=window.prompt('ملاحظة للطالب (اختياري)',a.teacher_feedback||'')||'';const {error}=await supabase.from('academy_challenge_attempts').update({score,max_score:100,teacher_feedback:feedback,graded_at:new Date().toISOString()}).eq('id',a.id);if(error)onError(error.message);else{onMessage('تم حفظ تقييم التحدي');load()}}
 async function submitChallenge(c:Challenge){const answer=window.prompt('اكتب إجابتك أو ملخص ما أنجزته في التحدي:');if(answer===null||!answer.trim())return;const {error}=await supabase.from('academy_challenge_attempts').insert({challenge_id:c.id,student_id:profile.id,answers:{response:answer.trim()}});if(error)onError(error.message);else{onMessage('تم تسجيل مشاركتك، ويمكنك متابعة تقييم المدرس هنا.');load()}}
 return <div className="workspace">
  <div className="section-head"><div><span className="eyebrow">COMMUNITY & QUESTS</span><h3>مجتمع الأكاديمية والتحديات</h3><p>اسأل وتناقش مع مجموعتك، وشارك في تحديات مرتبطة بمهارات اللغة.</p></div><button className="ws-action" onClick={load}><RefreshCw size={16}/> تحديث</button></div>
  {loading?<div className="ws-card">جارٍ تحميل المساحة...</div>:<>
   <section className="ws-card"><div className="section-head"><div><h3><MessageCircle size={18}/> مناقشات المجموعات</h3><p>المناقشات متاحة لأعضاء المجموعة ومدرسها فقط.</p></div></div>
    {groups.length?<>
     <label className="ws-label">اختر المجموعة<select className="ws-input" value={selected} onChange={e=>setSelected(e.target.value)}>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
     <form onSubmit={sendPost} className="ws-form"><label className="ws-label">اكتب سؤالك أو مشاركتك<textarea className="ws-input" rows={3} maxLength={3000} value={body} onChange={e=>setBody(e.target.value)} placeholder="اكتب بوضوح واحترام..." /></label><button className="primary" disabled={busy||!body.trim()}><Send size={16}/> نشر المشاركة</button></form>
     <div className="ws-list">{posts.map(p=><article className="ws-row" key={p.id}><div className="grow"><b>{p.author_id===profile.id?'أنت': 'عضو بالمجموعة'}</b><small>{new Date(p.created_at).toLocaleString('ar-EG')}</small><p>{p.body}</p></div></article>)}{!posts.length&&<p className="muted">لا توجد مشاركات بعد. ابدأ أول نقاش في مجموعتك.</p>}</div>
    </>:<p className="muted">{staff?'لا توجد مجموعات متاحة لحسابك حتى الآن. أنشئ مجموعة أو اربط نفسك بمجموعة.':'لم يتم ربط حسابك بمجموعة بعد. اطلب من المدرس إضافتك.'}</p>}
   </section>
   <section className="ws-card"><h3><Users size={18}/> ترتيب مجموعتك بالنقاط</h3>{leaders.length?leaders.map((l,i)=><div className="ws-row" key={l.student_id}><b>{i+1}. {l.student_name}</b><span className="pill">{l.total_points} نقطة</span></div>):<p className="muted">سيظهر ترتيب المجموعة بعد انضمام الطلاب وكسب نقاط من الاختبارات والتحديات.</p>}</section>
   <section className="ws-card"><div className="section-head"><div><h3><Flag size={18}/> تحديات الأكاديمية</h3><p>أنشطة قصيرة لتطبيق المهارات، ويمكن للمدرس مراجعة المشاركات.</p></div>{staff&&<button className="primary" onClick={()=>setShowCreate(!showCreate)}><Plus size={16}/> تحدٍ جديد</button>}</div>
    {showCreate&&staff&&<form className="ws-form" onSubmit={createChallenge}><label className="ws-label">عنوان التحدي<input className="ws-input" required maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/></label><label className="ws-label">التعليمات<textarea className="ws-input" rows={3} value={description} onChange={e=>setDescription(e.target.value)} placeholder="اكتب المطلوب من الطلاب بوضوح"/></label><div className="ws-grid"><label className="ws-label">المهارة<select className="ws-input" value={skill} onChange={e=>setSkill(e.target.value)}><option value="grammar">Grammar</option><option value="vocabulary">Vocabulary</option><option value="reading">Reading</option><option value="listening">Listening</option><option value="writing">Writing</option><option value="speaking">Speaking</option><option value="general">عام</option></select></label><label className="ws-label">الصعوبة<select className="ws-input" value={difficulty} onChange={e=>setDifficulty(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} / 5</option>)}</select></label></div><button className="primary" disabled={busy}>نشر التحدي</button></form>}
    {challenges.map(c=><article className="ws-row" key={c.id}><div className="grow"><b>{c.title}</b><small>{c.skill.toUpperCase()} · الصعوبة {c.difficulty}/5</small>{c.description&&<p>{c.description}</p>}</div>{profile.academy_role==='student'&&<button className="ws-action" onClick={()=>submitChallenge(c)}>شارك</button>}</article>)}{!challenges.length&&<p className="muted">لا توجد تحديات منشورة حاليًا.</p>}{!staff&&<div className="ws-list"><h4>مشاركاتك وتقييم المدرس</h4>{attempts.map(a=><article className="ws-row" key={a.id}><div className="grow"><b>{challenges.find(c=>c.id===a.challenge_id)?.title||'مشاركة تحدٍ'}</b><small>{new Date(a.submitted_at).toLocaleString('ar-EG')}</small><p>{String(a.answers?.response||'')}</p><small>{a.score===null?'بانتظار مراجعة المدرس':`الدرجة: ${a.score}/${a.max_score||100}`}{a.teacher_feedback?` · ملاحظة المدرس: ${a.teacher_feedback}`:''}</small></div></article>)}{!attempts.length&&<p className="muted">لم تشارك في تحدٍ بعد.</p>}</div>}{staff&&<div className="ws-list"><h4>مشاركات الطلاب للمراجعة</h4>{attempts.map(a=><article className="ws-row" key={a.id}><div className="grow"><b>{a.academy_challenges?.title||'تحدي'}</b><small>{a.student_id.slice(0,8)} · {new Date(a.submitted_at).toLocaleString('ar-EG')}</small><p>{String(a.answers?.response||'')}</p><small>{a.score===null?'لم يتم التقييم':`الدرجة: ${a.score}/${a.max_score||100}`}{a.teacher_feedback? ` · ${a.teacher_feedback}`:''}</small></div><button className="ws-action" onClick={()=>gradeAttempt(a)}>تقييم المشاركة</button></article>)}{!attempts.length&&<p className="muted">لا توجد مشاركات تحتاج مراجعة.</p>}</div>}
   </section>
  </>}
 </div>
}
