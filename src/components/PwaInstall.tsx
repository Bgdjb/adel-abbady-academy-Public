import { useEffect, useState } from 'react';
import { Download, Smartphone, CheckCircle2 } from 'lucide-react';

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }> };

export default function PwaInstall() {
  const [promptEvent, setPromptEvent] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    setInstalled(standalone);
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

  if (installed) return <span className="pwa-installed"><CheckCircle2 size={14}/> التطبيق مثبت</span>;

  async function install() {
    if (!promptEvent) {
      setHelp(value => !value);
      return;
    }
    await promptEvent.prompt();
    const result = await promptEvent.userChoice;
    if (result.outcome === 'accepted') setPromptEvent(null);
  }

  return <div className="pwa-install-wrap">
    <button className="pwa-install-button" type="button" onClick={install}>
      {promptEvent ? <Download size={15}/> : <Smartphone size={15}/>}
      <span>تثبيت التطبيق</span>
    </button>
    {help && <div className="pwa-install-help">
      <b>تثبيت الأكاديمية على هاتفك</b>
      <p>افتح قائمة Chrome (⋮)، ثم اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق» إذا ظهر الخيار.</p>
      <button type="button" onClick={() => setHelp(false)}>حسنًا</button>
    </div>}
  </div>;
}
