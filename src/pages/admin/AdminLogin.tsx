// 🔒 DO_NOT_MODIFY START: Admin Login MFA — full file locked
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, ShieldCheck, Mail, KeyRound, AlertTriangle, ArrowLeft, Phone, Crown } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { isLovablePreview } from "@/lib/previewMode";

const LOCKOUT_MINUTES = 15;
const DEVICE_FP_KEY = "admin-device-fp";
const SUPER_ADMIN_EMAIL = "hngarden@gmail.com";

type Mode = "normal" | "owner";
type Step = "credentials" | "otp" | "owner_phone" | "owner_otp" | "forgot_password" | "initial_setup";

function getDeviceFingerprint(): string {
  let fp = localStorage.getItem(DEVICE_FP_KEY);
  if (fp) return fp;
  const nav = window.navigator;
  const seed = [
    nav.userAgent, nav.language, nav.platform,
    nav.hardwareConcurrency ?? "na",
    `${screen.width}x${screen.height}x${screen.colorDepth}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    Date.now(),
  ].join("|");
  let hash = 5381;
  for (let i = 0; i < seed.length; i++) hash = (hash * 33) ^ seed.charCodeAt(i);
  fp = `admin_fp_${Math.abs(hash).toString(36)}`;
  localStorage.setItem(DEVICE_FP_KEY, fp);
  return fp;
}

function getDeviceType(): string {
  const ua = navigator.userAgent.toLowerCase();
  if (/tablet|ipad|playbook|silk/i.test(ua)) return "Tablet";
  if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua)) return "Phone";
  return "PC";
}

function getDeviceName(): string {
  const ua = navigator.userAgent;
  let browser = "Unknown";
  if (ua.includes("Chrome") && !ua.includes("Edg")) browser = "Chrome";
  else if (ua.includes("Firefox")) browser = "Firefox";
  else if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Safari";
  else if (ua.includes("Edg")) browser = "Edge";

  let os = "Unknown";
  if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Mac")) os = "Mac";
  else if (ua.includes("Linux")) os = "Linux";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";

  return `${browser} on ${os}`;
}

async function getPublicIp(): Promise<string | null> {
  try {
    const res = await fetch("https://api.ipify.org?format=json", { cache: "no-store" });
    const data = await res.json();
    return data.ip || null;
  } catch { return null; }
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("normal");
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [otpValue, setOtpValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [otpRemaining, setOtpRemaining] = useState(3);
  const [countdown, setCountdown] = useState(0);
  const [loggedInUserId, setLoggedInUserId] = useState<string | null>(null);
  const [phoneHint, setPhoneHint] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [setupConfirm, setSetupConfirm] = useState("");
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  useEffect(() => {
    if (isLovablePreview()) {
      navigate("/admin/overview", { replace: true });
      return;
    }
    setCheckingAdmin(false);
  }, [navigate]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const registerDeviceAndNotify = async (userId: string) => {
    const ip = await getPublicIp();
    await supabase.functions.invoke("admin-otp", {
      body: {
        action: "register_device",
        user_id: userId,
        device_fingerprint: getDeviceFingerprint(),
        device_name: getDeviceName(),
        device_type: getDeviceType(),
        ip_address: ip,
        user_agent: navigator.userAgent,
      },
    });
  };

  // ─── Normal Login: Email + Password ───
  const handleNormalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim(),
    });

    if (error || !data.user) {
      setLoading(false);
      toast.error("Incorrect email or password.");
      return;
    }

    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .in("role", ["admin", "moderator"])
      .maybeSingle();

    if (!roleData) {
      await supabase.auth.signOut();
      setLoading(false);
      toast.error("You are not an admin/moderator.");
      return;
    }

    // OTP/SMS verification removed — direct login
    setLoading(false);
    toast.success("Logged in successfully!");
    navigate("/admin/overview");
  };

  // ─── OTP Verify (Normal + Owner) ───
  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpValue.length !== 6 || !loggedInUserId) return;
    setLoading(true);

    // For normal mode, use verify_by_user; for owner, use verify with phone
    const body = mode === "owner"
      ? { action: "verify", phone: phone.trim(), otp_code: otpValue }
      : { action: "verify_by_user", user_id: loggedInUserId, otp_code: otpValue };

    const { data: verifyRes } = await supabase.functions.invoke("admin-otp", { body });

    if (verifyRes?.locked) {
      setLoading(false);
      setIsLocked(true);
      await supabase.auth.signOut();
      toast.error(`Too many failed attempts. Please try again after ${LOCKOUT_MINUTES} minutes.`);
      return;
    }

    if (!verifyRes?.valid) {
      setLoading(false);
      setOtpRemaining(verifyRes?.remaining ?? 0);
      if (verifyRes?.last_attempt) {
        toast.error("Last attempt! Wrong again and you'll wait 15 minutes.");
      } else {
        toast.error("Invalid or expired OTP.");
      }
      setOtpValue("");
      return;
    }

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (!sessionData.session) {
      const loginEmail = email.trim();
      const loginPassword = mode === "owner" ? ownerPassword.trim() : password.trim();

      if (!loginEmail || !loginPassword) {
        setLoading(false);
        toast.error("OTP verified, but login session could not be restored. Please log in again.");
        resetToNormal();
        return;
      }

      const { error: restoreError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });

      if (sessionError || restoreError) {
        setLoading(false);
        toast.error("OTP verified, but admin session restore failed. Please log in again.");
        resetToNormal();
        return;
      }
    }

    await registerDeviceAndNotify(loggedInUserId);
    setLoading(false);
    toast.success("Logged in successfully!");
    navigate("/admin/overview");
  };

  // ─── Owner Login Step 1: Email + Password ───
  const handleOwnerCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);

    if (email.trim().toLowerCase() !== SUPER_ADMIN_EMAIL) {
      setLoading(false);
      toast.error("This is not an Owner account.");
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim(),
    });

    if (error || !data.user) {
      setLoading(false);
      toast.error("Incorrect email or password.");
      return;
    }

    setLoggedInUserId(data.user.id);
    await supabase.auth.signOut();
    setStep("owner_phone");
    setLoading(false);
    toast.success("Email verified! Now enter your phone number and password.");
  };

  // ─── Owner Login Step 2: Phone + Password ───
  const handleOwnerPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !ownerPassword.trim()) return;
    setLoading(true);

    // Verify phone is authorized
    const { data: deviceCheck } = await supabase.functions.invoke("admin-otp", {
      body: { action: "check_device", phone: phone.trim(), device_fingerprint: getDeviceFingerprint() },
    });

    if (deviceCheck?.blocked) {
      setLoading(false);
      setIsLocked(true);
      toast.error("This device has been blocked.");
      return;
    }

    if (!deviceCheck?.authorized) {
      setLoading(false);
      toast.error("This phone number is not authorized.");
      return;
    }

    // Re-sign in with email + password from this step
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: ownerPassword.trim(),
    });

    if (error || !data.user) {
      setLoading(false);
      toast.error("Incorrect password.");
      return;
    }

    setLoggedInUserId(data.user.id);

    if (deviceCheck?.trusted) {
      await registerDeviceAndNotify(data.user.id);
      setLoading(false);
      toast.success("Logged in successfully!");
      navigate("/admin/overview");
      return;
    }

    // Send OTP
    const { data: otpRes } = await supabase.functions.invoke("admin-otp", {
      body: { action: "generate", phone: phone.trim() },
    });

    if (otpRes?.locked) {
      setLoading(false);
      setIsLocked(true);
      toast.error(`Too many attempts. Please try again after ${LOCKOUT_MINUTES} minutes.`);
      return;
    }

    if (otpRes?.success) {
      setOtpRemaining(otpRes.remaining ?? 2);
      setStep("owner_otp");
      setCountdown(300);
      setLoading(false);
      toast.success("OTP has been sent!");
    } else {
      setLoading(false);
      toast.error("Failed to send OTP.");
    }
  };

  // ─── Initial Setup: First-time password ───
  const handleInitialSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupPassword.trim() || !setupConfirm.trim()) return;
    if (setupPassword !== setupConfirm) {
      toast.error("Passwords do not match!");
      return;
    }
    if (setupPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);

    setLoading(false);
    toast.error("Initial setup is disabled. Please contact your administrator.");
    return;

    // Auto-login with the new password
    const { data, error } = await supabase.auth.signInWithPassword({
      email: SUPER_ADMIN_EMAIL,
      password: setupPassword,
    });

    if (error || !data.user) {
      setLoading(false);
      toast.error("Setup successful! Please log in now.");
      setStep("credentials");
      setEmail(SUPER_ADMIN_EMAIL);
      return;
    }

    await registerDeviceAndNotify(data.user.id);
    setLoading(false);
    toast.success("Admin setup complete! Logged in.");
    navigate("/admin/overview");
  };

  // ─── Forgot Password ───
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
      redirectTo: `${window.location.origin}/admin`,
    });
    setLoading(false);
    if (error) {
      toast.error("Failed to send reset link.");
    } else {
      toast.success("Password reset link has been sent to your email!");
      setStep("credentials");
    }
  };

  // ─── Resend OTP ───
  const resendOtp = async () => {
    setLoading(true);
    if (mode === "normal" && loggedInUserId) {
      const { data: deviceRes } = await supabase.functions.invoke("admin-otp", {
        body: {
          action: "check_device_by_user",
          user_id: loggedInUserId,
          device_fingerprint: getDeviceFingerprint(),
        },
      });
      setLoading(false);
      if (deviceRes?.locked) {
        setIsLocked(true);
        toast.error(`Too many attempts. Please try again after ${LOCKOUT_MINUTES} minutes.`);
      } else if (deviceRes?.otp_sent) {
        setOtpRemaining(deviceRes.remaining ?? 2);
        setCountdown(300);
        toast.success("New OTP has been sent!");
      } else {
        toast.error("Failed to send OTP.");
      }
    } else {
      const { data: otpRes } = await supabase.functions.invoke("admin-otp", {
        body: { action: "generate", phone: phone.trim() },
      });
      setLoading(false);
      if (otpRes?.locked) {
        setIsLocked(true);
        toast.error(`Too many attempts. Please try again after ${LOCKOUT_MINUTES} minutes.`);
      } else if (otpRes?.success) {
        setOtpRemaining(otpRes.remaining ?? 2);
        setCountdown(300);
        toast.success("New OTP has been sent!");
      } else {
        toast.error("Failed to send OTP.");
      }
    }
  };

  const formatCountdown = () => {
    const m = Math.floor(countdown / 60);
    const s = countdown % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const resetToNormal = () => {
    setMode("normal");
    setStep("credentials");
    setOtpValue("");
    setPhone("");
    setOwnerPassword("");
    setIsLocked(false);
    setLoggedInUserId(null);
    setPhoneHint("");
  };

  const switchToOwner = () => {
    setMode("owner");
    setStep("credentials");
    setOtpValue("");
    setPhone("");
    setOwnerPassword("");
    setIsLocked(false);
    setLoggedInUserId(null);
  };

  // ─── Render helpers ───
  const getTitle = () => {
    if (step === "initial_setup") return "Admin Setup";
    if (step === "forgot_password") return "Reset Password";
    if (mode === "owner") {
      if (step === "credentials") return "Owner Login";
      if (step === "owner_phone") return "Phone Verification";
      if (step === "owner_otp") return "OTP Verification";
    }
    if (step === "otp") return "OTP Verification";
    return "Admin Login";
  };

  const getDescription = () => {
    if (step === "initial_setup") return "Set your password for the first time";
    if (step === "forgot_password") return "Enter your email to receive a reset link";
    if (mode === "owner") {
      if (step === "credentials") return "Enter Owner email and password";
      if (step === "owner_phone") return "Enter your registered phone number and password";
      if (step === "owner_otp") return `Enter the 6-digit code sent to ${phone}`;
    }
    if (step === "otp") return `Enter the 6-digit code sent to ${phoneHint || "your phone"}`;
    return "Enter your email and password";
  };

  const renderOtpForm = (onSubmit: (e: React.FormEvent) => void) => (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="flex justify-center">
        <InputOTP maxLength={6} value={otpValue} onChange={setOtpValue} autoComplete="one-time-code">
          <InputOTPGroup>
            {[0, 1, 2, 3, 4, 5].map(i => <InputOTPSlot key={i} index={i} />)}
          </InputOTPGroup>
        </InputOTP>
      </div>

      {otpRemaining <= 1 && otpRemaining > 0 && !isLocked && (
        <p className="text-xs text-destructive flex items-center gap-1 justify-center">
          <AlertTriangle className="w-3 h-3" />
          Last attempt! Wrong again and you'll wait 15 minutes
        </p>
      )}

      <div className="text-center text-sm text-muted-foreground">
        {countdown > 0 ? (
          <span>Expires in: {formatCountdown()}</span>
        ) : (
          <button type="button" onClick={resendOtp} className="text-primary hover:underline" disabled={loading || isLocked}>
            Resend OTP
          </button>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={loading || otpValue.length !== 6 || isLocked}>
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Verify & Login
      </Button>
      <Button type="button" variant="ghost" className="w-full" onClick={resetToNormal}>
        <ArrowLeft className="w-4 h-4" />
        Go Back
      </Button>
    </form>
  );

  if (checkingAdmin) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center px-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            {step === "initial_setup" ? <KeyRound className="w-6 h-6 text-primary" /> : mode === "owner" ? <Crown className="w-6 h-6 text-primary" /> : <ShieldCheck className="w-6 h-6 text-primary" />}
          </div>
          <CardTitle className="text-xl font-display">{getTitle()}</CardTitle>
          <CardDescription>{getDescription()}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLocked && (
            <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
              <p className="text-sm text-destructive">
                Account locked. Please try again after 15 minutes.
                <br />
                <span className="text-xs">Support: 09647101501</span>
              </p>
            </div>
          )}

          {/* ─── Initial Setup ─── */}
          {step === "initial_setup" && (
            <form onSubmit={handleInitialSetup} className="space-y-4">
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="password" placeholder="New Password" value={setupPassword} onChange={(e) => setSetupPassword(e.target.value)} className="pl-10" required autoFocus />
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="password" placeholder="Confirm Password" value={setupConfirm} onChange={(e) => setSetupConfirm(e.target.value)} className="pl-10" required />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Set Password
              </Button>
            </form>
          )}

          {/* ─── Forgot Password ─── */}
          {step === "forgot_password" && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="email" placeholder="admin@example.com" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} className="pl-10" required autoFocus />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Send Reset Link
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={() => setStep("credentials")}>
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </Button>
            </form>
          )}

          {/* ─── Normal Login: Email + Password ─── */}
          {step === "credentials" && mode === "normal" && (
            <form onSubmit={handleNormalLogin} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="email" placeholder="admin@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10" required autoFocus disabled={isLocked} />
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10" required disabled={isLocked} />
              </div>
              <Button type="submit" className="w-full" disabled={loading || isLocked}>
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Login
              </Button>
              <div className="flex items-center justify-center text-xs pt-1">
                <button type="button" onClick={() => { setStep("forgot_password"); setForgotEmail(email); }} className="text-muted-foreground hover:text-primary hover:underline transition-colors">
                  Forgot password?
                </button>
              </div>
            </form>
          )}

          {/* ─── Normal OTP ─── */}
          {step === "otp" && mode === "normal" && renderOtpForm(handleOtpVerify)}

          {/* ─── Owner Login Step 1: Email + Password ─── */}
          {step === "credentials" && mode === "owner" && (
            <form onSubmit={handleOwnerCredentials} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="email" placeholder="owner@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10" required autoFocus disabled={isLocked} />
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10" required disabled={isLocked} />
              </div>
              <Button type="submit" className="w-full" disabled={loading || isLocked}>
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Next
              </Button>
              <Button type="button" variant="ghost" className="w-full text-sm" onClick={resetToNormal}>
                <ArrowLeft className="w-4 h-4" />
                Back to Regular Login
              </Button>
            </form>
          )}

          {/* ─── Owner Login Step 2: Phone + Password ─── */}
          {step === "owner_phone" && (
            <form onSubmit={handleOwnerPhone} className="space-y-4">
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} className="pl-10" required autoFocus disabled={isLocked} />
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="password" placeholder="Password" value={ownerPassword} onChange={(e) => setOwnerPassword(e.target.value)} className="pl-10" required disabled={isLocked} />
              </div>
              <Button type="submit" className="w-full" disabled={loading || isLocked}>
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Verify
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={resetToNormal}>
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </Button>
            </form>
          )}

          {/* ─── Owner OTP ─── */}
          {step === "owner_otp" && renderOtpForm(handleOtpVerify)}
        </CardContent>
      </Card>
    </div>
  );
}
// 🔒 DO_NOT_MODIFY END