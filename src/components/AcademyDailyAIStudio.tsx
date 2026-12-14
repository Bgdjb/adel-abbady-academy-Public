import { useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Bot, Sparkles, Palette, BookOpen, Image, Copy, Download, RefreshCw, ShieldCheck, WandSparkles, Lightbulb, CalendarDays } from 'lucide-react';

type BotId='lesson'|'design'|'support'|'content'|'daily';
const botCards:{id:BotId;name:string;desc:string;icon:any;tasks:string[]}[]=[
{id:'lesson',name:'مبسّط الدروس',desc:'حوّل نص الدرس إلى خريطة مفاهيم وملصق بصري من صفحة واحدة.',icon:BookOpen,tasks:['الفكرة الرئيسية','شرح مبسط','مثال تطبيقي','خلاصة ومراجعة']},
{id:'design',name:'مصمم الهوية اليومي',desc:'اقتراح تحسين بصري يومي للقوائم والبطاقات والألوان.',icon:Palette,tasks:['مراجعة التباين','توحيد الأيقونات','تحسين ترتيب البطاقات','فحص الهاتف']},
{id:'support',name:'مساعد الدعم',desc:'حوّل مشكلة الطالب أو المدرس إلى خطوات تشخيص وحل واضحة.',icon:Bot,tasks:['تحديد المشكلة','خطوات التحقق','حل مؤقت آمن','متى نرفع بلاغًا']},
{id:'content',name:'مساعد المحتوى',desc:'جهّز نشاطًا أو ورقة عمل أو أسئلة مراجعة من أهداف الدرس.',icon:Lightbulb,tasks:['هدف قابل للقياس','نشاط تمهيدي','تدريب متدرج','سؤال خروج']},
{id:'daily',name:'منسّق التطوير اليومي',desc:'قائمة عمل يومية لمراجعة جودة الأكاديمية وتجربة الطلاب.',icon:CalendarDays,tasks:['فحص التسجيل','فحص الدروس','فحص الهاتف','مراجعة ملاحظات الطلاب']}
];
const palettes=[{name:'أكاديمي هادئ',a:'#173b67',b:'#e9f2ff',c:'#19a58f'},{name:'حيوي',a:'#45256f',b:'#f3eaff',c:'#f09a43'},{name:'بسيط',a:'#183b38',b:'#edf7f1',c:'#4c9b75'},{name:'ليلي',a:'#18233b',b:'#e9edfa',c:'#7d9cff'}];
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!));
function makeSvg(title:string,body:string,palette:number,mode:'map'|'steps'|'summary'){const p=palettes[palette];const lines=body.split(/\n|[.!؟]/).map(x=>x.trim()).filter(Boolean).slice(0,7);const cards=lines.length?lines:['حدد الفكرة الأساسية','اشرحها بكلمات بسيطة','اعرض مثالًا','راجع ما تعلمته'];const modeLabel=mode==='map'?'خريطة مفاهيم':mode==='steps'?'خطوات متسلسلة':'ملخص بصري';const boxes=cards.map((x,i)=>'<rect x="90" y="'+(330+i*145)+'" width="900" height="112" rx="24" fill="'+(i%2?p.b:'#ffffff')+'" stroke="'+p.c+'" stroke-width="3"/><circle cx="940" cy="'+(386+i*145)+'" r="25" fill="'+p.c+'"/><text x="940" y="'+(396+i*145)+'" text-anchor="middle" font-size="24" fill="#fff">'+(i+1)+'</text><foreignObject x="130" y="'+(352+i*145)+'" width="760" height="75"><div xmlns="http://www.w3.org/1999/xhtml" style="font: bold 27px Arial;direction:rtl;text-align:right;color:'+p.a+'">'+esc(x.slice(0,100))+'</div></foreignObject>').join('');return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="'+(500+cards.length*145)+'" viewBox="0 0 1080 '+(500+cards.length*145)+'"><rect width="1080" height="100%" rx="34" fill="'+p.b+'"/><rect x="0" y="0" width="1080" height="270" rx="34" fill="'+p.a+'"/><text x="990" y="80" text-anchor="end" font-size="24" fill="'+p.c+'" font-family="Arial">ADEL ABBADY ENGLISH ACADEMY</text><foreignObject x="90" y="105" width="900" height="125"><div xmlns="http://www.w3.org/1999/xhtml" style="font:bold 44px Arial;color:white;direction:rtl;text-align:right">'+esc(title||'ملخص الدرس')+'</div></foreignObject><text x="990" y="245" text-anchor="end" font-size="22" fill="'+p.c+'" font-family="Arial">'+modeLabel+'</text>'+boxes+'<text x="540" y="'+(440+cards.length*145)+'" text-anchor="middle" font-size="20" fill="'+p.a+'" font-family="Arial">افهم الفكرة ← طبّق ← راجع</text></svg>'}
type Props={supabase:SupabaseClient};
export default function AcademyDailyAIStudio({supabase}:Props){
 const [active,setActive]=useState<BotId>('lesson');
 const [title,setTitle]=useState('');
 const [source,setSource]=useState('');
 const [palette,setPalette]=useState(0);
 const [format,setFormat]=useState<'map'|'steps'|'summary'>('map');
 const [problem,setProblem]=useState('');
 const [result,setResult]=useState('');
 const [aiAnswer,setAiAnswer]=useState('');
 const [aiBusy,setAiBusy]=useState(false);
 const [checks,setChecks]=useState<Record<string,boolean>>({});
 const today=new Date().toLocaleDateString('ar-EG',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
 const daily=useMemo(()=>{const d=new Date();const n=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%5;return botCards[n]},[]);
 const current=botCards.find(x=>x.id===active)!;
 const svg=makeSvg(title,source,palette,format);
 function downloadSvg(){const blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='lesson-visual-summary.svg';a.click();URL.revokeObjectURL(url)}
 function copyPrompt(){const prompt='أنت مساعد تعليمي عربي. بسّط الدرس التالي لطلاب المرحلة الثانوية بلغة واضحة، دون اختراع معلومات. أعطني: الفكرة الرئيسية، شرحًا خطوة بخطوة، مثالًا، أخطاء شائعة، وخلاصة قصيرة. ثم اقترح تصميم إنفوجرافيك من صفحة واحدة.\nعنوان الدرس: '+title+'\nالنص: '+source;navigator.clipboard?.writeText(prompt).then(()=>setResult('تم نسخ برومبت جاهز لاستخدامه مع خدمة ذكاء اصطناعي متصلة.')).catch(()=>setResult(prompt))}
 function solve(){const text=problem.trim();if(!text)return;const lines=text.split(/[.!؟\n]/).map(x=>x.trim()).filter(Boolean);setResult('خطوات مبدئية للمراجعة:\n1. حدّد الجزء الذي لا يعمل: '+(lines[0]||text)+'\n2. جرّب إعادة تحميل الصفحة وتأكد من الاتصال.\n3. سجّل رسالة الخطأ واسم الصفحة والجهاز.\n4. لا تشارك كلمة المرور أو بيانات الطلاب في البلاغ.\n5. إذا استمرت المشكلة، أرسل البلاغ إلى إدارة الأكاديمية.')}
 async function runAI(){
  const prompts:Record<BotId,{agentId:string;message:string}>={
   lesson:{agentId:'grammar',message:'بسّط الدرس التالي بالعربية مع أمثلة إنجليزية أصلية وأسئلة تدريبية وإجابات مشروحة. العنوان: '+title+'\nالمحتوى: '+source},
   design:{agentId:'ux',message:'راجع تجربة الأكاديمية واقترح تحسينات عملية في الواجهة والتباين والتنقل على الهاتف. لا تدّع فحص ملفات لم تُرسل. السياق: '+(source||'مراجعة عامة لتجربة منصة تعليمية على الهاتف.')},
   support:{agentId:'help',message:'شخّص المشكلة التالية واقترح خطوات آمنة للطالب أو المدرس: '+problem},
   content:{agentId:'exam',message:'أنشئ نشاطًا تعليميًا وورقة عمل وأسئلة مراجعة من أهداف الدرس التالي، مع نموذج إجابة منفصل: '+(source||title)},
   daily:{agentId:'qa',message:'أنشئ قائمة تحقق عملية لمراجعة جودة منصة أكاديمية تعليمية اليوم، مع خطوات اختبار قابلة للتنفيذ: '+today}
  };
  const task=prompts[active];if(!task.message.trim()){setAiAnswer('اكتب محتوى الدرس أو المشكلة أولًا.');return;}
  setAiBusy(true);setAiAnswer('');
  try{const r=await supabase.functions.invoke('academy-ai-chat',{body:{agentId:task.agentId,message:task.message}});
   if(r.error||!r.data?.answer)setAiAnswer(r.data?.error||r.error?.message||'تعذر تشغيل المساعد. راجع إعداد GEMINI_API_KEY في Supabase.');
   else setAiAnswer(r.data.answer);
  }catch(e){setAiAnswer(e instanceof Error?e.message:'تعذر الاتصال بالمساعد الذكي.');}
  finally{setAiBusy(false);}
 }

 const dailyDone=botCards.reduce((n,b)=>n+b.tasks.filter(t=>checks[b.id+':'+t]).length,0);
 return <section className="daily-ai-studio">
 <div className="welcome"><div><span className="eyebrow">ACADEMY AI CONTROL ROOM</span><h1>مركز المساعدين والتطوير اليومي</h1><p>مساعدون متخصصون، تبسيط الدروس بصريًا، وقائمة مراجعة يومية للأكاديمية.</p><span className="pill">{today}</span></div><div className="welcome-art"><WandSparkles size={76}/></div></div>
 <div className="daily-ai-note"><ShieldCheck size={18}/> المساعدون متصلون بخادم الأكاديمية الآمن. التشغيل الفعلي للنموذج يحتاج إضافة مفتاح GEMINI_API_KEY في أسرار Supabase؛ لا تضع المفتاح في الموقع أو المحادثة.</div>
 <div className="daily-ai-bot-grid">{botCards.map(b=>{const I=b.icon;return <button key={b.id} className={'daily-ai-bot '+(active===b.id?'selected':'')} onClick={()=>setActive(b.id)}><I size={23}/><b>{b.name}</b><small>{b.desc}</small></button>})}</div>
 <div className="ws-card"><div className="section-head"><div><span className="eyebrow">SPECIALIST WORKSPACE</span><h3>{current.name}</h3><p>{current.desc}</p></div><Bot size={28}/></div>
 <div className="daily-ai-panel"><button className="primary" disabled={aiBusy} onClick={runAI}><Sparkles size={16}/>{aiBusy?'جارٍ تشغيل المساعد...':'تشغيل المساعد الذكي على هذه المهمة'}</button>{aiAnswer&&<pre className="daily-ai-result" role="status">{aiAnswer}</pre>}</div>
 {active==='lesson'&&<div className="daily-ai-layout"><div className="daily-ai-panel"><label>عنوان الدرس<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="مثال: Conditional sentences"/></label><label>محتوى الدرس أو ملاحظاتك<textarea value={source} onChange={e=>setSource(e.target.value)} rows={8} placeholder="الصق هنا شرح الدرس أو أهم النقاط..."/></label><label>طريقة العرض<select value={format} onChange={e=>setFormat(e.target.value as any)}><option value="map">خريطة مفاهيم</option><option value="steps">خطوات متسلسلة</option><option value="summary">ملخص بصري</option></select></label><label>قالب الألوان<select value={palette} onChange={e=>setPalette(Number(e.target.value))}>{palettes.map((p,i)=><option value={i}>{p.name}</option>)}</select></label><button className="primary" onClick={downloadSvg}><Download size={16}/> تنزيل الملخص كصورة SVG</button><button className="ws-action" onClick={copyPrompt}><Copy size={15}/> نسخ برومبت الشرح والتصميم</button></div><div className="daily-ai-preview"><div className="daily-ai-preview-head"><Image size={18}/> معاينة الملخص البصري · {format==='map'?'خريطة مفاهيم':format==='steps'?'خطوات متسلسلة':'ملخص بصري'}</div><div className="daily-ai-poster" style={{background:palettes[palette].b,color:palettes[palette].a}}><b>{title||'عنوان الدرس'}</b>{(source.split(/[.!؟\n]/).map(x=>x.trim()).filter(Boolean).slice(0,4).length?source.split(/[.!؟\n]/).map(x=>x.trim()).filter(Boolean).slice(0,4):['الفكرة الرئيسية','شرح مبسط','مثال تطبيقي','خلاصة الدرس']).map((x,i)=><div className="daily-ai-poster-step" style={{borderColor:palettes[palette].c}}><span>{i+1}</span>{x.slice(0,95)}</div>)}</div><small>الملف SVG قابل للتكبير والطباعة. استخدم نصًا قصيرًا وواضحًا للحصول على نتيجة أفضل.</small></div></div>}
 {active==='support'&&<div className="daily-ai-panel"><label>اكتب المشكلة<textarea rows={5} value={problem} onChange={e=>setProblem(e.target.value)} placeholder="مثال: الطالب لا يستطيع فتح الواجب..."/></label><button className="primary" onClick={solve}>تحليل المشكلة واقتراح خطوات</button>{result&&<pre className="daily-ai-result">{result}</pre>}</div>}
 {active==='design'&&<div className="daily-ai-panel"><p>اقتراح التصميم اليوم: راجع وضوح التباين، ثبات شكل الأزرار، أحجام العناوين، وسهولة القوائم على شاشة الهاتف.</p><div className="daily-ai-palette-row">{palettes.map((p,i)=><button onClick={()=>setPalette(i)} className="daily-ai-swatch" style={{background:p.a,borderColor:palette===i?'#f09a43':'transparent'}} title={p.name}><span style={{background:p.b}}/><span style={{background:p.c}}/></button>)}</div><button className="ws-action" onClick={()=>setResult('مراجعة اليوم: '+['التباين','الأيقونات','المسافات','الشاشات الصغيرة'].join(' • '))}>إنشاء تقرير مراجعة التصميم</button>{result&&<p>{result}</p>}</div>}
 {active==='content'&&<div className="daily-ai-panel"><p>قالب إعداد نشاط من 4 مراحل:</p>{current.tasks.map((t,i)=><div className="daily-ai-task">{i+1}. {t}</div>)}<button className="ws-action" onClick={()=>setResult('نشاط مقترح: ابدأ بسؤال تمهيدي، اعرض مثالًا محلولًا، اطلب تطبيقًا فرديًا، ثم سؤال خروج يقيس الهدف.')}>توليد نشاط مقترح</button>{result&&<p>{result}</p>}</div>}
 {active==='daily'&&<div className="daily-ai-panel"><p>مراجعة اليوم — {daily.name}</p><div className="daily-ai-progress">{dailyDone} / 20 مهمة مكتملة</div>{botCards.map(b=><div className="daily-ai-check-group"><b>{b.name}</b>{b.tasks.map(t=><label className="daily-ai-check"><input type="checkbox" checked={!!checks[b.id+':'+t]} onChange={e=>setChecks(v=>({...v,[b.id+':'+t]:e.target.checked}))}/>{t}</label>)}</div>)}</div>}
 </div></section>
}
