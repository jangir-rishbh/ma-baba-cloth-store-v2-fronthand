"use client";

import Link from "next/link";
import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { Pencil, X, Check, Mail, Phone, User as UserIcon, LogOut, ChevronLeft, Camera, AlertTriangle, CalendarDays, Lock, Bell, ChevronRight, ShieldCheck, KeyRound, Eye, EyeOff, Loader2, CheckCircle2, MapPin } from "lucide-react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { clearAuth, getStoredUser, updateStoredUser } from "@/lib/auth";
import { getProfile, updateProfile, uploadProfileImage, changePassword, type Profile } from "@/lib/api";

const PASSWORD_POLICY = {
  minLength: 8,
  hasUppercase: /[A-Z]/,
  hasLowercase: /[a-z]/,
  hasNumber: /\d/,
  hasSpecial: /[^A-Za-z0-9]/,
};

type PasswordChecks = {
  length: boolean;
  uppercase: boolean;
  lowercase: boolean;
  number: boolean;
  special: boolean;
};

function getPasswordChecks(password: string): PasswordChecks {
  return {
    length: password.length >= PASSWORD_POLICY.minLength,
    uppercase: PASSWORD_POLICY.hasUppercase.test(password),
    lowercase: PASSWORD_POLICY.hasLowercase.test(password),
    number: PASSWORD_POLICY.hasNumber.test(password),
    special: PASSWORD_POLICY.hasSpecial.test(password),
  };
}

function isPasswordValid(checks: PasswordChecks): boolean {
  return Object.values(checks).every(Boolean);
}

const GENDER_OPTIONS = [
  { value: "", label: "Select gender" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [dob, setDob] = useState("");

  // Change password form state
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const phoneContainerRef = useRef<HTMLDivElement>(null);
  const phoneDialCodeRef = useRef("91");

  // Account settings (notification preferences, persisted locally)
  const [notifications, setNotifications] = useState({ orderUpdates: true, emailOffers: true });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("profile-notifications");
      if (saved) setNotifications({ orderUpdates: true, emailOffers: true, ...JSON.parse(saved) });
    } catch {
      // ignore invalid saved value
    }
  }, []);

  function toggleNotification(key: keyof typeof notifications) {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    try {
      localStorage.setItem("profile-notifications", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  // Format phone display with space between dial code and number
  const formatPhoneDisplay = (e164: string): string => {
    const digits = e164.replace(/[^0-9]/g, "");
    const dialCode = phoneDialCodeRef.current;
    if (!digits || !dialCode) return digits;
    const number = digits.slice(dialCode.length);
    if (!number) return dialCode;
    return `${dialCode} ${number}`;
  };

  // Directly update the input element's value to show space between dial code and number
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

  // Force formatted display whenever phone state changes
  useLayoutEffect(() => {
    updatePhoneDisplay();
  }, [phone]);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !profile?.email) return;

    // Check file size (50KB limit)
    if (file.size > MAX_IMAGE_SIZE) {
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      setError(`Image size (${sizeInMB}MB) exceeds the 2MB limit. Please upload a smaller image.`);
      // Reset the file input
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setProfileImage(reader.result as string);
    reader.readAsDataURL(file);

    setUploadingImage(true);
    try {
      const result = await uploadProfileImage(profile.email, file);
      if (result.success && result.data) {
        setProfile(result.data);
        syncForm(result.data);
        updateStoredUser(result.data);
        setSuccess("Profile image updated.");
      } else {
        setError(result.message || "Failed to upload image.");
        setProfileImage(null);
      }
    } catch {
      setError("Failed to upload image.");
      setProfileImage(null);
    } finally {
      setUploadingImage(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white py-3 px-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-50 transition-all duration-200";

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored?.email) {
      router.replace("/login");
      return;
    }

    const cachedUser: Profile = stored;
    const userEmail = cachedUser.email;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const result = await getProfile(userEmail);
        if (!result.success || !result.data) {
          setProfile(cachedUser);
          syncForm(cachedUser);
          setError(result.message || "Could not load profile.");
          return;
        }
        setProfile(result.data);
        syncForm(result.data);
        updateStoredUser(result.data);
      } catch {
        setProfile(cachedUser);
        syncForm(cachedUser);
        setError("Could not connect to server.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [router]);

  function syncForm(p: Profile) {
    setFullName(p.full_name || "");
    setEmail(p.email || "");
    setPhone(p.phone || "");
    setGender(p.gender || "");
    setDob(p.dob || "");
  }

  function handleCancelEdit() {
    if (profile) syncForm(profile);
    setEditing(false);
    setError("");
    setSuccess("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile?.email) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const result = await updateProfile(profile.email, {
        fullName,
        phone,
        gender,
        dob,
        email: email !== profile.email ? email : undefined,
      });

      if (!result.success || !result.data) {
        setError(result.message || "Could not save profile.");
        return;
      }

      setProfile(result.data);
      syncForm(result.data);
      updateStoredUser(result.data);
      setEditing(false);
      setSuccess("Profile updated successfully.");
    } catch {
      setError("Could not connect to server.");
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    clearAuth();
    router.push("/login");
  }

  function handleToggleChangePassword() {
    setShowChangePassword((prev) => !prev);
    setPasswordError("");
    setPasswordSuccess("");
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!profile?.email) return;

    setPasswordError("");
    setPasswordSuccess("");

    const checks = getPasswordChecks(newPassword);

    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }
    if (!isPasswordValid(checks)) {
      setPasswordError(
        "New password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("New password must be different from your current password.");
      return;
    }

    setChangingPassword(true);
    try {
      const result = await changePassword(profile.email, {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (!result.success) {
        setPasswordError(result.message || "Could not change password.");
        return;
      }

      setPasswordSuccess("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch {
      setPasswordError("Could not connect to server.");
    } finally {
      setChangingPassword(false);
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const newPasswordChecks = getPasswordChecks(newPassword);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50/50">
        <div className="flex flex-col items-center">
          <div className="h-10 w-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50/80 to-white pb-16">
      <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Top bar */}
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-400 hover:text-orange-600 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to store
          </Link>
          <button
            onClick={handleLogout}
            className="text-sm font-bold text-gray-400 hover:text-red-500 flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {/* Profile Header — compact premium banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 shadow-sm">
          {/* Decorative glows */}
          <div className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-orange-500/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-white/5 blur-2xl" />

          <div className="relative flex flex-col items-center gap-2 py-6 px-4 text-white">
            {/* Circular Profile Image */}
            <div className="relative">
              <div className="h-20 w-20 rounded-full bg-white/10 backdrop-blur-md ring-4 ring-white/10 flex items-center justify-center overflow-hidden shadow-xl shadow-black/20">
                {profileImage || profile.profile_image_url ? (
                  <img src={profileImage || profile.profile_image_url || ""} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-2xl font-black text-white">
                    {profile.full_name ? getInitials(profile.full_name) : ""}
                  </span>
                )}
                {uploadingImage && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              {editing && (
                <label className="absolute bottom-0 right-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-orange-600 text-white shadow-lg hover:bg-orange-700 transition-all">
                  <Camera className="h-3.5 w-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              )}
            </div>
            <h1 className="text-xl font-bold tracking-tight">{profile.full_name || "Account User"}</h1>
            <p className="flex items-center gap-1.5 text-[13px] font-medium text-gray-400">
              <Mail className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate max-w-[260px]">{profile.email}</span>
            </p>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="mt-1.5 inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-6 py-2 text-xs font-semibold text-white backdrop-blur hover:bg-white/20 transition-all duration-200"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Personal Information card */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-50 px-5 py-4 sm:px-6">
            <h2 className="text-base font-bold text-gray-900">Personal Information</h2>
            {editing && (
              <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-600">
                Editing
              </span>
            )}
          </div>

          <div className="p-5 sm:p-6">
            {success && (
              <div className="mb-4 rounded-lg bg-green-50 px-4 py-2.5 text-xs font-semibold text-green-700 flex items-center gap-2">
                <Check className="h-4 w-4" />
                {success}
              </div>
            )}
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600 flex items-center gap-2">
                <X className="h-4 w-4" />
                {error}
              </div>
            )}

            {!editing && (!profile.gender || !profile.dob) && (
              <div className="mb-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-semibold text-amber-700 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                <span>
                  Your profile is incomplete. Please{" "}
                  <button onClick={() => setEditing(true)} className="underline hover:text-amber-900">
                    edit your profile
                  </button>{" "}
                  to add your gender and date of birth.
                </span>
              </div>
            )}

            {editing ? (
              <form onSubmit={handleSave} className="space-y-5">
                <div className="grid gap-5 grid-cols-1 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Email Address</label>
                    <input
                      type="email"
                      readOnly
                      value={email}
                      className={`${inputClass} bg-gray-50 cursor-not-allowed text-gray-500`}
                      title="Email address cannot be changed"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Phone</label>
                    <div ref={phoneContainerRef}>
                      <PhoneInput
                        country="in"
                        value={phone.replace(/[^0-9]/g, "")}
                        onChange={(value, countryData) => {
                          const digits = value.replace(/\s/g, "");
                          phoneDialCodeRef.current = (countryData as { dialCode?: string })?.dialCode || "91";
                          setPhone(`+${digits}`);
                        }}
                        enableSearch={true}
                        autoFormat={false}
                        inputProps={{
                          id: "profile-phone",
                          autoComplete: "tel",
                        }}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className={inputClass}
                    >
                      {GENDER_OPTIONS.map((opt) => (
                        <option key={opt.value || "empty"} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Date of Birth</label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 md:flex-none rounded-xl bg-gray-900 px-8 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60 transition-all"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={saving}
                    className="flex-1 md:flex-none rounded-xl border-2 border-gray-100 px-8 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <InfoItem label="Full Name" value={profile.full_name} icon={<UserIcon className="h-4 w-4" />} />
                <InfoItem label="Email Address" value={profile.email} icon={<Mail className="h-4 w-4" />} />
                <InfoItem label="Phone Number" value={profile.phone} icon={<Phone className="h-4 w-4" />} />
                <InfoItem
                  label="Gender"
                  value={profile.gender ? profile.gender.replace(/_/g, " ") : "Not set"}
                  icon={<UserIcon className="h-4 w-4" />}
                />
                <InfoItem
                  label="Date of Birth"
                  value={profile.dob || "Not set"}
                  icon={<CalendarDays className="h-4 w-4" />}
                />
              </div>
            )}
          </div>
        </div>

        {/* Account Settings card */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-50 px-5 py-4 sm:px-6">
            <h2 className="text-base font-bold text-gray-900">Account Settings</h2>
            <ShieldCheck className="h-4 w-4 text-gray-300" />
          </div>

          <div className="divide-y divide-gray-50">
            {/* Saved Addresses */}
            <Link
              href="/addresses"
              className="group flex w-full items-center gap-4 px-5 py-3.5 sm:px-6 transition-colors hover:bg-gray-50/70 text-left"
            >
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white text-gray-500 shadow-sm ring-1 ring-gray-100 transition-colors group-hover:bg-orange-600 group-hover:text-white">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">Saved Addresses</p>
                <p className="text-xs text-gray-400">Manage your delivery addresses</p>
              </div>
              <ChevronRight className="h-4 w-4 flex-shrink-0 text-gray-300 transition-all duration-200 group-hover:text-orange-600 group-hover:translate-x-0.5" />
            </Link>

            {/* Change Password */}
            <div>
              <button
                onClick={handleToggleChangePassword}
                className="group flex w-full items-center gap-4 px-5 py-3.5 sm:px-6 transition-colors hover:bg-gray-50/70 text-left"
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white text-gray-500 shadow-sm ring-1 ring-gray-100 transition-colors group-hover:bg-orange-600 group-hover:text-white">
                  <Lock className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900">Change Password</p>
                  <p className="text-xs text-gray-400">Update the password for your account</p>
                </div>
                <ChevronRight
                  className={`h-4 w-4 flex-shrink-0 text-gray-300 transition-all duration-200 group-hover:text-orange-600 ${
                    showChangePassword ? "rotate-90" : ""
                  }`}
                />
              </button>

              {showChangePassword && (
                <form
                  onSubmit={handleChangePassword}
                  className="space-y-4 border-t border-gray-50 bg-gray-50/60 px-5 py-5 sm:px-6"
                >
                  {passwordSuccess && (
                    <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2.5 text-xs font-semibold text-green-700">
                      <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                      {passwordSuccess}
                    </div>
                  )}
                  {passwordError && (
                    <div className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600">
                      <X className="h-4 w-4 flex-shrink-0" />
                      {passwordError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter your current password"
                        autoComplete="current-password"
                        className={`${inputClass} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                      >
                        {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter your new password"
                        autoComplete="new-password"
                        className={`${inputClass} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your new password"
                        autoComplete="new-password"
                        className={`${inputClass} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Password requirements checklist */}
                  {newPassword && (
                    <div className="rounded-xl border border-gray-100 bg-white p-3.5">
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        <KeyRound className="h-3.5 w-3.5" />
                        Password requirements
                      </p>
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        <RequirementCheck met={newPasswordChecks.length} label="Minimum 8 characters" />
                        <RequirementCheck met={newPasswordChecks.uppercase} label="Uppercase letter (A-Z)" />
                        <RequirementCheck met={newPasswordChecks.lowercase} label="Lowercase letter (a-z)" />
                        <RequirementCheck met={newPasswordChecks.number} label="Number (0-9)" />
                        <RequirementCheck met={newPasswordChecks.special} label="Special character (!@#$)" />
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={changingPassword}
                      className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60 transition-all"
                    >
                      {changingPassword ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        "Update Password"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleChangePassword}
                      disabled={changingPassword}
                      className="flex-1 md:flex-none rounded-xl border-2 border-gray-100 px-6 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-60 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Order updates toggle */}
            <div className="flex items-center gap-4 px-5 py-3.5 sm:px-6 transition-colors hover:bg-gray-50/70">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white text-gray-500 shadow-sm ring-1 ring-gray-100">
                <Bell className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">Order Updates</p>
                <p className="text-xs text-gray-400">Get notified about order & delivery status</p>
              </div>
              <ToggleSwitch
                checked={notifications.orderUpdates}
                onChange={() => toggleNotification("orderUpdates")}
                label="Order Updates"
              />
            </div>

            {/* Email offers toggle */}
            <div className="flex items-center gap-4 px-5 py-3.5 sm:px-6 transition-colors hover:bg-gray-50/70">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white text-gray-500 shadow-sm ring-1 ring-gray-100">
                <Mail className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">Email Offers & Promotions</p>
                <p className="text-xs text-gray-400">Stay up to date with sales and new arrivals</p>
              </div>
              <ToggleSwitch
                checked={notifications.emailOffers}
                onChange={() => toggleNotification("emailOffers")}
                label="Email Offers"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/cart" className="text-sm font-bold text-orange-600 hover:underline">
            View My Shopping Cart
          </Link>
        </div>
      </div>
    </div>
  );
}

function ToggleSwitch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-6 w-11 flex-shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${
        checked ? "bg-orange-600" : "bg-gray-200"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function InfoItem({ label, value, icon }: { label: string; value?: string | null; icon: React.ReactNode }) {
  return (
    <div className="group flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/60 p-4 transition-all duration-200 hover:border-orange-200 hover:bg-orange-50/40 hover:shadow-sm">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-white text-orange-600 shadow-sm ring-1 ring-gray-100 transition-colors group-hover:bg-orange-600 group-hover:text-white">
        {icon}
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{label}</dt>
        <dd className="mt-0.5 truncate text-sm font-semibold text-gray-900">{value || "—"}</dd>
      </div>
    </div>
  );
}

function RequirementCheck({ met, label }: { met: boolean; label: string }) {
  return (
    <div
      className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
        met ? "text-green-600" : "text-gray-400"
      }`}
    >
      <span
        className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
          met ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-300"
        }`}
      >
        {met ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
      </span>
      {label}
    </div>
  );
}
