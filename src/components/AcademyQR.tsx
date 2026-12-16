import React,{useState} from 'react';
import {QrCode,X,Download,Copy,Check,ExternalLink} from 'lucide-react';
const academyUrl='https://bgdjb.github.io/adel-abbady-academy-Public/';
const qrPngUrl='https://api.qrserver.com/v1/create-qr-code/?size=588x588&margin=12&format=png&data='+encodeURIComponent(academyUrl);
const qrSvgUrl='https://api.qrserver.com/v1/create-qr-code/?size=588x588&margin=12&format=svg&data='+encodeURIComponent(academyUrl);
export default function AcademyQR(){
 const [open,setOpen]=useState(false),[copied,setCopied]=useState(false);
 async function copy(){try{await navigator.clipboard.writeText(academyUrl);setCopied(true);window.setTimeout(()=>setCopied(false),1800)}catch{window.prompt('انسخ رابط الأكاديمية',academyUrl)}}
 return <><button className="academy-qr-fab" onClick={()=>setOpen(true)} title="QR العبادي أكاديمي"><QrCode size={19}/><span>QR الأكاديمية</span></button>
 {open&&<div className="academy-qr-backdrop" role="presentation" onClick={()=>setOpen(false)}><section className="academy-qr-modal" role="dialog" aria-modal="true" aria-label="رمز QR للعبادي أكاديمي" dir="rtl" onClick={e=>e.stopPropagation()}>
 <button className="academy-qr-close" onClick={()=>setOpen(false)} aria-label="إغلاق"><X size={19}/></button><span className="academy-qr-kicker">ADEL ABBADY ACADEMY</span><h2>امسح الرمز لفتح العبادي أكاديمي</h2><p>يتم توليد الرمز من رابط الأكاديمية الحالي لتجنب الرمز القديم أو غير المطابق.</p>
 <div className="academy-qr-image"><img src={qrPngUrl} alt="رمز QR لفتح العبادي أكاديمي" /></div><strong>رابط الأكاديمية</strong><code>{academyUrl}</code>
 <div className="academy-qr-actions"><a href={qrSvgUrl} target="_blank" rel="noreferrer"><Download size={16}/> حفظ QR</a><button onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?'تم النسخ':'نسخ الرابط'}</button><a href={academyUrl} target="_blank" rel="noreferrer"><ExternalLink size={16}/> فتح المنصة</a></div><small>افتح رابط حفظ QR لتنزيل الرمز بصيغة SVG، وامسحه بكاميرا الهاتف للتأكد من الرابط قبل طباعته.</small>
 </section></div>}</>
}
