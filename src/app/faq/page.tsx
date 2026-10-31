import React from "react";
import Link from "next/link";
import { ArrowLeft, HelpCircle, ChevronDown } from "lucide-react";

// Next.js ISR: Revalidate static HTML once every 24 hours
export const revalidate = 86400;

const FAQS = [
  {
    q: "How long does shipping take?",
    a: "Standard shipping takes between 2 to 5 business days for major metropolitan areas, and up to 7 days for regional locations. Every order includes end-to-end tracking.",
  },
  {
    q: "What payment methods are supported?",
    a: "We accept all major UPI apps (Google Pay, PhonePe, Paytm), Visa/Mastercard/RuPay credit and debit cards, NetBanking, and Cash on Delivery (COD) for eligible pin codes.",
  },
  {
    q: "How can I return or exchange an item?",
    a: "You can initiate a return or exchange within 7 days of delivery directly from your Orders page. Our courier partner will schedule a doorstep pickup.",
  },
  {
    q: "How do I choose the right size?",
    a: "Every product detail page includes an embedded Size Chart with chest, waist, and length measurements in both inches and centimeters.",
  },
  {
    q: "Can I cancel my order?",
    a: "Yes! You can cancel your order at any time before it enters the 'Dispatched' status via your Orders dashboard for an instant refund.",
  },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-800" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Frequently Asked Questions</h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              Quick answers about shipping, sizing, payments, and returns
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-10">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-100 shadow-sm space-y-6">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="border-b border-gray-100 pb-6 last:border-none last:pb-0">
              <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-3">
                <HelpCircle className="w-5 h-5 text-orange-600 shrink-0" />
                {faq.q}
              </h3>
              <p className="text-gray-600 text-sm sm:text-base pl-8 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}

          <div className="pt-8 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500 mb-4">Still have questions? Our support team is happy to assist.</p>
            <a
              href="mailto:support@mababa.store"
              className="inline-flex items-center gap-2 bg-gray-900 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-orange-600 transition-colors text-sm"
            >
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

