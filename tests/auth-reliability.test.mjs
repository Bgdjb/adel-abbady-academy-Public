import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const signupFunction = await readFile(new URL('../supabase/functions/academy-student-signup/index.ts', import.meta.url), 'utf8');

test('the academy restores Supabase sessions and resolves the signed-in profile role', () => {
  assert.match(app, /guestMode,setGuestMode\]=useState\(false\)/);
  assert.match(app, /client\.auth\.getSession\(\)/);
  assert.match(app, /client\.auth\.onAuthStateChange/);
  assert.match(app, /function getPublicRole\(profile:Profile\|null\):Profile\['academy_role'\]\|'guest'\{return profile\?\.academy_role\|\|'guest'\}/);
  assert.match(app, /setAuthOpen\(true\)/);
  assert.match(app, /إنشاء حساب/);
  assert.match(app, /تسجيل الدخول/);
  assert.match(app, /استكشاف كزائر/);
});

test('public navigation exposes learning pages but excludes private account and admin routes', () => {
  assert.match(app, /const guestSections=new Set\(\['overview','courses','assignments','practice','unified-apps','guide','comic-stories','updates','methodology','donations','appearance','skills'\]\)/);
  assert.match(app, /استكشاف المنصة كزائر/);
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

test('student signup uses a server-side password-only flow without phone-provider setup', () => {
  assert.match(app, /functions\.invoke\('academy-student-signup'/);
  assert.match(app, /auth\.setSession\(\{access_token:data\.session\.access_token,refresh_token:data\.session\.refresh_token\}\)/);
  assert.doesNotMatch(app, /إعداد Supabase يمنع التسجيل بالهاتف حاليًا/);
  assert.doesNotMatch(app, /إيقاف Phone Confirmation/);
  assert.doesNotMatch(app, /signUp\(\{phone:normalizedPhone/);
});

test('student signup keeps student-only academic fields and submits an explicit role', () => {
  assert.match(signupFunction, /requested_role:\s*requestedRole/);
  assert.match(app, /requestedRole==='student'\?studentGrade:null/);
  assert.match(app, /requestedRole==='student'\?genderChoice:null/);
  assert.match(app, /academic_track/);
  assert.match(app, /genderChoice/);
  assert.match(app, /studentGrade/);
  assert.match(app, /رقم ولي الأمر/);
  assert.doesNotMatch(app, /حساب متعلّم مجاني — لأي شخص/);
});

test('teacher self-registration is hidden while parent signup remains available for administrator approval', () => {
  assert.doesNotMatch(app, /value:'teacher',label:'مدرس'/);
  assert.match(app, /المدرّس ينشئ حسابًا كطالب/);
  assert.match(app, /value:'parent',label:'ولي أمر'/);
  assert.match(signupFunction, /requestedRole !== "student"/);
  assert.match(signupFunction, /pending: true/);
  assert.match(app, /profile\.requested_role==='teacher'\|\|profile\.requested_role==='parent'/);
  assert.match(app, /teachers\.adelabbady\.invalid/);
  assert.match(app, /parents\.adelabbady\.invalid/);
});

test('new non-student accounts require eight-character passwords and a validated Egyptian mobile', () => {
  assert.match(signupFunction, /password\.length < 8/);
  assert.match(signupFunction, /normalizeEgyptianMobile/);
  assert.match(signupFunction, /requested_role: requestedRole/);
  assert.match(app, /minLength=\{mode==='signup'\?8:6\}/);
});

test('student signup offers conditional Egyptian secondary school tracks', () => {
  assert.match(app, /science_biology/);
  assert.match(app, /science_math/);
  assert.match(app, /علمي علوم/);
  assert.match(app, /علمي رياضة/);
  assert.match(app, /أدبي/);
});

test('phone login supports the internal student account alias and legacy phone accounts', () => {
  assert.match(app, /students\.adelabbady\.invalid/);
  assert.match(app, /signInWithPassword\(\{phone:normalizedPhone,password\}\)/);
  assert.match(app, /normalizeEgyptianMobile\(mode==='signup'\?phone:email\)/);
});


test('admin account manager approves pending accounts only through the guarded review RPC', async () => {
  const manager = await readFile(new URL('../src/components/AcademyAccountManager.tsx', import.meta.url), 'utf8');
  assert.match(manager, /supabase\.rpc\('admin_review_academy_account'/);
  assert.match(manager, /p_status:'active'/);
  assert.doesNotMatch(manager, /from\('academy_profiles'\)\.update\(/);
  assert.match(manager, /p\.account_status==='pending'/);
  assert.match(manager, /الطلب مرفوض؛ يلزم طلب جديد/);
});

test('account export produces real CSV line breaks and a UTF-8 BOM', async () => {
  const manager = await readFile(new URL('../src/components/AcademyAccountManager.tsx', import.meta.url), 'utf8');
  assert.match(manager, /const csv='\\uFEFF'/);
  assert.match(manager, /\.join\('\\n'\)/);
});


test('parent invite tokens are validated before they are consumed', async () => {
  const migration = await readFile(new URL('../supabase/migrations/20261216133000_fix_parent_invite_consumption_order.sql', import.meta.url), 'utf8');
  const phoneCheck = migration.indexOf('parent_phone_does_not_match_student_record');
  const consume = migration.indexOf('set redeemed_by = v_parent');
  const link = migration.indexOf('insert into public.parent_student_links');
  assert.ok(phoneCheck > -1 && consume > phoneCheck && link > consume);
  assert.match(migration, /for update/i);
  assert.match(migration, /get diagnostics v_rows = row_count/i);
});


test('parent invite UI selects an explicitly permitted student for staff accounts', async () => {
  const invite = await readFile(new URL('../src/components/AcademyParentInvite.tsx', import.meta.url), 'utf8');
  assert.match(invite, /canCreateForStudents=profile\.academy_role==='admin'\|\|profile\.academy_role==='teacher'/);
  assert.match(invite, /eq\('academy_role','student'\)/);
  assert.match(invite, /p_student_id:targetStudentId/);
  assert.match(invite, /disabled=\{busy\|\|\(canCreateForStudents&&!selectedStudentId\)\}/);
  assert.doesNotMatch(invite, /p_student_id:profile\.academy_role==='student'\?profile\.id:null/);
});

test('new teacher and parent auth profiles are pending by default while students remain active', async () => {
  const migration = await readFile(new URL('../supabase/migrations/20261216133449_require_admin_review_for_parent_and_teacher_signup.sql', import.meta.url), 'utf8');
  assert.match(migration, /requested in \('teacher','parent'\) then 'pending'/);
  assert.match(migration, /requested = 'parent' then 'parent' else 'student'/);
  assert.match(migration, /revoke all on function private\.create_academy_profile_for_auth_user\(\)/);
});

test('login role selector maps phone numbers to the matching internal account alias', () => {
  assert.match(app, /value=\{requestedRole\} onChange=\{e=>setRequestedRole/);
  assert.match(app, /teachers\.adelabbady\.invalid/);
  assert.match(app, /parents\.adelabbady\.invalid/);
  assert.match(app, /students\.adelabbady\.invalid/);
});

test('admins can promote active student accounts through the guarded role-review RPC', async () => {
  const manager = await readFile(new URL('../src/components/AcademyAccountManager.tsx', import.meta.url), 'utf8');
  const migration = await readFile(new URL('../supabase/migrations/20261216212222_allow_admin_role_assignment_for_active_accounts.sql', import.meta.url), 'utf8');
  assert.ok(manager.includes('async function changeRole'));
  assert.ok(manager.includes("supabase.rpc('admin_review_academy_account'"));
  assert.ok(manager.includes('option value="admin">أدمن'));
  assert.ok(migration.includes("admin_assignment_requires_active_account"));
  assert.ok(migration.includes('private.academy_platform_owners'));
  assert.ok(migration.includes('platform_owner_only'));
  assert.ok(migration.includes('self_role_change_not_allowed'));
  assert.ok(!manager.includes("from('academy_profiles').update("));
});
