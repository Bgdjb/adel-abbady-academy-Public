import {useEffect,useRef,useState} from 'react';
import {Pause,Play,Rewind,FastForward,Volume2,Maximize2,Image as ImageIcon,Headphones,Video,X} from 'lucide-react';

type QualitySource={label:string;url:string};
type Props={title:string;mediaPath:string;lessonType:string;supabase:any;qualitySources?:QualitySource[];subtitleArPath?:string|null;subtitleEnPath?:string|null;lessonId?:string;studentId?:string};
const speeds=[0.5,0.75,1,1.25,1.5,1.75,2,2.5,3];
function kindOf(path:string,type:string){if(type==='image'||/\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(path))return'image';if(type==='audio'||/\.(mp3|m4a|aac|ogg|wav)(\?|$)/i.test(path))return'audio';return'video'}
function youtubeVideoId(value:string):string|null{
 try{
  const url=new URL(value.trim());
  const host=url.hostname.toLowerCase().replace(/^www\./,'');
  if(host==='youtu.be'){const id=url.pathname.split('/').filter(Boolean)[0];return id&&/^[a-zA-Z0-9_-]{11}$/.test(id)?id:null}
  if(host==='youtube.com'||host==='m.youtube.com'||host==='music.youtube.com'||host==='youtube-nocookie.com'){
   const parts=url.pathname.split('/').filter(Boolean);
   const id=url.searchParams.get('v')||(parts[0]==='embed'||parts[0]==='shorts'||parts[0]==='live'?parts[1]:null);
   return id&&/^[a-zA-Z0-9_-]{11}$/.test(id)?id:null;
  }
 }catch{}
 return null;
}
export default function AcademyMediaPlayer({title,mediaPath,lessonType,supabase,qualitySources=[],subtitleArPath,subtitleEnPath,lessonId,studentId}:Props){
 const videoRef=useRef<HTMLVideoElement|null>(null),audioRef=useRef<HTMLAudioElement|null>(null),youtubeFrameRef=useRef<HTMLIFrameElement|null>(null);
 const [src,setSrc]=useState(''),[subtitleArSrc,setSubtitleArSrc]=useState(''),[subtitleEnSrc,setSubtitleEnSrc]=useState(''),[resumePosition,setResumePosition]=useState<number|null>(null),[quality,setQuality]=useState('auto'),[error,setError]=useState(''),[loading,setLoading]=useState(true),[playing,setPlaying]=useState(false),[current,setCurrent]=useState(0),[duration,setDuration]=useState(0),[speed,setSpeed]=useState(1),[volume,setVolume]=useState(1),[isFullscreen,setIsFullscreen]=useState(false);
 const kind=kindOf(mediaPath,lessonType),youtubeId=kind==='video'?youtubeVideoId(mediaPath):null;
 const activePath=quality==='auto'?mediaPath:(qualitySources.find(x=>x.label===quality)?.url||mediaPath);
 const pendingTime=useRef(0),lastProgressWrite=useRef(0),completedRef=useRef(false),resumeApplied=useRef(false);
 const studentMark=studentId?'STU-'+studentId.slice(-6).toUpperCase():'ACADEMY STUDENT';
 useEffect(()=>{let active=true;setLoading(true);setError('');resumeApplied.current=false;const resolve=async()=>{try{if(youtubeId){if(active)setSrc('');return}let url=activePath;if(!/^https?:\/\//i.test(activePath)){if(!supabase)throw new Error('الاتصال بمكتبة الملفات غير متاح.');const result=await supabase.storage.from('academy-assets').createSignedUrl(activePath,3600);if(result.error)throw result.error;url=result.data.signedUrl}if(active)setSrc(url)}catch(e:any){if(active)setError(e?.message||'تعذر فتح الملف.')}finally{if(active)setLoading(false)}};void resolve();return()=>{active=false}},[activePath,supabase,youtubeId]);
 useEffect(()=>{let active=true;const resolve=async(path?:string|null)=>{if(!path)return '';if(/^https?:\/\//i.test(path))return path;if(!supabase)return '';const result=await supabase.storage.from('academy-assets').createSignedUrl(path,3600);return result.error?'':result.data.signedUrl};void Promise.all([resolve(subtitleArPath),resolve(subtitleEnPath)]).then(([ar,en])=>{if(active){setSubtitleArSrc(ar);setSubtitleEnSrc(en)}});return()=>{active=false}},[subtitleArPath,subtitleEnPath,supabase]);
 useEffect(()=>{let active=true;if(!lessonId||!studentId||!supabase){setResumePosition(null);return}void supabase.from('academy_lesson_progress').select('last_position_seconds,completed_at').eq('student_id',studentId).eq('lesson_id',lessonId).maybeSingle().then(({data,error}:any)=>{if(active){const done=!error&&Boolean(data?.completed_at);completedRef.current=done;setResumePosition(done?0:Number(data?.last_position_seconds||0))}});return()=>{active=false}},[lessonId,studentId,supabase]);
 useEffect(()=>{const el=kind==='audio'?audioRef.current:videoRef.current;if(resumePosition!==null&&!resumeApplied.current&&el&&el.readyState>=1){if(resumePosition>0&&(!Number.isFinite(el.duration)||resumePosition<el.duration-3)){el.currentTime=resumePosition;setCurrent(resumePosition)}resumeApplied.current=true}},[resumePosition,src,kind]);
 useEffect(()=>{if(kind!=='video')return;const onVisibility=()=>{if(document.visibilityState==='hidden'){videoRef.current?.pause();youtubeFrameRef.current?.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}), 'https://www.youtube-nocookie.com');setPlaying(false)}};document.addEventListener('visibilitychange',onVisibility);return()=>document.removeEventListener('visibilitychange',onVisibility)},[kind]);
 useEffect(()=>{if(!isFullscreen)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setIsFullscreen(false)};window.addEventListener('keydown',onKey);return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',onKey)}},[isFullscreen]);
 function persistProgress(position:number,total:number,completed=false,force=false){if(!lessonId||!studentId||!supabase||!Number.isFinite(position))return;const now=Date.now();if(!completed&&!force&&now-lastProgressWrite.current<10000)return;lastProgressWrite.current=now;const isCompleted=completed||completedRef.current;if(completed)completedRef.current=true;void supabase.from('academy_lesson_progress').upsert({student_id:studentId,lesson_id:lessonId,last_position_seconds:Math.max(0,Math.floor(position)),duration_seconds:Number.isFinite(total)?Math.max(0,Math.floor(total)):null,completed_at:isCompleted?new Date(now).toISOString():null,updated_at:new Date(now).toISOString()},{onConflict:'student_id,lesson_id'});}
 function seek(delta:number){const el=kind==='audio'?audioRef.current:videoRef.current;if(!el)return;el.currentTime=Math.max(0,Math.min(el.duration||0,el.currentTime+delta));setCurrent(el.currentTime)}
 function toggle(){const el=kind==='audio'?audioRef.current:videoRef.current;if(!el)return;if(el.paused){void el.play().then(()=>setPlaying(true)).catch(()=>setError('اضغط تشغيل من مشغل الوسائط للسماح بالتشغيل.'))}else{el.pause();setPlaying(false)}}
 function changeSpeed(value:number){setSpeed(value);const el=kind==='audio'?audioRef.current:videoRef.current;if(el)el.playbackRate=value}
 function changeVolume(value:number){setVolume(value);const el=videoRef.current;if(el){el.volume=value;el.muted=value===0}}
 function changeQuality(value:string){pendingTime.current=videoRef.current?.currentTime||current;setPlaying(false);setQuality(value)}
 function seekTo(value:number){const el=kind==='audio'?audioRef.current:videoRef.current;if(el){el.currentTime=value;setCurrent(value)}}
 const fmt=(v:number)=>{if(!Number.isFinite(v))return'0:00';const n=Math.floor(v);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
 if(loading)return <div className="academy-media-state">جارٍ تجهيز الملف وتشغيله…</div>;
 if(error)return <div className="academy-media-state academy-media-error">{error}</div>;
 if(!src&&!youtubeId)return null;
 if(kind==='image')return <figure className="academy-media-image"><img src={src} alt={title}/><figcaption><ImageIcon size={15}/> {title}</figcaption></figure>;
 return <section className={'academy-media-player'+(isFullscreen?' is-fullscreen':'')} dir="rtl">
  <div className="academy-media-heading">{kind==='audio'?<Headphones size={17}/>:<Video size={17}/>}<b>{title}</b>{!youtubeId&&<span className="academy-quality-note">الجودة: {quality==='auto'?'تلقائي':quality}</span>}</div>
  {kind==='video'?<div className="academy-media-frame" onContextMenu={e=>e.preventDefault()}>
   {youtubeId?<iframe className="academy-youtube-embed" ref={youtubeFrameRef} src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&playsinline=1&controls=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`} title={title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/>:<video ref={videoRef} src={src} playsInline preload="metadata" controlsList="nodownload noremoteplayback" disablePictureInPicture onTimeUpdate={e=>{setCurrent(e.currentTarget.currentTime);persistProgress(e.currentTarget.currentTime,e.currentTarget.duration)}} onLoadedMetadata={e=>{setDuration(e.currentTarget.duration||0);if(pendingTime.current>0){e.currentTarget.currentTime=Math.min(pendingTime.current,e.currentTarget.duration||pendingTime.current);pendingTime.current=0}else if(!resumeApplied.current&&resumePosition!==null){if(resumePosition>0&&resumePosition<e.currentTarget.duration-3)e.currentTarget.currentTime=resumePosition;resumeApplied.current=true}}} onPlay={()=>setPlaying(true)} onPause={e=>{setPlaying(false);persistProgress(e.currentTarget.currentTime,e.currentTarget.duration,false,true)}} onEnded={e=>{setPlaying(false);persistProgress(e.currentTarget.currentTime,e.currentTarget.duration,true)}} onError={()=>setError('تعذر تشغيل الفيديو. تأكد أن الرابط مباشر وأن صيغة الفيديو مدعومة (MP4/H.264 أو HLS).')}>{subtitleArSrc&&<track kind="subtitles" srcLang="ar" label="العربية" src={subtitleArSrc} default/>}{subtitleEnSrc&&<track kind="subtitles" srcLang="en" label="English" src={subtitleEnSrc}/>}</video>}
   {!youtubeId&&<div className="academy-media-watermark" aria-hidden="true"><b>{studentMark}</b><small>ADEL ABBADY ACADEMY</small></div>}
   {!youtubeId&&<div className="academy-media-capture-note">محتوى تعليمي مخصص لحساب الطالب</div>}
  </div>:<audio ref={audioRef} src={src} controls preload="metadata" onTimeUpdate={e=>{setCurrent(e.currentTarget.currentTime);persistProgress(e.currentTarget.currentTime,e.currentTarget.duration)}} onLoadedMetadata={e=>{setDuration(e.currentTarget.duration||0);if(!resumeApplied.current&&resumePosition!==null){if(resumePosition>0&&resumePosition<e.currentTarget.duration-3)e.currentTarget.currentTime=resumePosition;resumeApplied.current=true}}} onPlay={()=>setPlaying(true)} onPause={e=>{setPlaying(false);persistProgress(e.currentTarget.currentTime,e.currentTarget.duration,false,true)}} onError={()=>setError('تعذر تشغيل الملف الصوتي. جرّب MP3 أو M4A.')}/>}
  {!youtubeId&&<div className="academy-media-controls">
   <button type="button" onClick={()=>seek(-10)} aria-label="تأخير 10 ثوانٍ"><Rewind size={17}/><small>10</small></button>
   <button type="button" onClick={toggle} aria-label={playing?'إيقاف مؤقت':'تشغيل'}>{playing?<Pause size={18}/>:<Play size={18}/>}</button>
   <button type="button" onClick={()=>seek(10)} aria-label="تقديم 10 ثوانٍ"><FastForward size={17}/><small>10</small></button>
   <span className="academy-media-time">{fmt(current)} / {fmt(duration)}</span>
   {kind==='video'&&!youtubeId&&<label>الجودة<select value={quality} onChange={e=>changeQuality(e.target.value)}><option value="auto">تلقائي</option>{qualitySources.map(q=><option key={q.label} value={q.label}>{q.label}</option>)}</select></label>}
   <input aria-label="موضع التشغيل" type="range" min="0" max={Math.max(1,duration)} step="0.1" value={Math.min(current,duration||0)} onChange={e=>seekTo(Number(e.target.value))}/>
   {kind==='video'&&!youtubeId&&<label>الصوت<input aria-label="مستوى الصوت" type="range" min="0" max="1" step="0.05" value={volume} onChange={e=>changeVolume(Number(e.target.value))}/></label>}
   <label>السرعة<select value={speed} onChange={e=>changeSpeed(Number(e.target.value))}>{speeds.map(v=><option key={v} value={v}>{v}x</option>)}</select></label>
   {kind==='video'&&!youtubeId&&<button type="button" onClick={()=>setIsFullscreen(v=>!v)} aria-label={isFullscreen?'إغلاق ملء الشاشة':'تكبير المشغل'}>{isFullscreen?<X size={17}/>:<Maximize2 size={17}/>}</button>}
  </div>}
  <p className="academy-media-hint"><Volume2 size={14}/> {youtubeId?'الفيديو يعمل من YouTube داخل المنصة. قد لا يتوفر حفظ موضع المشاهدة أو التحكم في الجودة من لوحة الأكاديمية.':'تقدمك يُحفظ تلقائيًا. تظهر علامة مائية متحركة بمعرّف طالب مختصر.'} لا يستطيع مشغل الويب منع كل طرق تسجيل الشاشة أو التصوير بجهاز آخر.</p>
 </section>;
}
