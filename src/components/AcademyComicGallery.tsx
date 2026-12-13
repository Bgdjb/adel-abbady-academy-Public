import React from 'react';
import {BookOpen,Brain,GraduationCap,Mic,PenTool,Trophy,Users,Volume2} from 'lucide-react';

const ART='https://v3b.fal.media/files/b/0ab63320/wd6lerXSV_wSZOc8U_ftO_HdGyouRP.webp';
const panels=[
 {icon:BookOpen,title:'اقرأ وافهم',desc:'قصص ومفردات جديدة في سياق بصري.'},
 {icon:PenTool,title:'افهم القواعد',desc:'حوّل القواعد إلى ألغاز ومواقف سهلة.'},
 {icon:Mic,title:'اتكلم بثقة',desc:'تدريب المحادثة والنطق والاستماع.'},
 {icon:Trophy,title:'استعد للامتحان',desc:'تحديات قصيرة ومراجعة للأخطاء.'},
 {icon:Brain,title:'نظّم أفكارك',desc:'خرائط ذهنية وملخصات وملاحظات.'},
 {icon:Users,title:'تابع تقدمك',desc:'مسار واضح للطالب والمدرس والأسرة.'}
];
export default function AcademyComicGallery(){
 return <section className="academy-comic-gallery" dir="rtl">
  <div className="academy-comic-heading"><div><span>THE ADEL ACADEMY COMIC UNIVERSE</span><h2>رحلتك التعليمية… صفحة ورا صفحة</h2><p>بطل وبطة بيحوّلوا التعلّم لمغامرة: من أول كلمة لحد الإنجاز.</p></div><div className="academy-comic-stamp"><GraduationCap size={22}/> LEARN · PRACTICE · GROW</div></div>
  <figure className="academy-comic-frame"><img src={ART} alt="لوحة كوميكس تعليمية تضم بطل وبطة في مواقف تعلم اللغة الإنجليزية" loading="lazy"/><figcaption>عالم الأكاديمية المصوّر — بطل وبطة</figcaption></figure>
  <div className="academy-comic-panels">{panels.map(({icon:Icon,title,desc},i)=><article key={title}><span className="academy-comic-number">0{i+1}</span><Icon size={20}/><b>{title}</b><p>{desc}</p></article>)}</div>
  <div className="academy-comic-note"><Volume2 size={16}/> الصور والرسوم الكوميكس جزء من تجربة الشرح والتحفيز، أما النصوص التعليمية والدرجات فتظل من محتوى الأكاديمية الفعلي.</div>
 </section>
}
