"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, X, Check } from "lucide-react";
import { clearAuth, getStoredUser, updateStoredUser } from "@/lib/auth";
import { getProfile, updateProfile, type Profile } from "@/lib/api";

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

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white py-3 px-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100";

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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading…</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Profile not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12 md:px-8">
      <div className="container mx-auto max-w-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-gray-900">Profile</h1>
            <p className="mt-2 text-gray-500">Your account details</p>
          </div>
          {!editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setSuccess("");
                setError("");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-700 hover:border-orange-300 hover:text-orange-600"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
          )}
        </div>

        {success && (
          <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
            {success}
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          {editing ? (
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-sm font-bold text-gray-700">
                  Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-gray-700">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-sm font-bold text-gray-700">
                  Phone number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                  placeholder="+91 9876543210"
                />
              </div>
              <div>
                <label htmlFor="gender" className="mb-1.5 block text-sm font-bold text-gray-700">
                  Gender
                </label>
                <select
                  id="gender"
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

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
                >
                  <Check className="h-4 w-4" />
                  {saving ? "Saving…" : "Save changes"}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-6 py-3 text-sm font-bold text-gray-700 hover:border-gray-300"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-bold text-gray-500">Name</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {profile.full_name || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-gray-500">Email</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {profile.email ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-gray-500">Phone number</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {profile.phone || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-gray-500">Gender</dt>
                <dd className="mt-1 text-lg font-semibold capitalize text-gray-900">
                  {profile.gender
                    ? profile.gender.replace(/_/g, " ")
                    : "—"}
                </dd>
              </div>
            </dl>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="mt-8 rounded-xl border border-gray-200 px-6 py-3 text-sm font-bold text-gray-700 hover:border-red-300 hover:text-red-600"
          >
            Log out
          </button>
        </div>

        <p className="mt-6">
          <Link href="/" className="text-sm font-bold text-gray-500 hover:text-gray-900">
            ← Back to store
          </Link>
        </p>
      </div>
    </div>
  );
}
