import { useEffect, useState } from 'react';
import { Award, BookOpen, GraduationCap, Sparkles, Star, Trophy } from 'lucide-react';

export default function AcademySplashScreen(){
  const [messageIndex,setMessageIndex]=useState(0);
  const messages=['بنجهّز رحلتك التعليمية...','بنرتّب إنجازاتك وجوائزك...','جاهز تحقق مستوى جديد؟'];
  useEffect(()=>{
    const timer=window.setInterval(()=>setMessageIndex(v=>(v+1)%messages.length),650);
    return ()=>window.clearInterval(timer);
  },[]);
  return <main className="academy-splash" dir="rtl" aria-label="جارٍ تحميل أكاديمية عادل عبادي">
    <div className="splash-glow splash-glow-one"/><div className="splash-glow splash-glow-two"/>
    <div className="splash-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i></div>
    <div className="splash-brand"><span className="splash-brand-mark"><GraduationCap size={23}/></span><div><b>ADEL ABBADY</b><small>ENGLISH ACADEMY</small></div></div>
    <section className="splash-center">
      <div className="splash-art-wrap">
        <div className="splash-orbit orbit-outer"/><div className="splash-orbit orbit-inner"/>
        <span className="splash-float float-award"><Award size={25}/></span>
        <span className="splash-float float-book"><BookOpen size={23}/></span>
        <span className="splash-float float-star"><Star size={20}/></span>
        <img className="splash-illustration" src="./academy-splash.svg" alt="شعار أكاديمية عادل عبادي مع كأس وشهادة وكتاب"/>
        <span className="splash-float float-trophy"><Trophy size={24}/></span>
        <span className="splash-float float-spark"><Sparkles size={20}/></span>
      </div>
      <span className="splash-eyebrow">LEARN · PRACTICE · ACHIEVE</span>
      <h1>كل إنجاز يستاهل الاحتفال</h1>
      <p>اتعلّم، اتقدّم، واجمع إنجازاتك خطوة بخطوة.</p>
      <div className="splash-loading"><span/><span/><span/></div>
      <div className="splash-progress"><i/></div>
      <small className="splash-loading-message">{messages[messageIndex]}</small>
    </section>
    <footer className="splash-footer"><span>YOUR JOURNEY. YOUR ACHIEVEMENTS.</span><span>نسخة الأكاديمية التفاعلية</span></footer>
  </main>;
}
