import { useEffect } from 'react';
import { Trophy } from 'lucide-react';
const HERO='https://v3b.fal.media/files/b/0ab63368/3Hv_YD5R1_j1JGxQTE7dx_english-man-mister.webp';
export default function AcademySplashScreen(){
 useEffect(()=>{const timer=window.setTimeout(()=>{try{sessionStorage.setItem('adel-splash-seen','1')}catch{}},850);return()=>window.clearTimeout(timer)},[]);
 return <main className="academy-splash academy-splash-comic" dir="rtl" aria-label="ADEL ABBADY ACADEMY"><div className="splash-brand"><span className="splash-brand-mark"><Trophy size={21}/></span><div><b>ADEL ABBADY</b><small>ACADEMY</small></div></div><section className="splash-center"><div className="splash-comic-art"><img src={HERO} alt="English Man — بطل الأكاديمية"/></div><span className="splash-eyebrow">YOUR ENGLISH ADVENTURE</span><h1>رحلتك في الإنجليزي تبدأ هنا</h1><p>اتعلّم خطوة بخطوة… وخلي كل درس مغامرة.</p><div className="splash-loading"><span/><span/><span/></div></section></main>;
}