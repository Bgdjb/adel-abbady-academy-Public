import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('the academy opens directly in public student mode without authentication', () => {
  assert.match(app, /guestMode,setGuestMode\]=useState\(true\)/);
  assert.match(app, /function getPublicRole\(\):Profile\['academy_role'\]\|'guest'\{return 'guest'\}/);
  assert.doesNotMatch(app, /supabase\.auth\.getSession\(\)/);
  assert.doesNotMatch(app, /setAuthOpen\(true\)/);
});

test('public navigation exposes learning pages but excludes private account and admin routes', () => {
  assert.match(app, /const guestSections=new Set\(\['overview','courses','assignments','practice','unified-apps','guide','comic-stories','updates','methodology','donations','appearance'\]\)/);
  assert.match(app, /دخول مباشر بدون حساب/);
  assert.match(app, /تقدر تبدأ التعلّم والتدريب المتاح مباشرةً، بدون حساب/);
});

test('email provider rate limits do not encourage duplicate signup attempts', () => {
  assert.match(app, /over_email_send_rate_limit/);
  assert.match(app, /لا تعِد إنشاءه ولا تطلب رسائل متكررة/);
  assert.match(app, /adel-auth-resend-after/);
  assert.match(app, /resendCooldown>0/);
  assert.match(app, /إعداد SMTP مخصص/);
});

test('resend requests are blocked during the client-side safety cooldown', () => {
  assert.match(app, /if\(resendCooldown>0\)\{setError/);
  assert.match(app, /setResendCooldown\(900\)/);
});
