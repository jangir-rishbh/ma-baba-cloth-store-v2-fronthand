"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Mail, Phone, Calendar, ShoppingBag, IndianRupee, MapPin, ShieldCheck, User, VenusAndMars, Cake, BadgeCheck, Smartphone } from "lucide-react";
import AdminTopBar from "@/admin/components/AdminTopBar";
import StatusBadge from "@/admin/components/StatusBadge";

type UserDetail = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  emailVerified: boolean;
  gender: string | null;
  dob: string | null;
  profileImageUrl: string | null;
  defaultAddress: {
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    fullName: string;
    phone: string;
    label: string;
  } | null;
  totalOrders: number;
  totalSpent: number;
  joined: string;
};

type PageProps = {
  params: Promise<{ id: string }>;
};

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-violet-100">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 text-violet-600">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
        <p className="text-lg font-black text-slate-900">{value}</p>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value: string | React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-50 bg-slate-50/50 p-4 transition-all hover:border-slate-200 hover:bg-white">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm text-slate-500">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
        <p className="text-sm font-semibold text-slate-800 truncate">{value}</p>
      </div>
    </div>
  );
}

export default function AdminUserDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUser();
  }, [id]);

  async function fetchUser() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/backend/admin/users/${id}`);
      const json = await res.json();
      if (json.success) {
        setUser(json.data);
      } else {
        setError(json.message || "Failed to load user details.");
      }
    } catch {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4 p-6">
        <div className="relative">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-2 w-2 animate-ping rounded-full bg-violet-600" />
          </div>
        </div>
        <p className="animate-pulse text-sm font-bold text-slate-500">Loading user profile...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="mx-auto max-w-2xl p-10">
        <div className="rounded-3xl border-2 border-rose-100 bg-rose-50 p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
            <svg className="h-8 w-8 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="mb-2 text-xl font-black text-slate-900">User Not Found</h2>
          <p className="mb-6 font-medium text-slate-500">{error ?? "The user you're looking for doesn't exist."}</p>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 font-bold text-white transition-all hover:bg-black"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Users List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <AdminTopBar title="User Profile" subtitle={`Viewing details for ${user.fullName}`} />

      <div className="mx-auto max-w-5xl space-y-8 p-6 lg:p-10">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
          <Link href="/admin/users" className="transition-colors hover:text-violet-600">Users</Link>
          <ChevronRight size={12} />
          <span className="text-slate-900">{user.fullName}</span>
        </div>

        {/* Profile Header Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-violet-700 to-purple-800 p-8 text-white shadow-xl shadow-violet-100">
          {/* Decorative blobs */}
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-white/5 blur-3xl" />

          <div className="relative z-10 flex flex-col items-center gap-6 sm:flex-row">
            {/* Profile Photo */}
            <div className="relative shrink-0">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/20 bg-white/10 shadow-lg backdrop-blur-sm sm:h-28 sm:w-28">
                {user.profileImageUrl ? (
                  <img
                    src={user.profileImageUrl}
                    alt={user.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-12 w-12 text-white/60" />
                )}
              </div>
              {user.emailVerified && (
                <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-violet-700 bg-emerald-500 shadow-lg">
                  <BadgeCheck className="h-3.5 w-3.5 text-white" />
                </div>
              )}
            </div>

            {/* Name & Email */}
            <div className="text-center sm:text-left">
              <h1 className="text-2xl font-black tracking-tight">{user.fullName}</h1>
              <p className="mt-1 text-sm font-medium text-violet-200">{user.email}</p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <StatusBadge status={user.emailVerified ? "Verified" : "Unverified"} />
                <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-violet-200 backdrop-blur-sm">
                  Joined {user.joined}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard icon={ShoppingBag} label="Total Orders" value={user.totalOrders} />
          <StatCard icon={IndianRupee} label="Total Spent" value={`₹${user.totalSpent.toLocaleString("en-IN")}`} />
          <StatCard icon={Calendar} label="Member Since" value={user.joined} />
        </div>

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Personal Information */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h3 className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-4 text-sm font-black uppercase tracking-wider text-slate-900">
              <User size={16} className="text-violet-500" />
              Personal Information
            </h3>
            <div className="space-y-3">
              <InfoRow icon={User} label="Full Name" value={user.fullName} />
              <InfoRow icon={Mail} label="Email" value={user.email} />
              <InfoRow icon={Phone} label="Mobile" value={user.phone || "—"} />
              <InfoRow icon={VenusAndMars} label="Gender" value={user.gender || "—"} />
              <InfoRow icon={Cake} label="Date of Birth" value={user.dob || "—"} />
            </div>
          </div>

          {/* Account Status & Details */}
          <div className="space-y-6">
            {/* Account Status */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h3 className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-4 text-sm font-black uppercase tracking-wider text-slate-900">
                <ShieldCheck size={16} className="text-violet-500" />
                Account Status
              </h3>
              <div className="space-y-3">
                <InfoRow
                  icon={BadgeCheck}
                  label="Email Verified"
                  value={<StatusBadge status={user.emailVerified ? "Verified" : "Unverified"} />}
                />
                <InfoRow
                  icon={Smartphone}
                  label="Mobile Verified"
                  value={<StatusBadge status="Unverified" />}
                />
                <InfoRow
                  icon={Calendar}
                  label="Joined Date"
                  value={user.joined}
                />
                <InfoRow
                  icon={ShoppingBag}
                  label="Total Orders"
                  value={String(user.totalOrders)}
                />
                <InfoRow
                  icon={IndianRupee}
                  label="Total Spent"
                  value={`₹${user.totalSpent.toLocaleString("en-IN")}`}
                />
              </div>
            </div>

            {/* Default Address */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h3 className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-4 text-sm font-black uppercase tracking-wider text-slate-900">
                <MapPin size={16} className="text-violet-500" />
                Default Address
              </h3>
              {user.defaultAddress ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-slate-50 bg-gradient-to-br from-violet-50 to-purple-50/50 p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-violet-700">
                        {user.defaultAddress.label || "Default"}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">
                      {user.defaultAddress.fullName}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {user.defaultAddress.addressLine}
                    </p>
                    <p className="text-sm text-slate-600">
                      {user.defaultAddress.city}, {user.defaultAddress.state} — {user.defaultAddress.pincode}
                    </p>
                    <p className="text-sm text-slate-600">
                      {user.defaultAddress.country}
                    </p>
                    {user.defaultAddress.phone && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Phone size={12} />
                        {user.defaultAddress.phone}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
                  <MapPin className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                  <p className="text-sm font-medium text-slate-400">No default address set</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="flex justify-start pt-2">
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:border-violet-200 hover:text-violet-600 hover:shadow-md"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Users
          </Link>
        </div>
      </div>
    </div>
  );
}
