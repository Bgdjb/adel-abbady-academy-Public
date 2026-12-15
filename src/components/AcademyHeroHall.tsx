import {useState} from 'react';

type Hero={id:string;name:string;title:string;line:string;target:string;label:string;colors:[string,string,string];symbol:string};
const heroes:Hero[]=[
{id:'nibras',name:'نبراس',title:'مرشد المعرفة',line:'ابدأ من هدفك واختر درسًا يناسب خطوتك التالية.',target:'courses',label:'الكورسات',colors:['#d5a642','#161616','#e7c6a4'],symbol:'ن'},
{id:'wameed',name:'وميض',title:'بطل التركيز',line:'قسّم مهمتك إلى خطوات صغيرة وابدأ الآن.',target:'study-plan',label:'خطة المذاكرة',colors:['#e0ad36','#33220e','#f0d0b0'],symbol:'✦'},
{id:'dir3',name:'درع',title:'حارس الاستمرارية',line:'راجع ما تعلمته وثبّت معلوماتك بالتدريب.',target:'practice',label:'التدريب',colors:['#b88a35','#1c2931','#e8c9a9'],symbol:'د'},
{id:'fateen',name:'فطين',title:'محقق الأخطاء',line:'كل خطأ فرصة لفهم القاعدة بشكل أعمق.',target:'mistakes',label:'مراجعة الأخطاء',colors:['#a58a50','#252525','#d8b99a'],symbol:'؟'},
{id:'medad',name:'مِداد',title:'صديق الكلمات',line:'أضف كلمة جديدة إلى قاموسك اليوم.',target:'funny',label:'معمل الكلمات',colors:['#d4a83e','#173c42','#e8c6a8'],symbol:'م'},
{id:'rahal',name:'رَحّال',title:'مستكشف اللغة',line:'اكتشف درسًا جديدًا وتعلّم شيئًا مختلفًا.',target:'learning-engine',label:'مختبر التعلّم',colors:['#c78d38','#3b3024','#e6c6a7'],symbol:'ر'},
{id:'lughawi',name:'لُغوي',title:'خبير التعبير',line:'تدرّب على التعبير عن أفكارك بالإنجليزية.',target:'practice',label:'تدريب اللغة',colors:['#d1a94e','#283a4a','#edc9a9'],symbol:'ل'},
{id:'busola',name:'بوصلة',title:'دليل الطريق',line:'اختر القسم الذي يساعدك على التقدم.',target:'guide',label:'دليل المنصة',colors:['#c59a43','#203a38','#e7c4a2'],symbol:'⌖'},
{id:'injaz',name:'إنجاز',title:'قائد التحديات',line:'أنهِ تحديًا قصيرًا واحتفل بتقدمك.',target:'achievements',label:'إنجازاتي',colors:['#d7aa3e','#3c2730','#edc7a5'],symbol:'★'},
{id:'sahab',name:'سَحاب',title:'رفيق الهدوء',line:'خذ نفسًا هادئًا ثم عد إلى مهمتك.',target:'daily-life',label:'روتين اليوم',colors:['#8a9caa','#26394c','#e8c9ad'],symbol:'☁'},
{id:'qabas',name:'قَبَس',title:'شعلة الفضول',line:'اسأل سؤالًا جديدًا وابحث عن إجابته.',target:'learning-engine',label:'التعلّم الذكي',colors:['#e6a13a','#5b3020','#edc9a7'],symbol:'✧'},
{id:'satr',name:'سَطر',title:'منظم الملاحظات',line:'دوّن أهم فكرة خرجت بها من الدرس.',target:'workspace',label:'مساحة العمل',colors:['#b28b4a','#2e3b38','#e7c6a7'],symbol:'س'},
{id:'qalam',name:'قَلَم',title:'صانع الملخصات',line:'حوّل الدرس إلى ملخص واضح وسهل المراجعة.',target:'library',label:'المكتبة',colors:['#c49a52','#31313b','#e8c6a6'],symbol:'✎'},
{id:'safha',name:'صَفحة',title:'راوية القصص',line:'تعلّم كلمة جديدة من خلال قصة قصيرة.',target:'comic-stories',label:'قصص التعلّم',colors:['#d1a04c','#45304a','#edc6aa'],symbol:'❖'},
{id:'mizan',name:'ميزان',title:'مراجع الدقة',line:'راجع إجاباتك وافهم سبب الاختيار الصحيح.',target:'practice',label:'الاختبارات',colors:['#b79a59','#2b3b46','#e6c6a8'],symbol:'⚖'},
{id:'naghma',name:'نَغمة',title:'صديقة النطق',line:'استمع جيدًا وجرّب نطق الكلمات بثقة.',target:'pronunciation',label:'النطق',colors:['#d5ae52','#3b314b','#ecc7a8'],symbol:'♪'},
{id:'fajr',name:'فَجر',title:'بداية جديدة',line:'ابدأ اليوم بخطوة واحدة قابلة للتحقيق.',target:'daily-life',label:'مهامي اليومية',colors:['#e0b54e','#38445b','#efc9a8'],symbol:'☼'},
{id:'sind',name:'سِند',title:'رفيق الفريق',line:'تعاون مع زملائك وتبادلوا المعرفة.',target:'community',label:'المجتمع',colors:['#b58d42','#244c49','#e9c7a8'],symbol:'س'},
{id:'jawhar',name:'جَوهَر',title:'باحث المعاني',line:'اكتشف الفروق بين الكلمات المتشابهة.',target:'funny',label:'القاموس',colors:['#c49c48','#292c43','#e9c7a9'],symbol:'◇'},
{id:'saree',name:'سَريع',title:'متحدي الوقت',line:'جرّب تدريبًا قصيرًا بتركيز كامل.',target:'practice',label:'تحدي السرعة',colors:['#d9a333','#4a2926','#edc7a7'],symbol:'⚡'},
{id:'bayan',name:'بَيان',title:'صديقة الكتابة',line:'اكتب جملة جديدة وراجع تركيبها.',target:'writing',label:'الكتابة',colors:['#c9a35a','#2d3548','#e9c9a8'],symbol:'ب'},
{id:'sadeeq',name:'صَديق',title:'مشجع التقدم',line:'كل محاولة تضيف خبرة جديدة.',target:'achievements',label:'إنجازاتك',colors:['#d5a342','#294536','#e9c9a9'],symbol:'♥'},
{id:'hikma',name:'حِكمة',title:'مرشدة الفهم',line:'اربط القاعدة بمثال من حياتك اليومية.',target:'courses',label:'الدروس',colors:['#aa8c52','#33313e','#e6c5a8'],symbol:'ح'},
{id:'buraq',name:'بُراق',title:'مستكشف الأفكار',line:'انتقل من الفكرة إلى التطبيق بخطوة واضحة.',target:'learning-engine',label:'أدوات التعلّم',colors:['#d1a047','#2d3f50','#e9c6a6'],symbol:'✦'},
{id:'sundus',name:'سُندس',title:'منسقة الرحلة',line:'رتّب أولوياتك وحدد ما ستتعلمه اليوم.',target:'study-plan',label:'الخطة',colors:['#b5a06c','#31514b','#edc9aa'],symbol:'س'},
{id:'nawras',name:'نَورس',title:'مستكشف المكتبة',line:'اعثر على مورد يساعدك في مذاكرتك.',target:'library',label:'المكتبة',colors:['#b1a1a0','#2b4659','#e9c8a8'],symbol:'⌁'},
{id:'tamr',name:'تَمر',title:'بطل المراجعة',line:'راجع خمس كلمات قبل الانتقال إلى درس جديد.',target:'funny',label:'مراجعة الكلمات',colors:['#c18b50','#3b2e27','#e9c8a8'],symbol:'ت'},
{id:'sahm',name:'سَهم',title:'موجه الهدف',line:'حدد هدفًا صغيرًا وابدأ بتنفيذه.',target:'study-plan',label:'تحديد الهدف',colors:['#c5a24e','#344354','#eac7a8'],symbol:'➜'},
{id:'ruba',name:'رُبى',title:'صديقة الإبداع',line:'استخدم طريقة مختلفة لفهم الفكرة.',target:'workspace',label:'مساحة الإبداع',colors:['#b68a9c','#3b3150','#eac7a8'],symbol:'✿'},
{id:'najem',name:'نَجم',title:'مرشد الإنجاز',line:'تابع تقدمك واحتفل بما أتممته.',target:'achievements',label:'الشارات',colors:['#d8ad43','#30354a','#ecc9a8'],symbol:'★'},
{id:'wadi',name:'وادي',title:'مرافق الهدوء',line:'رتّب مكانك وابدأ جلسة مذاكرة قصيرة.',target:'daily-life',label:'روتين الدراسة',colors:['#9a9c78','#34433c','#e8c8a9'],symbol:'و'},
{id:'safwa',name:'صَفوة',title:'مدربة القواعد',line:'اختبر فهمك لقاعدة واحدة في كل مرة.',target:'practice',label:'مختبر القواعد',colors:['#c4a05d','#343044','#edc8a9'],symbol:'ق'},
{id:'mahar',name:'مَهر',title:'رفيق الطموح',line:'تقدمك يتكوّن من خطوات صغيرة متتالية.',target:'study-plan',label:'خطة التقدم',colors:['#b18c48','#344b5a','#e9c7a7'],symbol:'م'},
{id:'dalia',name:'داليا',title:'صديقة القراءة',line:'اقرأ فقرة قصيرة واستخرج منها فكرة رئيسية.',target:'reading',label:'القراءة',colors:['#b88b6a','#3c354b','#eac9ab'],symbol:'د'},
{id:'siraaj',name:'سِراج',title:'حارس المعرفة',line:'ارجع إلى ملاحظاتك قبل الاختبار.',target:'library',label:'ملاحظاتي',colors:['#d7aa43','#293c46','#ecc9a8'],symbol:'س'},
{id:'miftah',name:'مِفتاح',title:'فاتح الأبواب',line:'جرّب أداة جديدة من أدوات الأكاديمية.',target:'ecosystem',label:'منظومة الأكاديمية',colors:['#c69d47','#283d3c','#eac8a9'],symbol:'⌑'}
];
function Portrait({hero}:{hero:Hero}){const [main,dark,skin]=hero.colors;return <svg className="academy-hero-art" viewBox="0 0 150 170" role="img" aria-label={'شخصية '+hero.name}><defs><linearGradient id={'cape-'+hero.id} x1="0" y1="0" x2="1" y2="1"><stop stopColor={main}/><stop offset="1" stopColor={dark}/></linearGradient><linearGradient id={'shine-'+hero.id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".35"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient></defs><ellipse cx="75" cy="160" rx="43" ry="6" fill="#07152b" opacity=".16"/><path d="M39 82 Q17 101 25 151 L48 160 75 139 102 160 125 151 Q133 101 111 82 L97 74 53 74Z" fill={'url(#cape-'+hero.id+')'} stroke={dark} strokeWidth="3"/><path d="M48 91 L75 122 102 91 112 151 75 141 38 151Z" fill={dark} opacity=".7"/><path d="M52 76 Q75 65 98 76 L109 112 Q75 139 41 112Z" fill={main} stroke={dark} strokeWidth="3"/><path d="M55 82 L75 112 95 82" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4"/><path d="M48 24 Q75 0 102 24 L100 67 Q95 86 75 88 Q55 86 50 67Z" fill={skin} stroke={dark} strokeWidth="3"/><path d="M46 34 Q75 1 104 34 L99 49 Q75 37 51 49Z" fill={main} stroke={dark} strokeWidth="3"/><path d="M50 50 Q75 42 100 50 L97 61 Q75 55 53 61Z" fill={dark}/><path d="M57 56 L69 57 M81 57 L93 56" stroke="#fff" strokeWidth="5" strokeLinecap="round"/><path d="M65 72 Q75 77 85 72" fill="none" stroke={dark} strokeWidth="2.5" strokeLinecap="round"/><path d="M62 119 L75 132 88 119 84 143 75 148 66 143Z" fill={dark} stroke="#fff" strokeOpacity=".45" strokeWidth="1.5"/><text x="75" y="138" fontSize="14" textAnchor="middle" fill="#fff" fontWeight="900">{hero.symbol}</text><path d="M34 100 Q19 114 31 130 M116 100 Q131 114 119 130" fill="none" stroke={main} strokeWidth="9" strokeLinecap="round"/><path d="M39 85 Q75 69 111 85" fill="none" stroke={'url(#shine-'+hero.id+')'} strokeWidth="7"/></svg>}
export default function AcademyHeroHall({onNavigate}:{onNavigate:(tab:string)=>void}){
 const now=new Date();
 const localDay=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const dayKey='adel-hero-missions-'+localDay;
 const [active,setActive]=useState('nibras');
 const [completed,setCompleted]=useState(()=>{try{return Number(localStorage.getItem(dayKey)||0)}catch{return 0}});
 const hero=heroes.find(x=>x.id===active)||heroes[0];
 function chooseRandom(){const choices=heroes.filter(x=>x.id!==active);setActive(choices[Math.floor(Math.random()*choices.length)].id)}
 function markMission(){setCompleted(current=>{const next=current+1;try{localStorage.setItem(dayKey,String(next))}catch{}return next})}
 return <section className="academy-hero-hall" aria-label="شخصيات أكاديمية العبادي">
  <div className="academy-hero-hall-head">
   <div><span className="eyebrow">EL ABBADY CHARACTER WORLD</span><h2>أصدقاء الأكاديمية معاك في كل خطوة!</h2><p>35 شخصية أصلية تساعدك في الدروس والتدريب والمراجعة والإنجازات.</p></div>
   <div className="academy-hero-head-actions"><span className="academy-hero-count">35 شخصية</span><button type="button" className="academy-hero-random" onClick={chooseRandom}>اختار بطلًا عشوائيًا ✨</button></div>
  </div>
  <div className="academy-hero-feature">
   <div className="academy-hero-feature-art"><Portrait hero={hero}/><span className="academy-hero-glow"/></div>
   <div className="academy-hero-feature-copy"><small>{hero.title}</small><h3>{hero.name}</h3><p>{hero.line}</p>
    <div className="academy-hero-feature-actions"><button type="button" onClick={()=>onNavigate(hero.target)}>ابدأ: {hero.label} ←</button><button type="button" className="academy-hero-complete" onClick={markMission}>سجّل إنجاز المهمة ✓</button></div>
    <small className="academy-hero-progress" aria-live="polite">سجّلت {completed} مهمة اليوم</small>
   </div>
  </div>
  <div className="academy-hero-roster">{heroes.map(h=><button type="button" key={h.id} className={'academy-hero-pick'+(active===h.id?' active':'')} onClick={()=>setActive(h.id)} aria-pressed={active===h.id}><Portrait hero={h}/><b>{h.name}</b><small>{h.title}</small></button>)}</div>
  <p className="academy-hero-note">اختار أي شخصية لتشوف رسالتها ومهمتها التعليمية. كل شخصية بتقودك إلى القسم المرتبط بها.</p>
 </section>
}
