import { useMemo, useState } from 'react';
import { BookOpen, Search, GraduationCap, ClipboardCheck, Users, BarChart3, Lightbulb, CheckCircle2, ExternalLink, Copy, Save } from 'lucide-react';

type Teacher={name:string;country:'مصر'|'الأردن';subject:string;platform:string;source:string};
const teachers:Teacher[]=[
{name:'رضا الفاروق',country:'مصر',subject:'اللغة العربية',platform:'منصات تعليمية مصرية',source:'https://t.me/s/nobelegy?q=%23%D9%A3%D8%AB%D8%A7%D9%86%D9%88%D9%8A_2026'},
{name:'محمد صلاح',country:'مصر',subject:'اللغة العربية',platform:'بسطتهالك / منصات تعليمية',source:'https://inneroom.space/more'},
{name:'خالد صقر',country:'مصر',subject:'الكيمياء والعلوم',platform:'منصات تعليمية مصرية',source:'https://elbakalorya.com/nizam/الثانوية-العامة/'},
{name:'محمد عبد الجواد',country:'مصر',subject:'الكيمياء',platform:'منصات تعليمية مصرية',source:'https://elbakalorya.com/nizam/الثانوية-العامة/'},
{name:'محمد عبد المعبود',country:'مصر',subject:'الفيزياء',platform:'منصات تعليمية مصرية',source:'https://t.me/s/nobelegy?q=%23%D9%A3%D8%AB%D8%A7%D9%86%D9%88%D9%8A_2026'},
{name:'جيو ماجد إمام',country:'مصر',subject:'الأحياء والجيولوجيا',platform:'منصات تعليمية مصرية',source:'https://t.me/s/nobelegy?q=%23%D9%A3%D8%AB%D8%A7%D9%86%D9%88%D9%8A_2026'},
{name:'أحمد الجوهري',country:'مصر',subject:'الأحياء والجيولوجيا',platform:'منصات تعليمية مصرية',source:'https://t.me/s/nobelegy?q=%23%D9%A3%D8%AB%D8%A7%D9%86%D9%88%D9%8A_2026'},
{name:'لطفي زهران',country:'مصر',subject:'الرياضيات',platform:'منصات تعليمية مصرية',source:'https://future-academy.info/ar'},
{name:'أحمد طارق عبقري',country:'مصر',subject:'اللغة الإنجليزية',platform:'Future Academy',source:'https://future-academy.info/ar'},
{name:'عبدالحميد حامد',country:'مصر',subject:'اللغة الإنجليزية',platform:'Future Academy',source:'https://future-academy.info/ar'},
{name:'أحمد عصام',country:'مصر',subject:'الرياضيات',platform:'Future Academy',source:'https://future-academy.info/ar'},
{name:'عمر الشربيني',country:'مصر',subject:'الرياضيات',platform:'منصات تعليمية مصرية',source:'https://t.me/s/nobelegy?q=%23%D9%A3%D8%AB%D8%A7%D9%86%D9%88%D9%8A_2026'},
{name:'محمد فاروق',country:'مصر',subject:'اللغة الإنجليزية',platform:'منصات تعليمية مصرية',source:'https://t.me/s/nobelegy?q=%23%D9%A3%D8%AB%D8%A7%D9%86%D9%88%D9%8A_2026'},
{name:'أحمد سامي النجار',country:'مصر',subject:'اللغة الإنجليزية',platform:'The Master in English / EdTech-EG',source:'https://edtech-eg.com/'},
{name:'حسام مرزوق',country:'مصر',subject:'الرياضيات',platform:'EdTech-EG',source:'https://edtech-eg.com/'},
{name:'إبراهيم عبد الرحمن العوضي',country:'مصر',subject:'اللغة العربية',platform:'سلسلة البيان / EdTech-EG',source:'https://edtech-eg.com/'},
{name:'محمد محيسن',country:'الأردن',subject:'الفيزياء وعلوم الأرض',platform:'منصات التوجيهي الأردنية',source:'https://bakejatjo.com/teachers'},
{name:'محمد مشاقبة',country:'الأردن',subject:'العلوم الحياتية',platform:'ادرس جو',source:'https://bakejatjo.com/teachers'},
{name:'إبراهيم احميدة',country:'الأردن',subject:'الكيمياء',platform:'جو أكاديمي',source:'https://tawjihijo.com/المعلمون/'},
{name:'إبراهيم صباح',country:'الأردن',subject:'العلوم الحياتية',platform:'جو أكاديمي',source:'https://tawjihijo.com/المعلمون/'},
{name:'أحمد الثلجي',country:'الأردن',subject:'اللغة الإنجليزية',platform:'ادرس جو',source:'https://tawjihijo.com/المعلمون/'},
{name:'أحمد الدبابسة',country:'الأردن',subject:'الفيزياء وعلوم الأرض',platform:'جو أكاديمي',source:'https://tawjihijo.com/المعلمون/'},
{name:'أحمد الربابعة',country:'الأردن',subject:'الرياضيات',platform:'جو أكاديمي',source:'https://tawjihijo.com/المعلمون/'},
{name:'أسامة العكور',country:'الأردن',subject:'الرياضيات',platform:'جو أكاديمي',source:'https://tawjihijo.com/المعلمون/'},
{name:'أسعد أبو زينة',country:'الأردن',subject:'اللغة الإنجليزية',platform:'جو أكاديمي',source:'https://tawjihijo.com/المعلمون/'},
{name:'حسان الحسن',country:'الأردن',subject:'اللغة الإنجليزية',platform:'وتد',source:'https://tawjihijo.com/المعلمون/'},
{name:'محمد دودين',country:'الأردن',subject:'الفيزياء',platform:'جو أكاديمي',source:'https://www.youtube.com/@JoAcademy'},
{name:'ضياء أبو الرز',country:'الأردن',subject:'اللغة العربية',platform:'جو أكاديمي',source:'https://bakejatjo.com/teachers'},
{name:'سليمان الغفري',country:'الأردن',subject:'الفيزياء',platform:'وتد',source:'https://tawjihijo.com/المعلمون/'},
{name:'قصي أكبارية',country:'الأردن',subject:'الكيمياء',platform:'ادرس جو',source:'https://bakejatjo.com/teachers'},
{name:'مراد أبو شعيرة',country:'الأردن',subject:'اللغة الإنجليزية',platform:'ادرس جو',source:'https://bakejatjo.com/teachers'}
];
const patterns=[
{title:'شرح متدرج من الفكرة إلى التطبيق',detail:'تقسيم الموضوع إلى مفاهيم صغيرة، ثم مثال محلول، ثم تدريب متدرج، ثم سؤال مستقل.',icon:Lightbulb,steps:['حدد ناتج تعلم واحدًا واضحًا','ابدأ بمثال قريب من خبرة الطالب','اشرح الفكرة على خطوات قصيرة','اعرض مثالًا محلولًا مع سبب كل خطوة','قدّم سؤالًا مشابهًا بتلميح','اختم بسؤال مستقل للتحقق من الفهم']},
{title:'بنك أسئلة ومراجعة مبنية على الأخطاء',detail:'تدريبات متنوعة مع تحليل سبب الخطأ، ثم توجيه الطالب لمراجعة الجزئية التي لم يتقنها.',icon:ClipboardCheck,steps:['صنّف السؤال حسب الدرس والمهارة','حدد مستوى الصعوبة والدرجة','اكتب تفسير الإجابة الصحيحة','سجّل أكثر الأخطاء تكرارًا','أنشئ تدريبًا علاجيًا قصيرًا','أعد قياس الإتقان بعد المراجعة']},
{title:'كورس منظم ومتابعة مستمرة',detail:'وحدات واضحة، أهداف لكل درس، مهام قصيرة، ومؤشرات تقدم مفهومة.',icon:BookOpen,steps:['قسّم الكورس إلى وحدات صغيرة','اكتب هدفًا لكل درس','أرفق الملفات والمصادر المصرح بها','أضف اختبارًا قصيرًا بعد الدرس','تابع الإكمال والواجبات','أرسل ملخص تقدم دوريًا']},
{title:'ساعة مكتبية ومساندة الطالب',detail:'مساحة منظمة للأسئلة والمتابعة بدل ضياع استفسارات الطلاب بين الرسائل.',icon:Users,steps:['حدد موعدًا دوريًا للأسئلة','اجمع الاستفسارات حسب الموضوع','أجب عن الأسئلة المتكررة في قاعدة معرفة','حوّل الأسئلة الفردية إلى تدريب عام عند ملاءمته','تابع الأسئلة التي لم تُحل','احفظ ملخصًا قابلًا للرجوع']},
{title:'تحليلات تساعد على التدخل المبكر',detail:'قراءة الأداء عبر الزمن وتحديد من يحتاج مساعدة، دون تصنيف جارح أو مقارنة علنية.',icon:BarChart3,steps:['راقب الإتقان حسب المهارة','قارن الطالب بتقدمه السابق فقط','حدد فجوة تعلم قابلة للمعالجة','اقترح نشاطًا علاجيًا محددًا','راجع أثر التدخل بعد أسبوع','شارك الأسرة بالقدر المصرح به فقط']}
];
export default function AcademyTeacherBenchmark(){
 const [query,setQuery]=useState(''),[country,setCountry]=useState('الكل'),[subject,setSubject]=useState('الكل'),[active,setActive]=useState(0),[checked,setChecked]=useState<Record<string,boolean>>(()=>{try{return JSON.parse(localStorage.getItem('adel-benchmark-checklist')||'{}')}catch{return{}}});
 const subjects=useMemo(()=>['الكل',...Array.from(new Set(teachers.map(t=>t.subject)))],[ ]);
 const filtered=teachers.filter(t=>(country==='الكل'||t.country===country)&&(subject==='الكل'||t.subject===subject)&&(!query.trim()||(t.name+' '+t.subject+' '+t.platform).includes(query.trim())));
 const toggle=(key:string)=>setChecked(old=>{const next={...old,[key]:!old[key]};try{localStorage.setItem('adel-benchmark-checklist',JSON.stringify(next))}catch{}return next});
 const copySteps=()=>{const text=patterns[active].title+'\n'+patterns[active].steps.map((s,i)=>(i+1)+'. '+s).join('\n');void navigator.clipboard?.writeText(text)};
 return <section className="method-page" dir="rtl">
  <header className="method-hero"><div className="method-hero-copy"><span className="eyebrow">ARAB EDUCATION BENCHMARK</span><h2>مختبر أساليب كبار المدرسين</h2><p>دليل بحثي قابل للتوسّع يرصد نماذج معلنة من مدرسي الثانوية في مصر والأردن، ويحوّل الأنماط التعليمية العامة إلى أدوات تنفيذ داخل الأكاديمية.</p><div className="method-tags"><span>{teachers.length} اسمًا موثقًا في الدلائل</span><span>بلدان متعددة</span><span>قوالب قابلة للتطبيق</span></div></div><div className="method-hero-art"><div className="method-orbit"><GraduationCap size={54}/></div><b>TEACH BETTER</b><span>RESEARCH → PRACTICE</span></div></header>
  <div className="method-summary"><div><small>المدرسون المدرجون</small><b>{teachers.length}</b></div><div><small>الدول</small><b>2</b></div><div><small>نماذج تدريس</small><b>{patterns.length}</b></div><div><small>قائمة التطبيق</small><b>{Object.values(checked).filter(Boolean).length}/{patterns.reduce((n,p)=>n+p.steps.length,0)}</b></div></div>
  <div className="method-heading"><div><span className="eyebrow">PUBLIC EDUCATOR DIRECTORY</span><h3>مدرسون ومنصات تعليمية منشورة علنًا</h3><p>الأسماء ليست ترتيبًا للأفضلية ولا تعني شراكة مع الأكاديمية. راجع المصدر للتأكد من التخصص والانتساب الحاليين.</p></div></div>
  <div className="benchmark-filters"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث بالاسم أو المادة أو المنصة"/><select value={country} onChange={e=>setCountry(e.target.value)}><option>الكل</option><option>مصر</option><option>الأردن</option></select><select value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(s=><option key={s}>{s}</option>)}</select></div>
  <div className="benchmark-grid">{filtered.map(t=><article className="benchmark-card" key={t.country+t.name}><div className="benchmark-card-top"><span>{t.country}</span><small>{t.platform}</small></div><h4>{t.name}</h4><p>{t.subject}</p><a href={t.source} target="_blank" rel="noreferrer">المصدر / الدليل <ExternalLink size={14}/></a></article>)}</div>
  {!filtered.length&&<p className="method-note">لا توجد نتائج مطابقة للفلاتر الحالية.</p>}
  <div className="method-heading"><div><span className="eyebrow">IMPLEMENTABLE TEACHING PATTERNS</span><h3>حوّل الأساليب إلى خطوات فعلية</h3><p>اختر نموذجًا، ثم علّم على الخطوات التي طبقتها. يتم حفظ قائمة التنفيذ على هذا الجهاز.</p></div></div>
  <div className="benchmark-patterns"><div className="benchmark-pattern-list">{patterns.map((p,i)=><button type="button" key={p.title} className={active===i?'active':''} onClick={()=>setActive(i)}><p.icon size={19}/><span>{p.title}</span></button>)}</div><article className="benchmark-pattern-detail"><h3>{patterns[active].title}</h3><p>{patterns[active].detail}</p>{patterns[active].steps.map((s,i)=><label key={s}><input type="checkbox" checked={!!checked[active+'-'+i]} onChange={()=>toggle(active+'-'+i)}/><span>{s}</span></label>)}<div className="benchmark-actions"><button type="button" className="primary" onClick={copySteps}><Copy size={15}/> نسخ خطوات النموذج</button><span><Save size={15}/> الحفظ تلقائي محليًا</span></div></article></div>
  <aside className="method-note"><GraduationCap size={22}/><div><b>كيف نستخدم البحث بشكل مسؤول؟</b><p>نستفيد من مبادئ عامة مثل وضوح الهدف، الشرح المتدرج، كثافة التدريب، التغذية الراجعة، المتابعة، وبنوك الأسئلة. لا ننسخ مذكرات أو فيديوهات أو صياغات أو تصميمات خاصة بأي مدرس، ولا ننسب له ميزة بعينها إلا إذا كان المصدر يثبتها.</p></div></aside>
 </section>;
}
