import React from 'react';
import {ArrowLeft,BookOpen,Brain,GraduationCap,Sparkles,Trophy} from 'lucide-react';

const HERO='https://v3b.fal.media/files/b/0ab63368/3Hv_YD5R1_j1JGxQTE7dx_english-man-mister.webp';
export default function EnglishManHero({name,onStart,onExplore}:{name?:string;onStart:()=>void;onExplore:()=>void}){
 return <section className="english-man-hero" dir="rtl">
  <img className="english-man-art" src={HERO} alt="English Man and The Mister masked mentors in an original noir comic-book world" fetchPriority="high"/>
  <div className="english-man-shade"/>
  <div className="english-man-copy">
   <span className="english-man-kicker"><Sparkles size={14}/> ADEL ACADEMY · THE HERO UNIVERSE</span><span className="english-man-mister-tag">THE MISTER · THE MASKED MENTOR</span>
   <p className="english-man-overline">THE HERO OF YOUR ENGLISH JOURNEY</p>
   <h1>ENGLISH <em>MAN</em></h1>
   <h2>بطل رحلتك… والمستر صاحب السرّ</h2>
   <p className="english-man-welcome">{(name ? 'أهلاً ' + name + ' — ' : '') + 'اتعلم بذكاء، اتدرّب بشجاعة، وخلي كل إنجاز يكشف قوة جديدة جواك.'}</p>
   <div className="english-man-actions">
    <button className="english-man-primary" onClick={onStart}><BookOpen size={17}/> ابدأ التعلّم <ArrowLeft size={17}/></button>
    <button className="english-man-secondary" onClick={onExplore}><Brain size={17}/> اكتشف أدواتك الذكية</button>
   </div>
   <div className="english-man-powers"><span><GraduationCap size={15}/> LEARN</span><span><Sparkles size={15}/> PRACTICE</span><span><Trophy size={15}/> ACHIEVE</span></div>
  </div>
  <div className="english-man-seal"><b>EM</b><span>LEARNER<br/>BECOMES<br/>A HERO</span></div><div className="english-man-mister-seal">THE MISTER <b>?</b></div>
 </section>
}
