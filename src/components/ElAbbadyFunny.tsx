import {useCallback,useEffect,useRef,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Cloud,CloudOff,RefreshCw,Sparkles} from 'lucide-react';

type Payload={words:any[];stats:{xp:number;correct:number;wrong:number};groups:string[]};
type Props={profile:{id:string};supabase:SupabaseClient};
export default function ElAbbadyFunny({profile,supabase}:Props){
 const frame=useRef<HTMLIFrameElement>(null),payloadRef=useRef<Payload|null>(null);
 const [payload,setPayload]=useState<Payload|null>(null),[ready,setReady]=useState(false),[syncing,setSyncing]=useState(false),[syncError,setSyncError]=useState('');
 const setCloudPayload=useCallback((next:Payload)=>{payloadRef.current=next;setPayload(next)},[]);
 useEffect(()=>{let alive=true;(async()=>{const {data,error}=await supabase.from('academy_app_workspaces').select('payload').eq('user_id',profile.id).eq('app_key','el-abbady-funny').maybeSingle();if(!alive)return;if(error){setSyncError('تعذر تحميل تقدمك من السحابة: '+error.message);setReady(true);return}if(data?.payload&&Array.isArray(data.payload.words)){setCloudPayload(data.payload as Payload)}setReady(true)})();return()=>{alive=false}},[profile.id,supabase,setCloudPayload]);
 useEffect(()=>{if(!ready||!payload)return;const timer=window.setTimeout(async()=>{setSyncing(true);const {error}=await supabase.from('academy_app_workspaces').upsert({user_id:profile.id,app_key:'el-abbady-funny',payload,updated_at:new Date().toISOString()},{onConflict:'user_id,app_key'});setSyncing(false);setSyncError(error?'تعذر حفظ تقدمك على السحابة: '+error.message:'')},700);return()=>window.clearTimeout(timer)},[payload,ready,profile.id,supabase]);
 useEffect(()=>{const onMessage=(event:MessageEvent)=>{if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow)return;const msg=event.data;if(!msg||!['EL_ABBADY_FUNNY_READY','EL_ABBADY_FUNNY_SYNC'].includes(msg.type)||!msg.payload||!Array.isArray(msg.payload.words))return;const incoming=msg.payload as Payload;if(msg.type==='EL_ABBADY_FUNNY_READY'&&payloadRef.current){frame.current?.contentWindow?.postMessage({type:'EL_ABBADY_FUNNY_RESTORE',payload:payloadRef.current},window.location.origin);return}setCloudPayload(incoming)};window.addEventListener('message',onMessage);return()=>window.removeEventListener('message',onMessage)},[setCloudPayload]);
 useEffect(()=>{if(ready&&payload&&frame.current?.contentWindow)frame.current.contentWindow.postMessage({type:'EL_ABBADY_FUNNY_RESTORE',payload},window.location.origin)},[ready,payload]);
 return <section className="funny-embed">
  <div className="section-head"><div><span className="eyebrow">PLAYFUL ENGLISH PRACTICE</span><h3><Sparkles size={20}/> El ABBADY FUNNY</h3><p>مساحة ممتعة لحفظ الكلمات والتدريب على النطق والاختبارات. تقدمك مرتبط بحسابك.</p></div><div className="funny-sync-state">{syncing?<><RefreshCw size={15}/> جارٍ الحفظ</>:syncError?<><CloudOff size={15}/> محلي مؤقتًا</>:<><Cloud size={15}/> مزامنة الحساب</>}</div></div>
  {syncError&&<p className="muted" role="status">{syncError}</p>}
  <iframe ref={frame} title="El ABBADY FUNNY" src="./funny/index.html" loading="lazy" onLoad={()=>{if(payloadRef.current)frame.current?.contentWindow?.postMessage({type:'EL_ABBADY_FUNNY_RESTORE',payload:payloadRef.current},window.location.origin)}} style={{width:'100%',minHeight:'1120px',border:'1px solid var(--line,#dce7ec)',borderRadius:18,background:'#f4f8fa'}} />
 </section>;
}
