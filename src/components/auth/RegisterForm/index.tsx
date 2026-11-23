"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { Eye, EyeOff, Lock, Mail, User, Check, ArrowRight, ArrowLeft, RefreshCw, Camera } from "lucide-react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { checkEmail, sendOtp, verifyOtp, signup, uploadProfileImage } from "@/lib/api";

export default function RegisterForm() {
  const router = useRouter();
  
  // Form state
  const [step, setStep] = useState(1); // 1: reg-details, 2: otp, 3: password
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  
  // Profile photo state
  const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  
  // UI state
  const [emailStatus, setEmailStatus] = useState<"idle" | "checking" | "available" | "exists">("idle");
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneContainerRef = useRef<HTMLDivElement>(null);
  const phoneDialCodeRef = useRef("91");

  // Directly update the input element's value to show space between dial code and number
  // This bypasses the library's internal value management which ignores our value prop
  const updatePhoneDisplay = () => {
    const container = phoneContainerRef.current;
    if (!container) return;
    const input = container.querySelector(".form-control") as HTMLInputElement | null;
    if (!input || !phone) return;
    const formatted = formatPhoneDisplay(phone);
    if (input.value !== formatted) {
      input.value = formatted;
    }
  };

  // Format phone display with space between dial code and number
  const formatPhoneDisplay = (e164: string): string => {
    const digits = e164.replace(/[^0-9]/g, "");
    const dialCode = phoneDialCodeRef.current;
    if (!digits || !dialCode) return digits;
    const number = digits.slice(dialCode.length);
    if (!number) return dialCode;
    return `${dialCode} ${number}`;
  };

  // Force formatted display whenever phone state changes
  useLayoutEffect(() => {
    updatePhoneDisplay();
  }, [phone]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-100";

  // Profile photo handler
  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      setError(`Image size exceeds 2MB limit. Please upload a smaller image.`);
      e.target.value = "";
      return;
    }

    setProfilePhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setProfilePhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
    setError("");
  };

  const removeProfilePhoto = () => {
    setProfilePhotoFile(null);
    setProfilePhotoPreview(null);
  };

  // Check email availability
  const handleCheckEmail = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter your email");
      return;
    }
    if (!trimmed.toLowerCase().endsWith("@gmail.com")) {
      setError("Please enter a valid Gmail address ending with @gmail.com");
      setEmailStatus("idle");
      return;
    }
    setError("");
    setEmailStatus("checking");
    
    try {
      const result = await checkEmail(email);
      if ((result as any).exists) {
        setEmailStatus("exists");
        setError("This email is already registered. Please use a different email.");
      } else {
        setEmailStatus("available");
      }
    } catch {
      setEmailStatus("idle");
      setError("Server error. Please contact the administrator.");
    }
  };

  // Step 1 → 2: Send OTP
  const handleSendOtp = async () => {
    if (!profilePhotoFile) {
      setError("Please select a profile photo");
      return;
    }
    if (!fullName.trim()) {
      setError("Please enter your full name");
      return;
    }
    if (!email.trim()) {
      setError("Please enter your email");
      return;
    }
    if (!phone.trim() || phone.length < 8) {
      setError("Please enter a valid phone number");
      return;
    }
    if (emailStatus !== "available") {
      setError("Please check your email first");
      return;
    }
    setError("");
    setOtpLoading(true);
    
    try {
      const result = await sendOtp(email);
      if (result.success) {
        setOtpSent(true);
        setStep(2);
        setResendCooldown(30);
      } else {
        setError(result.message || "Failed to send OTP");
      }
    } catch {
      setError("Failed to send OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      setError("Please enter complete 6-digit OTP");
      return;
    }
    setError("");
    setVerifyLoading(true);
    
    try {
      const result = await verifyOtp(email, otp);
      if (result.success) {
        setStep(3);
      } else {
        setError(result.message || "Invalid OTP");
      }
    } catch {
      setError("Failed to verify OTP. Please try again.");
    } finally {
      setVerifyLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setOtpLoading(true);
    setError("");
    
    try {
      await sendOtp(email);
      setResendCooldown(30);
      setOtp("");
    } catch {
      setError("Failed to resend OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  // Step 3: Create account
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signup({
        fullName,
        email,
        phone,
        password,
        emailVerified: true,
      });

      if (!result.success) {
        setError(result.message || "Registration failed");
        return;
      }

      // Upload profile photo if selected
      const userEmail = result.data?.user?.email || email;
      if (profilePhotoFile) {
        setUploadingPhoto(true);
        try {
          await uploadProfileImage(userEmail, profilePhotoFile);
        } catch {
          // Photo upload failed but account is created - still redirect
          console.error("Profile photo upload failed:", "could not upload");
        } finally {
          setUploadingPhoto(false);
        }
      }

      // Redirect to login after successful registration
      router.push("/login");
    } catch {
      setError("Server error. Please contact the administrator.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle OTP input
  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    
    const newOtp = otp.split("");
    newOtp[index] = value;
    const newOtpString = newOtp.join("");
    setOtp(newOtpString);
    
    // Auto focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  // Step indicators
  const steps = [
    { num: 1, label: "Details" },
    { num: 2, label: "Verify" },
    { num: 3, label: "Password" },
  ];

  const isFormValid = profilePhotoFile && fullName.trim() && email.trim() && phone.trim();

  return (
    <div className="w-full max-w-2xl">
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
        <h1 className="mt-6 text-2xl font-black text-gray-900">Create Account</h1>
        <p className="mt-2 text-sm text-gray-500">
          Join Ma Baba Cloth Store today
        </p>
      </div>

      {/* Step Indicator */}
      <div className="mb-8 flex items-center justify-center gap-2">
        {steps.map((s, i) => (
          <div key={s.num} className="flex items-center">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-all ${
                step > s.num
                  ? "bg-green-500 text-white"
                  : step === s.num
                  ? "bg-orange-500 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {step > s.num ? <Check className="h-4 w-4" /> : s.num}
            </div>
            {i < steps.length - 1 && (
              <div
                className={`mx-2 h-0.5 w-8 ${
                  step > s.num ? "bg-green-500" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
        {/* Step 1: Profile Photo, Full Name, Email (inline check), Phone */}
        {step === 1 && (
          <div className="space-y-6">
            {/* Profile Photo Upload */}
            <div className="flex flex-col items-center">
              <label className="relative group cursor-pointer">
                <div className="h-28 w-28 rounded-full border-4 border-gray-100 bg-gray-50 flex items-center justify-center overflow-hidden transition-all duration-200 group-hover:border-orange-300 group-hover:shadow-lg">
                  {profilePhotoPreview ? (
                    <img src={profilePhotoPreview} alt="Profile preview" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center text-gray-400">
                      <Camera className="h-8 w-8 mb-1" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Photo</span>
                    </div>
                  )}
                  {uploadingPhoto && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                      <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
                {!profilePhotoPreview && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 transition-all duration-200 group-hover:bg-black/5" />
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleProfilePhotoChange}
                />
              </label>
              {profilePhotoPreview ? (
                <button
                  type="button"
                  onClick={removeProfilePhoto}
                  className="mt-2 text-xs font-bold text-red-500 hover:text-red-700 transition-colors"
                >
                  Remove photo
                </button>
              ) : (
                <p className="mt-2 text-xs font-medium text-gray-400">
                  Profile photo <span className="text-red-500">*</span>
                </p>
              )}
            </div>

            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-sm font-bold text-gray-700">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </div>
            </div>

            {/* Email with inline check button */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-gray-700">
                Email
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailStatus("idle");
                      setError("");
                    }}
                    className={`${inputClass} pr-10`}
                    placeholder="you@example.com"
                    autoComplete="email"
                    disabled={emailStatus === "available"}
                  />
                  {emailStatus === "available" && (
                    <Check className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-green-500" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleCheckEmail}
                  disabled={emailStatus === "checking" || emailStatus === "available" || !email.trim()}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200 ${
                    emailStatus === "available"
                      ? "bg-green-500 text-white"
                      : emailStatus === "exists"
                      ? "bg-red-500 text-white"
                      : "bg-gray-900 text-white hover:bg-orange-600"
                  } disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap`}
                >
                  {emailStatus === "checking" ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Checking
                    </>
                  ) : emailStatus === "available" ? (
                    <>
                      <Check className="h-4 w-4" />
                      Verified
                    </>
                  ) : emailStatus === "exists" ? (
                    "Exists"
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Check
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Phone */}
            <div ref={phoneContainerRef}>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-bold text-gray-700">
                Mobile Number
              </label>
              <PhoneInput
                country="in"
                onChange={(value, countryData) => {
                  const digits = value.replace(/\s/g, "");
                  phoneDialCodeRef.current = (countryData as { dialCode?: string })?.dialCode || "91";
                  setPhone(`+${digits}`);
                }}
                enableSearch={true}
                autoFormat={false}
                inputProps={{
                  id: "phone",
                  required: true,
                  autoComplete: "tel",
                }}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            {/* Continue button — highlights when email is available */}
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={!isFormValid || emailStatus !== "available" || otpLoading}
              className={`group relative w-full overflow-hidden rounded-xl py-3.5 text-sm font-bold uppercase tracking-widest transition-all duration-300 ${
                emailStatus === "available"
                  ? "bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 text-white shadow-lg shadow-orange-200 hover:shadow-xl hover:shadow-orange-300 hover:scale-[1.02] active:scale-[0.98]"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              {/* Shimmer effect on highlight */}
              {emailStatus === "available" && (
                <span className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              )}
              <span className="relative z-10 flex items-center justify-center gap-2">
                {otpLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className={`h-4 w-4 transition-transform duration-300 ${
                      emailStatus === "available" ? "group-hover:translate-x-1" : ""
                    }`} />
                  </>
                )}
              </span>
            </button>

            {emailStatus === "idle" && isFormValid && (
              <p className="text-center text-xs text-gray-400">
                👆 Click <span className="font-semibold text-gray-600">Check</span> next to email field to verify availability
              </p>
            )}
          </div>
        )}

        {/* Step 2: OTP Verification */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
                <Mail className="h-8 w-8 text-orange-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Verify Your Email</h2>
              <p className="mt-2 text-sm text-gray-500">
                We sent a 6-digit code to<br />
                <span className="font-medium text-gray-700">{email}</span>
              </p>
            </div>

            {/* OTP Input */}
            <div className="flex justify-center gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <input
                  key={index}
                  ref={(el) => { otpRefs.current[index] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={otp[index] || ""}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className="h-12 w-12 rounded-xl border border-gray-200 text-center text-lg font-bold text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
                />
              ))}
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-gray-200 px-6 py-3.5 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                <ArrowLeft className="mr-2 inline h-4 w-4" />
                Back
              </button>
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={verifyLoading || otp.length !== 6}
                className="flex-1 rounded-xl bg-gray-900 py-3.5 text-sm font-bold uppercase tracking-widest text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {verifyLoading ? "Verifying..." : "Verify OTP"}
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || otpLoading}
                className="text-sm font-medium text-orange-600 hover:text-orange-700 disabled:text-gray-400"
              >
                <RefreshCw className={`mr-1 inline h-4 w-4 ${otpLoading ? "animate-spin" : ""}`} />
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Set Password */}
        {step === 3 && (
          <form onSubmit={handleCreateAccount} className="space-y-6">
            <div className="rounded-lg bg-green-50 p-3 text-center text-sm text-green-700">
              <Check className="mr-2 inline h-4 w-4" />
              Email verified successfully!
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-gray-700">
                Set Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pr-12`}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-bold text-gray-700">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`${inputClass} pr-12`}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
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
              className="w-full rounded-xl bg-gray-900 py-3.5 text-sm font-bold uppercase tracking-widest text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-orange-600 hover:text-orange-700">
            Login
          </Link>
        </p>
      </div>

      <p className="mt-6 text-center">
        <Link href="/" className="text-sm font-bold text-gray-500 hover:text-gray-900">
          ← Back to store
        </Link>
      </p>
    </div>
  );
}
