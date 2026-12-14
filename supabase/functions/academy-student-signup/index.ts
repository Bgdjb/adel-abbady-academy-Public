import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}
function normalizeEgyptianMobile(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const national = digits.startsWith("0020") ? digits.slice(4)
    : digits.startsWith("20") ? digits.slice(2)
    : digits.startsWith("0") ? digits.slice(1) : digits;
  return /^1[0125]\d{8}$/.test(national) ? "+20" + national : null;
}
async function hash(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "تعذر إتمام التسجيل." }, 405);
  try {
    const body = await req.json();
    const fullName = String(body.full_name ?? "").trim().replace(/\s+/g, " ");
    const phone = normalizeEgyptianMobile(String(body.phone ?? ""));
    const parentPhone = normalizeEgyptianMobile(String(body.parent_phone ?? ""));
    const password = String(body.password ?? "");
    const grade = String(body.grade_level ?? "");
    const gender = String(body.gender ?? "");
    const track = String(body.academic_track ?? "") || null;
    const allowedGrades = new Set([
      "الصف الأول الإعدادي", "الصف الثاني الإعدادي", "الصف الثالث الإعدادي",
      "الصف الأول الثانوي العام", "الصف الثاني الثانوي العام", "الصف الثالث الثانوي العام",
      "الأول الثانوي بكالوريا", "الثاني الثانوي بكالوريا",
    ]);
    const validTrack =
      (grade === "الصف الثاني الثانوي العام" && ["science", "literature"].includes(track ?? "")) ||
      (grade === "الصف الثالث الثانوي العام" && ["science_biology", "science_math", "literature"].includes(track ?? ""));
    if (fullName.length < 2 || fullName.length > 100 || !phone || !parentPhone ||
        password.length < 6 || password.length > 72 || !allowedGrades.has(grade) ||
        !["male", "female"].includes(gender) ||
        ((grade === "الصف الثاني الثانوي العام" || grade === "الصف الثالث الثانوي العام") && !validTrack) ||
        (!["الصف الثاني الثانوي العام", "الصف الثالث الثانوي العام"].includes(grade) && track)) {
      return json({ error: "راجع البيانات المطلوبة وحاول مرة تانية." }, 400);
    }
    const url = Deno.env.get("SUPABASE_URL");
    const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
    const legacySecret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const publishableRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!url || (!secretKeysRaw && !legacySecret)) {
      console.error("Signup function is missing its server-side Supabase key.");
      return json({ error: "خدمة إنشاء الحساب غير متاحة حاليًا." }, 503);
    }
    const secretKey = legacySecret || (secretKeysRaw ? JSON.parse(secretKeysRaw).default : undefined);
    const publishableKey = publishableRaw ? JSON.parse(publishableRaw).default : anonKey;
    if (!publishableKey) return json({ error: "خدمة تسجيل الدخول غير متاحة حاليًا." }, 503);
    const admin = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const phoneHash = await hash(phone);
    const ip = (req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown").split(",")[0].trim();
    const ipHash = await hash(ip + "|adel-student-signup");
    const since = new Date(Date.now() - 20 * 60 * 1000).toISOString();
    const [{ count: phoneAttempts, error: phoneRateError }, { count: ipAttempts, error: ipRateError }] = await Promise.all([
      admin.from("academy_signup_attempts").select("id", { count: "exact", head: true }).eq("phone_hash", phoneHash).gte("created_at", since),
      admin.from("academy_signup_attempts").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since),
    ]);
    if (phoneRateError || ipRateError) {
      console.error("Signup rate limit lookup failed.", phoneRateError ?? ipRateError);
      return json({ error: "تعذر إتمام التسجيل حاليًا. حاول بعد قليل." }, 503);
    }
    if ((phoneAttempts ?? 0) >= 3 || (ipAttempts ?? 0) >= 10) {
      return json({ error: "محاولات التسجيل كتير في وقت قصير. جرّب بعد شوية." }, 429);
    }
    const { error: attemptError } = await admin.from("academy_signup_attempts").insert({ phone_hash: phoneHash, ip_hash: ipHash });
    if (attemptError) {
      console.error("Signup attempt could not be recorded.", attemptError);
      return json({ error: "تعذر إتمام التسجيل حاليًا." }, 503);
    }
    const { data: existing, error: existingError } = await admin
      .from("academy_profiles").select("id").eq("phone", phone).maybeSingle();
    if (existingError) {
      console.error("Could not check existing student phone.", existingError);
      return json({ error: "تعذر إتمام التسجيل حاليًا." }, 503);
    }
    if (existing) return json({ error: "الرقم ده مسجل قبل كده. جرّب تسجّل دخول." }, 409);
    const internalEmail = "student." + phone.slice(1) + "@students.adelabbady.invalid";
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: internalEmail, password, email_confirm: true,
      user_metadata: {
        full_name: fullName, requested_role: "student", phone, parent_phone: parentPhone,
        grade_level: grade, gender, academic_track: track,
        mascot_choice: gender === "female" ? "batta" : "hero",
      },
    });
    if (createError || !created.user) {
      if (createError?.message?.toLowerCase().includes("already")) {
        return json({ error: "الرقم ده مسجل قبل كده. جرّب تسجّل دخول." }, 409);
      }
      console.error("Student account creation failed.", createError);
      return json({ error: "ماقدرناش ننشئ الحساب دلوقتي. راجع البيانات وحاول تاني." }, 400);
    }
    const authClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: signedIn, error: signInError } = await authClient.auth.signInWithPassword({
      email: internalEmail, password,
    });
    if (signInError || !signedIn.session) {
      console.error("Student account created but automatic sign-in failed.", signInError);
      return json({ error: "الحساب اتعمل، لكن الدخول التلقائي اتأخر. سجّل دخول بنفس رقمك وكلمة المرور." }, 503);
    }
    return json({ session: signedIn.session, user: signedIn.user });
  } catch (error) {
    console.error("Student signup request failed.", error);
    return json({ error: "حصلت مشكلة غير متوقعة. حاول تاني." }, 500);
  }
});
