import AdminTopBar from "@/admin/components/AdminTopBar";
import { Store, Mail, Bell, Shield, Palette } from "lucide-react";

const settingsSections = [
  {
    icon: Store,
    title: "Store Details",
    description: "Name, address, contact info, and business hours.",
  },
  {
    icon: Mail,
    title: "Email & Notifications",
    description: "Order confirmations, shipping updates, and marketing emails.",
  },
  {
    icon: Bell,
    title: "Alerts",
    description: "Low stock alerts, new order notifications, and review alerts.",
  },
  {
    icon: Shield,
    title: "Security",
    description: "Password, two-factor authentication, and session management.",
  },
  {
    icon: Palette,
    title: "Appearance",
    description: "Brand colors, logo, and storefront theme preferences.",
  },
];

export default function AdminSettingsPage() {
  return (
    <>
      <AdminTopBar title="Settings" subtitle="Configure your store preferences." />
      <div className="admin-page-content grid gap-4 p-6 sm:grid-cols-2">
        {settingsSections.map((section) => {
          const Icon = section.icon;
          return (
            <button
              key={section.title}
              type="button"
              className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition hover:border-violet-200 hover:shadow-md hover:shadow-violet-500/10"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 text-violet-600 transition group-hover:from-violet-500 group-hover:to-fuchsia-500 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{section.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{section.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}
