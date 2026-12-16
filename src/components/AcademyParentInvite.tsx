import {useEffect,useMemo,useRef,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {QrCode,X,Copy,Check,ShieldCheck,Users,Link2,Clock3} from 'lucide-react';
type Profile={id:string;academy_role:'admin'|'teacher'|'student'|'parent';full_name:string;phone?:string|null};
type Student={id:string;full_name:string;grade_level:string|null};
type Props={supabase:SupabaseClient;profile:Profile;onError:(s:string)=>void;onMessage:(s:string)=>void};
export default function AcademyParentInvite({supabase,profile,onError,onMessage}:Props){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[token,setToken]=useState(''),[expires,setExpires]=useState(''),[copied,setCopied]=useState(false),[entered,setEntered]=useState(''),[selectedStudentId,setSelectedStudentId]=useState(''),[students,setStudents]=useState<Student[]>([]),[linked,setLinked]=useState<Student[]>([]);
 const [floatPos,setFloatPos]=useState<{left:number;top:number}|null>(null);const dragOffset=useRef<{x:number;y:number}|null>(null);
 const isParent=profile.academy_role==='parent';
 const isStudent=profile.academy_role==='student';
 const canCreateForStudents=profile.academy_role==='admin'||profile.academy_role==='teacher';
 const inviteFromUrl=useMemo(()=>{try{return new URLSearchParams(window.location.search).get('parent_invite')||''}catch{return ''}},[]);
 useEffect(()=>{if(isParent&&inviteFromUrl){setEntered(inviteFromUrl);setOpen(true)}},[isParent,inviteFromUrl]);
 async function loadLinked(){
  const {data,error}=await supabase.from('parent_student_links').select('student_id').eq('parent_id',profile.id).eq('approved',true);
  if(error){onError('تعذر تحميل روابط الأبناء: '+error.message);return}
  const ids=(data||[]).map(x=>x.student_id);
  if(!ids.length){setLinked([]);return}
  const p=await supabase.from('academy_profiles').select('id,full_name,grade_level').in('id',ids);
  if(p.error){onError('تعذر تحميل بيانات الأبناء: '+p.error.message);return}
  setLinked((p.data||[]) as Student[]);
 }
 useEffect(()=>{if(isParent)void loadLinked()},[isParent,profile.id]);
 useEffect(()=>{
  if(!canCreateForStudents)return;
  void (async()=>{
   const {data,error}=await supabase.from('academy_profiles').select('id,full_name,grade_level').eq('academy_role','student').order('full_name',{ascending:true}).limit(500);
   if(error){onError('تعذر تحميل قائمة الطلاب المسموح بها: '+error.message);return}
   const rows=(data||[]) as Student[];
   setStudents(rows);
   setSelectedStudentId(rows[0]?.id||'');
  })();
 },[canCreateForStudents,supabase,onError]);
 async function createInvite(){
  const targetStudentId=isStudent?profile.id:selectedStudentId;
  if(!targetStudentId){onError('اختار الطالب أولًا قبل إنشاء الدعوة.');return}
  setBusy(true);setToken('');
  const {data,error}=await supabase.rpc('create_parent_link_invite',{p_student_id:targetStudentId});
  setBusy(false);
  if(error){onError('تعذر إنشاء رمز ولي الأمر: '+error.message);return}
  const row=Array.isArray(data)?data[0]:data;
  if(!row?.invite_token){onError('لم يرجع النظام رمز دعوة صالحًا.');return}
  setToken(row.invite_token);setExpires(row.expires_at);
  onMessage('تم إنشاء رمز مؤقت صالح لمدة 15 دقيقة.');
 }
 async function redeem(){
  const value=(entered||'').trim().match(/[a-f0-9]{64}/i)?.[0]?.toLowerCase()||'';
  if(!value){onError('أدخل رمز الدعوة المكوّن من 64 حرفًا أو افتح رابط QR.');return}
  setBusy(true);
  const {data,error}=await supabase.rpc('redeem_parent_link_invite',{p_token:value,p_relationship:'ولي أمر'});
  setBusy(false);
  if(error){onError(error.message.includes('parent_phone_does_not_match')?'رقم هاتف حساب ولي الأمر لا يطابق الرقم المسجل لدى الطالب. تواصل مع إدارة الأكاديمية لتحديثه.':error.message.includes('parent_account_required')?'يجب الدخول بحساب ولي أمر نشط.':'تعذر ربط الحساب: '+error.message);return}
  setEntered('');setToken('');
  try{const u=new URL(window.location.href);u.searchParams.delete('parent_invite');window.history.replaceState({},'',u.toString())}catch{}
  await loadLinked();onMessage('تم ربط حساب ولي الأمر بالطالب بنجاح.');
 }
 const inviteUrl=useMemo(()=>{if(!token)return '';const u=new URL(window.location.href);u.searchParams.set('parent_invite',token);u.searchParams.delete('tab');return u.toString()},[token]);
 const qrUrl=inviteUrl?'https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=16&data='+encodeURIComponent(inviteUrl):'';
 async function copy(){try{await navigator.clipboard.writeText(inviteUrl);setCopied(true);window.setTimeout(()=>setCopied(false),1800)}catch{onError('تعذر النسخ تلقائيًا؛ انسخ الرابط يدويًا من المربع.')}}
 if(!['student','parent','admin','teacher'].includes(profile.academy_role))return null;
 return <><button className="parent-link-fab" style={floatPos?{left:floatPos.left,top:floatPos.top,bottom:"auto",right:"auto"}:undefined} onPointerDown={e=>{const r=e.currentTarget.getBoundingClientRect();dragOffset.current={x:e.clientX-r.left,y:e.clientY-r.top};e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(dragOffset.current)setFloatPos({left:Math.max(4,Math.min(window.innerWidth-e.currentTarget.offsetWidth-4,e.clientX-dragOffset.current.x)),top:Math.max(4,Math.min(window.innerHeight-e.currentTarget.offsetHeight-4,e.clientY-dragOffset.current.y))})}} onPointerUp={()=>{dragOffset.current=null}} onPointerCancel={()=>{dragOffset.current=null}} onClick={()=>setOpen(true)} title={isParent?'ربط حساب الطالب':'رمز ربط ولي الأمر'}><Users size={18}/><span>{isParent?'ربط طالب':'ولي الأمر'}</span></button>{open&&<div className="parent-link-backdrop" onClick={()=>setOpen(false)}><section className="parent-link-modal" role="dialog" aria-modal="true" aria-label="ربط ولي الأمر" dir="rtl" onClick={e=>e.stopPropagation()}><button className="parent-link-close" onClick={()=>setOpen(false)} aria-label="إغلاق"><X/></button><span className="eyebrow">FAMILY LINK · SECURE QR</span><h2>{isParent?'ربط حساب ولي الأمر':'دعوة ولي الأمر'}</h2><p className="parent-link-desc">الربط متاح لحساب ولي أمر نشط فقط، ويجب أن يطابق رقم هاتفه رقم ولي الأمر المسجل في ملف الطالب. الرمز يستخدم مرة واحدة وينتهي بعد 15 دقيقة. المدرس يرى طلاب مجموعاته المصرح له بمتابعتهم فقط.</p><div className="parent-link-security"><ShieldCheck size={20}/><span>لا يُعرض أي تقرير أو درجة إلا بعد نجاح الربط والتحقق من رقم الهاتف.</span></div>{isParent?<><label className="parent-link-label">رمز الدعوة أو الرمز الموجود في رابط QR<input value={entered} onChange={e=>setEntered(e.target.value)} placeholder="الصق رمز الدعوة هنا" dir="ltr"/></label><button className="primary parent-link-action" disabled={busy||!entered.trim()} onClick={()=>void redeem()}>{busy?'جارٍ التحقق…':'تأكيد الربط'} <Link2 size={16}/></button><div className="parent-linked-list"><b>الحسابات المرتبطة حاليًا</b>{linked.length?linked.map(s=><div key={s.id}><span>{s.full_name}</span><small>{s.grade_level||'طالب بالأكاديمية'}</small></div>):<small>لا توجد حسابات مرتبطة بعد.</small>}</div></>:<>{canCreateForStudents&&<label className="parent-link-label">اختيار الطالب<select value={selectedStudentId} onChange={e=>setSelectedStudentId(e.target.value)} disabled={busy||!students.length}><option value="">اختر الطالب</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name} — {s.grade_level||'بدون صف محدد'}</option>)}</select></label>}{isStudent&&<p className="parent-link-security">سيتم إنشاء الدعوة لربط ولي أمرك بحسابك أنت فقط.</p>}<button className="primary parent-link-action" disabled={busy||(canCreateForStudents&&!selectedStudentId)} onClick={()=>void createInvite()}>{busy?'جارٍ إنشاء الرمز…':'إنشاء رمز QR مؤقت'} <QrCode size={17}/></button>{token&&<div className="parent-link-token"><div className="parent-link-expiry"><Clock3 size={15}/> صالح حتى {new Date(expires).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</div><img src={qrUrl} alt="رمز مؤقت لربط ولي الأمر" referrerPolicy="no-referrer"/><code dir="ltr">{token}</code><button onClick={()=>void copy()}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?'تم نسخ الرابط':'نسخ رابط الدعوة'}</button></div>}</>}<small className="parent-link-foot">لا تشارك الرمز في مجموعات عامة. إذا انتهت صلاحيته، أنشئ رمزًا جديدًا. ربط ولي الأمر لا يمنحه صلاحية تعديل درجات الطالب.</small></section></div>}</>
}
