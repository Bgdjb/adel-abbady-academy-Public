import {useEffect,useState} from 'react';
import {supabase} from '../lib/supabase';
import {BookOpen,ClipboardList,Target,Sparkles,LayoutGrid,Palette,Settings2,ArrowUpLeft} from 'lucide-react';

type WidgetKey='courses'|'assignments'|'quick-actions'|'focus'|'app-center';
const definitions:{id:WidgetKey;title:string;description:string}[]=[
 {id:'courses',title:'ملخص الكورسات',description:'عدد الكورسات المنشورة والمتاحة لك.'},
 {id:'assignments',title:'ملخص الواجبات',description:'عدد الواجبات والاختبارات المنشورة.'},
 {id:'quick-actions',title:'اختصارات سريعة',description:'روابط مباشرة لأهم أقسام المنصة.'},
 {id:'focus',title:'هدف المذاكرة',description:'بطاقة تشجيعية لبدء جلسة تركيز.'},
 {id:'app-center',title:'تطبيقاتي',description:'اختصار لمركز التطبيقات الموحّد.'}
];
const defaults:Record<WidgetKey,boolean>={courses:true,assignments:true,'quick-actions':true,focus:true,'app-center':true};
async function readWidgets(userId:string){
 let local:Partial<Record<WidgetKey,boolean>>={};
 try{const raw=localStorage.getItem('adel-widgets-'+userId);if(raw)local=JSON.parse(raw)}catch{}
 let merged={...defaults,...local};
 if(!supabase||!userId||userId==='guest')return merged;
 try{
  const {data,error}=await supabase.from('academy_personal_workspaces').select('payload').eq('user_id',userId).maybeSingle();
  if(error)throw error;
  merged={...merged,...(data?.payload?.widgets||{})};
  try{localStorage.setItem('adel-widgets-'+userId,JSON.stringify(merged))}catch{}
 }catch{}
 return merged;
}
async function writeWidgets(userId:string,value:Record<WidgetKey,boolean>){
 try{localStorage.setItem('adel-widgets-'+userId,JSON.stringify(value))}catch{}
 if(!supabase||!userId||userId==='guest')return;
 const q=await supabase.from('academy_personal_workspaces').select('payload').eq('user_id',userId).maybeSingle();
 if(q.error)throw q.error;
 const payload={...(q.data?.payload||{}),widgets:value};
 const r=q.data?await supabase.from('academy_personal_workspaces').update({payload,updated_at:new Date().toISOString()}).eq('user_id',userId):await supabase.from('academy_personal_workspaces').insert({user_id:userId,payload});
 if(r.error)throw r.error;
}
export function AcademyWidgetSettings({userId}:{userId:string}){
 const [value,setValue]=useState(defaults),[loaded,setLoaded]=useState(false),[status,setStatus]=useState('');
 useEffect(()=>{let live=true;void readWidgets(userId).then(v=>{if(live){setValue(v);setLoaded(true)}});return()=>{live=false}},[userId]);
 async function toggle(id:WidgetKey,checked:boolean){const next={...value,[id]:checked};setValue(next);setStatus('');try{await writeWidgets(userId,next);setStatus('تم حفظ اختيارات الويدجت على حسابك.')}catch{setStatus('تعذر الحفظ السحابي؛ الاختيار الحالي ظاهر في هذه الجلسة فقط.')}} 
 if(!loaded)return <section className="appearance-panel"><p>جارٍ تحميل إعدادات الويدجت...</p></section>;
 return <section className="appearance-panel widget-settings"><div className="appearance-heading"><div><h3><LayoutGrid size={19}/> الويدجتات المصغّرة</h3><p>فعّل أو أخفِ البطاقات التي تظهر في الصفحة الرئيسية. كل حساب له اختياراته الخاصة.</p></div><Settings2 size={22}/></div><div className="widget-setting-grid">{definitions.map(item=><label className="widget-setting" key={item.id}><input type="checkbox" checked={!!value[item.id]} onChange={e=>void toggle(item.id,e.target.checked)}/><span><b>{item.title}</b><small>{item.description}</small></span></label>)}</div>{status&&<small role="status">{status}</small>}</section>
}
export default function AcademyWidgets({userId,courseCount,assignmentCount,onNavigate}:{userId:string;courseCount:number;assignmentCount:number;onNavigate:(tab:string)=>void}){
 const [value,setValue]=useState(defaults);
 useEffect(()=>{let live=true;void readWidgets(userId).then(v=>{if(live)setValue(v)});return()=>{live=false}},[userId]);
 return <section className="academy-widgets" aria-label="الويدجتات الشخصية">
  {value.courses&&<button className="academy-widget-card" onClick={()=>onNavigate('courses')}><span className="academy-widget-icon"><BookOpen size={19}/></span><span><b>الكورسات المتاحة</b><strong>{courseCount}</strong><small>استكشف مسارات التعلم</small></span></button>}
  {value.assignments&&<button className="academy-widget-card" onClick={()=>onNavigate('assignments')}><span className="academy-widget-icon"><ClipboardList size={19}/></span><span><b>الواجبات المنشورة</b><strong>{assignmentCount}</strong><small>تابع تدريباتك القادمة</small></span></button>}
  {value['quick-actions']&&<button className="academy-widget-card" onClick={()=>onNavigate('study-plan')}><span className="academy-widget-icon"><Target size={19}/></span><span><b>ابدأ جلسة تركيز</b><strong>25:00</strong><small>خطوة صغيرة نحو هدفك</small></span></button>}
  {value.focus&&<button className="academy-widget-card" onClick={()=>onNavigate('practice')}><span className="academy-widget-icon"><Sparkles size={19}/></span><span><b>رسالة اليوم</b><strong>ابدأ الآن</strong><small>التقدم يأتي من الاستمرار</small></span></button>}
  {value['app-center']&&<button className="academy-widget-card" onClick={()=>onNavigate('unified-apps')}><span className="academy-widget-icon"><LayoutGrid size={19}/></span><span><b>مركز تطبيقاتي</b><strong>افتح أدواتك</strong><small>MEMO · BOOK GENIUS · MIND OS</small></span><ArrowUpLeft size={15}/></button>}
 </section>;
}
