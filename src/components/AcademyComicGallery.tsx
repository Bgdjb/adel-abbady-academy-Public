import React from 'react';
import {BookOpen,Brain,GraduationCap,Mic,PenTool,Trophy,Users,Volume2} from 'lucide-react';

const ART='https://v3b.fal.media/files/b/0ab63346/bhYXtKSJsOWn-RYAmEHUJ_Ym45PaXx.webp';
const panels=[
 {icon:BookOpen,title:'اقرأ وافهم',desc:'قصص ومفردات جديدة في سياق بصري.'},
 {icon:PenTool,title:'افهم القواعد',desc:'حوّل القواعد إلى ألغاز ومواقف سهلة.'},
 {icon:Mic,title:'اتكلم بثقة',desc:'تدريب المحادثة والنطق والاستماع.'},
 {icon:Trophy,title:'استعد للامتحان',desc:'تحديات قصيرة ومراجعة للأخطاء.'},
 {icon:Brain,title:'نظّم أفكارك',desc:'خرائط ذهنية وملخصات وملاحظات.'},
 {icon:Users,title:'تابع تقدمك',desc:'مسار واضح للطالب والمدرس والأسرة.'}
];
const scenes=[
 {src:'comic/hero-teacher.svg',title:'المستر بطل الأكاديمية',desc:'واجهة English Man والعالم التعليمي.'},
 {src:'comic/word-power.svg',title:'قوة الكلمات',desc:'مفردات وتعبيرات في سياق بصري.'},
 {src:'comic/grammar-lab.svg',title:'مختبر القواعد',desc:'قواعد اللغة بخطوات واضحة.'},
 {src:'comic/listening-zone.svg',title:'منطقة الاستماع',desc:'استماع وتحدث وتواصل.'},
 {src:'comic/exam-arena.svg',title:'ساحة التحدي',desc:'مراجعة واختبارات وتدريب.'}
];
export default function AcademyComicGallery(){
 return <section className="academy-comic-gallery" dir="rtl">
  <div className="academy-comic-heading"><div><span>ENGLISH MAN · THE ACADEMY HERO UNIVERSE</span><h2>رحلتك التعليمية… صفحة ورا صفحة</h2><p>English Man بيقود رحلتك: من أول كلمة لحد الطلاقة والإنجاز.</p></div><div className="academy-comic-stamp"><GraduationCap size={22}/> LEARN · PRACTICE · GROW</div></div>
  <figure className="academy-comic-frame"><img src={ART} alt="لوحة كوميكس تعليمية تضم بطل وبطة في مواقف تعلم اللغة الإنجليزية" loading="lazy"/><figcaption>English Man — بطل رحلتك التعليمية</figcaption></figure>
  <div className="academy-comic-scene-gallery" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:14,margin:'18px 0'}}>
   {scenes.map(scene=><article key={scene.src} style={{overflow:'hidden',borderRadius:16,border:'1px solid var(--border, #dce3ec)',background:'var(--card, #fff)'}}>
    <img src={import.meta.env.BASE_URL+scene.src} alt={scene.title} loading="lazy" decoding="async" style={{display:'block',width:'100%',aspectRatio:'4 / 3',objectFit:'cover'}}/>
    <div style={{padding:12}}><b>{scene.title}</b><p style={{margin:'6px 0 0',fontSize:13,opacity:.78}}>{scene.desc}</p></div>
   </article>)}
  </div>
  <div className="academy-comic-panels">{panels.map(({icon:Icon,title,desc},i)=><article key={title}><span className="academy-comic-number">0{i+1}</span><Icon size={20}/><b>{title}</b><p>{desc}</p></article>)}</div>
  <div className="academy-comic-note"><Volume2 size={16}/> الصور والرسوم الكوميكس جزء من تجربة الشرح والتحفيز، أما النصوص التعليمية والدرجات فتظل من محتوى الأكاديمية الفعلي.</div>
 </section>
}
