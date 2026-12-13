import React,{useRef}from'react';
import {Volume2,PlayCircle}from'lucide-react';
export default function AcademyComicTrailer(){
 const videoRef=useRef<HTMLVideoElement|null>(null);
 const audioRef=useRef<HTMLAudioElement|null>(null);
 const sync=()=>{const v=videoRef.current,a=audioRef.current;if(v&&a&&Math.abs(a.currentTime-v.currentTime)>.35)a.currentTime=v.currentTime};
 const playVoice=()=>{const v=videoRef.current,a=audioRef.current;if(!v||!a)return;a.currentTime=v.currentTime;a.playbackRate=v.playbackRate;void a.play().catch(()=>{})};
 const pauseVoice=()=>audioRef.current?.pause();
 const changeRate=()=>{if(videoRef.current&&audioRef.current)audioRef.current.playbackRate=videoRef.current.playbackRate};
 const changeVolume=()=>{if(videoRef.current&&audioRef.current)audioRef.current.volume=videoRef.current.volume};
 return <section className="public-trailer academy-comic-trailer" aria-label="الفيديو الكوميكس التعريفي بالأكاديمية">
  <div className="public-trailer-copy">
   <span className="eyebrow">THE ACADEMY · COMIC STORY</span>
   <h2>اتعلّم. اتحدّى نفسك. اتقدّم.</h2>
   <p>حكاية قصيرة بأسلوب الكوميكس مع بطل وبطة: من أول درس، للتدريب والاختبار، لحد لحظة الإنجاز.</p>
   <div className="trailer-audio-box"><b><Volume2 size={15}/> التعليق الصوتي العربي متزامن مع الفيديو</b><small>اضغط تشغيل الفيديو، وسيعمل التعليق الصوتي تلقائيًا معه. ويمكنك التحكم في مستوى الصوت من إعدادات الجهاز.</small></div>
   <audio ref={audioRef} preload="auto" src="https://v3b.fal.media/files/b/0ab632e7/301XtSu5zk-pq8WENEuUi_output.mp3" aria-label="التعليق الصوتي العربي"/>
  </div>
  <video ref={videoRef} controls playsInline preload="metadata" poster="./academy-splash.svg" onPlay={playVoice} onPause={pauseVoice} onSeeked={sync} onRateChange={changeRate} onVolumeChange={changeVolume} onEnded={pauseVoice} aria-label="الفيديو الكوميكس التعريفي للأكاديمية">
   <source src="https://v3b.fal.media/files/b/0ab632ea/PPrQ4wrxCj4ho-ENDZrI1_minimax-h3.mp4" type="video/mp4"/>
   متصفحك لا يدعم تشغيل الفيديو.
  </video>
  <small>إعلان كوميكس متحرك 10 ثوانٍ مع تعليق صوتي عربي متزامن. يتم تشغيل الصوتين معًا داخل المشغل.</small>
 </section>
}
