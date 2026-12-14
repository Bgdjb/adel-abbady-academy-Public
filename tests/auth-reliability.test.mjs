import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('the academy restores Supabase sessions and resolves the signed-in profile role', () => {
  assert.match(app, /guestMode,setGuestMode\]=useState\(false\)/);
  assert.match(app, /client\.auth\.getSession\(\)/);
  assert.match(app, /client\.auth\.onAuthStateChange/);
  assert.match(app, /function getPublicRole\(profile:Profile\|null\):Profile\['academy_role'\]\|'guest'\{return profile\?\.academy_role\|\|'guest'\}/);
  assert.match(app, /setAuthOpen\(true\)/);
  assert.match(app, /'إنشاء حساب'/);
  assert.match(app, /'تسجيل الدخول'/);
  assert.match(app, /'دخول كزائر'/);
});

test('public navigation exposes learning pages but excludes private account and admin routes', () => {
  assert.match(app, /const guestSections=new Set\(\['overview','courses','assignments','practice','unified-apps','guide','comic-stories','updates','methodology','donations','appearance'\]\)/);
  assert.match(app, /تصفح المحتوى العام/);
  assert.match(app, /تقدر تبدأ التعلّم والتدريب المتاح مباشرةً، بدون حساب/);
});

test('account header exposes the signed-in identity and local sign-out action', () => {
  assert.match(app, /profile\?\.full_name\|\|"زائر الأكاديمية"/);
  assert.match(app, /className="account-logout" onClick=\{signout\}/);
  assert.match(app, /auth\.signOut\(\{scope:'local'\}\)/);
  assert.match(app, /className="account-login" onClick=\{\(\)=>setAuthOpen\(true\)\}/);
});

test('mobile account panel keeps sign-out available when the topbar profile is hidden', () => {
  assert.match(app, /className="sidebar-account"/);
  assert.match(app, /className="sidebar-logout" onClick=\{signout\}/);
});

test('signup blocks duplicate form submissions while a request is in flight', () => {
  assert.match(app, /async function auth\(e:React\.FormEvent\)\{\s*e\.preventDefault\(\);\s*if\(busy\)return;/);
});

test('duplicate email responses are identified instead of shown as successful new accounts', () => {
  assert.match(app, /result\.data\.user\.identities\)\&\&result\.data\.user\.identities\.length===0/);
  assert.match(app, /لم ننشئ حسابًا مكررًا/);
});

test('unconfirmed signup explains the saved account and delays resend attempts', () => {
  assert.match(app, /setResendCooldown\(1800\)/);
  assert.match(app, /Date\.now\(\)\+1800000/);
  assert.match(app, /حسابك محفوظ بالفعل/);
  assert.match(app, /هترجع للأكاديمية وتقدر تسجّل الدخول/);
});

test('successful login clears the confirmation resend cooldown', () => {
  assert.match(app, /setConfirmationPending\(false\);setResendCooldown\(0\)/);
  assert.match(app, /sessionStorage\.removeItem\('adel-auth-resend-after'\)/);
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
  assert.match(app, /setResendCooldown\(1800\)/);
});
