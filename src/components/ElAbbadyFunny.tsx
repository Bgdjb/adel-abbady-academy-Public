import React from 'react';
export default function ElAbbadyFunny(){
  return <section className="funny-embed">
    <div className="section-head"><div><span className="eyebrow">PLAYFUL ENGLISH PRACTICE</span><h3>El ABBADY FUNNY</h3><p>مساحة ممتعة لحفظ الكلمات والتدريب على النطق والاختبارات.</p></div></div>
    <iframe title="El ABBADY FUNNY" src="./funny/index.html" loading="lazy" style={{width:'100%',minHeight:'1120px',border:'1px solid var(--line,#dce7ec)',borderRadius:18,background:'#f4f8fa'}} />
  </section>;
}