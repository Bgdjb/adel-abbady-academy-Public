import {useCallback,useEffect,useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {LifeBuoy,RefreshCw,CheckCircle2,Clock3,AlertCircle,Save} from 'lucide-react';
type Ticket={id:string;student_id:string;category:string;title:string;description:string;page_key:string|null;error_code:string|null;status:string;diagnosis:string|null;resolution:string|null;created_at:string};
type Props={supabase:SupabaseClient;onError:(s:string)=>void;onMessage:(s:string)=>void};
const statusLabels:Record<string,string>={open:'مفتوح',in_progress:'قيد المتابعة',resolved:'تم الحل',closed:'مغلق'};
const categoryLabels:Record<string,string>={technical:'تقني',account:'الحساب',course:'الكورسات',assignment:'الواجبات',exam:'الاختبارات',other:'أخرى'};
export default function AcademySupportInbox({supabase,onError,onMessage}:Props){
 const [rows,setRows]=useState<Ticket[]>([]),[busy,setBusy]=useState(false),[filter,setFilter]=useState('open'),[drafts,setDrafts]=useState<Record<string,{status:string;diagnosis:string;resolution:string}>>({});
 const load=useCallback(async()=>{setBusy(true);let q=supabase.from('academy_support_tickets').select('*').order('created_at',{ascending:false}).limit(100);if(filter!=='all')q=q.eq('status',filter);const r=await q;setBusy(false);if(r.error){onError(r.error.message);return}const data=(r.data||[]) as Ticket[];setRows(data);setDrafts(Object.fromEntries(data.map(t=>[t.id,{status:t.status,diagnosis:t.diagnosis||'',resolution:t.resolution||''}])));},[supabase,filter,onError]);
 useEffect(()=>{load()},[load]);
 async function save(t:Ticket){const d=drafts[t.id];if(!d)return;setBusy(true);const r=await supabase.from('academy_support_tickets').update({status:d.status,diagnosis:d.diagnosis.trim()||null,resolution:d.resolution.trim()||null,updated_at:new Date().toISOString()}).eq('id',t.id);setBusy(false);if(r.error)onError(r.error.message);else{onMessage('تم تحديث البلاغ. سيظهر الرد للطالب داخل مساعد الأكاديمية.');load()}}
 return <section className="support-inbox">
  <div className="support-inbox-hero"><div><span>STUDENT CARE · SUPPORT DESK</span><h2><LifeBuoy size={22}/> بلاغات ومشكلات الطلاب</h2><p>اقرأ المشكلة، اكتب التشخيص والحل، وحدّث الحالة. الطالب هيشوف ردك في مساعد الأكاديمية.</p></div><button onClick={load} disabled={busy}><RefreshCw size={15}/> تحديث</button></div>
  <div className="support-filters">{[['open','مفتوح'],['in_progress','قيد المتابعة'],['resolved','تم الحل'],['closed','مغلق'],['all','الكل']].map(([v,l])=><button key={v} className={filter===v?'active':''} onClick={()=>setFilter(v)}>{l}</button>)}</div>
  {busy&&!rows.length?<p>جارٍ تحميل البلاغات...</p>:rows.length?rows.map(t=>{const d=drafts[t.id]||{status:t.status,diagnosis:t.diagnosis||'',resolution:t.resolution||''};return <article className="support-ticket" key={t.id}>
   <div className="support-ticket-top"><div><span>{categoryLabels[t.category]||t.category}</span><h3>{t.title}</h3><small>{new Date(t.created_at).toLocaleString('ar-EG')} · الصفحة: {t.page_key||'غير محددة'}</small></div><b className={'support-status '+t.status}>{statusLabels[t.status]||t.status}</b></div>
   <p>{t.description}</p><small className="support-ticket-meta">الطالب: {t.student_id.slice(0,8)}… {t.error_code?'· تشخيص أولي: '+t.error_code:''}</small>
   <div className="support-ticket-fields"><label>الحالة<select value={d.status} onChange={e=>setDrafts(p=>({...p,[t.id]:{...d,status:e.target.value}}))}>{Object.entries(statusLabels).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label><label>التشخيص<textarea value={d.diagnosis} onChange={e=>setDrafts(p=>({...p,[t.id]:{...d,diagnosis:e.target.value}}))} placeholder="سبب المشكلة أو ما تم التحقق منه..."/></label><label>الحل الذي سيظهر للطالب<textarea value={d.resolution} onChange={e=>setDrafts(p=>({...p,[t.id]:{...d,resolution:e.target.value}}))} placeholder="اكتب خطوات الحل بوضوح..."/></label></div>
   <button className="primary" disabled={busy} onClick={()=>save(t)}><Save size={15}/> حفظ الرد والحالة</button>
  </article>}):<div className="support-empty"><CheckCircle2 size={28}/><b>مفيش بلاغات في الحالة دي</b><small>البلاغات الجديدة هتظهر هنا تلقائيًا.</small></div>}
 </section>
}
