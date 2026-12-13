import React,{useState} from 'react';
import {QrCode,X,Download,Copy,Check,ExternalLink} from 'lucide-react';

export default function AcademyQR(){
 const [open,setOpen]=useState(false),[copied,setCopied]=useState(false);
 const url=typeof window!=='undefined'?window.location.origin+window.location.pathname:'https://bgdjb.github.io/adel-abbady-academy-Public/';
 const image='https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=16&color=101c35&bgcolor=ffffff&data='+encodeURIComponent(url);
 async function copy(){try{await navigator.clipboard.writeText(url);setCopied(true);window.setTimeout(()=>setCopied(false),1800)}catch{window.prompt('انسخ رابط الأكاديمية',url)}}
 return <><button className="academy-qr-fab" onClick={()=>setOpen(true)} title="QR Code للأكاديمية"><QrCode size={19}/><span>QR المنصة</span></button>
 {open&&<div className="academy-qr-backdrop" role="presentation" onClick={()=>setOpen(false)}><section className="academy-qr-modal" role="dialog" aria-modal="true" aria-label="رمز QR للأكاديمية" dir="rtl" onClick={e=>e.stopPropagation()}>
 <button className="academy-qr-close" onClick={()=>setOpen(false)} aria-label="إغلاق"><X size={19}/></button>
 <span className="academy-qr-kicker">ENGLISH MAN · ADEL ACADEMY</span><h2>امسح الرمز وادخل الأكاديمية</h2><p>شارك رمز الوصول مع طلابك وأولياء الأمور لفتح المنصة مباشرة.</p>
 <div className="academy-qr-image"><img src={image} alt="رمز QR لفتح منصة ADEL ABBADY ENGLISH ACADEMY" loading="eager"/></div>
 <strong>رابط الأكاديمية</strong><code>{url}</code>
 <div className="academy-qr-actions"><a href={image} target="_blank" rel="noreferrer"><Download size={16}/> فتح / حفظ QR</a><button onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?'تم النسخ':'نسخ الرابط'}</button><a href={url} target="_blank" rel="noreferrer"><ExternalLink size={16}/> فتح المنصة</a></div>
 <small>يلزم اتصال بالإنترنت لفتح الموقع بعد مسح الرمز.</small>
 </section></div>}</>
}
