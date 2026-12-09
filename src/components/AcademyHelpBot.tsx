import {useMemo,useState} from 'react';
import {Bot,Send,BookOpen,ClipboardCheck,Download,UploadCloud,Search,X,ArrowLeft,HelpCircle} from 'lucide-react';
type Props={role:string;onNavigate:(tab:string)=>void};
const faq=[
 {q:'ألاقي كورساتي فين؟',a:'افتح «دروسي» من قائمة التعلّم. هتظهر الكورسات المرتبط بها حسابك واللي تم تفعيل التحاقك فيها.',tab:'my-learning',label:'افتح دروسي'},
 {q:'أنزّل الكتاب أو ملف PDF إزاي؟',a:'افتح «كتبي وملفاتي»، اختار الكورس ثم المورد المطلوب. استخدم زر فتح أو تنزيل الموجود بجوار الملف حسب نوعه.',tab:'library',label:'افتح مكتبتي'},
 {q:'أسلّم الواجب إزاي؟',a:'افتح «واجباتي»، اختار الواجب، اقرأ التعليمات وارفع أو اكتب إجابتك ثم اضغط تسليم. راجع حالة التسليم بعد ذلك.',tab:'my-assignments',label:'افتح واجباتي'},
 {q:'الاختبار أو الدرجة مش ظاهرين؟',a:'تأكد إنك داخل بالحساب الصحيح وإن الكورس مفعّل. لو المشكلة مستمرة ابعت اسم الكورس للمدرس أو الإدارة.',tab:'exams',label:'افتح اختباراتي'},
 {q:'إزاي أتابع تقدمي؟',a:'الرئيسية تعرض ملخصًا، و«إنجازاتي» تعرض النقاط والمهام المكتملة، و«خطتي اليومية» لتنظيم المذاكرة.',tab:'achievements',label:'شوف إنجازاتي'},
 {q:'نسيت كلمة المرور؟',a:'سجّل الخروج وافتح شاشة الدخول، ثم اضغط «نسيت كلمة المرور؟» واكتب بريد حسابك.',tab:'overview',label:'العودة للرئيسية'}
];
export default function AcademyHelpBot({role,onNavigate}:Props){
 const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[selected,setSelected]=useState<(typeof faq)[number]|null>(null);
 const results=useMemo(()=>faq.filter(x=>(x.q+' '+x.a).toLowerCase().includes(query.trim().toLowerCase())),[query]);
 if(role!=='student')return null;
 return <div className="academy-helpbot">
  {open&&<section className="helpbot-panel" aria-label="مساعد الطالب">
   <header><div className="helpbot-avatar"><Bot size={20}/></div><div><b>مساعد الأكاديمية</b><small>إرشاد سريع للطالب · إجابات جاهزة</small></div><button onClick={()=>setOpen(false)} aria-label="إغلاق"><X size={18}/></button></header>
   <div className="helpbot-welcome"><b>أهلاً بيك! 👋</b><p>اختار سؤالك أو ابحث عن اللي محتاجه، وأنا أوصلك للمكان المناسب.</p></div>
   <label className="helpbot-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}} placeholder="اكتب سؤالك هنا..."/></label>
   <div className="helpbot-questions">{results.map(item=><button key={item.q} onClick={()=>setSelected(item)}>{item.q}<ArrowLeft size={14}/></button>)}{!results.length&&<p>مش لاقي إجابة مطابقة. جرّب كلمات أبسط أو تواصل مع المدرس.</p>}</div>
   {selected&&<div className="helpbot-answer"><span><HelpCircle size={14}/> الإجابة</span><p>{selected.a}</p><button onClick={()=>{onNavigate(selected.tab);setOpen(false);setSelected(null)}}>{selected.label}<ArrowLeft size={14}/></button></div>}
   <footer>المساعد الحالي يوجّهك بإجابات الأكاديمية المعتمدة، ولا يغيّر درجاتك أو بيانات حسابك.</footer>
  </section>}
  <button className="helpbot-launcher" onClick={()=>setOpen(v=>!v)} aria-label={open?'إغلاق مساعد الأكاديمية':'افتح مساعد الأكاديمية'}>{open?<X size={23}/>:<><Bot size={23}/><span>اسأل المساعد</span></>}</button>
 </div>
}
