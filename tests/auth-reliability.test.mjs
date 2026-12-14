import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('expired email confirmation links return users to login and offer recovery', () => {
  assert.match(app, /otp_expired\|access_denied\|expired/);
  assert.match(app, /رابط التفعيل انتهت صلاحيته/);
  assert.match(app, /setConfirmationPending\(true\)/);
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
