"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { Eye, EyeOff, Lock, Mail, ArrowLeft, ShieldCheck, AlertTriangle, Smartphone } from "lucide-react";
import { login, loginVerifyOtp, loginSendVerifyOtp, loginVerifyEmail, loginSendEmailOtp, loginSendMobileOtp } from "@/lib/api";
import { saveAuth } from "@/lib/auth";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Step state
  const [step, setStep] = useState<"credentials" | "choose-method" | "verify-email-otp" | "login-otp">("credentials");
  const [selectedMethod, setSelectedMethod] = useState<"email" | "mobile" | null>(null);

  // OTP input state
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpTimer, setOtpTimer] = useState(300); // 5 minutes countdown
  const [resendCooldown, setResendCooldown] = useState(0); // 30s resend cooldown
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const registered = searchParams.get("registered") === "1";
  const redirectUrl = searchParams.get("redirect") || "/category/men";
  const isEmailVerifyStep = step === "verify-email-otp";

  // OTP countdown timer
  useEffect(() => {
    if ((step !== "verify-email-otp" && step !== "login-otp") || otpTimer <= 0) return;
    const interval = setInterval(() => {
      setOtpTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [step, otpTimer]);

  // Resend cooldown timer (30s)
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Auto-focus first OTP input
  useEffect(() => {
    if (step === "verify-email-otp" || step === "login-otp") {
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    }
  }, [step]);

  function formatTimer(seconds: number) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  function handleOtpChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-advance to next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === "Enter") {
      handleVerifyOtp();
    }
  }

  async function handleCredentialsSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const result = await login({ email, password });

      if (!result.success) {
        setError(result.message || "Login failed.");
        return;
      }

      // Direct login without OTP (e.g. for admin@mababa.store)
      if (result.data?.session && result.data?.user) {
        saveAuth(result.data.session, result.data.user);
        router.push(redirectUrl);
        return;
      }

      if (result.data?.emailNotVerified) {
        // Email not verified — need to verify first
        setError("");
        const otpResult = await loginSendVerifyOtp(email);
        if (!otpResult.success) {
          setError(otpResult.message || "Failed to send verification OTP.");
          return;
        }
        setStep("verify-email-otp");
        setOtpTimer(300);
        setResendCooldown(30);
      } else if (result.data?.otpMethodRequired) {
        // Credentials valid — show OTP method chooser
        setStep("choose-method");
        setSelectedMethod(null);
      } else if (result.data?.otpSent) {
        // Legacy fallback — OTP already sent to email
        setStep("login-otp");
        setOtpTimer(300);
      } else {
        setError("Unexpected response from server.");
      }
    } catch {
      setError("Server error. Please contact the administrator.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSendOtp() {
    if (!selectedMethod) return;

    setError("");
    setIsSubmitting(true);

    try {
      let result;
      if (selectedMethod === "email") {
        result = await loginSendEmailOtp(email);
      } else {
        result = await loginSendMobileOtp(email);
      }

      if (!result.success) {
        setError(result.message || "Failed to send OTP.");
        return;
      }

      setStep("login-otp");
      setOtpTimer(300);
      setResendCooldown(30);
      setOtp(["", "", "", "", "", ""]);
    } catch {
      setError("Server error. Please contact the administrator.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyOtp() {
    const otpString = otp.join("");
    if (otpString.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      if (isEmailVerifyStep) {
        // Verify email OTP — will set email_verified=true and return session
        const result = await loginVerifyEmail(email, otpString);
        if (!result.success || !result.data?.session) {
          setError(result.message || "Verification failed.");
          return;
        }
        saveAuth(result.data.session, result.data.user);
        router.push(redirectUrl);
      } else {
        // Verify login OTP (works for both email & mobile OTP)
        const result = await loginVerifyOtp(email, otpString);
        if (!result.success || !result.data?.session) {
          setError(result.message || "Verification failed.");
          return;
        }
        saveAuth(result.data.session, result.data.user);
        router.push(redirectUrl);
      }
    } catch {
      setError("Server error. Please contact the administrator.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0) return;
    setError("");
    setIsSubmitting(true);

    try {
      if (isEmailVerifyStep) {
        const result = await loginSendVerifyOtp(email);
        if (!result.success) {
          setError(result.message || "Failed to resend verification OTP.");
          return;
        }
      } else {
        // Resend OTP using the previously selected method
        let result;
        if (selectedMethod === "email") {
          result = await loginSendEmailOtp(email);
        } else {
          result = await loginSendMobileOtp(email);
        }
        if (!result.success) {
          setError(result.message || "Failed to resend OTP.");
          return;
        }
      }
      setOtpTimer(300);
      setResendCooldown(30);
      setOtp(["", "", "", "", "", ""]);
      otpRefs.current[0]?.focus();
    } catch {
      setError("Server error. Please contact the administrator.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-100 transition-all duration-200";

  // ─── Choose OTP Method Step ─────────────────────────
  if (step === "choose-method") {
    return (
      <div className="w-full max-w-md">
        <div className="mb-8 text-center flex flex-col items-center">
          <Link href="/" className="inline-flex flex-col items-center group">
            <div className="relative h-16 w-16 mb-3 rounded-2xl overflow-hidden shadow-sm border border-rose-100 group-hover:scale-105 transition-transform duration-300">
              <Image
                src="/logo.png"
                alt="Ma Baba Cloth Store Logo"
                width={64}
                height={64}
                className="h-full w-full object-cover"
                priority
              />
            </div>
            <span className="bg-gradient-to-br from-gray-900 via-orange-600 to-red-600 bg-clip-text text-2xl font-black tracking-tighter text-transparent">
              Ma Baba Cloth Store
            </span>
          </Link>
          <h1 className="mt-6 text-2xl font-black text-gray-900">Choose OTP Method</h1>
          <p className="mt-2 text-sm text-gray-500">
            Select how you want to receive the verification code
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-center">
            <ShieldCheck className="h-10 w-10 text-orange-600" />
          </div>

          {/* Email OTP Option */}
          <button
            type="button"
            onClick={() => setSelectedMethod("email")}
            className={`w-full rounded-xl border-2 p-5 text-left transition-all duration-200 mb-4 ${
              selectedMethod === "email"
                ? "border-orange-500 bg-orange-50 shadow-sm"
                : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                selectedMethod === "email" ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-500"
              } transition-colors duration-200`}>
                <Mail className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-900">Email OTP</p>
                <p className="text-sm text-gray-500">Receive code at your email address</p>
              </div>
              <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                selectedMethod === "email" ? "border-orange-500 bg-orange-500" : "border-gray-300"
              }`}>
                {selectedMethod === "email" && (
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </div>
          </button>

          {/* Mobile OTP Option */}
          <button
            type="button"
            onClick={() => setSelectedMethod("mobile")}
            className={`w-full rounded-xl border-2 p-5 text-left transition-all duration-200 ${
              selectedMethod === "mobile"
                ? "border-orange-500 bg-orange-50 shadow-sm"
                : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                selectedMethod === "mobile" ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-500"
              } transition-colors duration-200`}>
                <Smartphone className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-900">Mobile OTP</p>
                <p className="text-sm text-gray-500">Receive code on your registered mobile</p>
              </div>
              <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                selectedMethod === "mobile" ? "border-orange-500 bg-orange-500" : "border-gray-300"
              }`}>
                {selectedMethod === "mobile" && (
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </div>
          </button>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-center text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            onClick={handleSendOtp}
            disabled={isSubmitting || !selectedMethod}
            className="mt-6 w-full rounded-xl bg-gray-900 py-3.5 text-sm font-bold uppercase tracking-widest text-white hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isSubmitting ? "Sending OTP…" : "Send OTP"}
          </button>

          <div className="mt-6 border-t border-gray-100 pt-4 text-center">
            <button
              onClick={() => {
                setStep("credentials");
                setError("");
                setSelectedMethod(null);
              }}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </button>
          </div>
        </div>

        <p className="mt-6 text-center">
          <Link href="/" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
            ← Back to store
          </Link>
        </p>
      </div>
    );
  }

  // ─── OTP Step ───────────────────────────────────────
  if (step === "verify-email-otp" || step === "login-otp") {
    return (
      <div className="w-full max-w-md">
        <div className="mb-8 text-center flex flex-col items-center">
          <Link href="/" className="inline-flex flex-col items-center group">
            <div className="relative h-16 w-16 mb-3 rounded-2xl overflow-hidden shadow-sm border border-rose-100 group-hover:scale-105 transition-transform duration-300">
              <Image
                src="/logo.png"
                alt="Ma Baba Cloth Store Logo"
                width={64}
                height={64}
                className="h-full w-full object-cover"
                priority
              />
            </div>
            <span className="bg-gradient-to-br from-gray-900 via-orange-600 to-red-600 bg-clip-text text-2xl font-black tracking-tighter text-transparent">
              Ma Baba Cloth Store
            </span>
          </Link>
          {isEmailVerifyStep ? (
            <>
              <h1 className="mt-6 text-2xl font-black text-gray-900">Verify Your Email</h1>
              <p className="mt-2 text-sm text-gray-500">
                Your email is not verified. We sent a 6-digit code to{" "}
                <span className="font-bold text-gray-700">{email}</span>
              </p>
            </>
          ) : selectedMethod === "mobile" ? (
            <>
              <h1 className="mt-6 text-2xl font-black text-gray-900">Verify OTP</h1>
              <p className="mt-2 text-sm text-gray-500">
                A 6-digit code was sent to your registered mobile number
              </p>
            </>
          ) : (
            <>
              <h1 className="mt-6 text-2xl font-black text-gray-900">Verify OTP</h1>
              <p className="mt-2 text-sm text-gray-500">
                A 6-digit code was sent to <span className="font-bold text-gray-700">{email}</span>
              </p>
            </>
          )}
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          <div className="mb-6 text-center">
            <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
              isEmailVerifyStep ? 'bg-red-50' : 'bg-orange-50'
            }`}>
              {isEmailVerifyStep ? (
                <AlertTriangle className="h-8 w-8 text-red-500" />
              ) : (
                <ShieldCheck className="h-8 w-8 text-orange-600" />
              )}
            </div>
            {isEmailVerifyStep && (
              <p className="text-xs font-medium text-red-500 mb-2">
                Email verification required before login
              </p>
            )}
            {selectedMethod === "mobile" && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                <Smartphone className="h-3.5 w-3.5" />
                SMS OTP
              </div>
            )}
            {selectedMethod === "email" && !isEmailVerifyStep && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                <Mail className="h-3.5 w-3.5" />
                Email OTP
              </div>
            )}
          </div>

          <div className="mb-6">
            <label className="mb-3 block text-center text-sm font-bold text-gray-700">
              Enter verification code
            </label>
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { otpRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  className="h-12 w-10 rounded-xl border border-gray-200 text-center text-lg font-bold text-gray-900 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100 transition-all duration-200 sm:h-14 sm:w-12"
                />
              ))}
            </div>
          </div>

          <div className="mb-4 text-center">
            {otpTimer > 0 ? (
              <p className="text-sm text-gray-400">
                Code expires in <span className="font-bold text-orange-600">{formatTimer(otpTimer)}</span>
              </p>
            ) : (
              <p className="text-sm font-medium text-red-500">Code expired. Request a new one.</p>
            )}
          </div>

          {error && (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-center text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            onClick={handleVerifyOtp}
            disabled={isSubmitting || otp.join("").length !== 6}
            className="w-full rounded-xl bg-gray-900 py-3.5 text-sm font-bold uppercase tracking-widest text-white hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isSubmitting ? "Verifying…" : isEmailVerifyStep ? "Verify Email & Login" : "Verify & Login"}
          </button>

          <div className="mt-4 text-center">
            {resendCooldown > 0 ? (
              <p className="text-sm text-gray-400">
                Resend available in{' '}
                <span className="font-bold text-orange-600">{resendCooldown}s</span>
              </p>
            ) : (
              <button
                onClick={handleResendOtp}
                disabled={isSubmitting}
                className="text-sm font-bold text-orange-600 hover:text-orange-700 transition-colors underline underline-offset-2"
              >
                {isSubmitting ? "Sending…" : otpTimer <= 0 ? "Resend OTP" : "Resend OTP"}
              </button>
            )}
          </div>

          <div className="mt-6 border-t border-gray-100 pt-4 text-center">
            <button
              onClick={() => {
                if (isEmailVerifyStep) {
                  setStep("credentials");
                } else {
                  setStep("choose-method");
                }
                setError("");
                setOtp(["", "", "", "", "", ""]);
                setResendCooldown(0);
              }}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              {isEmailVerifyStep ? "Back to login" : "Back to OTP methods"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center">
          <Link href="/" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
            ← Back to store
          </Link>
        </p>
      </div>
    );
  }

  // ─── Credentials Step ───────────────────────────────
  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center flex flex-col items-center">
        <Link href="/" className="inline-flex flex-col items-center group">
          <div className="relative h-16 w-16 mb-3 rounded-2xl overflow-hidden shadow-sm border border-rose-100 group-hover:scale-105 transition-transform duration-300">
            <Image
              src="/logo.png"
              alt="Ma Baba Cloth Store Logo"
              width={64}
              height={64}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <span className="bg-gradient-to-br from-gray-900 via-orange-600 to-red-600 bg-clip-text text-2xl font-black tracking-tighter text-transparent">
            Ma Baba Cloth Store
          </span>
        </Link>
        <h1 className="mt-6 text-2xl font-black text-gray-900">Welcome back</h1>
        <p className="mt-2 text-sm text-gray-500">Sign in to continue shopping</p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
        {registered && (
          <p className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
            Account created. Please sign in.
          </p>
        )}

        <form onSubmit={handleCredentialsSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-gray-700">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-gray-700">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pr-12`}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <div className="mt-1.5 text-right">
              <Link href="/forgot-password" className="text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors">
                Forgot Password?
              </Link>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-gray-900 py-3.5 text-sm font-bold uppercase tracking-widest text-white hover:bg-orange-600 disabled:opacity-60 transition-all duration-200"
          >
            {isSubmitting ? "Verifying…" : "Continue"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-bold text-orange-600 hover:text-orange-700 transition-colors">
            Create one
          </Link>
        </p>
      </div>

      <p className="mt-6 text-center">
        <Link href="/" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
          ← Back to store
        </Link>
      </p>
    </div>
  );
}
