import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { BookOpen, Brain, CalendarClock, Check, CheckCircle2, Clock3, FileText, Flame, Lightbulb, Plus, Search, Sparkles, Target, Trash2, Trophy } from 'lucide-react';

type Note = { id:string; title:string; body:string; tags:string; createdAt:number };
type Task = { id:string; title:string; done:boolean; due:string };
type Habit = { id:string; title:string; checks:string[] };
type Word = { id:string; word:string; meaning:string; example:string };
type Book = { id:string; title:string; url:string; note:string };
type Capsule = { id:string; title:string; body:string; revealAt:string };
type Data = { notes:Note[]; tasks:Task[]; habits:Habit[]; words:Word[]; books:Book[]; capsules:Capsule[]; xp:number };
const empty:Data={notes:[],tasks:[],habits:[],words:[],books:[],capsules:[],xp:0};
const uid=()=>typeof crypto!=='undefined'&&'randomUUID'in crypto?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2);
const today=()=>new Date().toISOString().slice(0,10);
const styles:Record<string,CSSProperties>={panel:{background:'var(--surface,#fff)',border:'1px solid var(--border,#e5eaf1)',borderRadius:16,padding:16,minWidth:0},field:{width:'100%',padding:'11px 12px',border:'1px solid var(--border,#dce3ed)',borderRadius:10,background:'var(--surface,#fff)',color:'var(--text,#1e293b)',font:'inherit',boxSizing:'border-box'},btn:{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:7,border:0,borderRadius:10,padding:'10px 13px',background:'var(--academy-teal,#0f8b83)',color:'#fff',fontWeight:700,cursor:'pointer'},muted:{color:'var(--muted,#718096)',fontSize:12,lineHeight:1.7},row:{display:'flex',alignItems:'center',gap:9,padding:'10px 0',borderBottom:'1px solid var(--border,#edf0f5)'}};

export default function AcademyEcosystem({userId,lang='ar'}:{userId:string;lang?:'ar'|'en'}){
 const [data,setData]=useState<Data>(empty),[tab,setTab]=useState('mind'),[query,setQuery]=useState('');
 const [title,setTitle]=useState(''),[body,setBody]=useState(''),[extra,setExtra]=useState(''),[date,setDate]=useState('');
 const [loaded,setLoaded]=useState(false),[cloudStatus,setCloudStatus]=useState('جاري تحميل بياناتك...');
 const key='adel-ecosystem-v1-'+userId;
 const ar=lang==='ar';
 useEffect(()=>{
  let active=true;
  const load=async()=>{
   let local:Data=empty;
   try{const raw=localStorage.getItem(key);if(raw)local={...empty,...JSON.parse(raw) as Partial<Data>}}catch{local=empty}
   if(!supabase){if(active){setData(local);setCloudStatus('الحفظ المحلي فقط — الاتصال السحابي غير مهيأ.');setLoaded(true)}return}
   const {data:remote,error}=await supabase.from('academy_personal_workspaces').select('payload').eq('user_id',userId).maybeSingle();
   if(!active)return;
   if(error){setData(local);setCloudStatus('تعذر تحميل النسخة السحابية؛ تم فتح النسخة المحفوظة على الجهاز.');setLoaded(true);return}
   if(remote?.payload&&typeof remote.payload==='object')setData({...empty,...remote.payload as Partial<Data>});
   else setData(local);
   setCloudStatus(remote?.payload?'تم تحميل بياناتك من السحابة.':'جاهز للحفظ السحابي.');
   setLoaded(true);
  };
  void load();
  return()=>{active=false};
 },[key,userId]);
 useEffect(()=>{
  if(!loaded)return;
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
  const client=supabase;
  if(!client){setCloudStatus('محفوظة على هذا الجهاز فقط.');return}
  const timer=window.setTimeout(async()=>{
   const {error}=await client.from('academy_personal_workspaces').upsert({user_id:userId,payload:data,updated_at:new Date().toISOString()},{onConflict:'user_id'});
   setCloudStatus(error?'تعذر المزامنة الآن؛ النسخة المحلية محفوظة.':'تم حفظ ومزامنة بياناتك.');
  },650);
  return()=>window.clearTimeout(timer);
 },[data,key,loaded,userId]);
 const visibleCapsules=data.capsules.filter(c=>c.revealAt<=today());
 const tabs=[['mind',ar?'MIND OS · ملاحظاتي':'MIND OS · Notes'],['space',ar?'PERSONAL SPACE · مهامي':'PERSONAL SPACE · Tasks'],['habits',ar?'HABIT ZERO · عاداتي':'HABIT ZERO · Habits'],['polyglot',ar?'POLYGLOT · مفرداتي':'POLYGLOT · Vocabulary'],['books',ar?'BOOK GENIUS · مكتبتي':'BOOK GENIUS · Library'],['capsule',ar?'TIME CAPSULE · كبسولة الزمن':'TIME CAPSULE · Time capsule'],['mystery',ar?'MYSTERY BOX · لغز اليوم':'MYSTERY BOX · Daily puzzle']];
 const add=(kind:string)=>{if(!title.trim())return;const id=uid();setData(d=>kind==='mind'?{...d,notes:[{id,title:title.trim(),body,tags:extra,createdAt:Date.now()},...d.notes]}:kind==='space'?{...d,tasks:[{id,title:title.trim(),done:false,due:date},...d.tasks]}:kind==='habits'?{...d,habits:[{id,title:title.trim(),checks:[]},...d.habits]}:kind==='polyglot'?{...d,words:[{id,word:title.trim(),meaning:body,example:extra},...d.words]}:kind==='books'?{...d,books:[{id,title:title.trim(),url:body,note:extra},...d.books]}:{...d,capsules:[{id,title:title.trim(),body,revealAt:date||today()},...d.capsules]});setTitle('');setBody('');setExtra('');setDate('')};
 const remove=(kind:string,id:string)=>setData(d=>({...d,notes:kind==='mind'?d.notes.filter(x=>x.id!==id):d.notes,tasks:kind==='space'?d.tasks.filter(x=>x.id!==id):d.tasks,habits:kind==='habits'?d.habits.filter(x=>x.id!==id):d.habits,words:kind==='polyglot'?d.words.filter(x=>x.id!==id):d.words,books:kind==='books'?d.books.filter(x=>x.id!==id):d.books,capsules:kind==='capsule'?d.capsules.filter(x=>x.id!==id):d.capsules}));
 const toggleTask=(id:string)=>setData(d=>{const tasks=d.tasks.map(t=>t.id===id?{...t,done:!t.done}:t);const before=d.tasks.find(t=>t.id===id)?.done;return {...d,tasks,xp:Math.max(0,d.xp+(before?-10:10))}});
 const checkHabit=(id:string)=>setData(d=>({...d,habits:d.habits.map(h=>h.id===id?{...h,checks:h.checks.includes(today())?h.checks.filter(x=>x!==today()):[...h.checks,today()]}:h)}));
 const filteredNotes=useMemo(()=>data.notes.filter(n=>(n.title+' '+n.body+' '+n.tags).toLowerCase().includes(query.toLowerCase())),[data.notes,query]);
 const field=(value:string,onChange:(v:string)=>void,placeholder:string)=><input style={styles.field} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/>;
 const area=(value:string,onChange:(v:string)=>void,placeholder:string)=><textarea style={{...styles.field,minHeight:82,resize:'vertical'}} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/>;
 const form=(kind:string,labels:string[],withDate=false)=><form onSubmit={e=>{e.preventDefault();add(kind)}} style={{...styles.panel,display:'grid',gap:9}}><b>{ar?'إضافة جديد':'Add new'}</b>{field(title,setTitle,labels[0])}{body!==undefined&&area(body,setBody,labels[1])}{extra!==undefined&&field(extra,setExtra,labels[2])}{withDate&&<input style={styles.field} type="date" min={kind==='capsule'?today():undefined} value={date} onChange={e=>setDate(e.target.value)}/>}<button style={styles.btn}><Plus size={16}/>{ar?'حفظ':'Save'}</button></form>;
 const item=(name:string,desc:string,onDelete:()=>void,action?:ReactNode)=><div style={styles.row}><div style={{flex:1,minWidth:0}}><b>{name}</b>{desc&&<div style={styles.muted}>{desc}</div>}</div>{action}<button title={ar?'حذف':'Delete'} onClick={onDelete} style={{border:0,background:'transparent',color:'#b45353',cursor:'pointer'}}><Trash2 size={16}/></button></div>;
 return <section dir={ar?'rtl':'ltr'} style={{display:'grid',gap:16,color:'var(--text,#24324a)'}}>
  <header style={{...styles.panel,background:'linear-gradient(120deg,#102a45,#176c78)',color:'#fff',display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}><div><span style={{fontSize:10,letterSpacing:2,color:'#b8d9e5'}}>ADEL / PERSONAL ECOSYSTEM</span><h2 style={{margin:'8px 0'}}>{ar?'مساحتك الذكية':'Your personal workspace'}</h2><p style={{margin:0,color:'#d2e4ed',fontSize:12}}>{ar?'ملاحظاتك وعاداتك ومهامك ومفرداتك في مكان واحد.':'Your notes, habits, tasks and vocabulary in one place.'}</p></div><div style={{textAlign:'center',minWidth:90}}><Trophy size={24}/><div style={{fontSize:23,fontWeight:800}}>{data.xp} XP</div><small>{ar?'نقاط الإنجاز':'earned points'}</small></div></header>
  <nav style={{display:'flex',gap:7,overflowX:'auto',paddingBottom:3}}>{tabs.map(([id,label])=><button key={id} onClick={()=>setTab(id)} style={{whiteSpace:'nowrap',padding:'9px 12px',borderRadius:20,border:tab===id?'1px solid #0f8b83':'1px solid var(--border,#e4e9f0)',background:tab===id?'#e5f5f1':'var(--surface,#fff)',color:tab===id?'#08766e':'var(--text,#334155)',fontWeight:700,cursor:'pointer'}}>{label}</button>)}</nav>
  {tab==='mind'&&<div style={{display:'grid',gap:12}}><div style={styles.panel}><div style={{display:'flex',gap:8,alignItems:'center'}}><Search size={17}/>{field(query,setQuery,ar?'ابحث في ملاحظاتك...':'Search your notes...')}</div></div>{form('mind',[ar?'عنوان الفكرة':'Note title',ar?'اكتب التفاصيل...':'Write details...',ar?'وسوم (اختياري)':'Tags (optional)'])}<section style={styles.panel}><h3><Brain size={18}/> {ar?'ملاحظاتي':'My notes'}</h3>{filteredNotes.length?filteredNotes.map(n=>item(n.title,n.body+(n.tags?' · '+n.tags:''),()=>remove('mind',n.id))):<p style={styles.muted}>{ar?'لسه مفيش ملاحظات.':'No notes yet.'}</p>}</section></div>}
  {tab==='space'&&<div style={{display:'grid',gap:12}}>{form('space',[ar?'المهمة أو الهدف':'Task or goal',ar?'تفاصيل (اختياري)':'Details (optional)',''],true)}<section style={styles.panel}><h3><Target size={18}/> {ar?'المهام والأهداف':'Tasks & goals'}</h3>{data.tasks.map(t=>item(t.title,t.due?((ar?'الموعد: ':'Due: ')+t.due):'',()=>remove('space',t.id),<button onClick={()=>toggleTask(t.id)} style={{...styles.btn,background:t.done?'#64748b':'#0f8b83'}}>{t.done?<Check size={15}/>:<CheckCircle2 size={15}/>}</button>))}</section></div>}
  {tab==='habits'&&<div style={{display:'grid',gap:12}}>{form('habits',[ar?'اسم العادة':'Habit name','',''])}<section style={styles.panel}><h3><Flame size={18}/> {ar?'متابعة العادات اليومية':'Daily habits'}</h3>{data.habits.map(h=>item(h.title,(ar?'أيام الإنجاز: ':'Check-ins: ')+h.checks.length,()=>remove('habits',h.id),<button style={{...styles.btn,background:h.checks.includes(today())?'#64748b':'#0f8b83'}} onClick={()=>checkHabit(h.id)}>{h.checks.includes(today())?(ar?'تم اليوم':'Done today'):(ar?'تسجيل اليوم':'Check in')}</button>))}</section></div>}
  {tab==='polyglot'&&<div style={{display:'grid',gap:12}}>{form('polyglot',[ar?'الكلمة بالإنجليزية':'Word in English',ar?'المعنى بالعربية':'Meaning',ar?'مثال (اختياري)':'Example (optional)'])}<section style={styles.panel}><h3><Sparkles size={18}/> {ar?'بطاقات المفردات':'Vocabulary cards'}</h3>{data.words.map(w=>item(w.word,w.meaning+(w.example?' · '+w.example:''),()=>remove('polyglot',w.id)))}</section></div>}
  {tab==='books'&&<div style={{display:'grid',gap:12}}>{form('books',[ar?'اسم الكتاب أو المورد':'Book or resource title',ar?'رابط الملف أو الصفحة':'File or page URL',ar?'ملاحظة':'Note'])}<section style={styles.panel}><h3><BookOpen size={18}/> {ar?'مكتبتي':'My library'}</h3>{data.books.map(b=>item(b.title,b.note,()=>remove('books',b.id),b.url?<a href={b.url} target="_blank" rel="noreferrer" style={{color:'#087f8c',fontWeight:700}}>{ar?'فتح':'Open'}</a>:null))}</section></div>}
  {tab==='capsule'&&<div style={{display:'grid',gap:12}}>{form('capsule',[ar?'عنوان الكبسولة':'Capsule title',ar?'اكتب الرسالة أو الذكرى':'Write your message...', ''],true)}<section style={styles.panel}><h3><CalendarClock size={18}/> {ar?'الكبسولات المتاحة':'Available capsules'}</h3>{visibleCapsules.map(c=>item(c.title,c.body,()=>remove('capsule',c.id)))}<h4>{ar?'مقفولة لحد موعدها':'Locked until reveal date'}</h4>{data.capsules.filter(c=>c.revealAt>today()).map(c=><div style={styles.row} key={c.id}><Clock3 size={16}/><b>{c.title}</b><span style={styles.muted}>{c.revealAt}</span></div>)}</section></div>}
  {tab==='mystery'&&<Mystery lang={lang} onWin={()=>setData(d=>({...d,xp:d.xp+15}))}/>}
  <p role="status" aria-live="polite" style={{...styles.muted,textAlign:'center'}}>{cloudStatus}</p>
 </section>;
}
function Mystery({lang,onWin}:{lang:'ar'|'en';onWin:()=>void}){const [answer,setAnswer]=useState(''),[done,setDone]=useState(false);const ar=lang==='ar';return <section style={styles.panel}><h3><Lightbulb size={18}/> {ar?'لغز منطقي':'Logic puzzle'}</h3><p style={styles.muted}>{ar?'ثلاثة كتب: أحمر وأزرق وأخضر. الأحمر ليس الأول، والأخضر يأتي بعد الأزرق مباشرة. ما الترتيب الصحيح؟':'Three books: red, blue and green. Red is not first, and green comes immediately after blue. What is the correct order?'}</p><select style={styles.field} value={answer} onChange={e=>setAnswer(e.target.value)}><option value="">{ar?'اختر الترتيب':'Choose an order'}</option><option value="RGB">Red · Green · Blue</option><option value="BGR">Blue · Green · Red</option><option value="BRG">Blue · Red · Green</option><option value="GBR">Green · Blue · Red</option></select><button style={{...styles.btn,marginTop:10}} disabled={!answer||done} onClick={()=>{if(answer==='BGR'){setDone(true);onWin()}}}>{ar?'تحقق من الإجابة':'Check answer'}</button>{done&&<p style={{color:'#16804a',fontWeight:700}}>{ar?'إجابة صحيحة! حصلت على 15 XP.':'Correct! You earned 15 XP.'}</p>}{answer&&answer!=='BGR'&&!done&&<p style={{color:'#b45353'}}>{ar?'جرّب مرة تانية.':'Try again.'}</p>}</section>}
