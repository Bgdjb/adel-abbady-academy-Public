import {useEffect,useRef,useState} from 'react';
import {Pause,Play,Rewind,FastForward,Volume2,Maximize2,Image as ImageIcon,Headphones,Video} from 'lucide-react';

type Props={title:string;mediaPath:string;lessonType:string;supabase:any};
const speeds=[0.5,0.75,1,1.25,1.5,1.75,2,2.5,3];
function kindOf(path:string,type:string){if(type==='image'||/\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(path))return'image';if(type==='audio'||/\.(mp3|m4a|aac|ogg|wav)(\?|$)/i.test(path))return'audio';return'video'}
export default function AcademyMediaPlayer({title,mediaPath,lessonType,supabase}:Props){
 const videoRef=useRef<HTMLVideoElement|null>(null),audioRef=useRef<HTMLAudioElement|null>(null);
 const [src,setSrc]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(true),[playing,setPlaying]=useState(false),[current,setCurrent]=useState(0),[duration,setDuration]=useState(0),[speed,setSpeed]=useState(1);
 const kind=kindOf(mediaPath,lessonType);
 useEffect(()=>{let active=true;setLoading(true);setError('');const resolve=async()=>{try{let url=mediaPath;if(!/^https?:\/\//i.test(mediaPath)){if(!supabase)throw new Error('الاتصال بمكتبة الملفات غير متاح.');const result=await supabase.storage.from('academy-assets').createSignedUrl(mediaPath,3600);if(result.error)throw result.error;url=result.data.signedUrl}if(active)setSrc(url)}catch(e:any){if(active)setError(e?.message||'تعذر فتح الملف.')}finally{if(active)setLoading(false)}};void resolve();return()=>{active=false}},[mediaPath,supabase]);
 const media=kind==='audio'?audioRef.current:videoRef.current;
 function seek(delta:number){const el=kind==='audio'?audioRef.current:videoRef.current;if(!el)return;el.currentTime=Math.max(0,Math.min(el.duration||0,el.currentTime+delta));setCurrent(el.currentTime)}
 function toggle(){const el=kind==='audio'?audioRef.current:videoRef.current;if(!el)return;if(el.paused){void el.play().then(()=>setPlaying(true)).catch(()=>setError('اضغط تشغيل من مشغل الوسائط للسماح بالتشغيل.'))}else{el.pause();setPlaying(false)}}
 function changeSpeed(value:number){setSpeed(value);const el=kind==='audio'?audioRef.current:videoRef.current;if(el)el.playbackRate=value}
 function seekTo(value:number){const el=kind==='audio'?audioRef.current:videoRef.current;if(el){el.currentTime=value;setCurrent(value)}}
 function fullscreen(){const el=videoRef.current;if(el?.requestFullscreen)void el.requestFullscreen();else if(el&&'webkitEnterFullscreen'in el)(el as any).webkitEnterFullscreen()}
 const fmt=(v:number)=>{if(!Number.isFinite(v))return'0:00';const n=Math.floor(v);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
 if(loading)return <div className="academy-media-state">جارٍ تجهيز الملف وتشغيله…</div>;
 if(error)return <div className="academy-media-state academy-media-error">{error}</div>;
 if(!src)return null;
 if(kind==='image')return <figure className="academy-media-image"><img src={src} alt={title}/><figcaption><ImageIcon size={15}/> {title}</figcaption></figure>;
 return <section className="academy-media-player" dir="rtl">
  <div className="academy-media-heading">{kind==='audio'?<Headphones size={17}/>:<Video size={17}/>}<b>{title}</b><span className="academy-quality-note">الجودة: تلقائي حسب مصدر الملف</span></div>
  {kind==='video'?<video ref={videoRef} src={src} controls playsInline preload="metadata" onTimeUpdate={e=>setCurrent(e.currentTarget.currentTime)} onLoadedMetadata={e=>setDuration(e.currentTarget.duration||0)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>setError('تعذر تشغيل الفيديو. تأكد أن الرابط مباشر وأن صيغة الفيديو مدعومة (MP4/H.264 أو HLS).')}/>:<audio ref={audioRef} src={src} controls preload="metadata" onTimeUpdate={e=>setCurrent(e.currentTarget.currentTime)} onLoadedMetadata={e=>setDuration(e.currentTarget.duration||0)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setError('تعذر تشغيل الملف الصوتي. جرّب MP3 أو M4A.')}/>}
  <div className="academy-media-controls">
   <button type="button" onClick={()=>seek(-10)} aria-label="تأخير 10 ثوانٍ"><Rewind size={17}/><small>10</small></button>
   <button type="button" onClick={toggle} aria-label={playing?'إيقاف مؤقت':'تشغيل'}>{playing?<Pause size={18}/>:<Play size={18}/>}</button>
   <button type="button" onClick={()=>seek(10)} aria-label="تقديم 10 ثوانٍ"><FastForward size={17}/><small>10</small></button>
   <span className="academy-media-time">{fmt(current)} / {fmt(duration)}</span>
   <input aria-label="موضع التشغيل" type="range" min="0" max={Math.max(1,duration)} step="0.1" value={Math.min(current,duration||0)} onChange={e=>seekTo(Number(e.target.value))}/>
   <label>السرعة<select value={speed} onChange={e=>changeSpeed(Number(e.target.value))}>{speeds.map(v=><option key={v} value={v}>{v}x</option>)}</select></label>
   {kind==='video'&&<button type="button" onClick={fullscreen} aria-label="ملء الشاشة"><Maximize2 size={17}/></button>}
  </div>
  <p className="academy-media-hint"><Volume2 size={14}/> الصوت والتحكم في الإيقاف والاستكمال ومستوى الصوت متاح من أدوات المشغل. التوقف المؤقت يحفظ موضعك الحالي.</p>
 </section>;
}
