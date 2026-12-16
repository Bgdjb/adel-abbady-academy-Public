import {useCallback,useEffect,useRef,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Cloud,CloudOff,RefreshCw,Sparkles} from 'lucide-react';
type Word={en:string;ar:string;group:string;status?:string;reviews?:number;[key:string]:unknown};
type Payload={words:Word[];stats:{xp:number;correct:number;wrong:number};groups:string[];groupOrder?:string[];history?:unknown[];dictCache?:Record<string,string>;seededVocab2027?:boolean};
type Props={profile:{id:string};supabase:SupabaseClient};
const emptyPayload:Payload={words:[],stats:{xp:0,correct:0,wrong:0},groups:[]};
function normalizePayload(value:any):Payload{
 const words:Word[]=Array.isArray(value?.words)?value.words.filter((w:any)=>w&&typeof w.en==='string'&&typeof w.ar==='string'&&typeof w.group==='string').slice(0,10000).map((w:any)=>({ ...w,en:w.en.trim().slice(0,120),ar:w.ar.trim().slice(0,180),group:w.group.trim().slice(0,120),status:typeof w.status==='string'?w.status:undefined,reviews:Number.isFinite(Number(w.reviews))?Math.max(0,Number(w.reviews)):0 })).filter((w:Word)=>w.en&&w.ar&&w.group):[];
 const n=(v:any)=>Number.isFinite(Number(v))?Math.max(0,Math.min(100000000,Math.floor(Number(v)))):0;
 const groups=Array.isArray(value?.groups)?value.groups.filter((g:any)=>typeof g==='string').map((g:string)=>g.trim().slice(0,120)).filter(Boolean).slice(0,500):[...new Set(words.map(w=>w.group))];
 return {words,stats:{xp:n(value?.stats?.xp),correct:n(value?.stats?.correct),wrong:n(value?.stats?.wrong)},groups:[...new Set([...groups,...words.map(w=>w.group)])],groupOrder:Array.isArray(value?.groupOrder)?value.groupOrder.filter((g:any)=>typeof g==='string').slice(0,500):groups,history:Array.isArray(value?.history)?value.history.slice(-500):[],dictCache:value?.dictCache&&typeof value.dictCache==='object'?value.dictCache:{},seededVocab2027:Boolean(value?.seededVocab2027)};
}
export default function ElAbbadyFunny({profile,supabase}:Props){
 const frame=useRef<HTMLIFrameElement>(null);
 const [payload,setPayload]=useState<Payload>(emptyPayload),[loaded,setLoaded]=useState(false),[frameReady,setFrameReady]=useState(false),[restored,setRestored]=useState(false),[syncing,setSyncing]=useState(false),[syncError,setSyncError]=useState(''),[frameHeight,setFrameHeight]=useState(1200);
 const payloadRef=useRef(payload);payloadRef.current=payload;
 const setCloudPayload=useCallback((next:Payload)=>setPayload(next),[]);
 const load=useCallback(async()=>{
  setLoaded(false);setRestored(false);setFrameReady(false);setSyncError('');
  const {data,error}=await supabase.from('academy_app_workspaces').select('payload').eq('user_id',profile.id).eq('app_key','el-abbady-funny').maybeSingle();
  if(error){setSyncError('تعذر تحميل تقدمك من السحابة. لن نعرض بيانات محلية قبل التأكد من حسابك. '+error.message);return}
  setCloudPayload(normalizePayload(data?.payload||emptyPayload));setLoaded(true);
 },[profile.id,supabase,setCloudPayload]);
 useEffect(()=>{void load()},[load]);
 useEffect(()=>{
  if(!loaded)return;
  const timer=window.setTimeout(async()=>{
   setSyncing(true);
   const {error}=await supabase.from('academy_app_workspaces').upsert({user_id:profile.id,app_key:'el-abbady-funny',payload,updated_at:new Date().toISOString()},{onConflict:'user_id,app_key'});
   setSyncing(false);setSyncError(error?'تعذر حفظ تقدمك على السحابة: '+error.message:'');
  },700);
  return()=>window.clearTimeout(timer);
 },[payload,loaded,profile.id,supabase]);
 useEffect(()=>{
  const onMessage=(event:MessageEvent)=>{
   if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow)return;
   const msg=event.data;if(!msg||typeof msg.type!=='string')return;
   if(msg.type==='EL_ABBADY_FUNNY_RESTORED'){setRestored(true);return}
   if(msg.type==='EL_ABBADY_FUNNY_HEIGHT'&&Number.isFinite(msg.height)){setFrameHeight(Math.max(900,Math.min(12000,Math.ceil(msg.height))));return}
   if(msg.type!=='EL_ABBADY_FUNNY_SYNC'||!loaded||!restored)return;
   if(!msg.payload||!Array.isArray(msg.payload.words))return;
   setCloudPayload(normalizePayload(msg.payload));
  };
  window.addEventListener('message',onMessage);return()=>window.removeEventListener('message',onMessage);
 },[loaded,restored,setCloudPayload]);
 useEffect(()=>{
  if(!loaded||!frameReady||!frame.current?.contentWindow)return;
  setRestored(false);
  frame.current.contentWindow.postMessage({type:'EL_ABBADY_FUNNY_RESTORE',payload:payloadRef.current},window.location.origin);
 },[loaded,frameReady,profile.id]);
 return <section className="funny-embed">
  <div className="section-head"><div><span className="eyebrow">PLAYFUL ENGLISH PRACTICE</span><h3><Sparkles size={20}/> El ABBADY FUNNY</h3><p>مساحة ممتعة لحفظ الكلمات والتدريب على النطق والاختبارات. تقدمك مرتبط بحسابك.</p></div><div className="funny-sync-state">{syncing?<><RefreshCw size={15}/> جارٍ الحفظ</>:syncError?<><CloudOff size={15}/> مشكلة مزامنة</>:<><Cloud size={15}/> مزامنة الحساب</>}</div></div>
  <div className="funny-ironman-stage" aria-label="Iron Man sitting beside the games area"><img src={import.meta.env.BASE_URL+'heroes/ironman-hero.svg'} alt="Iron Man" loading="lazy"/><div><b>IRON MAN</b><small>حارس منطقة الألعاب</small><span>اختار لعبة وابدأ التحدّي!</span></div></div>
  {syncError&&<p className="muted" role="status">{syncError}</p>}
  <div style={{position:'relative'}}>
   <iframe key={profile.id} ref={frame} title="El ABBADY FUNNY" src={new URL('funny/index.html',new URL(import.meta.env.BASE_URL,window.location.origin)).toString()} loading="eager" onLoad={()=>setFrameReady(true)} style={{width:'100%',height:frameHeight,minHeight:900,border:'1px solid var(--line,#dce7ec)',borderRadius:18,background:'#f3f7f8',display:'block'}} />
   {(!loaded||!restored)&&<div role="status" style={{position:'absolute',inset:0,display:'grid',placeItems:'center',background:'var(--surface,#f4f7fb)',border:'1px solid var(--line,#dce7ec)',borderRadius:18,zIndex:2}}><div style={{textAlign:'center',padding:20}}><span>{loaded?'جارٍ تجهيز بيانات حسابك...':'جارٍ تحميل تقدم حسابك بأمان...'}</span>{syncError&&<button className="ws-action" onClick={()=>void load()}><RefreshCw size={15}/> إعادة المحاولة</button>}</div></div>}
  </div>
 </section>;
}
