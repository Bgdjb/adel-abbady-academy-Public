import {useEffect,useRef,useState} from 'react';
import {Pause,Play,Rewind,FastForward,Volume2,Maximize2,Image as ImageIcon,Headphones,Video} from 'lucide-react';

type QualitySource={label:string;url:string};
type Props={title:string;mediaPath:string;lessonType:string;supabase:any;qualitySources?:QualitySource[];subtitleArPath?:string|null;subtitleEnPath?:string|null;lessonId?:string;studentId?:string};
const speeds=[0.5,0.75,1,1.25,1.5,1.75,2,2.5,3];
function kindOf(path:string,type:string){if(type==='image'||/\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(path))return'image';if(type==='audio'||/\.(mp3|m4a|aac|ogg|wav)(\?|$)/i.test(path))return'audio';return'video'}
export default function AcademyMediaPlayer({title,mediaPath,lessonType,supabase,qualitySources=[],subtitleArPath,subtitleEnPath,lessonId,studentId}:Props){
 const videoRef=useRef<HTMLVideoElement|null>(null),audioRef=useRef<HTMLAudioElement|null>(null);
 const [src,setSrc]=useState(''),[subtitleArSrc,setSubtitleArSrc]=useState(''),[subtitleEnSrc,setSubtitleEnSrc]=useState(''),[resumePosition,setResumePosition]=useState<number|null>(null),[quality,setQuality]=useState('auto'),[error,setError]=useState(''),[loading,setLoading]=useState(true),[playing,setPlaying]=useState(false),[current,setCurrent]=useState(0),[duration,setDuration]=useState(0),[speed,setSpeed]=useState(1);
 const kind=kindOf(mediaPath,lessonType);
 const activePath=quality==='auto'?mediaPath:(qualitySources.find(x=>x.label===quality)?.url||mediaPath);
 const pendingTime=useRef(0),lastProgressWrite=useRef(0),completedRef=useRef(false),resumeApplied=useRef(false);
 useEffect(()=>{let active=true;setLoading(true);setError('');const resolve=async()=>{try{let url=activePath;if(!/^https?:\/\//i.test(activePath)){if(!supabase)throw new Error('الاتصال بمكتبة الملفات غير متاح.');const result=await supabase.storage.from('academy-assets').createSignedUrl(activePath,3600);if(result.error)throw result.error;url=result.data.signedUrl}if(active)setSrc(url)}catch(e:any){if(active)setError(e?.message||'تعذر فتح الملف.')}finally{if(active)setLoading(false)}};void resolve();return()=>{active=false}},[activePath,supabase]);
 useEffect(()=>{let active=true;const resolve=async(path?:string|null)=>{if(!path)return '';if(/^https?:\/\//i.test(path))return path;if(!supabase)return '';const result=await supabase.storage.from('academy-assets').createSignedUrl(path,3600);return result.error?'':result.data.signedUrl};void Promise.all([resolve(subtitleArPath),resolve(subtitleEnPath)]).then(([ar,en])=>{if(active){setSubtitleArSrc(ar);setSubtitleEnSrc(en)}});return()=>{active=false}},[subtitleArPath,subtitleEnPath,supabase]);
 useEffect(()=>{let active=true;if(!lessonId||!studentId||!supabase){setResumePosition(null);return}void supabase.from('academy_lesson_progress').select('last_position_seconds,completed_at').eq('student_id',studentId).eq('lesson_id',lessonId).maybeSingle().then(({data,error}:any)=>{if(active){const done=!error&&Boolean(data?.completed_at);completedRef.current=done;setResumePosition(done?0:Number(data?.last_position_seconds||0))}});return()=>{active=false}},[lessonId,studentId,supabase]);
 useEffect(()=>{const el=kind==='audio'?audioRef.current:videoRef.current;if(resumePosition!==null&&!resumeApplied.current&&el&&el.readyState>=1){if(resumePosition>0&&(!Number.isFinite(el.duration)||resumePosition<el.duration-3)){el.currentTime=resumePosition;setCurrent(resumePosition)}resumeApplied.current=true}},[resumePosition,src,kind]);
 function persistProgress(position:number,total:number,completed=false,force=false){if(!lessonId||!studentId||!supabase||!Number.isFinite(position))return;const now=Date.now();if(!completed&&!force&&now-lastProgressWrite.current<10000)return;lastProgressWrite.current=now;const isCompleted=completed||completedRef.current;if(completed)completedRef.current=true;void supabase.from('academy_lesson_progress').upsert({student_id:studentId,lesson_id:lessonId,last_position_seconds:Math.max(0,Math.floor(position)),duration_seconds:Number.isFinite(total)?Math.max(0,Math.floor(total)):null,completed_at:isCompleted?new Date(now).toISOString():null,updated_at:new Date(now).toISOString()},{onConflict:'student_id,lesson_id'});}
 function seek(delta:number){const el=kind==='audio'?audioRef.current:videoRef.current;if(!el)return;el.currentTime=Math.max(0,Math.min(el.duration||0,el.currentTime+delta));setCurrent(el.currentTime)}
 function toggle(){const el=kind==='audio'?audioRef.current:videoRef.current;if(!el)return;if(el.paused){void el.play().then(()=>setPlaying(true)).catch(()=>setError('اضغط تشغيل من مشغل الوسائط للسماح بالتشغيل.'))}else{el.pause();setPlaying(false)}}
 function changeSpeed(value:number){setSpeed(value);const el=kind==='audio'?audioRef.current:videoRef.current;if(el)el.playbackRate=value}
 function changeQuality(value:string){pendingTime.current=videoRef.current?.currentTime||current;setPlaying(false);setQuality(value)}
 function seekTo(value:number){const el=kind==='audio'?audioRef.current:videoRef.current;if(el){el.currentTime=value;setCurrent(value)}}
 function fullscreen(){const el=videoRef.current;if(el?.requestFullscreen)void el.requestFullscreen();else if(el&&'webkitEnterFullscreen'in el)(el as any).webkitEnterFullscreen()}
 const fmt=(v:number)=>{if(!Number.isFinite(v))return'0:00';const n=Math.floor(v);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
 if(loading)return <div className="academy-media-state">جارٍ تجهيز الملف وتشغيله…</div>;
 if(error)return <div className="academy-media-state academy-media-error">{error}</div>;
 if(!src)return null;
 if(kind==='image')return <figure className="academy-media-image"><img src={src} alt={title}/><figcaption><ImageIcon size={15}/> {title}</figcaption></figure>;
 return <section className="academy-media-player" dir="rtl">
  <div className="academy-media-heading">{kind==='audio'?<Headphones size={17}/>:<Video size={17}/>}<b>{title}</b><span className="academy-quality-note">الجودة: {quality==='auto'?'تلقائي':quality}</span></div>
  {kind==='video'?<video ref={videoRef} src={src} controls playsInline preload="metadata" onTimeUpdate={e=>{setCurrent(e.currentTarget.currentTime);persistProgress(e.currentTarget.currentTime,e.currentTarget.duration)}} onLoadedMetadata={e=>{setDuration(e.currentTarget.duration||0);if(pendingTime.current>0){e.currentTarget.currentTime=Math.min(pendingTime.current,e.currentTarget.duration||pendingTime.current);pendingTime.current=0}}} onPlay={()=>setPlaying(true)} onPause={e=>{setPlaying(false);persistProgress(e.currentTarget.currentTime,e.currentTarget.duration,false,true)}} onEnded={e=>{setPlaying(false);persistProgress(e.currentTarget.currentTime,e.currentTarget.duration,true)}} onError={()=>setError('تعذر تشغيل الفيديو. تأكد أن الرابط مباشر وأن صيغة الفيديو مدعومة (MP4/H.264 أو HLS).')}>{subtitleArSrc&&<track kind="subtitles" srcLang="ar" label="العربية" src={subtitleArSrc} default/>}{subtitleEnSrc&&<track kind="subtitles" srcLang="en" label="English" src={subtitleEnSrc}/>}</video>:<audio ref={audioRef} src={src} controls preload="metadata" onTimeUpdate={e=>setCurrent(e.currentTarget.currentTime)} onLoadedMetadata={e=>setDuration(e.currentTarget.duration||0)} onPlay={()=>setPlaying(true)} onPause={e=>{setPlaying(false);persistProgress(e.currentTarget.currentTime,e.currentTarget.duration)}} onError={()=>setError('تعذر تشغيل الملف الصوتي. جرّب MP3 أو M4A.')}/>}
  <div className="academy-media-controls">
   <button type="button" onClick={()=>seek(-10)} aria-label="تأخير 10 ثوانٍ"><Rewind size={17}/><small>10</small></button>
   <button type="button" onClick={toggle} aria-label={playing?'إيقاف مؤقت':'تشغيل'}>{playing?<Pause size={18}/>:<Play size={18}/>}</button>
   <button type="button" onClick={()=>seek(10)} aria-label="تقديم 10 ثوانٍ"><FastForward size={17}/><small>10</small></button>
   <span className="academy-media-time">{fmt(current)} / {fmt(duration)}</span>
   {kind==='video'&&<label>الجودة<select value={quality} onChange={e=>changeQuality(e.target.value)}><option value="auto">تلقائي</option>{qualitySources.map(q=><option key={q.label} value={q.label}>{q.label}</option>)}</select></label>}
   <input aria-label="موضع التشغيل" type="range" min="0" max={Math.max(1,duration)} step="0.1" value={Math.min(current,duration||0)} onChange={e=>seekTo(Number(e.target.value))}/>
   <label>السرعة<select value={speed} onChange={e=>changeSpeed(Number(e.target.value))}>{speeds.map(v=><option key={v} value={v}>{v}x</option>)}</select></label>
   {kind==='video'&&<button type="button" onClick={fullscreen} aria-label="ملء الشاشة"><Maximize2 size={17}/></button>}
  </div>
  <p className="academy-media-hint"><Volume2 size={14}/> الصوت والتحكم في الإيقاف والاستكمال ومستوى الصوت متاح من أدوات المشغل. يُحفظ تقدمك تلقائيًا لحساب الطالب، ويمكنك استكمال الدرس من آخر موضع.</p>
 </section>;
}
