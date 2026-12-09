import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

type BoundaryState = { hasError: boolean };

class AcademyErrorBoundary extends React.Component<React.PropsWithChildren, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Academy interface render failed:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main dir="rtl" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f4f7f6', color: '#102a35', fontFamily: 'system-ui, sans-serif' }}>
          <section style={{ maxWidth: 520, padding: 28, borderRadius: 18, background: '#fff', textAlign: 'center', boxShadow: '0 12px 36px #102a3518' }}>
            <h1 style={{ fontSize: 22 }}>حصل خطأ أثناء فتح الأكاديمية</h1>
            <p style={{ lineHeight: 1.9 }}>لم تُحمّل إحدى واجهات المنصة بشكل صحيح. جرّب إعادة تحميل الصفحة. لم يتم حذف بيانات حسابك.</p>
            <button onClick={() => window.location.reload()} style={{ border: 0, borderRadius: 10, padding: '12px 20px', background: '#087f8c', color: '#fff', fontWeight: 700 }}>إعادة تحميل الصفحة</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
      updateViaCache: 'none'
    }).then((registration) => registration.update())
      .catch((error) => console.error('Academy offline shell registration failed:', error));
  });
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <AcademyErrorBoundary>
        <App />
      </AcademyErrorBoundary>
    </React.StrictMode>
  );
}
