import { Activity, AudioLines, Award, BrainCircuit, CalendarCheck, ChartNoAxesCombined, CheckCheck, ClipboardList, Compass, GraduationCap, Lightbulb, LockKeyhole, MessageCircle, Puzzle, Rocket, Sparkles, Target, Users, WandSparkles, Workflow } from 'lucide-react';

const groups = [
 {title:'تجربة الطالب الذكية',icon:Compass,items:['مسار تعلّم شخصي يتغير حسب مستوى الطالب','اختبار تحديد مستوى تكيفي قبل بداية الدراسة','لوحة يومية تعرض أهم 3 مهام فقط','وضع تركيز يقلل المشتتات أثناء المذاكرة','مساعد يشرح الدرس بأكثر من طريقة حسب احتياج الطالب']},
 {title:'التدريس وصناعة المحتوى',icon:GraduationCap,items:['مخطط دروس بالسحب والإفلات','تحويل أهداف الدرس إلى خطة شرح وأنشطة','قوالب أوراق عمل قابلة للطباعة','استوديو عروض وملخصات بصرية','مكتبة أنشطة تفاعلية لكل وحدة ومستوى']},
 {title:'الامتحانات والتصحيح',icon:ClipboardList,items:['امتحان متكيف يرفع أو يخفض الصعوبة حسب الأداء','تحليل كل خطأ مع شرح سبب الإجابة الصحيحة','بنك أسئلة مصنف بالمهارة والدرس والصعوبة','نماذج امتحانات متعددة بترتيب أسئلة مختلف','تدريب علاجي تلقائي على نقاط الضعف']},
 {title:'ذكاء اصطناعي مسؤول',icon:BrainCircuit,items:['مدرب محادثة تفاعلي مع سيناريوهات واقعية','مساعد كتابة يقدم ملاحظات وفق Rubric واضح','مولد تدريبات من محتوى الدرس المعتمد','ملخص أسبوعي للمدرس عن الطلاب المحتاجين للدعم','مراجعة بشرية قبل اعتماد الدرجات أو القرارات']},
 {title:'التحليلات والتقارير',icon:ChartNoAxesCombined,items:['خريطة مهارات توضح القوة والاحتياج','مقارنة تقدم الطالب بنفسه عبر الزمن','توقع مبكر لاحتمال التأخر الدراسي دون أحكام آلية','تقارير PDF للطالب وولي الأمر والمدرس','تحليلات جودة الأسئلة وصعوبة الامتحانات']},
 {title:'التحفيز والمتعة',icon:Award,items:['نظام مستويات وشارات لإنجازات حقيقية','تحديات أسبوعية فردية وجماعية آمنة','سلسلة مراجعة يومية مرنة دون عقوبة قاسية','خريطة رحلة تعليمية تفتح مراحل جديدة','مكافآت على التحسن والاستمرارية لا على الترتيب فقط']},
 {title:'التواصل والمجتمع',icon:MessageCircle,items:['رسائل منظمة بين المدرس والطالب وولي الأمر','مساحة أسئلة مرتبطة بكل درس','مجموعات مذاكرة بإشراف المدرس','تنبيهات ذكية قابلة للتحكم','تقويم موحد للحصص والاختبارات والتسليمات']},
 {title:'إدارة الأكاديمية والأمان',icon:Workflow,items:['صلاحيات دقيقة لكل دور ومهمة','سجل تدقيق للتعديلات والدرجات والحسابات','نسخ احتياطي واستعادة للبيانات','إدارة اشتراكات ومدفوعات وتقارير مالية','لوحة تشغيل تكشف الأعطال والمهام المتأخرة']}
];

export default function AcademyUpgradeMap(){
 return <section className="upgrade-map">
  <div className="upgrade-map-hero"><div className="upgrade-map-orb"><BrainCircuit size={42}/><span/></div><div><span className="eyebrow">THE NEXT 40 IDEAS</span><h2>خريطة تطوير الأكاديمية</h2><p>40 تطويرًا مقترحًا موزعة على 8 محاور. دي خريطة عمل قابلة للتنفيذ على مراحل، وليست ادعاءً بأن كل الخصائص أصبحت جاهزة بالفعل.</p><div className="upgrade-map-stats"><span><b>40</b> فكرة</span><span><b>8</b> محاور</span><span><b>1</b> تجربة موحدة</span></div></div></div>
  <div className="upgrade-groups">{groups.map((g,i)=>{const Icon=g.icon;return <article className="upgrade-group" key={g.title}><header><span className="upgrade-group-icon"><Icon size={19}/></span><div><small>TRACK 0{i+1}</small><h3>{g.title}</h3></div><b className="upgrade-group-count">05</b></header><ol>{g.items.map((item,j)=><li key={item}><span>{String(j+1).padStart(2,'0')}</span>{item}</li>)}</ol></article>})}</div>
  <div className="upgrade-map-note"><Lightbulb size={18}/><p><b>طريقة التنفيذ:</b> نبدأ بالخصائص التي تعتمد على الكود وقاعدة البيانات الحالية، ثم نربط خدمات الذكاء الاصطناعي والإشعارات والتقارير تدريجيًا، مع اختبار كل مرحلة قبل نشرها.</p></div>
 </section>
}
