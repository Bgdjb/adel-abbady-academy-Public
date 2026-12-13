import { useMemo, useState } from 'react';
import { BrainCircuit, Sparkles, Search, Filter } from 'lucide-react';
import { academyIdeas, academyIdeaCategories } from '../data/academy400Ideas';

export default function AcademyUpgradeMap() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('الكل');
  const [priority, setPriority] = useState('الكل');
  const filtered = useMemo(() => academyIdeas.filter((idea) => {
    const matchesText = !query.trim() || (idea.title + ' ' + idea.category).toLowerCase().includes(query.trim().toLowerCase());
    const matchesCategory = category === 'الكل' || idea.category === category;
    const matchesPriority = priority === 'الكل' || idea.priority === priority;
    return matchesText && matchesCategory && matchesPriority;
  }), [query, category, priority]);
  const grouped = academyIdeaCategories.map((name) => ({
    name,
    items: filtered.filter((idea) => idea.category === name),
  })).filter((group) => group.items.length > 0);
  const high = academyIdeas.filter((idea) => idea.priority === 'عالية').length;
  return <section className="upgrade-map">
    <div className="upgrade-map-hero">
      <div className="upgrade-map-orb"><BrainCircuit size={42}/><span/></div>
      <div>
        <span className="eyebrow">THE 400-FEATURE ACADEMY BLUEPRINT</span>
        <h2>خريطة تطوير الأكاديمية · 400 فكرة</h2>
        <p>كتالوج تنفيذي من 20 محورًا، مع بحث وفلاتر للأولوية. الحالة لا تتحول إلى «منفذ» إلا بعد برمجة الميزة واختبارها فعليًا.</p>
        <div className="upgrade-map-stats">
          <span><b>{academyIdeas.length}</b> فكرة</span>
          <span><b>{academyIdeaCategories.length}</b> محورًا</span>
          <span><b>{high}</b> أولوية عالية</span>
          <span><b>{filtered.length}</b> نتيجة ظاهرة</span>
        </div>
      </div>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:10,margin:'18px 0'}}>
      <label style={{display:'grid',gap:6,fontWeight:700}}>ابحث في الأفكار
        <div style={{display:'flex',alignItems:'center',gap:8,border:'1px solid var(--border,#d9e1e8)',borderRadius:12,padding:'9px 12px'}}>
          <Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="مثال: الاختبارات، ولي الأمر..." style={{width:'100%',border:0,outline:0,background:'transparent',color:'inherit'}}/>
        </div>
      </label>
      <label style={{display:'grid',gap:6,fontWeight:700}}>المحور
        <select value={category} onChange={e=>setCategory(e.target.value)} style={{padding:11,borderRadius:12,border:'1px solid var(--border,#d9e1e8)',background:'var(--card,#fff)',color:'inherit'}}>
          <option value="الكل">كل المحاور</option>{academyIdeaCategories.map(x=><option key={x} value={x}>{x}</option>)}
        </select>
      </label>
      <label style={{display:'grid',gap:6,fontWeight:700}}>الأولوية
        <select value={priority} onChange={e=>setPriority(e.target.value)} style={{padding:11,borderRadius:12,border:'1px solid var(--border,#d9e1e8)',background:'var(--card,#fff)',color:'inherit'}}>
          <option value="الكل">كل الأولويات</option><option value="عالية">عالية</option><option value="متوسطة">متوسطة</option><option value="عادية">عادية</option>
        </select>
      </label>
    </div>
    <div className="upgrade-status-legend">
      <span className="fresh">مقترحة — لم تُنفّذ بعد</span>
      <span className="existing">أدوات منفذة سابقًا في المعمل</span>
    </div>
    <div className="upgrade-groups">
      {grouped.map((group,index)=><article className="upgrade-group" key={group.name}>
        <header><span className="upgrade-group-icon"><Filter size={19}/></span><div><small>TRACK {String(academyIdeaCategories.indexOf(group.name)+1).padStart(2,'0')}</small><h3>{group.name}</h3></div><b className="upgrade-group-count">{group.items.length}</b></header>
        <ol>{group.items.map(idea=><li key={idea.id}>
          <span>{String(idea.id).padStart(3,'0')}</span>
          <div className="upgrade-item-copy">{idea.title}
            <small className="upgrade-state fresh">{idea.status}</small>
            <small style={{display:'block',opacity:.72,marginTop:3}}>الأولوية: {idea.priority} · التعقيد التقديري: {idea.complexity}</small>
          </div>
        </li>)}</ol>
      </article>)}
    </div>
    {!filtered.length&&<p style={{padding:20,textAlign:'center'}}>لا توجد أفكار مطابقة للبحث الحالي.</p>}
    <div className="upgrade-map-note"><Sparkles size={18}/><p><b>حالة التنفيذ بوضوح:</b> هذه الـ400 فكرة أُضيفت ككتالوج وخطة عمل، وليست 400 ميزة مفعّلة. الأدوات الموجودة مسبقًا في «معمل التعلّم والتدريس» هي بطاقات المفردات بالتكرار المتباعد، دفتر الأخطاء، مراجعة الكتابة، مخطط الدرس، منشئ أوراق العمل، ومخطط الامتحان. أما بقية الأفكار فتحتاج تنفيذًا واختبارات واعتماديات؛ خصوصًا المدفوعات والرسائل الخارجية والحصص المباشرة والتكاملات.</p></div>
  </section>;
}
