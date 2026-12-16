import {useCallback,useEffect,useMemo,useState} from 'react';
import type {CSSProperties,FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {BookOpen,CalendarClock,Check,Clock3,ListPlus,Pencil,Plus,RefreshCw,RotateCcw,Search,Trash2} from 'lucide-react';

type ListRow={id:string;title:string;description:string|null;created_at:string;updated_at:string};
type WordRow={id:string;list_id:string;student_id:string;term:string;translation:string;example:string|null;interval_days:number;repetitions:number;ease_factor:number;next_review_at:string;last_reviewed_at:string|null};
type Props={supabase:SupabaseClient;studentId:string;onMessage:(s:string)=>void;onError:(s:string)=>void};
const field:CSSProperties={width:'100%',padding:11,border:'1px solid var(--academy-line,#dce5ee)',borderRadius:10,font:'inherit',fontSize:13,background:'var(--surface,#fff)',color:'inherit'};
const action:React.CSSProperties={border:0,borderRadius:10,padding:'9px 12px',fontWeight:800,cursor:'pointer',display:'inline-flex',alignItems:'center',justifyContent:'center',gap:7};
function dateLabel(v:string){return new Date(v).toLocaleDateString('ar-EG',{day:'numeric',month:'short'});}
export default function AcademyVocabularyLab({supabase,studentId,onMessage,onError}:Props){
 const [lists,setLists]=useState<ListRow[]>([]),[items,setItems]=useState<WordRow[]>([]),[activeList,setActiveList]=useState('');
 const [listTitle,setListTitle]=useState(''),[listDescription,setListDescription]=useState('');
 const [term,setTerm]=useState(''),[translation,setTranslation]=useState(''),[example,setExample]=useState('');
 const [editing,setEditing]=useState<WordRow|null>(null),[query,setQuery]=useState(''),[reviewMode,setReviewMode]=useState(false),[showAnswer,setShowAnswer]=useState(false);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
 const load=useCallback(async(preferredId?:string)=>{
  setLoading(true);
  const l=await supabase.from('academy_vocabulary_lists').select('id,title,description,created_at,updated_at').eq('student_id',studentId).order('updated_at',{ascending:false});
  if(l.error){onError('تعذر تحميل قوائم الكلمات: '+l.error.message);setLoading(false);return}
  const rows=(l.data||[]) as ListRow[];setLists(rows);
  const preferred=preferredId||activeList;const selected=rows.some(x=>x.id===preferred)?preferred:rows[0]?.id||'';setActiveList(selected);
  if(selected){const w=await supabase.from('academy_vocabulary_items').select('*').eq('student_id',studentId).eq('list_id',selected).order('next_review_at');if(w.error)onError('تعذر تحميل الكلمات: '+w.error.message);else setItems((w.data||[]) as WordRow[])}
  else setItems([]);
  setLoading(false);
 },[supabase,studentId,activeList,onError]);
 useEffect(()=>{void load()},[load]);
 const due=useMemo(()=>items.filter(x=>new Date(x.next_review_at).getTime()<=Date.now()),[items]);
 const visible=items.filter(x=>(x.term+' '+x.translation+' '+(x.example||'')).toLowerCase().includes(query.toLowerCase()));
 const current=due[0]||null;
 async function createList(e:FormEvent){e.preventDefault();if(!listTitle.trim())return;setBusy(true);const r=await supabase.from('academy_vocabulary_lists').insert({student_id:studentId,title:listTitle.trim(),description:listDescription.trim()||null}).select('id').single();setBusy(false);if(r.error){onError(r.error.message);return}setListTitle('');setListDescription('');setActiveList(r.data.id);onMessage('تم إنشاء قائمة الكلمات الخاصة بك.');await load(r.data.id)}
 async function saveWord(e:FormEvent){e.preventDefault();if(!activeList||!term.trim()||!translation.trim())return;setBusy(true);const payload={term:term.trim(),translation:translation.trim(),example:example.trim()||null};const r=editing?await supabase.from('academy_vocabulary_items').update(payload).eq('id',editing.id).eq('student_id',studentId):await supabase.from('academy_vocabulary_items').insert({...payload,list_id:activeList,student_id:studentId});setBusy(false);if(r.error){onError('تعذر حفظ الكلمة: '+r.error.message);return}setTerm('');setTranslation('');setExample('');setEditing(null);onMessage(editing?'تم تعديل الكلمة.':'تمت إضافة الكلمة إلى قائمتك الشخصية.');await load()}
 async function removeWord(row:WordRow){if(!window.confirm('حذف الكلمة من قائمتك الشخصية؟'))return;const r=await supabase.from('academy_vocabulary_items').delete().eq('id',row.id).eq('student_id',studentId);if(r.error)onError(r.error.message);else{onMessage('تم حذف الكلمة من قائمتك.');await load()}}
 async function removeList(){const row=lists.find(x=>x.id===activeList);if(!row||!window.confirm('سيتم حذف القائمة والكلمات التابعة لها فقط. القاموس العام لن يتأثر. متابعة؟'))return;const r=await supabase.from('academy_vocabulary_lists').delete().eq('id',row.id).eq('student_id',studentId);if(r.error){onError(r.error.message);return}setActiveList('');setReviewMode(false);onMessage('تم حذف القائمة الشخصية.');await load()}
 async function review(grade:'again'|'hard'|'good'|'easy'){
  if(!current)return;const now=Date.now(),rep=grade==='again'?0:current.repetitions+1;
  const interval=grade==='again'?0:grade==='hard'?Math.max(1,Math.round(Math.max(1,current.interval_days)*1.2)):grade==='good'?(current.repetitions===0?1:current.repetitions===1?3:Math.max(1,Math.round(Math.max(1,current.interval_days)*Number(current.ease_factor||2.5)))):(current.repetitions===0?3:Math.max(2,Math.round(Math.max(1,current.interval_days)*Number(current.ease_factor||2.5)*1.3)));
  const next=new Date(now+(grade==='again'?10*60*1000:interval*86400000)).toISOString();
  const ease=Math.max(1.3,Math.min(3,Number(current.ease_factor||2.5)+(grade==='easy'?0.15:grade==='hard'?-0.15:0)));
  const r=await supabase.from('academy_vocabulary_items').update({interval_days:interval,repetitions:rep,ease_factor:ease,next_review_at:next,last_reviewed_at:new Date(now).toISOString(),updated_at:new Date(now).toISOString()}).eq('id',current.id).eq('student_id',studentId);
  if(r.error){onError('تعذر حفظ المراجعة: '+r.error.message);return}setShowAnswer(false);await load();
 }
 function beginEdit(row:WordRow){setEditing(row);setTerm(row.term);setTranslation(row.translation);setExample(row.example||'');setReviewMode(false)}
 if(loading)return <section className="ws-card" dir="rtl">جارٍ تحميل معمل الكلمات…</section>;
 return <section className="academy-vocab-lab" dir="rtl">
  <div className="section-head"><div><span className="eyebrow">MY PERSONAL VOCABULARY</span><h3><BookOpen size={21}/> معمل الكلمات الشخصي</h3><p>قوائمك الخاصة محفوظة في حسابك، منفصلة تمامًا عن قاموس الأكاديمية العام.</p></div><span className="pill">{items.length} كلمة · {due.length} للمراجعة</span></div>
  <div className="academy-vocab-layout">
   <aside className="ws-card academy-vocab-sidebar"><h4><ListPlus size={17}/> قوائمي</h4>{lists.map(l=><button type="button" key={l.id} className={'academy-vocab-list'+(l.id===activeList?' active':'')} onClick={()=>{setActiveList(l.id);setReviewMode(false);setEditing(null)}}><b>{l.title}</b><small>{l.description||'قائمة شخصية'}</small></button>)}{!lists.length&&<p className="muted">أنشئ أول قائمة كلمات خاصة بك.</p>}
    <form onSubmit={createList} className="academy-vocab-create"><label>اسم القائمة<input style={field} value={listTitle} onChange={e=>setListTitle(e.target.value)} placeholder="مثال: كلمات Unit 1" required maxLength={100}/></label><label>وصف مختصر<input style={field} value={listDescription} onChange={e=>setListDescription(e.target.value)} placeholder="اختياري"/></label><button className="primary" disabled={busy||!listTitle.trim()}><Plus size={16}/> إنشاء قائمة</button></form>
   </aside>
   <div className="academy-vocab-main">
    {!activeList?<div className="ws-card"><h3>ابدأ بقائمة كلمات جديدة</h3><p>أضف كلماتك وترجمتها ومثالًا من عندك، وراجعها في مواعيد مناسبة.</p></div>:<>
     <div className="ws-card academy-vocab-toolbar"><div><h3>{lists.find(x=>x.id===activeList)?.title}</h3><small>{items.length} كلمة محفوظة في هذه القائمة</small></div><div className="academy-vocab-actions"><button type="button" className="ws-action" onClick={()=>setReviewMode(v=>!v)} disabled={!items.length}><RotateCcw size={15}/>{reviewMode?'عرض الكلمات':'ابدأ المراجعة'} ({due.length} مستحقة)</button><button type="button" className="ws-action" onClick={removeList}><Trash2 size={15}/> حذف القائمة</button></div></div>
     {reviewMode?<article className="ws-card academy-vocab-review">{current?<><div className="academy-vocab-review-meta"><span><CalendarClock size={15}/> مراجعة متباعدة</span><span>{due.length} متبقية</span></div><h2>{current.term}</h2>{showAnswer?<><h3>{current.translation}</h3>{current.example&&<p>{current.example}</p>}</>:<button type="button" className="primary" onClick={()=>setShowAnswer(true)}>إظهار الإجابة</button>}{showAnswer&&<div className="academy-vocab-grades"><button type="button" onClick={()=>review('again')}>مرة أخرى · 10 دقائق</button><button type="button" onClick={()=>review('hard')}>صعبة</button><button type="button" onClick={()=>review('good')}>جيدة</button><button type="button" onClick={()=>review('easy')}>سهلة</button></div>}</>:<div><Check size={30}/><h3>خلصت مراجعة الكلمات المستحقة!</h3><p>ارجع لاحقًا؛ الكلمات هتظهر حسب موعد المراجعة القادم.</p><button className="ws-action" onClick={()=>setReviewMode(false)}>العودة للقائمة</button></div>}</article>:<>
      <form className="ws-card academy-vocab-word-form" onSubmit={saveWord}><h4>{editing?'تعديل كلمة':'إضافة كلمة جديدة'}</h4><div className="academy-vocab-word-fields"><label>الكلمة أو التعبير<input style={field} value={term} onChange={e=>setTerm(e.target.value)} required maxLength={160}/></label><label>المعنى أو الترجمة<input style={field} value={translation} onChange={e=>setTranslation(e.target.value)} required maxLength={240}/></label><label>مثال اختياري<input style={field} value={example} onChange={e=>setExample(e.target.value)}/></label></div><div className="academy-vocab-actions"><button className="primary" disabled={busy}>{busy?'جارٍ الحفظ…':editing?'حفظ التعديل':'إضافة إلى قائمتي'}</button>{editing&&<button type="button" className="ws-action" onClick={()=>{setEditing(null);setTerm('');setTranslation('');setExample('')}}>إلغاء</button>}</div></form>
      <div className="academy-vocab-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث في كلمات قائمتك…"/></div>
      <div className="academy-vocab-items">{visible.map(w=><article className="ws-card academy-vocab-item" key={w.id}><div><h4>{w.term}</h4><p>{w.translation}</p>{w.example&&<small>{w.example}</small>}<small><Clock3 size={13}/> المراجعة التالية: {dateLabel(w.next_review_at)}</small></div><div className="academy-vocab-actions"><button type="button" className="ws-action" onClick={()=>beginEdit(w)}><Pencil size={14}/> تعديل</button><button type="button" className="ws-action" onClick={()=>removeWord(w)}><Trash2 size={14}/> حذف</button></div></article>)}{!visible.length&&<div className="ws-card">لا توجد كلمات مطابقة.</div>}</div>
     </>}
    </>}
   </div>
  </div>
 </section>;
}
