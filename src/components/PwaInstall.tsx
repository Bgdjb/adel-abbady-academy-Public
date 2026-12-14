import { useEffect, useState } from 'react';
import { Download, Smartphone, CheckCircle2, Share, X, MonitorDown } from 'lucide-react';

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

type BrowserPlatform = 'ios' | 'android' | 'desktop';

function getPlatform(): BrowserPlatform {
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

export default function PwaInstall() {
  const [promptEvent, setPromptEvent] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [platform, setPlatform] = useState<BrowserPlatform>('desktop');

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    setInstalled(standalone);
    setPlatform(getPlatform());
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPrompt);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      setHelp(false);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) {
      setHelp(value => !value);
      return;
    }
    setInstalling(true);
    try {
      await promptEvent.prompt();
      const result = await promptEvent.userChoice;
      if (result.outcome === 'accepted') {
        setPromptEvent(null);
        setHelp(false);
      }
    } catch {
      setHelp(true);
    } finally {
      setInstalling(false);
    }
  }

  if (installed) return <span className="pwa-installed" role="status"><CheckCircle2 size={14}/> التطبيق مثبت</span>;

  return <div className="pwa-install-wrap">
    <button className="pwa-install-button" type="button" onClick={install} disabled={installing} aria-expanded={help}>
      {promptEvent ? <Download size={15}/> : platform === 'desktop' ? <MonitorDown size={15}/> : <Smartphone size={15}/>}
      <span>{installing ? 'جارٍ التثبيت...' : 'أضف التطبيق'}</span>
    </button>
    {help && <div className="pwa-install-help" role="dialog" aria-label="طريقة إضافة الأكاديمية للتطبيقات">
      <button className="pwa-help-close" type="button" onClick={() => setHelp(false)} aria-label="إغلاق"><X size={15}/></button>
      <b>ثبّت الأكاديمية كتطبيق على جهازك</b>
      {platform === 'ios' ? <>
        <p>على iPhone أو iPad: افتح الأكاديمية في Safari، واضغط زر المشاركة <Share size={13}/> ثم اختر «إضافة إلى الشاشة الرئيسية».</p>
      </> : platform === 'android' ? <>
        <p>على Android: افتح قائمة Chrome (⋮)، ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>
      </> : <>
        <p>على الكمبيوتر: استخدم رمز التثبيت بجوار شريط عنوان المتصفح، أو قائمة المتصفح ثم «تثبيت الأكاديمية».</p>
      </>}
      <p className="pwa-install-note">مش محتاج Google Play ولا APK. التطبيق يفتح من أيقونة على الشاشة ويحدّث نفسه من الموقع.</p>
      <button type="button" onClick={() => setHelp(false)}>تمام</button>
    </div>}
  </div>;
}
