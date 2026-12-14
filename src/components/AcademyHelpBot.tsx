import {useEffect,useMemo,useState} from 'react';
import type {FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Bot,Send,Search,X,ArrowLeft,HelpCircle,LifeBuoy,AlertTriangle,CheckCircle2} from 'lucide-react';
type Props={role:string;onNavigate:(tab:string)=>void;supabase:SupabaseClient;userId:string};
const faq=[
 {q:'ألاقي كورساتي فين؟',a:'افتح «دروسي» من قائمة التعلّم. هتظهر الكورسات المرتبط بها حسابك واللي تم تفعيل التحاقك فيها.',tab:'my-learning',label:'افتح دروسي'},
 {q:'أنزّل الكتاب أو ملف PDF إزاي؟',a:'افتح «كتبي وملفاتي»، اختار الكورس ثم المورد المطلوب. استخدم زر فتح أو تنزيل الموجود بجوار الملف حسب نوعه.',tab:'library',label:'افتح مكتبتي'},
 {q:'أسلّم الواجب إزاي؟',a:'افتح «واجباتي»، اختار الواجب، اقرأ التعليمات وارفع أو اكتب إجابتك ثم اضغط تسليم. راجع حالة التسليم بعد ذلك.',tab:'my-assignments',label:'افتح واجباتي'},
 {q:'الاختبار أو الدرجة مش ظاهرين؟',a:'تأكد إنك داخل بالحساب الصحيح وإن الكورس مفعّل. افتح الاختبارات من جديد، ولو استمرت المشكلة أرسل بلاغًا من تبويب «الإبلاغ عن مشكلة».',tab:'exams',label:'افتح اختباراتي'},
 {q:'إزاي أتابع تقدمي؟',a:'الرئيسية تعرض ملخصًا، و«إنجازاتي» تعرض النقاط والمهام المكتملة، و«خطتي اليومية» لتنظيم المذاكرة.',tab:'achievements',label:'شوف إنجازاتي'},
 {q:'نسيت كلمة المرور؟',a:'سجّل الخروج وافتح شاشة الدخول، ثم اضغط «نسيت كلمة المرور؟» واكتب بريد حسابك.',tab:'overview',label:'العودة للرئيسية'}
];
const diagnostics=[
 {keys:['تسجيل','دخول','login','password','كلمة المرور'],title:'مشكلة تسجيل الدخول',steps:['تأكد من البريد المكتوب وعدم وجود مسافات.','تأكد من اتصال الإنترنت ثم حدّث الصفحة.','استخدم «نسيت كلمة المرور؟» إذا كانت كلمة المرور غير مقبولة.']},
 {keys:['واجب','تسليم','رفع','ملف','upload'],title:'مشكلة الواجب أو رفع الملف',steps:['تأكد أنك داخل بالحساب المسجل في الكورس.','جرّب ملف PDF أو صورة JPG/PNG بحجم أقل.','افتح «واجباتي» مرة أخرى وتحقق من حالة التسليم قبل إعادة المحاولة.']},
 {keys:['امتحان','اختبار','درجة','نتيجة','quiz'],title:'مشكلة الاختبار أو النتيجة',steps:['تأكد أن الكورس مفعّل لحسابك.','حدّث الصفحة وتأكد من اكتمال إرسال الاختبار.','لا تعِد الاختبار إذا ظهرت رسالة نجاح التسليم؛ أرسل بلاغًا لمراجعة السجل.']},
 {keys:['صفحة بيضاء','أبيض','تحميل','بطء','لا يعمل','مش شغال','مشكلة'],title:'مشكلة في فتح المنصة',steps:['حدّث الصفحة تحديثًا كاملًا.','جرّب فتح المنصة في Chrome وتأكد من تحديث المتصفح.','إذا استمرت المشكلة، أرسل اسم الصفحة ورسالة الخطأ كما ظهرت.']}
];
export default function AcademyHelpBot({role,onNavigate,supabase,userId}:Props){
 const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[selected,setSelected]=useState<(typeof faq)[number]|null>(null);
 const [category,setCategory]=useState('technical'),[issueTitle,setIssueTitle]=useState(''),[issueDetails,setIssueDetails]=useState(''),[sending,setSending]=useState(false),[sent,setSent]=useState(false),[tickets,setTickets]=useState<any[]>([]),[ticketError,setTicketError]=useState('');
 const [chatMessages,setChatMessages]=useState<{role:'user'|'model';text:string}[]>([]),[chatSending,setChatSending]=useState(false);
 const results=useMemo(()=>faq.filter(x=>(x.q+' '+x.a).toLowerCase().includes(query.trim().toLowerCase())),[query]);
 const diagnosis=useMemo(()=>{const q=(query+' '+issueTitle+' '+issueDetails).toLowerCase();return diagnostics.find(d=>d.keys.some(k=>q.includes(k)))||null},[query,issueTitle,issueDetails]);
 async function loadTickets(){const r=await supabase.from('academy_support_tickets').select('id,title,status,created_at,diagnosis,resolution').eq('student_id',userId).order('created_at',{ascending:false}).limit(5);if(!r.error)setTickets(r.data||[])}
 async function askAI(e:FormEvent){e.preventDefault();const message=query.trim();if(!message||chatSending)return;const next=[...chatMessages,{role:'user' as const,text:message}];setChatMessages(next);setChatSending(true);const r=await supabase.functions.invoke('academy-ai-chat',{body:{agentId:'help',message,history:chatMessages}});setChatSending(false);const answer=r.data?.answer||r.data?.error||r.error?.message||'تعذر الحصول على رد حاليًا.';setChatMessages([...next,{role:'model',text:answer}])}
 useEffect(()=>{if(open&&userId)loadTickets()},[open,userId]);
 async function submitTicket(e:FormEvent){e.preventDefault();if(!issueTitle.trim()||issueDetails.trim().length<5){setTicketError('اكتب عنوان المشكلة وتفاصيل لا تقل عن 5 أحرف.');return}setSending(true);setTicketError('');const r=await supabase.from('academy_support_tickets').insert({student_id:userId,category,title:issueTitle.trim(),description:issueDetails.trim(),page_key:new URLSearchParams(window.location.search).get('tab')||'overview',error_code:diagnosis?.title||null,browser_info:{userAgent:navigator.userAgent,language:navigator.language,platform:navigator.platform}});setSending(false);if(r.error){setTicketError('تعذر إرسال البلاغ: '+r.error.message);return}setSent(true);setIssueTitle('');setIssueDetails('');loadTickets()}
 if(role!=='student')return null;
 return <div className="academy-helpbot">
  {open&&<section className="helpbot-panel" aria-label="مساعد الطالب">
   <header><div className="helpbot-avatar"><Bot size={20}/></div><div><b>بوت العبادي</b><small>المساعد التعليمي للأكاديمية</small></div><button onClick={()=>setOpen(false)} aria-label="إغلاق"><X size={18}/></button></header>
   <div className="helpbot-welcome"><b>أهلاً بيك! 👋</b><p>أنا بوت العبادي. أساعدك في التعلّم والإنجليزية واستخدام الأكاديمية فقط. لو سؤالك خارج المجال ده هوجّهك للموضوعات التعليمية.</p></div>
   <label className="helpbot-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}} placeholder="اكتب سؤالك أو وصف المشكلة..."/></label>
   <form className="helpbot-ai-chat helpbot-report" onSubmit={askAI}><div className="helpbot-ai-heading"><Bot size={16}/> اسأل بوت العبادي الذكي</div>{chatMessages.map((m,i)=><div className={'helpbot-ai-message helpbot-answer '+m.role} key={i}><b>{m.role==='user'?'أنت':'بوت العبادي'}</b><p>{m.text}</p></div>)}<button type="submit" disabled={chatSending||!query.trim()}><Send size={14}/>{chatSending?'جارٍ التفكير...':'إرسال السؤال للمساعد الذكي'}</button><small>الردود تعليمية وإرشادية، ولا تعرض بيانات حسابك أو درجاتك.</small></form>
   {diagnosis&&<div className="helpbot-diagnosis"><span><AlertTriangle size={15}/> تشخيص مبدئي: {diagnosis.title}</span><ol>{diagnosis.steps.map(step=><li key={step}>{step}</li>)}</ol><small>دي خطوات إرشادية وليست فحصًا مباشرًا لجهازك أو حسابك.</small></div>}
   <div className="helpbot-questions">{results.map(item=><button key={item.q} onClick={()=>setSelected(item)}>{item.q}<ArrowLeft size={14}/></button>)}{!results.length&&<p>بوت العبادي مخصص للتعليم واللغة الإنجليزية وشؤون الأكاديمية فقط. اكتب سؤالًا تعليميًا أو أرسل بلاغًا للدعم.</p>}</div>
   {selected&&<div className="helpbot-answer"><span><HelpCircle size={14}/> الإجابة</span><p>{selected.a}</p><button onClick={()=>{onNavigate(selected.tab);setOpen(false);setSelected(null)}}>{selected.label}<ArrowLeft size={14}/></button></div>}
   <details className="helpbot-report" open={!!query&&!!diagnosis}>
    <summary><LifeBuoy size={16}/> الإبلاغ عن مشكلة ومتابعتها</summary>
    <form onSubmit={submitTicket}>
     <label>نوع المشكلة<select value={category} onChange={e=>setCategory(e.target.value)}><option value="technical">مشكلة تقنية</option><option value="account">الحساب وتسجيل الدخول</option><option value="course">الكورسات والدروس</option><option value="assignment">الواجبات والتسليم</option><option value="exam">الاختبارات والنتائج</option><option value="other">أخرى</option></select></label>
     <label>عنوان المشكلة<input required minLength={3} value={issueTitle} onChange={e=>setIssueTitle(e.target.value)} placeholder="مثال: الاختبار لا يفتح"/></label>
     <label>اشرح اللي حصل<textarea required minLength={5} maxLength={4000} value={issueDetails} onChange={e=>setIssueDetails(e.target.value)} placeholder="اكتب الخطوات ورسالة الخطأ إن ظهرت..."/></label>
     {ticketError&&<p className="helpbot-error">{ticketError}</p>}{sent&&<p className="helpbot-success"><CheckCircle2 size={14}/> تم إرسال البلاغ. تقدر تتابع حالته هنا.</p>}
     <button className="helpbot-submit" disabled={sending}><Send size={14}/>{sending?'جارٍ الإرسال...':'إرسال البلاغ للدعم'}</button>
    </form>
   </details>
   {tickets.length>0&&<div className="helpbot-tickets"><b>بلاغاتك الأخيرة</b>{tickets.map(t=><div key={t.id}><span>{t.title}</span><small>{t.status==='open'?'مفتوح':t.status==='in_progress'?'قيد المتابعة':t.status==='resolved'?'تم الحل':'مغلق'} · {new Date(t.created_at).toLocaleDateString('ar-EG')}</small>{t.resolution&&<p>{t.resolution}</p>}</div>)}</div>}
   <footer>تم توصيل بوت العبادي بمحرك ذكاء اصطناعي آمن على الخادم. التشغيل الفعلي يبدأ بعد أن يضيف مالك الأكاديمية مفتاح GEMINI_API_KEY في أسرار Supabase؛ لا تكتب المفتاح داخل المحادثة أو الموقع.</footer>
  </section>}
  <button className="helpbot-launcher" onClick={()=>setOpen(v=>!v)} aria-label={open?'إغلاق مساعد الأكاديمية':'افتح مساعد الأكاديمية'}>{open?<X size={23}/>:<><Bot size={23}/><span>اسأل المساعد</span></>}</button>
 </div>
}
