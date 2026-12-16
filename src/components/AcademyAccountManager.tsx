import {useCallback,useEffect,useMemo,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Ban,CheckCircle2,RefreshCw,Search,ShieldCheck,Unlock,Users} from 'lucide-react';

type Role='student'|'teacher'|'parent'|'admin';
type Person={id:string;full_name:string;phone?:string|null;parent_phone?:string|null;academy_role:'admin'|'teacher'|'student'|'parent';requested_role?:string|null;account_status:string;grade_level:string|null;created_at:string};
type Control={user_id:string;is_blocked:boolean;reason:string|null};
type Props={profile:{id:string;academy_role:'admin'|'teacher'};supabase:SupabaseClient;onMessage:(s:string)=>void;onError:(s:string)=>void};

export default function AcademyAccountManager({profile,supabase,onMessage,onError}:Props){
 const [people,setPeople]=useState<Person[]>([]);
 const [controls,setControls]=useState<Record<string,Control>>({});
 const [roleChoices,setRoleChoices]=useState<Record<string,Role>>({});
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('all');
 const [busy,setBusy]=useState(false);
 const admin=profile.academy_role==='admin';

 const load=useCallback(async()=>{
  setBusy(true);
  const p=admin
   ?await supabase.from('academy_profiles').select('id,full_name,phone,parent_phone,academy_role,requested_role,account_status,grade_level,created_at').order('created_at',{ascending:false}).limit(500)
   :await supabase.from('academy_profiles').select('id,full_name,academy_role,account_status,grade_level,created_at').order('created_at',{ascending:false}).limit(500);
  const c=admin?await supabase.from('academy_account_controls').select('user_id,is_blocked,reason'):{data:[] as Control[],error:null};
  setBusy(false);
  if(p.error){onError(p.error.message);return}
  if(c.error&&admin){onError(c.error.message);return}
  const next=(p.data||[]) as Person[];
  setPeople(next);
  setRoleChoices(current=>Object.fromEntries(next.filter(x=>x.account_status==='pending').map(x=>[x.id,current[x.id]||(x.requested_role as Role)||'student'])));
  setControls(Object.fromEntries(((c.data||[]) as Control[]).map(x=>[x.user_id,x])));
 },[supabase,onError,admin]);

 useEffect(()=>{void load()},[load]);

 const visible=useMemo(()=>people.filter(p=>{
  const q=query.trim().toLowerCase();
  const matches=!q||[p.full_name,admin?p.phone||'':'',admin?p.parent_phone||'':'',p.grade_level||''].some(x=>x.toLowerCase().includes(q));
  const blocked=!!controls[p.id]?.is_blocked;
  const status=filter==='all'||(filter==='blocked'&&blocked)||(filter==='pending'&&p.account_status==='pending')||(filter==='active'&&p.account_status==='active')||(filter==='students'&&p.academy_role==='student')||(filter==='teachers'&&p.academy_role==='teacher')||(filter==='parents'&&p.academy_role==='parent');
  return matches&&status
 }),[people,controls,query,filter,admin]);

 function exportAccounts(){
  if(!admin)return;
  const rows=[['الاسم','الدور','الحالة','رقم الهاتف','هاتف ولي الأمر','الصف','تاريخ التسجيل','معرّف الحساب'],...visible.map(p=>[p.full_name,p.academy_role,p.account_status,p.phone||'',p.parent_phone||'',p.grade_level||'',p.created_at||'',p.id])];
  const csv='\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='adel-academy-accounts.csv';a.click();URL.revokeObjectURL(url);
 }

 async function approvePending(p:Person){
  if(!admin||p.account_status!=='pending'||p.academy_role==='admin')return;
  const role=roleChoices[p.id]||(p.requested_role as Role)||'student';
  if(!['student','teacher','parent'].includes(role)){onError('نوع الحساب المطلوب غير صالح.');return}
  setBusy(true);
  const {error}=await supabase.rpc('admin_review_academy_account',{p_user_id:p.id,p_role:role,p_status:'active'});
  setBusy(false);
  if(error){onError(error.message);return}
  onMessage('تم اعتماد الحساب وتفعيل الدور المختار من خلال إجراء المراجعة الآمن.');
  void load();
 }

 async function changeRole(p:Person){
  if(!admin||p.account_status!=='active'||p.id===profile.id||p.academy_role==='admin')return;
  const role=roleChoices[p.id]||p.academy_role;
  if(!['student','teacher','parent','admin'].includes(role)){onError('نوع الحساب المطلوب غير صالح.');return}
  if(role===p.academy_role)return;
  setBusy(true);
  const {error}=await supabase.rpc('admin_review_academy_account',{p_user_id:p.id,p_role:role,p_status:'active'});
  setBusy(false);
  if(error){onError(error.message);return}
  onMessage(role==='admin'?'تم منح الحساب صلاحية أدمن بواسطة مالك المنصة.':role==='teacher'?'تم ترقية الحساب إلى مدرس.':'تم تحديث صلاحية الحساب.');
  void load();
 }

 async function setBlocked(p:Person,blocked:boolean){
  if(!admin||p.academy_role==='admin')return;
  const reason=blocked?(window.prompt('اكتب سبب إيقاف الحساب:', 'مراجعة إدارية')||''):null;
  if(blocked&&(!reason||!reason.trim()))return;
  setBusy(true);
  const {error}=await supabase.from('academy_account_controls').upsert({user_id:p.id,is_blocked:blocked,reason,updated_by:profile.id,updated_at:new Date().toISOString()},{onConflict:'user_id'});
  setBusy(false);
  if(error){onError(error.message);return}
  onMessage(blocked?'تم إيقاف الحساب من دخول مساحة الأكاديمية.':'تم إعادة تفعيل الحساب.');
  void load();
 }

 return <section className="ws-card" style={{display:'grid',gap:14}}>
  <div className="section-head"><div><span className="eyebrow">ACADEMY ACCOUNTS</span><h3><Users size={20}/> إدارة حسابات الأكاديمية</h3><p>{admin?'عرض حسابات الطلاب والمدرسين وأولياء الأمور، اعتماد الطلبات المعلقة وإيقاف الحسابات أو إعادتها.':'قائمة الطلاب الذين تسمح صلاحياتك بمتابعتهم فقط؛ بيانات أولياء الأمور تظهر للمخولين وفق سياسات قاعدة البيانات.'}</p></div><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{admin&&<button className="ws-action" onClick={exportAccounts} disabled={busy}>تصدير الحسابات CSV</button>}<button className="ws-action" onClick={()=>void load()} disabled={busy}><RefreshCw size={15}/> تحديث</button></div></div>
  <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><label style={{display:'flex',gap:8,alignItems:'center',flex:'1 1 220px'}}><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث بالاسم أو الهاتف أو الصف..." style={{width:'100%',minWidth:0}}/></label><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">كل الحسابات</option><option value="students">الطلاب</option><option value="teachers">المدرسون</option><option value="parents">أولياء الأمور</option><option value="pending">طلبات معلقة</option><option value="active">حسابات مفعلة</option>{admin&&<option value="blocked">حسابات موقوفة</option>}</select></div>
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><span className="pill">الإجمالي: {people.length}</span><span className="pill">طلاب: {people.filter(p=>p.academy_role==='student').length}</span><span className="pill">مدرسون: {people.filter(p=>p.academy_role==='teacher').length}</span><span className="pill">أولياء أمور: {people.filter(p=>p.academy_role==='parent').length}</span><span className="pill">معلق: {people.filter(p=>p.account_status==='pending').length}</span>{admin&&<span className="pill">موقوف: {Object.values(controls).filter(x=>x.is_blocked).length}</span>}</div>
  {visible.length?visible.map(p=>{const blocked=!!controls[p.id]?.is_blocked;return <article key={p.id} className="ws-row" style={{alignItems:'flex-start',gap:12,flexWrap:'wrap'}}><div className="grow" style={{minWidth:220}}><b>{p.full_name||'بدون اسم'}</b><div style={{display:'flex',gap:8,flexWrap:'wrap',margin:'5px 0'}}><span className="pill">{p.academy_role==='admin'?'مدير':p.academy_role==='teacher'?'مدرس':p.academy_role==='parent'?'ولي أمر':'طالب'}</span><span className="pill">{p.account_status==='active'?'مفعل':p.account_status==='pending'?'قيد المراجعة':'مرفوض'}</span>{blocked&&<span className="pill" style={{color:'#b42318'}}>موقوف</span>}</div>{admin&&<small dir="ltr">الهاتف: {p.phone||'—'} · هاتف ولي الأمر: {p.parent_phone||'—'}</small>}<small>الصف: {p.grade_level||'—'} · تاريخ التسجيل: {p.created_at?new Date(p.created_at).toLocaleDateString('ar-EG'):'—'}</small>{admin&&<small dir="ltr">ID: {p.id}</small>}{blocked&&<small>سبب الإيقاف: {controls[p.id]?.reason||'غير محدد'}</small>}</div>{admin&&<div style={{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>{p.account_status==='pending'&&<><label style={{display:'grid',gap:4,fontSize:12}}>الدور بعد الاعتماد<select aria-label={'دور الحساب '+p.full_name} value={roleChoices[p.id]||'student'} disabled={busy} onChange={e=>setRoleChoices(s=>({...s,[p.id]:e.target.value as Role}))}><option value="student">طالب</option><option value="teacher">مدرس</option><option value="parent">ولي أمر</option></select></label><button className="ws-action" disabled={busy} onClick={()=>void approvePending(p)}><CheckCircle2 size={15}/> اعتماد الطلب</button></>}{p.account_status==='active'&&p.academy_role!=='admin'&&p.id!==profile.id&&<><label style={{display:'grid',gap:4,fontSize:12}}>تغيير صلاحية الحساب<select aria-label={'الصلاحية الجديدة '+p.full_name} value={roleChoices[p.id]||p.academy_role} disabled={busy} onChange={e=>setRoleChoices(s=>({...s,[p.id]:e.target.value as Role}))}><option value="student">طالب</option><option value="teacher">مدرس</option><option value="admin">أدمن</option></select></label><button className="ws-action" disabled={busy||(roleChoices[p.id]||p.academy_role)===p.academy_role} onClick={()=>void changeRole(p)}><ShieldCheck size={15}/> حفظ الصلاحية</button></>}{p.account_status==='rejected'&&<small className="muted">الطلب مرفوض؛ يلزم طلب جديد ومراجعة جديدة.</small>}{p.academy_role!=='admin'&&<button className="ws-action" disabled={busy} onClick={()=>void setBlocked(p,!blocked)}>{blocked?<><Unlock size={15}/> فك الإيقاف</>:<><Ban size={15}/> إيقاف الحساب</>}</button>}</div>}</article>}) : <p className="muted">لا توجد حسابات مطابقة.</p>}
  <small className="muted"><ShieldCheck size={14}/> اعتماد الدور يتم عبر إجراء قاعدة البيانات الذي يتحقق من المدير ويسجل العملية. لا يمكن للمدرس تعديل الصلاحيات أو إيقاف الحسابات.</small>
 </section>
}
