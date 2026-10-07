import { Check, X } from "lucide-react";

export default function RequirementCheck({ met, label }: { met: boolean; label: string }) {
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
