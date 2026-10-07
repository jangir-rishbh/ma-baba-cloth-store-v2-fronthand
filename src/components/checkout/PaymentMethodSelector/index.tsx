"use client";

import { motion } from "framer-motion";
import { Banknote, CreditCard, CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import type { PaymentMethod } from "@/types/order";

type Props = {
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  disabled?: boolean;
};

const methods = [
  {
    id: "cod" as const,
    title: "Cash on Delivery",
    description: "Pay when your order arrives at your doorstep",
    icon: Banknote,
    badge: "Popular",
    accent: "from-emerald-500 to-teal-600",
    ring: "ring-emerald-500",
    bg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  {
    id: "razorpay" as const,
    title: "Razorpay Online Payment",
    description: "UPI, cards, net banking & wallets — instant & secure",
    icon: CreditCard,
    badge: "Secure",
    accent: "from-violet-600 to-indigo-600",
    ring: "ring-violet-600",
    bg: "bg-violet-50",
    iconColor: "text-violet-600",
  },
];

export default function PaymentMethodSelector({ selected, onSelect, disabled }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-3 bg-gray-50 rounded-xl">
          <ShieldCheck size={22} className="text-black" />
        </div>
        <div>
          <h2 className="text-2xl font-black tracking-tight">Payment Method</h2>
          <p className="text-gray-500 text-sm">Choose how you would like to pay</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {methods.map((method) => {
          const isSelected = selected === method.id;
          const Icon = method.icon;

          return (
            <motion.button
              key={method.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(method.id)}
              whileHover={disabled ? undefined : { y: -3, scale: 1.01 }}
              whileTap={disabled ? undefined : { scale: 0.98 }}
              className={`relative text-left rounded-2xl border-2 p-5 sm:p-6 transition-all duration-300 outline-none disabled:opacity-60 disabled:cursor-not-allowed overflow-hidden group ${
                isSelected
                  ? `${method.ring} border-transparent shadow-xl shadow-gray-200/80 bg-white`
                  : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-lg hover:shadow-gray-100/80"
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="payment-highlight"
                  className={`absolute inset-0 bg-gradient-to-br ${method.accent} opacity-[0.06]`}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`p-3 rounded-xl ${method.bg} transition-transform duration-300 group-hover:scale-105`}
                  >
                    <Icon size={22} className={method.iconColor} />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full bg-gray-900 text-white">
                      {method.badge}
                    </span>
                    {isSelected && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex items-center text-xs font-bold text-gray-900"
                      >
                        <CheckCircle2 size={16} className="mr-1 text-green-600" />
                        Selected
                      </motion.span>
                    )}
                  </div>
                </div>

                <h3 className="font-black text-gray-900 text-base sm:text-lg mb-1">{method.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{method.description}</p>

                {method.id === "razorpay" && (
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-violet-700">
                    <Zap size={14} />
                    Instant confirmation
                  </div>
                )}
              </div>

              <div
                className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${method.accent} transition-transform duration-300 origin-left ${
                  isSelected ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
