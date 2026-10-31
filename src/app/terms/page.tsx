import React from "react";
import Link from "next/link";
import { ArrowLeft, FileText, CheckCircle2 } from "lucide-react";

// Next.js ISR: Revalidate static HTML once every 24 hours
export const revalidate = 86400;

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-800" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Terms of Service</h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              Last updated: October 2026 · Ma Baba Cloth Store Policies
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-10">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-100 shadow-sm space-y-8 text-gray-700 leading-relaxed text-sm sm:text-base">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-orange-600" />
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing, browsing, or purchasing from Ma Baba Cloth Store (&ldquo;the Site&rdquo;), you agree to be bound
              by these Terms of Service. If you do not agree with any part of these terms, you must not use our services.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-orange-600" />
              2. Orders, Pricing & Product Information
            </h2>
            <p>
              All orders placed on our website are subject to availability and confirmation of order price.
              We endeavor to ensure that all details, descriptions, and prices appearing on the website are accurate;
              however, technical errors may occur. In the event of a pricing error, we reserve the right to cancel or
              rectify the order after notifying you.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-orange-600" />
              3. Payments & Security
            </h2>
            <p>
              We accept online payments via Razorpay (UPI, Credit/Debit Cards, NetBanking, and Wallets) as well as Cash on Delivery (COD)
              for eligible pin codes. All card and payment transactions are encrypted using industry-standard PCI-DSS protocols.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-orange-600" />
              4. Shipping, Delivery & Tracking
            </h2>
            <p>
              Orders are typically dispatched within 24 to 48 hours of confirmation. Delivery times range from 2 to 7 business days
              depending on the destination. You can track your shipment live via the Orders section of your account.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-orange-600" />
              5. Returns & Refunds Policy
            </h2>
            <p>
              Items may be returned within 7 days of delivery, provided they are unworn, unwashed, with all original tags attached.
              Refunds will be processed to the original payment source within 5-7 working days following product inspection.
            </p>
          </div>

          <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-400">Questions about our Terms? Contact support@mababa.store</span>
            <Link href="/" className="text-sm font-bold text-orange-600 hover:text-orange-700">
              Return to Store →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

