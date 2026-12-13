import { useMemo, useState } from 'react';
import { Bot, Send, Sparkles, BookOpen, Palette, ClipboardCheck, Users, ShieldCheck, Copy, RotateCcw } from 'lucide-react';

type Message = { role: 'assistant' | 'user'; text: string; title?: string; bullets?: string[] };
const suggestions = [
  'صمّم الهوية البصرية للأكاديمية',
  'اعمل هيكل كورس إنجليزي من A1 إلى C1',
  'طوّر نظام الامتحانات وبنك الأسئلة',
  'اقترح لوحة تحكم للمدرس والإدارة',
  'إزاي نضيف الذكاء الاصطناعي بأمان؟',
  'اعمل خطة تطوير للمنصة على مراحل'
];

function answerFor(raw: string): Message {
  const q = raw.toLowerCase();
  if (/هوية|ألوان|لوجو|تصميم|شكل|brand|visual/.test(q)) return {
    role: 'assistant', title: 'تصميم هوية الأكاديمية',
    text: 'أقترح هوية أصلية واضحة وسهلة التمييز، بعيدة عن تقليد هوية أي مدرس أو منصة أخرى.',
    bullets: ['الألوان: أخضر بترولي عميق كأساس، عاجي دافئ للخلفيات، أخضر ليموني للإنجازات، ومرجاني هادئ للتنبيهات.', 'الخطوط: Cairo للعربية وManrope للإنجليزية، مع خط عرض مميز للعناوين.', 'الشخصية: أكاديمية عصرية، هادئة، واثقة، محفزة، وسهلة القراءة على الهاتف.', 'المكونات: شعار كتاب مفتوح، أيقونات موحدة، بطاقات كورسات، حالات واضحة، ومساحات عمل متناسقة في كل الوحدات.']
  };
  if (/كورس|منهج|درس|محتوى|a1|c1|c2|b1|b2/.test(q)) return {
    role: 'assistant', title: 'مصمم الكورسات والمحتوى',
    text: 'خلّي كل كورس رحلة لها نواتج تعلم قابلة للقياس، مش مجرد فيديوهات متراصة.',
    bullets: ['تحديد المستوى والهدف والمتطلبات السابقة.', 'تقسيم الكورس إلى وحدات، وكل وحدة إلى دروس قصيرة.', 'لكل درس: تمهيد، شرح مبسط، أمثلة محلولة، تدريب موجه، تحدٍ، وملخص.', 'إضافة واجب قصير واختبار إتقان ومراجعة للأخطاء.', 'ربط المهارات الست: Grammar وVocabulary وReading وListening وWriting وSpeaking.']
  };
  if (/امتحان|اختبار|سؤال|بنك|quiz|assessment/.test(q)) return {
    role: 'assistant', title: 'نظام التقييم وبنك الأسئلة',
    text: 'ابنِ بنك أسئلة قابلًا لإعادة الاستخدام، مع مراجعة المدرس قبل نشر أي اختبار.',
    bullets: ['أنواع الأسئلة: اختيار من متعدد، إكمال، ترتيب، توصيل، تصحيح خطأ، قراءة واستماع وكتابة.', 'وسوم لكل سؤال: الصف، المستوى، المهارة، الوحدة، الصعوبة، والهدف.', 'نماذج امتحانات عشوائية مع حدود زمنية ودرجات واضحة.', 'تفسير الإجابة بعد التسليم، وتحليل الأخطاء حسب المهارة.', 'حماية الاختبارات المنشورة ومحاولات الطالب من الوصول غير المصرح.']
  };
  if (/مدرس|إدارة|لوحة|طالب|ولي أمر|مجموع|teacher|admin|parent|student/.test(q)) return {
    role: 'assistant', title: 'مساحات المستخدمين',
    text: 'الأفضل فصل الصلاحيات والمهام حسب نوع الحساب حتى تفضل المنصة سهلة وآمنة.',
    bullets: ['الطالب: الكورسات، الواجبات، التقدم، سجل الأخطاء، والإنجازات.', 'المدرس: إنشاء الدروس، بنك الأسئلة، الواجبات، المجموعات، الحضور والتقارير.', 'الإدارة: اعتماد المدرسين، إدارة المحتوى والصلاحيات، ومراقبة سلامة المنصة.', 'ولي الأمر: متابعة تقدم الأبناء والواجبات والتقارير المسموح بها فقط.', 'كل دور يشوف البيانات التي يحتاجها فقط وفق سياسات قاعدة البيانات.']
  };
  if (/ذكاء|ai|بوت|مساعد|شات|مصمم/.test(q)) return {
    role: 'assistant', title: 'تطوير المساعد الذكي',
    text: 'النسخة الحالية مساعد تفاعلي مبدئي يعتمد على دليل الأكاديمية وقواعد جاهزة. لتحويله إلى محادثة ذكاء اصطناعي حقيقية نحتاج خدمة خلفية آمنة ومفتاح مزود AI لا يوضع داخل كود المتصفح.',
    bullets: ['قاعدة معرفة موثقة عن صفحات المنصة وسياساتها ومناهجها.', 'استدعاء نموذج الذكاء الاصطناعي من Edge Function أو خادم آمن.', 'صلاحيات حسب الدور، وحدود استخدام وتكلفة، وحماية من إساءة الاستخدام.', 'عرض الاقتراحات كمسودات، ولا تنفذ تغييرات أو تنشر محتوى دون موافقة بشرية.', 'إمكانية إضافة مصادر موثوقة وروابط داخلية لكل إجابة.']
  };
  if (/لعب|نقاط|مستوى|شارة|تحفيز|gamif/.test(q)) return {
    role: 'assistant', title: 'نظام التحفيز والتقدم',
    text: 'استخدم التحفيز لمساعدة الطالب على الاستمرار، وليس للضغط عليه أو إحراجه.',
    bullets: ['نقاط خبرة على إكمال الأنشطة وإتقان المهارات.', 'مستويات وشارات مرتبطة بإنجاز حقيقي.', 'تحدٍ يومي قصير وسلسلة مراجعة مرنة.', 'لوحة تقدم شخصية تقارن الطالب بتقدمه السابق، لا بزملائه فقط.', 'إعدادات للخصوصية وإيقاف التنبيهات غير الضرورية.']
  };
  if (/أمان|حماية|خصوص|قاعدة|supabase|تقني|استضافة|سرعة|موبايل/.test(q)) return {
    role: 'assistant', title: 'البنية التقنية والجودة',
    text: 'الأولوية أن تكون المنصة مستقرة وآمنة على الهاتف قبل إضافة وظائف كثيرة.',
    bullets: ['React وTypeScript للواجهة، وSupabase للمصادقة والبيانات والتخزين.', 'تفعيل RLS والتحقق من الصلاحيات في الخادم وقاعدة البيانات، لا في الواجهة فقط.', 'عدم وضع مفاتيح سرية في كود المتصفح.', 'اختبار التسجيل والدخول والصلاحيات والرفع والاستعادة على حسابات تجريبية.', 'فحص بناء المشروع بعد كل دفعة، ثم تجربة فعلية على شاشة هاتف صغيرة.']
  };
  return {
    role: 'assistant', title: 'خلّينا نحوّل فكرتك إلى مواصفات',
    text: 'أقدر أساعدك في تحليل الفكرة وتحويلها إلى تصميم وظيفي وخطوات تنفيذ واختبارات قبول. اكتب اسم الجزء الذي تريد تطويره، أو اختر أحد المسارات المقترحة.',
    bullets: ['ما المشكلة التي نريد حلها؟', 'من المستخدم المستهدف: طالب أم مدرس أم إدارة؟', 'ما الذي يجب أن يحدث عند الضغط على كل زر؟', 'ما البيانات المطلوبة، ومن المسموح له برؤيتها؟', 'كيف نختبر أن الميزة تعمل فعلًا؟']
  };
}

export default function AcademyDesignerBot() {
  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant', title: 'أهلًا بك في Academy Designer',
    text: 'أنا مساعد تخطيط الأكاديمية. أقدر أساعدك في تصميم الهوية، الكورسات، الامتحانات، تجربة المستخدم، ولوحة الإدارة. اسألني عن أي جزء وسأحوّله إلى اقتراح عملي.',
    bullets: ['أنا حاليًا نسخة تفاعلية أولية بإجابات منظمة، ولست متصلًا بعد بنموذج ذكاء اصطناعي خارجي.']
  }]);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const transcript = useMemo(() => messages.map(m => (m.role === 'user' ? 'أنت: ' : 'Academy Designer: ') + (m.title ? m.title + '\\n' : '') + m.text + (m.bullets?.length ? '\\n' + m.bullets.map(x => '• ' + x).join('\\n') : '')).join('\\n\\n'), [messages]);
  function send(text = draft) {
    const value = text.trim();
    if (!value) return;
    setMessages(prev => [...prev, { role: 'user', text: value }, answerFor(value)]);
    setDraft('');
    setCopied(false);
  }
  async function copyBrief() {
    try { await navigator.clipboard.writeText(transcript); setCopied(true); }
    catch { setCopied(false); }
  }
  return <section className="designer-bot">
    <div className="designer-head">
      <div className="designer-avatar"><Bot size={25}/></div>
      <div className="designer-heading"><span className="eyebrow">ACADEMY DESIGN STUDIO</span><h2>Academy Designer</h2><p>مساعد تفاعلي لتخطيط وتطوير الأكاديمية</p></div>
      <span className="designer-status">نسخة أولية</span>
    </div>
    <div className="designer-layout">
      <aside className="designer-side">
        <b><Sparkles size={16}/> ابدأ من هنا</b>
        <p>اختار مجال، أو اكتب فكرتك بطريقتك.</p>
        {suggestions.map((s,i)=>{const SuggestionIcon=[Palette,BookOpen,ClipboardCheck,Users,ShieldCheck,Sparkles][i];return <button key={s} className="designer-suggestion" onClick={()=>send(s)}><SuggestionIcon size={16}/><span>{s}</span></button>;})}
      </aside>
      <div className="designer-chat">
        <div className="designer-messages" aria-live="polite">
          {messages.map((m,i)=><article key={i} className={'designer-message '+m.role}>
            <div className="designer-message-icon">{m.role==='assistant'?<Bot size={17}/>:<span>أنت</span>}</div>
            <div className="designer-bubble">{m.title&&<h3>{m.title}</h3>}<p>{m.text}</p>{m.bullets&&<ul>{m.bullets.map((b,j)=><li key={j}>{b}</li>)}</ul>}</div>
          </article>)}
        </div>
        <form className="designer-compose" onSubmit={e=>{e.preventDefault();send();}}>
          <textarea value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}} placeholder="اكتب فكرتك أو اسأل عن أي تفصيلة في المنصة..." rows={2}/>
          <button className="primary" type="submit" disabled={!draft.trim()}><Send size={16}/> إرسال</button>
        </form>
        <div className="designer-tools"><small>اضغط Enter للإرسال · Shift + Enter لسطر جديد</small><div><button type="button" className="text-btn" onClick={copyBrief}><Copy size={14}/> {copied?'تم النسخ':'نسخ المحادثة'}</button><button type="button" className="text-btn" onClick={()=>setMessages([{role:'assistant',title:'محادثة جديدة',text:'ابدأ بسؤالي عن أي تفصيلة في الأكاديمية.'}])}><RotateCcw size={14}/> محادثة جديدة</button></div></div>
      </div>
    </div>
    <p className="designer-disclaimer">تنبيه: الاقتراحات استرشادية وتحتاج مراجعة المدرس أو الإدارة. لا يتم حفظ المحادثة في قاعدة البيانات ولا تنفيذ تغييرات تلقائيًا.</p>
  </section>;
}
