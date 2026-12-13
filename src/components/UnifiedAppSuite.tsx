import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Brain, BriefcaseBusiness, ExternalLink, GraduationCap, RefreshCw, Cloud, CloudOff, Share2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

type AppId = 'memo' | 'book-genius' | 'mind-os' | 'elabbady-teacher';
const apps: { id: AppId; name: string; description: string; url: string; icon: typeof BookOpen }[] = [
  { id: 'memo', name: 'MEMO', description: 'قاموس ومكتبة القواعد والتدريبات والمفردات والمراجعة.', url: 'https://bgdjb.github.io/Memo/', icon: BookOpen },
  { id: 'book-genius', name: 'BOOK GENIUS', description: 'استوديو الكتب والمذكرات ومحرر الصفحات ومكتبة المراجع والتصميم.', url: 'https://bgdjb.github.io/BOOK-/', icon: GraduationCap },
  { id: 'mind-os', name: 'MIND OS', description: 'مساحة المعرفة والمواد والبطاقات التعليمية وتنظيم الأفكار.', url: 'https://bgdjb.github.io/brain-/', icon: Brain },
  { id: 'elabbady-teacher', name: 'ELABBADY 2.0', description: 'إدارة الطلاب والمجموعات والحضور والاختبارات والتقارير.', url: 'https://bgdjb.github.io/ELABBADY-/', icon: BriefcaseBusiness }
];
type Role = 'admin' | 'teacher' | 'student' | 'parent';
export default function UnifiedAppSuite({ role = 'student' }: { role?: Role }) {
  const visible = apps.filter(app => app.id !== 'elabbady-teacher' || role === 'admin' || role === 'teacher');
  const [active, setActive] = useState<AppId>('memo');
  const [reloadKey, setReloadKey] = useState(0);
  const [syncStatus, setSyncStatus] = useState('جارٍ تجهيز الاتصال الآمن...');
  const frameRef = useRef<HTMLIFrameElement>(null);
  const current = visible.find(app => app.id === active) || visible[0];
  useEffect(() => {
    const onMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      const msg = event.data;
      if (!msg || msg.type !== 'ADEL_APP_SYNC' || typeof msg.requestId !== 'string') return;
      const appKey = String(msg.appKey || '') as AppId;
      if (!visible.some(app => app.id === appKey) || !['load','save'].includes(msg.action)) return;
      const reply = (ok: boolean, payload?: unknown, error?: string) => {
        (event.source as WindowProxy).postMessage({ type:'ADEL_APP_SYNC_RESULT', requestId:msg.requestId, ok, payload, error }, event.origin);
      };
      try {
        if (!supabase) throw new Error('الاتصال السحابي غير مهيأ في الأكاديمية.');
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) throw new Error('سجّل الدخول إلى الأكاديمية أولاً.');
        if (appKey === 'elabbady-teacher' && role !== 'admin' && role !== 'teacher') throw new Error('هذا التطبيق مخصص للمدرس والإدارة.');
        if (msg.action === 'load') {
          const { data, error } = await supabase.from('academy_app_workspaces').select('payload,updated_at').eq('user_id',authData.user.id).eq('app_key',appKey).maybeSingle();
          if (error) throw error;
          reply(true, data?.payload ?? null);
          setSyncStatus(data ? 'تم تحميل مساحة التطبيق من حساب الأكاديمية.' : 'مساحة سحابية جديدة — بيانات الجهاز لم تتغير.');
        } else {
          if (!msg.payload || typeof msg.payload !== 'object' || Array.isArray(msg.payload)) throw new Error('تنسيق بيانات التطبيق غير صالح.');
          const size = new TextEncoder().encode(JSON.stringify(msg.payload)).length;
          if (size > 5 * 1024 * 1024) throw new Error('حجم البيانات أكبر من الحد المسموح للمزامنة (5 MB).');
          const { error } = await supabase.from('academy_app_workspaces').upsert({ user_id:authData.user.id, app_key:appKey, payload:msg.payload, updated_at:new Date().toISOString() }, { onConflict:'user_id,app_key' });
          if (error) throw error;
          reply(true, { saved:true });
          setSyncStatus('تم حفظ بيانات التطبيق في حساب الأكاديمية.');
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'تعذرت المزامنة.';
        reply(false, undefined, message);
        setSyncStatus(message);
      }
    };
    window.addEventListener('message',onMessage);
    return () => window.removeEventListener('message',onMessage);
  }, [role, visible]);
  async function shareCurrent(){
    const url=current.url;
    const data={title:current.name,text:current.description,url};
    try{
      if(navigator.share){await navigator.share(data);setSyncStatus("تم فتح قائمة مشاركة التطبيق.");}
      else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);setSyncStatus("تم نسخ رابط التطبيق للمشاركة.");}
      else{window.prompt("انسخ رابط التطبيق للمشاركة:",url);}
    }catch(error){if(!(error instanceof Error&&error.name==="AbortError"))setSyncStatus("تعذرت المشاركة؛ يمكنك فتح التطبيق ونسخ رابطه.");}
  }
  if (!current) return null;
  const Icon = current.icon;
  return <section className="unified-suite" dir="rtl">
    <header className="unified-suite-hero">
      <div className="unified-suite-brand"><span className="unified-suite-mark"><GraduationCap size={24}/></span><div><span className="eyebrow">ADEL ABBADY · UNIFIED WORKSPACE</span><h1>مركز التطبيقات الموحّد</h1><p>تطبيقاتك في مساحة واحدة، مع قناة آمنة لحفظ بياناتها بحساب الأكاديمية.</p></div></div>
      <div className="unified-suite-count"><b>{visible.length}</b><span>تطبيقات متاحة</span></div>
    </header>
    <nav className="unified-suite-tabs" aria-label="التطبيقات">
      {visible.map(app => { const TabIcon = app.icon; return <button key={app.id} type="button" className={active === app.id ? 'active' : ''} onClick={() => { setActive(app.id); setReloadKey(v=>v+1); setSyncStatus('جارٍ فتح التطبيق...'); }}><TabIcon size={17}/><span>{app.name}</span></button>; })}
    </nav>
    <div className="unified-suite-info"><div className="unified-suite-app-icon"><Icon size={22}/></div><div className="unified-suite-app-copy"><b>{current.name}</b><span>{current.description}</span></div><button type="button" className="unified-suite-action" onClick={() => {setReloadKey(v => v + 1);setSyncStatus('جارٍ إعادة تحميل التطبيق...')}} title="مشاركة التطبيق" onClick={shareCurrent}><Share2 size={16}/></button><button type="button" className="unified-suite-action" onClick={() => {setReloadKey(v => v + 1);setSyncStatus("جارٍ إعادة تحميل التطبيق...")}} title="إعادة تحميل التطبيق"><RefreshCw size={16}/></button><a className="unified-suite-action" href={current.url} target="_blank" rel="noreferrer" title="فتح في نافذة مستقلة"><ExternalLink size={16}/></a></div>
    <div className="unified-suite-frame-wrap"><iframe ref={frameRef} key={current.id + '-' + reloadKey} className="unified-suite-frame" src={current.url} title={current.name} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="clipboard-read; clipboard-write; fullscreen" /></div>
    <p className="unified-suite-footnote"><Cloud size={14}/>{syncStatus} <span>قناة الحفظ السحابي أصبحت جاهزة للتطبيقات التي تستخدم واجهة المزامنة؛ يلزم ربط مخزن كل تطبيق بها قبل نقل بياناته تلقائيًا.</span></p>
  </section>;
}
