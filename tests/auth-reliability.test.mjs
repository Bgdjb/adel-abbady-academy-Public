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

test('phone signup explains when Supabase requires SMS confirmation', () => {
  assert.match(app, /signUp\(\{phone:normalizedPhone!,password/);
  assert.match(app, /تأكيد رقم الهاتف برسالة SMS/);
  assert.match(app, /إيقاف Phone Confirmation/);
  assert.doesNotMatch(app, /<label>البريد الإلكتروني/);
});

test('successful login clears the confirmation resend cooldown', () => {
  assert.match(app, /setConfirmationPending\(false\);setResendCooldown\(0\)/);
  assert.match(app, /sessionStorage\.removeItem\('adel-auth-resend-after'\)/);
});

test('phone login uses the normalized Egyptian phone number and password', () => {
  assert.match(app, /signInWithPassword\(normalizedPhone\?\{phone:normalizedPhone,password\}/);
  assert.match(app, /normalizeEgyptianMobile\(mode==='signup'\?phone:email\)/);
  assert.match(app, /تسجيل الهاتف غير مفعّل في إعدادات Supabase/);
});

