# Weekly Student and Parent Reports

## Implemented

- The student signup flow already collects the student's phone and the parent's/guardian's phone in Egyptian mobile format.
- The student academic profile lets the student update both numbers.
- Two explicit opt-in flags now record whether the student agreed to receive academic WhatsApp updates and whether the parent/guardian agreed to receive them. Both default to false.
- The admin/teacher navigation includes **تقارير أولياء الأمور الأسبوعية**.
- The report center pages through active students (20 per page), searches by name, and calculates a rolling 7-day summary from recorded attendance, submitted quizzes, and graded assignments.
- Staff can open a WhatsApp chat for the student and/or parent with a prepared message, only when the relevant opt-in flag is true and the phone number is valid.
- The staff member reviews and sends the message in WhatsApp. The website does not send it silently.

## Weekly in-app notifications

The production database migration `weekly_academic_digest_notifications`:
- Enables Supabase Cron (`pg_cron`).
- Adds `parent_whatsapp_consent` and `student_whatsapp_consent` to `academy_profiles`, both default false.
- Creates a private, non-client-callable database function that inserts a weekly digest notification for each active student and each linked parent account with an approved `parent_student_links` record.
- Schedules the job every Monday at 06:00 UTC (08:00 Cairo in winter; local clock time can shift with daylight-saving changes).
- Deduplicates weekly notifications within a rolling seven-day window.

The weekly notification tells the recipient that the report is ready inside the academy. It does not contain grades or other sensitive academic details in the notification preview.

## WhatsApp delivery limitation

Automatic WhatsApp delivery is not enabled. It requires:
1. A WhatsApp Business Platform account or approved messaging provider.
2. A verified sending number and provider credentials stored server-side (never in frontend code).
3. Approved message templates for business-initiated weekly messages, where required by WhatsApp policy.
4. Explicit opt-in, number verification, opt-out handling, delivery status, retry limits, and audit logs.
5. A test recipient and a separate approval before any live message is sent.

A regular personal WhatsApp account cannot be used as an unattended bulk messaging API. The current report center therefore uses a click-to-chat workflow with a human review before sending.

## Data and privacy

- The parent phone number is a contact destination, not proof of parent identity.
- A consent checkbox is a recorded opt-in declaration, not phone-number verification.
- Staff must verify the intended recipient and consent before sending.
- Parent accounts only receive in-app weekly notifications when an approved parent/student link exists.
- A student who has only entered a parent phone number, but has no linked parent account, can still be included in the staff WhatsApp workflow after consent is recorded.

## Not yet implemented

- WhatsApp Business provider integration and fully automatic WhatsApp delivery.
- OTP verification of student and parent phone numbers.
- Delivery receipts, failure retry queue, template approval management, and opt-out webhook.
- Full end-to-end tests using a WhatsApp sandbox account.
