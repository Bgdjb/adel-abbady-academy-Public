import React,{useRef}from'react';
import {Volume2,PlayCircle,RotateCcw}from'lucide-react';

const NARRATION='أهلاً بيك في أكاديمية العبادي. هنا كل درس مغامرة جديدة. اتعلم كلمات وقواعد، اسمع واتكلم، حل التحديات، وتابع تقدمك خطوة بخطوة. ركز، خطط، وحقق هدفك. مستقبلك يبدأ من هنا.';
export default function AcademyComicTrailer(){
 const videoRef=useRef<HTMLVideoElement|null>(null);
 const speak=()=>{
  if(!('speechSynthesis'in window))return;
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(NARRATION);
  utterance.lang='ar-EG';utterance.rate=.91;utterance.pitch=1.02;utterance.volume=1;
  const voices=window.speechSynthesis.getVoices();
  const arabic=voices.filter(v=>/^ar(-|_)/i.test(v.lang));
  const preferred=arabic.find(v=>/egypt|egyptian|misr|عرب|مصر|hoda|salma|maged/i.test(v.name))||arabic.find(v=>/google|microsoft/i.test(v.name))||arabic[0];
  if(preferred)utterance.voice=preferred;
  window.speechSynthesis.speak(utterance);
 };
 const stop=()=>{if('speechSynthesis'in window)window.speechSynthesis.cancel()};
 const replay=()=>{if(videoRef.current){videoRef.current.currentTime=0;void videoRef.current.play().catch(()=>{})}speak()};
 return <section className="public-trailer academy-comic-trailer" aria-label="الفيديو الكوميكس التعريفي بالأكاديمية">
  <div className="public-trailer-copy">
   <span className="eyebrow">THE ACADEMY · COMIC STORY</span>
   <h2>اتعلّم. اتحدّى نفسك. اتقدّم.</h2>
   <p>حكاية قصيرة بأسلوب الكوميكس مع المستر: من أول درس، للتدريب والاختبار، لحد لحظة الإنجاز.</p>
   <div className="trailer-audio-box"><b><Volume2 size={15}/> تعليق صوتي عربي من أصوات الجهاز</b><small>تم الاستغناء عن ملف التعليق القديم. سيختار المتصفح أفضل صوت عربي متاح على جهازك؛ وقد تختلف جودة الصوت حسب الأصوات المثبتة.</small><button type="button" className="trailer-voice-button" onClick={speak}><PlayCircle size={16}/> تجربة التعليق الصوتي</button><button type="button" className="trailer-voice-button secondary" onClick={stop}>إيقاف الصوت</button></div>
  </div>
  <video ref={videoRef} controls playsInline preload="metadata" poster="./academy-splash.svg" muted onPlay={speak} onPause={stop} onEnded={stop} aria-label="الفيديو الكوميكس التعريفي للأكاديمية">
   <source src="https://v3b.fal.media/files/b/0ab632ea/PPrQ4wrxCj4ho-ENDZrI1_minimax-h3.mp4" type="video/mp4"/>
   متصفحك لا يدعم تشغيل الفيديو.
  </video>
  <small>الفيديو يعمل بدون صوت مدمج حتى لا يتداخل مع التعليق العربي. اضغط تجربة التعليق إذا لم يبدأ صوت الجهاز تلقائيًا.</small>
 </section>
}
