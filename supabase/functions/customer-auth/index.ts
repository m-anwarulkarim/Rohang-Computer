import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const OTP_MAX_SEND = 3;
const OTP_MAX_VERIFY = 3;
const PWD_MAX_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

async function getAttemptCount(supabase: ReturnType<typeof createClient>, identifier: string): Promise<number> {
  const cutoff = new Date(Date.now() - LOCKOUT_MINUTES * 60 * 1000).toISOString();
  const { count } = await supabase
    .from("login_attempts")
    .select("*", { count: "exact", head: true })
    .eq("ip_or_email", identifier)
    .gte("attempted_at", cutoff);
  return count || 0;
}

async function recordAttempt(supabase: ReturnType<typeof createClient>, identifier: string) {
  await supabase.from("login_attempts").insert({ ip_or_email: identifier });
}

async function sha256Hash(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function bcryptHash(password: string): Promise<string> {
  const { hashSync } = await import("https://deno.land/x/bcrypt@v0.4.1/mod.ts");
  return hashSync(password);
}

async function bcryptCompare(password: string, hash: string): Promise<boolean> {
  const { compareSync } = await import("https://deno.land/x/bcrypt@v0.4.1/mod.ts");
  return compareSync(password, hash);
}

async function sendOtpSms(supabase: ReturnType<typeof createClient>, phone: string, rateLimitKey: string): Promise<{ success: boolean; error?: string; remaining?: number; locked?: boolean; cooldown?: number }> {
  // 30-second cooldown between OTP sends
  const { data: lastOtp } = await supabase
    .from("admin_otps")
    .select("created_at")
    .eq("phone", phone)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lastOtp) {
    const elapsed = (Date.now() - new Date(lastOtp.created_at).getTime()) / 1000;
    if (elapsed < 30) {
      const wait = Math.ceil(30 - elapsed);
      return { success: false, error: `${wait} সেকেন্ড পর আবার চেষ্টা করুন।`, cooldown: wait };
    }
  }

  const attempts = await getAttemptCount(supabase, rateLimitKey);
  const remaining = Math.max(0, OTP_MAX_SEND - attempts);

  if (attempts >= OTP_MAX_SEND) {
    return { success: false, error: `অনেকবার চেষ্টা হয়েছে। ${LOCKOUT_MINUTES} মিনিট পর আবার চেষ্টা করুন।`, remaining: 0, locked: true };
  }

  await recordAttempt(supabase, rateLimitKey);

  const otp = String(Math.floor(1000 + Math.random() * 9000));
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  await supabase.from("admin_otps").delete().eq("phone", phone);

  const { error: insertErr } = await supabase
    .from("admin_otps")
    .insert({ phone, otp_code: otp, expires_at: expiresAt });
  if (insertErr) throw insertErr;

  const message = `Your Shikder Seeds OTP is: ${otp}. Valid for 5 minutes.`;

  // Use E-COMAH API
  const { data: keyRow } = await supabase
    .from("app_settings")
    .select("value")
    .eq("key", "ecomah_api_key")
    .maybeSingle();

  const ecomahKey = keyRow?.value;
  if (!ecomahKey) {
    return { success: false, error: "SMS API not configured" };
  }

  const safeMessage = message.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/\s{2,}/g, " ").trim();

  const res = await fetch("https://api.ecomah.com/sms-api", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": ecomahKey },
    body: JSON.stringify({ action: "send_sms", number: phone, message: safeMessage }),
  });
  const text = await res.text();
  let smsResult: any;
  try { smsResult = JSON.parse(text); } catch { smsResult = { raw: text }; }

  const isSuccess = res.ok && smsResult?.success === true;

  // Log OTP SMS
  await supabase.from("sms_logs").insert({
    phone, message, reason: "otp", status: isSuccess ? "sent" : "failed", result: smsResult,
  }).then(({ error: logErr }) => { if (logErr) console.error("Customer OTP SMS log error:", logErr); });

  return { success: true, remaining: remaining - 1 };
}

async function verifyOtp(supabase: ReturnType<typeof createClient>, phone: string, otp_code: string): Promise<{ valid: boolean; error?: string; remaining?: number; locked?: boolean; last_attempt?: boolean }> {
  const verifyKey = `cust_otp_verify_${phone}`;
  const attempts = await getAttemptCount(supabase, verifyKey);
  const remaining = Math.max(0, OTP_MAX_VERIFY - attempts);

  if (attempts >= OTP_MAX_VERIFY) {
    return { valid: false, error: `অনেকবার ভুল হয়েছে। ${LOCKOUT_MINUTES} মিনিট পর আবার চেষ্টা করুন অথবা কাস্টমার সাপোর্টে যোগাযোগ করুন।`, remaining: 0, locked: true };
  }

  // First: try to find a matching, unexpired, unverified OTP
  // Use 30-second grace period to handle clock skew between edge function and DB
  const nowWithGrace = new Date(Date.now() - 30_000).toISOString();

  const { data: otpRecord } = await supabase
    .from("admin_otps")
    .select("*")
    .eq("phone", phone)
    .eq("otp_code", otp_code)
    .eq("verified", false)
    .gte("expires_at", nowWithGrace)
    .maybeSingle();

  if (!otpRecord) {
    // Check if OTP was already verified (double-submit case)
    const { data: alreadyVerified } = await supabase
      .from("admin_otps")
      .select("id, verified")
      .eq("phone", phone)
      .eq("otp_code", otp_code)
      .eq("verified", true)
      .maybeSingle();

    if (alreadyVerified) {
      // OTP was correct but already used — treat as success (idempotent)
      return { valid: true };
    }

    await recordAttempt(supabase, verifyKey);
    const newRemaining = remaining - 1;
    return { 
      valid: false, 
      error: "OTP ভুল বা মেয়াদ শেষ", 
      remaining: newRemaining,
      last_attempt: newRemaining === 0,
    };
  }

  await supabase.from("admin_otps").update({ verified: true }).eq("id", otpRecord.id);
  return { valid: true };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const body = await req.json();
    const { action } = body;

    // ─── Check if phone has password ───
    if (action === "check_phone") {
      const { phone } = body;
      if (!phone) return json({ error: "Phone required" }, 400);

      const { data: profile } = await supabase
        .from("visitor_profiles")
        .select("id, password_hash, name")
        .eq("phone", phone)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (!profile) {
        return json({ exists: false, has_password: false });
      }

      return json({
        exists: true,
        has_password: !!profile.password_hash,
        name: profile.name,
      });
    }

    // ─── Send OTP (max 3 sends) ───
    if (action === "send_otp") {
      const { phone } = body;
      if (!phone) return json({ error: "Phone required" }, 400);

      const result = await sendOtpSms(supabase, phone, `cust_otp_${phone}`);
      if (!result.success) {
        return json({ error: result.error, remaining: result.remaining, locked: result.locked }, result.locked ? 429 : 500);
      }
      return json({ success: true, remaining: result.remaining });
    }

    // ─── Verify OTP & Login (max 3 tries) ───
    if (action === "verify_otp") {
      const { phone, otp_code } = body;
      if (!phone || !otp_code) return json({ error: "Phone and OTP required" }, 400);

      const otpResult = await verifyOtp(supabase, phone, otp_code);
      if (!otpResult.valid) {
        return json({ 
          error: otpResult.error, 
          valid: false, 
          remaining: otpResult.remaining, 
          locked: otpResult.locked,
          last_attempt: otpResult.last_attempt,
        }, otpResult.locked ? 429 : 400);
      }

      await supabase.from("visitor_profiles").update({
        phone_verified: true,
        updated_at: new Date().toISOString(),
      }).eq("phone", phone.trim());

      let { data: profile } = await supabase
        .from("visitor_profiles")
        .select("*")
        .eq("phone", phone)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (!profile) {
        const visitorId = body.visitor_id;
        if (visitorId) {
          const { data: newProfile, error: createErr } = await supabase
            .from("visitor_profiles")
            .insert({ phone, visitor_id: visitorId })
            .select()
            .single();
          if (!createErr) profile = newProfile;
        }
      }

      return json({ valid: true, profile });
    }

    // ─── Password Login ───
    if (action === "password_login") {
      const { phone, password } = body;
      if (!phone || !password) return json({ error: "Phone and password required" }, 400);

      const loginKey = `cust_pwd_${phone}`;
      const attempts = await getAttemptCount(supabase, loginKey);
      const remaining = Math.max(0, PWD_MAX_ATTEMPTS - attempts);

      if (attempts >= PWD_MAX_ATTEMPTS) {
        return json({ error: `অনেকবার ভুল হয়েছে। ${LOCKOUT_MINUTES} মিনিট পর আবার চেষ্টা করুন।`, valid: false, remaining: 0, locked: true }, 429);
      }

      const { data: profile } = await supabase
        .from("visitor_profiles")
        .select("*")
        .eq("phone", phone)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (!profile || !profile.password_hash) {
        await recordAttempt(supabase, loginKey);
        return json({ error: "Invalid credentials", valid: false, remaining: remaining - 1 }, 401);
      }

      let passwordValid = false;
      const storedHash = profile.password_hash;

      try {
        if (storedHash.startsWith("$2")) {
          passwordValid = await bcryptCompare(password, storedHash);
        } else {
          const sha256 = await sha256Hash(password);
          if (sha256 === storedHash) {
            passwordValid = true;
            try {
              const newHash = await bcryptHash(password);
              await supabase
                .from("visitor_profiles")
                .update({ password_hash: newHash, updated_at: new Date().toISOString() })
                .eq("id", profile.id);
            } catch (migErr) {
              console.error("bcrypt migration failed:", migErr);
            }
          }
        }
      } catch (bcryptErr) {
        console.error("bcrypt compare error:", bcryptErr);
        const sha256 = await sha256Hash(password);
        if (sha256 === storedHash) {
          passwordValid = true;
        }
      }

      if (!passwordValid) {
        await recordAttempt(supabase, loginKey);
        return json({ error: "Wrong password", valid: false, remaining: remaining - 1 }, 401);
      }

      await supabase.from("visitor_profiles").update({
        phone_verified: true,
        updated_at: new Date().toISOString(),
      }).eq("id", profile.id);

      const { password_hash: _, ...safeProfile } = profile;
      return json({ valid: true, profile: safeProfile });
    }

    // ─── Set Password ───
    if (action === "set_password") {
      const { phone, password, profile_id } = body;
      if (!phone || !password || !profile_id) {
        return json({ error: "Phone, password, and profile_id required" }, 400);
      }
      if (password.length < 6) {
        return json({ error: "Password must be at least 6 characters" }, 400);
      }

      const hash = await bcryptHash(password);
      const { error } = await supabase
        .from("visitor_profiles")
        .update({ password_hash: hash, updated_at: new Date().toISOString() })
        .eq("id", profile_id)
        .eq("phone", phone);

      if (error) throw error;
      return json({ success: true });
    }

    // ─── Change Password (requires old password) ───
    if (action === "change_password") {
      const { profile_id, phone, old_password, new_password } = body;
      if (!profile_id || !phone || !old_password || !new_password) {
        return json({ error: "All fields required" }, 400);
      }
      if (new_password.length < 6) {
        return json({ error: "Password must be at least 6 characters" }, 400);
      }

      const loginKey = `cust_chgpwd_${phone}`;
      const attempts = await getAttemptCount(supabase, loginKey);
      if (attempts >= PWD_MAX_ATTEMPTS) {
        return json({ error: `অনেকবার ভুল হয়েছে। ${LOCKOUT_MINUTES} মিনিট পর আবার চেষ্টা করুন।`, locked: true }, 429);
      }

      const { data: profile } = await supabase
        .from("visitor_profiles")
        .select("id, password_hash")
        .eq("id", profile_id)
        .eq("phone", phone)
        .maybeSingle();

      if (!profile || !profile.password_hash) {
        return json({ error: "Profile not found or no password set" }, 404);
      }

      let oldValid = false;
      try {
        if (profile.password_hash.startsWith("$2")) {
          oldValid = await bcryptCompare(old_password, profile.password_hash);
        } else {
          const sha = await sha256Hash(old_password);
          oldValid = sha === profile.password_hash;
        }
      } catch {
        const sha = await sha256Hash(old_password);
        oldValid = sha === profile.password_hash;
      }

      if (!oldValid) {
        await recordAttempt(supabase, loginKey);
        return json({ error: "বর্তমান পাসওয়ার্ড ভুল হয়েছে", valid: false }, 401);
      }

      const hash = await bcryptHash(new_password);
      const { error } = await supabase
        .from("visitor_profiles")
        .update({ password_hash: hash, updated_at: new Date().toISOString() })
        .eq("id", profile_id);

      if (error) throw error;
      return json({ success: true });
    }

    if (action === "reset_password_send_otp") {
      const { phone } = body;
      if (!phone) return json({ error: "Phone required" }, 400);

      const { data: profile } = await supabase
        .from("visitor_profiles")
        .select("id, password_hash")
        .eq("phone", phone)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (!profile || !profile.password_hash) {
        return json({ error: "No account with password found for this number" }, 404);
      }

      const result = await sendOtpSms(supabase, phone, `cust_reset_otp_${phone}`);
      if (!result.success) {
        return json({ error: result.error, remaining: result.remaining, locked: result.locked }, result.locked ? 429 : 500);
      }
      return json({ success: true, profile_id: profile.id, remaining: result.remaining });
    }

    // ─── Verify OTP & Reset Password ───
    if (action === "reset_password_verify") {
      const { phone, otp_code, new_password } = body;
      if (!phone || !otp_code || !new_password) {
        return json({ error: "Phone, OTP, and new password required" }, 400);
      }
      if (new_password.length < 6) {
        return json({ error: "Password must be at least 6 characters" }, 400);
      }

      const otpResult = await verifyOtp(supabase, phone, otp_code);
      if (!otpResult.valid) {
        return json({ error: otpResult.error, valid: false, remaining: otpResult.remaining, locked: otpResult.locked, last_attempt: otpResult.last_attempt }, otpResult.locked ? 429 : 400);
      }

      const hash = await bcryptHash(new_password);
      const { error } = await supabase
        .from("visitor_profiles")
        .update({ password_hash: hash, phone_verified: true, updated_at: new Date().toISOString() })
        .eq("phone", phone);

      if (error) throw error;
      return json({ valid: true, success: true });
    }

    // ─── Get My Orders ───
    if (action === "get_orders") {
      const { phone, profile_id } = body;
      
      if (!profile_id && !phone) return json({ error: "Phone or profile_id required" }, 400);

      let profilePhone = phone;
      if (profile_id && !profilePhone) {
        const { data: prof } = await supabase
          .from("visitor_profiles")
          .select("phone")
          .eq("id", profile_id)
          .maybeSingle();
        profilePhone = prof?.phone || null;
      }

      let profileOrders: any[] = [];
      if (profile_id) {
        const { data } = await supabase
          .from("orders")
          .select("id, order_id, status, total_amount, created_at, updated_at, customer_name, address, delivery_status, pre_date, tracking_code")
          .eq("visitor_profile_id", profile_id)
          .eq("is_deleted", false)
          .order("created_at", { ascending: false })
          .limit(50);
        profileOrders = data || [];
      }

      let phoneOrders: any[] = [];
      if (profilePhone) {
        const confirmedStatuses = ["confirmed", "printed", "entry_done", "shipped", "delivered", "partial", "pending_return", "return"];
        const { data } = await supabase
          .from("orders")
          .select("id, order_id, status, total_amount, created_at, updated_at, customer_name, address, delivery_status, pre_date, tracking_code")
          .eq("phone", profilePhone)
          .eq("is_deleted", false)
          .in("status", confirmedStatuses)
          .order("created_at", { ascending: false })
          .limit(50);
        phoneOrders = data || [];
      }

      const seenIds = new Set(profileOrders.map((o: any) => o.id));
      const merged = [...profileOrders];
      for (const o of phoneOrders) {
        if (!seenIds.has(o.id)) {
          merged.push(o);
          seenIds.add(o.id);
        }
      }
      merged.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      return json({ orders: merged.slice(0, 50) });
    }

    // ─── Link order to profile ───
    if (action === "link_order_profile") {
      const { order_id, profile_id } = body;
      if (!order_id || !profile_id) return json({ error: "order_id and profile_id required" }, 400);

      const { error } = await supabase
        .from("orders")
        .update({ visitor_profile_id: profile_id })
        .eq("id", order_id)
        .is("visitor_profile_id", null);

      if (error) throw error;
      return json({ success: true });
    }

    // ─── Create account without OTP (for Mina chat) ───
    if (action === "create_account_no_otp") {
      const { phone, password, visitor_id } = body;
      if (!phone || !password) return json({ error: "Phone and password required" }, 400);
      if (password.length < 6) return json({ error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে" }, 400);

      const cleanPhone = phone.trim();

      // Check if already exists
      const { data: existing } = await supabase
        .from("visitor_profiles")
        .select("id, name, phone")
        .eq("phone", cleanPhone)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (existing) {
        return json({ error: "এই নম্বরে ইতিমধ্যে অ্যাকাউন্ট আছে", exists: true });
      }

      const hash = await bcryptHash(password);
      const vid = visitor_id || crypto.randomUUID();

      const { data: newProfile, error: insertErr } = await supabase
        .from("visitor_profiles")
        .insert({
          phone: cleanPhone,
          password_hash: hash,
          visitor_id: vid,
          phone_verified: true,
        })
        .select("id, name, phone")
        .single();

      if (insertErr) throw insertErr;

      // No welcome credit here — credit is given when user first visits their profile page

      return json({ success: true, profile: newProfile });
    }

    // ─── Get Order Invoice Data ───
    if (action === "get_order_invoice") {
      const { order_id, profile_id, phone } = body;
      if (!order_id) return json({ error: "order_id required" }, 400);

      // Fetch order
      const { data: order } = await supabase
        .from("orders")
        .select("id, order_id, customer_name, phone, alt_phone, address, note, total_amount, discount, advance, delivery_charge, created_at, updated_at, visitor_profile_id, status, tracking_code, pre_date")
        .eq("id", order_id)
        .eq("is_deleted", false)
        .maybeSingle();

      if (!order) return json({ error: "Order not found" }, 404);

      // Verify ownership
      const isOwner = (profile_id && order.visitor_profile_id === profile_id) || (phone && order.phone === phone);
      if (!isOwner) return json({ error: "Unauthorized" }, 403);

      // Fetch order items
      const { data: items } = await supabase
        .from("order_items")
        .select("product_name, product_image, quantity, unit_price")
        .eq("order_id", order_id);

      // Fetch short_description for each product
      const enrichedItems = [];
      for (const item of (items || [])) {
        enrichedItems.push({
          product_name: item.product_name,
          product_image: item.product_image,
          quantity: item.quantity,
          unit_price: item.unit_price,
          short_description: null,
        });
      }

      return json({ order, items: enrichedItems });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    console.error("customer-auth error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return json({ error: msg }, 500);
  }
});
