import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield, Lock, Eye, Key } from "lucide-react";

// Next.js ISR: Revalidate static HTML once every 24 hours
export const revalidate = 86400;

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-800" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Privacy Policy</h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              How Ma Baba Cloth Store protects your personal data & privacy
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-10">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-100 shadow-sm space-y-8 text-gray-700 leading-relaxed text-sm sm:text-base">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600" />
              1. Information We Collect
            </h2>
            <p>
              When you visit or place an order at Ma Baba Cloth Store, we collect information necessary to process your purchase,
              including your name, email address, shipping and billing address, phone number, and payment confirmation details.
              We do not store your full credit card numbers or UPI MPINs on our servers.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" />
              2. How We Use Your Information
            </h2>
            <p>
              Your personal information is used exclusively to:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-gray-600">
              <li>Process and deliver your apparel orders.</li>
              <li>Send real-time SMS and email tracking notifications.</li>
              <li>Provide customer support and resolve order queries.</li>
              <li>Detect and prevent fraudulent transactions or security abuses.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Lock className="w-5 h-5 text-orange-600" />
              3. Data Protection & Dual-Token Security
            </h2>
            <p>
              We implement enterprise-grade security protocols, including 256-bit TLS encryption in transit,
              HttpOnly Secure cookies for session refresh tokens, and rate-limiting to prevent brute force attacks.
              Your login credentials are protected with Argon2/PBKDF2 salted password hashing.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Key className="w-5 h-5 text-purple-600" />
              4. Cookies & Local Storage
            </h2>
            <p>
              We utilize browser localStorage strictly for your shopping cart persistence, address book caching, and
              active session token. You can clear your browser storage at any time through your browser settings.
            </p>
          </div>

          <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-400">Privacy queries: privacy@mababa.store</span>
            <Link href="/" className="text-sm font-bold text-orange-600 hover:text-orange-700">
              Back to Home →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

