import React,{useState} from 'react';
import {QrCode,X,Download,Copy,Check,ExternalLink} from 'lucide-react';
const academyUrl='https://bgdjb.github.io/adel-abbady-academy-Public/';
const academyQrImage='https://api.qrserver.com/v1/create-qr-code/?size=588x588&ecc=H&margin=4&color=16-39-68&bgcolor=255-255-255&data=https%3A%2F%2Fbgdjb.github.io%2Fadel-abbady-academy-Public%2F';
export default function AcademyQR(){
 const [open,setOpen]=useState(false),[copied,setCopied]=useState(false);
 async function copy(){try{await navigator.clipboard.writeText(academyUrl);setCopied(true);window.setTimeout(()=>setCopied(false),1800)}catch{window.prompt('انسخ رابط الأكاديمية',academyUrl)}}
 return <><button className="academy-qr-fab" onClick={()=>setOpen(true)} title="QR العبادي أكاديمي"><QrCode size={19}/><span>QR الأكاديمية</span></button>
 {open&&<div className="academy-qr-backdrop" role="presentation" onClick={()=>setOpen(false)}><section className="academy-qr-modal" role="dialog" aria-modal="true" aria-label="رمز QR للعبادي أكاديمي" dir="rtl" onClick={e=>e.stopPropagation()}>
 <button className="academy-qr-close" onClick={()=>setOpen(false)} aria-label="إغلاق"><X size={19}/></button><span className="academy-qr-kicker">ADEL ABBADY ACADEMY</span><h2>امسح الرمز لفتح العبادي أكاديمي</h2><p>رمز QR مباشر للرابط الرسمي. اترك الرمز كاملًا ظاهرًا عند المسح.</p>
 <div className="academy-qr-image"><img src={academyQrImage} alt="رمز QR لفتح العبادي أكاديمي" /></div><strong>رابط الأكاديمية</strong><code>{academyUrl}</code>
 <div className="academy-qr-actions"><a href={academyQrImage} download="Al-Abbady-Academy-QR.png"><Download size={16}/> حفظ QR</a><button onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?'تم النسخ':'نسخ الرابط'}</button><a href={academyUrl} target="_blank" rel="noreferrer"><ExternalLink size={16}/> فتح المنصة</a></div><small>الرمز يفتح الموقع الرسمي. يلزم اتصال بالإنترنت عند أول زيارة.</small>
 </section></div>}</>
}
