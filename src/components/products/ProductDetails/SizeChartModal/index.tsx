"use client";

import React, { useState, useEffect } from "react";
import { X, Ruler, Check, Info } from "lucide-react";
import type { VariantSize } from "@/types/productVariant";

export type SizeChartModalProps = {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  categoryName?: string;
  sizes: VariantSize[];
  selectedSize: string;
  onSelectSize: (size: string) => void;
  sizeMeasurements?: Record<string, Record<string, string>> | null;
};

// Fallback standard measurements for common garments if product does not have custom measurements filled yet
const DEFAULT_APPAREL_MEASUREMENTS: Record<string, Record<string, Record<string, string>>> = {
  suit: {
    "38": { "Chest (Inch)": "38", "Length (Inch)": "29", "Shoulder (Inch)": "17.5", "Waist (Inch)": "32" },
    "40": { "Chest (Inch)": "40", "Length (Inch)": "29.5", "Shoulder (Inch)": "18", "Waist (Inch)": "34" },
    "42": { "Chest (Inch)": "42", "Length (Inch)": "30", "Shoulder (Inch)": "18.5", "Waist (Inch)": "36" },
    "44": { "Chest (Inch)": "44", "Length (Inch)": "30.5", "Shoulder (Inch)": "19", "Waist (Inch)": "38" },
  },
  men: {
    "S": { "Chest (Inch)": "38", "Length (Inch)": "27.5", "Shoulder (Inch)": "17", "Sleeve (Inch)": "24" },
    "M": { "Chest (Inch)": "40", "Length (Inch)": "28.5", "Shoulder (Inch)": "18", "Sleeve (Inch)": "24.5" },
    "L": { "Chest (Inch)": "42", "Length (Inch)": "29.5", "Shoulder (Inch)": "19", "Sleeve (Inch)": "25" },
    "XL": { "Chest (Inch)": "44", "Length (Inch)": "30.5", "Shoulder (Inch)": "20", "Sleeve (Inch)": "25.5" },
    "XXL": { "Chest (Inch)": "46", "Length (Inch)": "31.5", "Shoulder (Inch)": "21", "Sleeve (Inch)": "26" },
    "38": { "Chest (Inch)": "38", "Length (Inch)": "29", "Shoulder (Inch)": "17.5", "Waist (Inch)": "32" },
    "40": { "Chest (Inch)": "40", "Length (Inch)": "29.5", "Shoulder (Inch)": "18", "Waist (Inch)": "34" },
    "42": { "Chest (Inch)": "42", "Length (Inch)": "30", "Shoulder (Inch)": "18.5", "Waist (Inch)": "36" },
    "44": { "Chest (Inch)": "44", "Length (Inch)": "30.5", "Shoulder (Inch)": "19", "Waist (Inch)": "38" },
  },
  women: {
    "S": { "Bust (Inch)": "36", "Waist (Inch)": "32", "Hip (Inch)": "38", "Length (Inch)": "42" },
    "M": { "Bust (Inch)": "38", "Waist (Inch)": "34", "Hip (Inch)": "40", "Length (Inch)": "42" },
    "L": { "Bust (Inch)": "40", "Waist (Inch)": "36", "Hip (Inch)": "42", "Length (Inch)": "43" },
    "XL": { "Bust (Inch)": "42", "Waist (Inch)": "38", "Hip (Inch)": "44", "Length (Inch)": "43" },
    "XXL": { "Bust (Inch)": "44", "Waist (Inch)": "40", "Hip (Inch)": "46", "Length (Inch)": "44" },
  },
  kids: {
    "2-3Y": { "Chest (Inch)": "22", "Length (Inch)": "16", "Waist (Inch)": "20" },
    "3-4Y": { "Chest (Inch)": "24", "Length (Inch)": "17.5", "Waist (Inch)": "21" },
    "4-5Y": { "Chest (Inch)": "25", "Length (Inch)": "19", "Waist (Inch)": "22" },
    "5-6Y": { "Chest (Inch)": "26", "Length (Inch)": "20.5", "Waist (Inch)": "23" },
  },
};

export default function SizeChartModal({
  isOpen,
  onClose,
  productName,
  categoryName = "Apparel",
  sizes,
  selectedSize,
  onSelectSize,
  sizeMeasurements,
}: SizeChartModalProps) {
  const [unit, setUnit] = useState<"in" | "cm">("in");

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Determine columns and row data
  const sizeLabels = sizes.map((s) => s.size);
  const catLower = (categoryName || "").toLowerCase();

  // 1. Try custom measurements from database
  let measurementMap = sizeMeasurements && Object.keys(sizeMeasurements).length > 0
    ? sizeMeasurements
    : null;

  // 2. If no custom measurements, fallback to standard garment table
  if (!measurementMap) {
    if (catLower.includes("suit") || catLower.includes("blazer")) {
      measurementMap = DEFAULT_APPAREL_MEASUREMENTS.suit;
    } else if (catLower.includes("kid") || catLower.includes("girl") || catLower.includes("boy")) {
      measurementMap = DEFAULT_APPAREL_MEASUREMENTS.kids;
    } else if (catLower.includes("women") || catLower.includes("kurti") || catLower.includes("lehenga") || catLower.includes("saree")) {
      measurementMap = DEFAULT_APPAREL_MEASUREMENTS.women;
    } else {
      measurementMap = DEFAULT_APPAREL_MEASUREMENTS.men;
    }
  }

  // Collect all unique column names across all sizes
  const columnSet = new Set<string>();
  for (const sLabel of sizeLabels) {
    const sizeData = measurementMap?.[sLabel];
    if (sizeData && typeof sizeData === "object") {
      Object.keys(sizeData).forEach((k) => columnSet.add(k));
    }
  }

  // If columnSet is still empty, look at all keys in measurementMap
  if (columnSet.size === 0 && measurementMap) {
    Object.values(measurementMap).forEach((val) => {
      if (val && typeof val === "object") {
        Object.keys(val).forEach((k) => columnSet.add(k));
      }
    });
  }

  const columns = Array.from(columnSet);

  // Helper to convert inches to cm if unit is 'cm'
  const formatVal = (rawVal: string | number | undefined): string => {
    if (rawVal == null || String(rawVal).trim() === "") return "—";
    const str = String(rawVal).trim().replace(/["'\s]/g, "");
    const num = parseFloat(str);
    if (isNaN(num)) return String(rawVal);
    if (unit === "cm") {
      return (num * 2.54).toFixed(1);
    }
    return str;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-100 text-pink-600">
              <Ruler className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">
                Size Guide & Garment Measurements
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                {productName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Unit Toggle & Description */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-pink-50/50 border border-pink-100/80 rounded-xl p-3.5">
            <div className="flex items-center gap-2 text-xs text-gray-700">
              <Info className="h-4 w-4 text-pink-600 shrink-0" />
              <span>Measurements are garment dimensions. Measure your body and choose your size.</span>
            </div>

            <div className="inline-flex rounded-lg bg-white p-1 border border-pink-200 shadow-2xs">
              <button
                type="button"
                onClick={() => setUnit("in")}
                className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                  unit === "in"
                    ? "bg-pink-600 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Inches (in)
              </button>
              <button
                type="button"
                onClick={() => setUnit("cm")}
                className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                  unit === "cm"
                    ? "bg-pink-600 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Centimeters (cm)
              </button>
            </div>
          </div>

          {/* Sizing Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50/90 text-gray-700 text-xs font-bold uppercase tracking-wider border-b border-gray-200">
                  <th className="py-3 px-4">Size</th>
                  {columns.map((col) => (
                    <th key={col} className="py-3 px-4">
                      {col.replace(/ \((inch|cm)\)/gi, "")} ({unit === "in" ? "in" : "cm"})
                    </th>
                  ))}
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800">
                {sizes.map((s) => {
                  const isSelected = selectedSize === s.size;
                  const isOutOfStock = s.stock <= 0;
                  const sizeMeasurementsData = measurementMap?.[s.size] || {};

                  return (
                    <tr
                      key={s.size}
                      className={`transition ${
                        isSelected
                          ? "bg-pink-50/80 font-bold"
                          : "hover:bg-gray-50/60"
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center justify-center min-w-[34px] h-8 px-2 rounded-lg text-xs font-bold border ${
                            isSelected
                              ? "bg-pink-600 text-white border-pink-600"
                              : "bg-white text-gray-900 border-gray-300"
                          }`}
                        >
                          {s.size}
                        </span>
                      </td>

                      {columns.map((col) => {
                        const val = sizeMeasurementsData[col];
                        return (
                          <td key={col} className="py-3.5 px-4 text-xs font-semibold text-gray-700">
                            {formatVal(val)}
                          </td>
                        );
                      })}

                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => {
                            if (!isOutOfStock) {
                              onSelectSize(s.size);
                              onClose();
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                            isSelected
                              ? "bg-pink-600 text-white"
                              : isOutOfStock
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed line-through"
                                : "bg-gray-900 text-white hover:bg-pink-600"
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Selected</span>
                            </>
                          ) : isOutOfStock ? (
                            "Sold Out"
                          ) : (
                            "Select"
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* How to Measure Quick Guide */}
          <div className="rounded-xl border border-gray-100 bg-slate-50/60 p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 flex items-center gap-2">
              <Ruler className="h-4 w-4 text-pink-600" />
              How to Measure Garment Fit:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-600">
              <div>
                <strong className="text-gray-900 font-semibold">Chest / Bust:</strong> Measure around the fullest part of your chest, keeping the tape level under your arms.
              </div>
              <div>
                <strong className="text-gray-900 font-semibold">Shoulder:</strong> Measure from the tip of one shoulder across the natural curve of your back to the tip of the other.
              </div>
              <div>
                <strong className="text-gray-900 font-semibold">Length:</strong> Measure from the highest point of the shoulder seam straight down to the hem.
              </div>
              <div>
                <strong className="text-gray-900 font-semibold">Waist:</strong> Measure around your natural waistline, where your trousers or lehenga sits comfortably.
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-gray-100 bg-slate-50/70">
          <span className="text-xs text-gray-500">
            Selected Size: <strong className="text-gray-900">{selectedSize || "None"}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
