import {useMemo,useState} from 'react';
import {Brain,CheckCircle2,RotateCcw,Target,Volume2,Zap} from 'lucide-react';

const rounds=[
 {skill:'Grammar VAR',prompt:'Choose the correct sentence:',options:['She go to school every day.','She goes to school every day.','She going to school every day.'],answer:1,why:'مع She / He / It في المضارع البسيط بنضيف s للفعل: goes.'},
 {skill:'Vocabulary Match',prompt:'What does “reliable” mean?',options:['يمكن الاعتماد عليه','غاضب جدًا','مؤقت'],answer:0,why:'Reliable = يمكن الاعتماد عليه. Example: He is a reliable friend.'},
 {skill:'Reading Radar',prompt:'“Although it was raining, we continued the match.” What does although show?',options:['سبب','تضاد أو مفاجأة','نتيجة'],answer:1,why:'Although بتقدم فكرة عكس المتوقع: رغم المطر، استمروا في اللعب.'},
 {skill:'Grammar VAR',prompt:'Complete: If I ___ more time, I would learn another language.',options:['have','had','will have'],answer:1,why:'ده Second Conditional: If + past simple, would + infinitive.'}
];

export default function PracticeLab(){
 const [index,setIndex]=useState(0),[choice,setChoice]=useState<number|null>(null),[score,setScore]=useState(0),[done,setDone]=useState(false);
 const q=rounds[index];
 const percent=useMemo(()=>Math.round((index+(choice!==null?1:0))/rounds.length*100),[index,choice]);
 function next(){if(choice===null)return;if(choice===q.answer)setScore(s=>s+1);if(index===rounds.length-1){setDone(true);return;}setIndex(i=>i+1);setChoice(null);}
 function restart(){setIndex(0);setChoice(null);setScore(0);setDone(false);}
 return <section className="practice-lab">
  <div className="practice-hero"><div><span className="eyebrow">THE ACADEMY PLAYBOOK</span><h2>English Match Lab</h2><p>اتعلّم، جرّب، راجع الإجابة — كل سؤال جولة جديدة.</p></div><div className="practice-mark"><Brain size={38}/><span>PLAY SMART</span></div></div>
  <div className="practice-stats"><div><Target/><b>{rounds.length}</b><small>جولات قصيرة</small></div><div><Zap/><b>{score}</b><small>نقاطك الحالية</small></div><div><CheckCircle2/><b>{Math.round(score/rounds.length*100)}%</b><small>دقة الإجابات</small></div></div>
  {done?<div className="practice-question result"><span className="eyebrow">FULL TIME</span><h3>انتهت الجولة!</h3><strong>{score} / {rounds.length}</strong><p>{score===rounds.length?'أداء ممتاز — كل الإجابات صحيحة.': 'راجع التفسيرات وجرّب مرة تانية. التقدم بييجي بالممارسة.'}</p><button className="primary" onClick={restart}><RotateCcw size={17}/> إعادة الجولة</button></div>:<div className="practice-question">
   <div className="practice-progress"><span>ROUND {index+1} / {rounds.length}</span><span>{percent}%</span></div><div className="progress-track"><i style={{width:percent+'%'}}/></div>
   <span className="practice-skill">{q.skill}</span><h3>{q.prompt}</h3>
   <div className="practice-options">{q.options.map((option,i)=><button key={option} className={'practice-option '+(choice===i?'selected':'')+(choice!==null&&i===q.answer?' correct':'')+(choice===i&&choice!==q.answer?' incorrect':'')} disabled={choice!==null} onClick={()=>setChoice(i)}><span>{String.fromCharCode(65+i)}</span>{option}{choice!==null&&i===q.answer&&<CheckCircle2 size={18}/>}</button>)}</div>
   {choice!==null&&<div className={'practice-feedback '+(choice===q.answer?'good':'retry')}><b>{choice===q.answer?'إجابة صحيحة!':'خلينا نراجعها.'}</b><p>{q.why}</p></div>}
   <button className="primary" disabled={choice===null} onClick={next}>{index===rounds.length-1?'إنهاء الجولة':'السؤال التالي'} <Zap size={16}/></button>
  </div>}
  <div className="practice-tip"><Volume2 size={18}/><p><b>طريقة الـ Replay:</b> اقرأ الجملة، حدّد الكلمة المهمة، اختار القاعدة، وبعدها راجع سبب الإجابة. مش حفظ وبس — افهم اللقطة.</p></div>
 </section>;
}
