"use client";

import Link from "next/link";
import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { Pencil, X, Check, Mail, Phone, User as UserIcon, LogOut, ChevronLeft, Camera, AlertTriangle } from "lucide-react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { clearAuth, getStoredUser, updateStoredUser } from "@/lib/auth";
import { getProfile, updateProfile, uploadProfileImage, type Profile } from "@/lib/api";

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

  const phoneContainerRef = useRef<HTMLDivElement>(null);
  const phoneDialCodeRef = useRef("91");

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
    "w-full rounded-2xl border border-gray-200 bg-white py-4 px-5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-50 transition-all duration-200";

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

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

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
    <div className="min-h-screen bg-gray-50/50 pb-20">
      <div className="container mx-auto max-w-3xl px-4 pt-12">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-orange-600 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to store
          </Link>
          <button
            onClick={handleLogout}
            className="text-sm font-bold text-gray-400 hover:text-red-500 flex items-center gap-2 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {/* Profile Card */}
        <div className="rounded-3xl bg-white shadow-sm border border-gray-100 overflow-hidden">
          {/* Top Banner/Header */}
          <div className="bg-gray-900 p-8 md:p-12 text-white">
            <div className="flex flex-col items-center gap-4">
              {/* Circular Profile Image */}
              <div className="relative group">
                <div className="h-28 w-28 rounded-full bg-white/10 backdrop-blur-md border-4 border-white/20 flex items-center justify-center overflow-hidden">
                  {profileImage || profile.profile_image_url ? (
                    <img src={profileImage || profile.profile_image_url || ""} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl font-black text-white">
                      {profile.full_name ? getInitials(profile.full_name) : ""}
                    </span>
                  )}
                  {uploadingImage && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
                      <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
                {editing && (
                  <label className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-orange-600 text-white shadow-lg hover:bg-orange-700 transition-all">
                    <Camera className="h-4 w-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </label>
                )}
              </div>
              <div className="text-center">
                <h1 className="text-3xl font-black">{profile.full_name || "Account User"}</h1>
                <p className="mt-1 text-gray-400 font-medium flex items-center justify-center gap-2">
                  <Mail className="h-4 w-4" />
                  {profile.email}
                </p>
              </div>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white hover:bg-orange-700 transition-all"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          <div className="p-8 md:p-12">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-xl font-black text-gray-900">Personal Information</h2>
              {editing && (
                <span className="rounded-full bg-orange-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-600">
                  Editing
                </span>
              )}
            </div>

            {success && (
              <div className="mb-6 rounded-2xl bg-green-50 px-4 py-3 text-sm font-bold text-green-700 flex items-center gap-2">
                <Check className="h-5 w-5" />
                {success}
              </div>
            )}
            {error && (
              <div className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 flex items-center gap-2">
                <X className="h-5 w-5" />
                {error}
              </div>
            )}

            {!editing && (!profile.gender || !profile.dob) && (
              <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm font-bold text-amber-700 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 flex-shrink-0" />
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
              <form onSubmit={handleSave} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Email Address</label>
                    <input
                      type="email"
                      readOnly
                      value={email}
                      className={`${inputClass} bg-gray-50 cursor-not-allowed text-gray-500`}
                      title="Email address cannot be changed"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Phone</label>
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
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Gender</label>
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
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Date of Birth</label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 md:flex-none rounded-2xl bg-gray-900 px-10 py-4 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60 transition-all"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={saving}
                    className="flex-1 md:flex-none rounded-2xl border-2 border-gray-100 px-10 py-4 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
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
                  icon={<UserIcon className="h-4 w-4" />}
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link href="/cart" className="text-sm font-bold text-orange-600 hover:underline">
            View My Shopping Cart
          </Link>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value, icon }: { label: string; value?: string | null; icon: React.ReactNode }) {
  return (
    <div className="group">
      <dt className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400 transition-colors group-hover:text-orange-600">
        {icon}
        {label}
      </dt>
      <dd className="mt-2 text-lg font-bold text-gray-900">{value || "—"}</dd>
    </div>
  );
}
