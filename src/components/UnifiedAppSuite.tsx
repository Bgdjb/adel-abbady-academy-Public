import { useState } from 'react';
import { ArrowUpRight, BookOpen, Brain, BriefcaseBusiness, ExternalLink, GraduationCap, RefreshCw } from 'lucide-react';

type AppId = 'memo' | 'book' | 'mind' | 'teacher';
const apps: { id: AppId; name: string; subtitle: string; url: string; description: string; icon: typeof BookOpen }[] = [
  { id: 'memo', name: 'MEMO', subtitle: 'English learning library', url: 'https://bgdjb.github.io/Memo/', description: 'قاموس ومكتبة القواعد والتدريبات والمفردات والمراجعة.', icon: BookOpen },
  { id: 'book', name: 'BOOK GENIUS', subtitle: 'Books & creative studio', url: 'https://bgdjb.github.io/BOOK-/', description: 'استوديو الكتب والمذكرات ومحرر الصفحات ومكتبة المراجع والتصميم.', icon: GraduationCap },
  { id: 'mind', name: 'MIND OS', subtitle: 'Knowledge workspace', url: 'https://bgdjb.github.io/brain-/', description: 'مساحة المعرفة والمواد والبطاقات التعليمية وتنظيم الأفكار.', icon: Brain },
  { id: 'teacher', name: 'ELABBADY 2.0', subtitle: 'Teacher management', url: 'https://bgdjb.github.io/ELABBADY-/', description: 'أدوات إدارة الطلاب والمجموعات والحضور والمهام الخاصة بالمدرس.', icon: BriefcaseBusiness }
];

export default function UnifiedAppSuite({ role = 'student' }: { role?: 'admin' | 'teacher' | 'student' | 'parent' }) {
  const visible = apps.filter(app => app.id !== 'teacher' || role === 'admin' || role === 'teacher');
  const [active, setActive] = useState<AppId>('memo');
  const [reloadKey, setReloadKey] = useState(0);
  const current = visible.find(app => app.id === active) || visible[0];
  if (!current) return null;
  const Icon = current.icon;
  return <section className="unified-suite" dir="rtl">
    <header className="unified-suite-hero">
      <div className="unified-suite-brand"><span className="unified-suite-mark"><GraduationCap size={24}/></span><div><span className="eyebrow">ADEL ABBADY · UNIFIED WORKSPACE</span><h1>مركز التطبيقات الموحّد</h1><p>افتح أدواتك التعليمية والإدارية من داخل الأكاديمية وفي مساحة واحدة.</p></div></div>
      <div className="unified-suite-count"><b>{visible.length}</b><span>تطبيقات متاحة</span></div>
    </header>
    <nav className="unified-suite-tabs" aria-label="التطبيقات">
      {visible.map(app => { const TabIcon = app.icon; return <button key={app.id} type="button" className={active === app.id ? 'active' : ''} onClick={() => { setActive(app.id); setReloadKey(0); }}><TabIcon size={17}/><span>{app.name}</span></button>; })}
    </nav>
    <div className="unified-suite-info"><div className="unified-suite-app-icon"><Icon size={22}/></div><div className="unified-suite-app-copy"><b>{current.name}</b><span>{current.description}</span></div><button type="button" className="unified-suite-action" onClick={() => setReloadKey(v => v + 1)} title="إعادة تحميل التطبيق"><RefreshCw size={16}/></button><a className="unified-suite-action" href={current.url} target="_blank" rel="noreferrer" title="فتح في نافذة مستقلة"><ExternalLink size={16}/></a></div>
    <div className="unified-suite-frame-wrap"><iframe key={current.id + '-' + reloadKey} className="unified-suite-frame" src={current.url} title={current.name} loading="lazy" referrerPolicy="no-referrer" allow="clipboard-read; clipboard-write; fullscreen" /></div>
    <p className="unified-suite-footnote"><ArrowUpRight size={14}/> التطبيقات تظهر داخل الأكاديمية في واجهة موحّدة. تنبيه مهم: كل تطبيق ما زال يحتفظ ببياناته وتسجيله المحلي بصورة مستقلة؛ لم يتم بعد توحيد قواعد البيانات أو تسجيل الدخول بينها.</p>
  </section>;
}
