"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ArrowLeft,
  Plus,
  Home,
  Building2,
  Check,
  Pencil,
  Trash2,
  MoreVertical,
  Loader2,
  MapPin,
} from "lucide-react";
import AddressForm from "@/components/address/AddressForm";
import type { AddressFormValues, SavedAddress } from "@/types/address";

type AddressSelectModalProps = {
  isOpen: boolean;
  onClose: () => void;
  addresses: SavedAddress[];
  selectedAddressId: string | null;
  onSelectAddress: (id: string) => void;
  onSaveAddress: (values: AddressFormValues, editAddressId?: string) => Promise<boolean>;
  onDeleteAddress?: (id: string) => Promise<boolean>;
  initialMode?: "select" | "add" | "edit";
  initialEditAddress?: SavedAddress | null;
};

export default function AddressSelectModal({
  isOpen,
  onClose,
  addresses,
  selectedAddressId,
  onSelectAddress,
  onSaveAddress,
  onDeleteAddress,
  initialMode = "select",
  initialEditAddress = null,
}: AddressSelectModalProps) {
  const [mode, setMode] = useState<"select" | "add" | "edit">(initialMode);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(initialEditAddress);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (addresses.length === 0) {
        setMode("add");
        setEditingAddress(null);
      } else {
        setMode(initialMode);
        setEditingAddress(initialEditAddress);
      }
      setActiveMenuId(null);
    }
  }, [isOpen, initialMode, initialEditAddress, addresses.length]);

  if (!isOpen) return null;

  const handleFormSubmit = async (values: AddressFormValues) => {
    setSubmitting(true);
    try {
      const ok = await onSaveAddress(values, mode === "edit" ? editingAddress?.id : undefined);
      if (ok) {
        setMode("select");
        setEditingAddress(null);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onDeleteAddress) return;
    setDeletingId(id);
    try {
      await onDeleteAddress(id);
      setActiveMenuId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
      />

      {/* Center Modal Dialog Card */}
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: "spring", damping: 25, stiffness: 320 }}
        className={`relative bg-white w-full rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh] z-10 transition-all duration-300 ${
          mode === "select"
            ? "max-w-xl sm:max-w-2xl"
            : "w-[96vw] max-w-5xl lg:max-w-6xl xl:max-w-7xl"
        }`}
        onClick={() => setActiveMenuId(null)}
      >
        {/* ── Top Header ────────────────────────────────────────── */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            {mode !== "select" && addresses.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMode("select");
                  setEditingAddress(null);
                }}
                className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
                aria-label="Back to saved addresses"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              {mode === "add"
                ? "Add delivery address"
                : mode === "edit"
                ? "Edit delivery address"
                : "Select delivery address"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 rounded-full text-slate-500 hover:text-slate-800 transition-colors"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        {/* ── Modal Content Body ───────────────────────────────── */}
        {mode === "select" ? (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Sub-header: Saved addresses & + Add New */}
            <div className="px-5 py-3 border-b border-dashed border-slate-200 flex items-center justify-between bg-slate-50/60 shrink-0">
              <span className="text-xs sm:text-sm font-bold text-slate-800">Saved addresses</span>
              <button
                type="button"
                onClick={() => {
                  setEditingAddress(null);
                  setMode("add");
                }}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline transition-all"
              >
                <Plus size={15} strokeWidth={2.5} />
                + Add New
              </button>
            </div>

            {/* Scrollable list of saved addresses */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3.5 sm:p-5 space-y-3.5">
              {addresses.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
                    <MapPin size={22} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">No saved addresses yet</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Add a delivery address to complete your order quickly and safely.
                  </p>
                  <button
                    type="button"
                    onClick={() => setMode("add")}
                    className="inline-flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-xs px-4 py-2 rounded-lg hover:from-orange-600 hover:to-orange-700 shadow-sm transition-all"
                  >
                    <Plus size={14} />
                    Add Delivery Address
                  </button>
                </div>
              ) : (
                addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  const isOffice =
                    addr.addressType === "work" || addr.addressType === "office";

                  return (
                    <div
                      key={addr.id}
                      onClick={() => onSelectAddress(addr.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
                        isSelected
                          ? "border-blue-500 bg-blue-50/20 shadow-xs ring-2 ring-blue-500/20"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/30"
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Address Type Icon */}
                        <div className="mt-0.5 text-slate-600 shrink-0">
                          {isOffice ? (
                            <Building2 size={19} className="text-slate-700" />
                          ) : (
                            <Home size={19} className="text-slate-700" />
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-900 text-sm tracking-wide uppercase">
                                {addr.fullName}
                              </span>
                              {isSelected && (
                                <span className="text-[10px] font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded">
                                  Selected
                                </span>
                              )}
                              {addr.isDefault && (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                                  Default
                                </span>
                              )}
                            </div>

                            {/* Options Menu (Three dots) */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveMenuId(activeMenuId === addr.id ? null : addr.id);
                                }}
                                className="p-1 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-700 transition-colors"
                                aria-label="Address menu"
                              >
                                <MoreVertical size={16} />
                              </button>

                              {activeMenuId === addr.id && (
                                <div
                                  className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-lg border border-slate-200 py-1 w-28 z-20"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingAddress(addr);
                                      setMode("edit");
                                      setActiveMenuId(null);
                                    }}
                                    className="w-full text-left px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                                  >
                                    <Pencil size={13} />
                                    Edit
                                  </button>
                                  {onDeleteAddress && (
                                    <button
                                      type="button"
                                      disabled={deletingId === addr.id}
                                      onClick={(e) => handleDelete(addr.id, e)}
                                      className="w-full text-left px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 disabled:opacity-50"
                                    >
                                      {deletingId === addr.id ? (
                                        <Loader2 size={13} className="animate-spin" />
                                      ) : (
                                        <Trash2 size={13} />
                                      )}
                                      Delete
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Address Text */}
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {[
                              addr.houseNo || addr.addressLine,
                              addr.roadArea || addr.locality,
                              addr.landmark && `Near ${addr.landmark}`,
                              addr.city,
                              addr.state ? `${addr.state} — ${addr.pincode}` : addr.pincode,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </p>

                          {/* Phone */}
                          <p className="text-xs font-medium text-slate-700 mt-1">
                            {addr.phone}
                            {addr.altPhone && (
                              <span className="text-slate-400 font-normal ml-2">
                                · Alt: {addr.altPhone}
                              </span>
                            )}
                          </p>

                          {/* Action Button */}
                          <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-100">
                            {isSelected ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onClose();
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 rounded-lg shadow-xs transition-all"
                              >
                                <Check size={13} strokeWidth={3} />
                                Deliver to this address
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectAddress(addr.id);
                                  onClose();
                                }}
                                className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-all"
                              >
                                Deliver Here
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingAddress(addr);
                                setMode("edit");
                              }}
                              className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 p-1 transition-colors"
                            >
                              <Pencil size={12} />
                              Edit
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* Form mode: Add or Edit */
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
            <AddressForm
              showHeader={false}
              initialValues={editingAddress || undefined}
              onCancel={() => {
                if (addresses.length > 0) {
                  setMode("select");
                  setEditingAddress(null);
                } else {
                  onClose();
                }
              }}
              onSubmit={handleFormSubmit}
              submitLabel={mode === "edit" ? "Save Changes" : "Save and Deliver Here"}
              submitting={submitting}
              showUseMyLocation
            />
          </div>
        )}
      </motion.div>
    </div>
  );
}
