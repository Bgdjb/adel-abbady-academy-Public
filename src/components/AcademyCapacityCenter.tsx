import {useEffect,useState} from 'react';
import {Database,Users,HardDrive,Activity,ShieldCheck,AlertTriangle,RefreshCw,ArrowUpRight,Server,Gauge} from 'lucide-react';
import type {SupabaseClient} from '@supabase/supabase-js';
export default function AcademyCapacityCenter({supabase}:{supabase:SupabaseClient}){
 const [students,setStudents]=useState<number|null>(null),[courses,setCourses]=useState<number|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState('');
 async function refresh(){setLoading(true);setError('');const [s,c]=await Promise.all([
  supabase.from('academy_profiles').select('id',{count:'exact',head:true}).eq('academy_role','student').eq('account_status','active'),
  supabase.from('courses').select('id',{count:'exact',head:true})
 ]);if(s.error||c.error)setError(s.error?.message||c.error?.message||'تعذر قراءة الإحصاءات');else{setStudents(s.count??0);setCourses(c.count??0)}setLoading(false)}
 useEffect(()=>{void refresh()},[]);
 const percent=Math.min(100,Math.round(((students??0)/10000)*100));
 return <section className="capacity-center">
  <div className="welcome"><div><span className="eyebrow">SCALE & RELIABILITY</span><h1>مركز جاهزية الأكاديمية</h1><p>متابعة نمو الطلاب والملفات وتجهيز البنية للتوسع بأمان.</p></div><div className="welcome-art"><Gauge size={70}/></div></div>
  <div className="capacity-actions"><div><span className="eyebrow">LIVE DATABASE COUNTS</span><h3>مؤشرات المشروع الحالية</h3><p>إحصاءات قراءة مباشرة من قاعدة بيانات الأكاديمية.</p></div><button className="secondary" onClick={refresh} disabled={loading}><RefreshCw size={16}/> تحديث</button></div>
  {error&&<div className="notice error">{error}</div>}
  <div className="capacity-stat-grid">
   <article className="capacity-stat"><Users/><small>طلاب نشطون حاليًا</small><b>{loading?'…':students??'—'}</b><span>الهدف التشغيلي: 10,000 طالب مسجل</span></article>
   <article className="capacity-stat"><Database/><small>الكورسات المسجلة</small><b>{loading?'…':courses??'—'}</b><span>عداد مباشر من قاعدة البيانات</span></article>
   <article className="capacity-stat"><HardDrive/><small>هدف الملفات</small><b>100 GB</b><span>سعة مستهدفة وليست مفعلة في الخطة الحالية</span></article>
   <article className="capacity-stat"><Activity/><small>تقدم هدف الطلاب</small><b>{loading?'…':percent+'%'}</b><div className="capacity-progress"><i style={{width:percent+'%'}}/></div></article>
  </div>
  <section className="capacity-panel"><div className="capacity-panel-title"><AlertTriangle/><div><h3>حدود الاستضافة الحالية</h3><p>فحص المشروع المتصل أظهر أن مؤسسة Supabase على خطة Free.</p></div></div>
   <div className="capacity-limit-grid">
    <div><b>1 GB</b><span>حصة تخزين الملفات في Free</span></div>
    <div><b>2 GB</b><span>حجم قرص قاعدة البيانات في Free</span></div>
    <div><b>200</b><span>اتصال Realtime متزامن كحد للخطة</span></div>
   </div>
   <p className="capacity-warning">لذلك لا يمكن إعلان أن 100 GB متاحة الآن. الوصول إلى هذا الهدف يتطلب خطة تخزين مدفوعة وميزانية واضحة، كما أن 10,000 حساب طالب لا تعني 10,000 اتصال متزامن؛ يجب تحديد عدد الجلسات المتزامنة المتوقع واختباره. يجب اختبار الحمل الفعلي قبل فتح التسجيل على نطاق واسع.</p>
  </section>
  <section className="capacity-panel"><div className="capacity-panel-title"><ShieldCheck/><div><h3>قرارات هندسية مضافة</h3><p>تجهيزات تساعد على النمو دون تعريض بيانات الطلاب للخطر.</p></div></div>
   <ul className="capacity-checks"><li>قاعدة البيانات تستخدم Row Level Security على جداول الأكاديمية الحالية.</li><li>ملفات PDF والفيديو والصور يجب أن تُخزن في Storage لا داخل صفوف قاعدة البيانات.</li><li>رفع الملفات الكبيرة يحتاج TUS resumable upload حتى يستكمل بعد انقطاع الإنترنت.</li><li>تحميل القوائم يكون على صفحات وبعدد محدد بدل تنزيل كل سجلات الطلاب مرة واحدة.</li><li>تُستخدم فهارس للبحث بحسب الطالب والكورس والواجب والتاريخ.</li><li>لا توضع مفاتيح service_role أو مفاتيح مزود الذكاء الاصطناعي داخل تطبيق المتصفح.</li></ul>
  </section>
  <section className="capacity-panel"><div className="capacity-panel-title"><Server/><div><h3>خطة اختبار ما قبل استقبال 10,000 طالب</h3><p>لا نعتبر الهدف جاهزًا إلا بعد تنفيذ هذه الاختبارات على بيئة آمنة.</p></div></div>
   <div className="capacity-test-list"><span>01 · اختبار تسجيل الدخول والطلبات المتزامنة</span><span>02 · اختبار رفع ملفات كبيرة واستكمال الرفع</span><span>03 · اختبار تصفح الدروس والواجبات مع Pagination</span><span>04 · اختبار سياسات RLS بحسابات طلاب وأولياء أمور مختلفة</span><span>05 · مراقبة زمن الاستجابة والأخطاء واستهلاك التخزين</span></div>
  </section>
  <p className="capacity-footnote">هذه لوحة جاهزية وأرقام الخطة الحالية، وليست ضمانًا أن الخادم تحمّل 10,000 مستخدم متزامن أو 100 GB بالفعل. لم يتم تغيير اشتراك Supabase أو تفعيل فوترة.</p>
 </section>
}
