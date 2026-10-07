"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  X,
  Building2,
  Briefcase,
  BookmarkCheck,
} from "lucide-react";
import AddressForm from "@/components/address/AddressForm";
import {
  addSavedAddress,
  deleteSavedAddress,
  getSavedAddresses,
  setDefaultAddress,
  updateSavedAddress,
  fetchUserAddresses,
  saveAddressToBackend,
  updateAddressInBackend,
  deleteAddressFromBackend,
  setDefaultAddressInBackend,
} from "@/lib/addressBook";
import { getStoredUser } from "@/lib/auth";
import { useToast } from "@/components/ui/ToastProvider";
import type { AddressFormValues, SavedAddress } from "@/types/address";

type ModalState = { mode: "add" } | { mode: "edit"; address: SavedAddress } | null;

function formatAddress(a: SavedAddress): string {
  const parts = [
    a.houseNo || a.addressLine,
    a.roadArea || a.locality,
    a.landmark && `Near ${a.landmark}`,
    `${a.city}, ${a.state} — ${a.pincode}`,
  ].filter(Boolean);
  return parts.join(", ");
}

export default function AddressesPage() {
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      fetchUserAddresses(user.id)
        .then((list) => setAddresses(list))
        .catch(() => setAddresses(getSavedAddresses()));
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- external-storage sync
      setAddresses(getSavedAddresses());
    }
  }, []);

  const handleSave = async (values: AddressFormValues) => {
    const user = getStoredUser();
    if (modal?.mode === "edit") {
      if (user) {
        const updated = await updateAddressInBackend(modal.address.id, values, user.id);
        if (updated) {
          setAddresses((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
          showToast("Address updated successfully", "success");
        } else {
          setAddresses(updateSavedAddress({ ...modal.address, ...values }));
          showToast("Address updated", "success");
        }
      } else {
        setAddresses(updateSavedAddress({ ...modal.address, ...values }));
        showToast("Address updated successfully", "success");
      }
    } else {
      if (user) {
        const saved = await saveAddressToBackend(user.id, values);
        if (saved) {
          setAddresses((prev) => [saved, ...prev]);
          showToast("Address saved successfully", "success");
        } else {
          setAddresses(addSavedAddress(values));
          showToast("Address saved", "success");
        }
      } else {
        setAddresses(addSavedAddress(values));
        showToast("Address saved successfully", "success");
      }
    }
    setModal(null);
  };

  const handleDelete = async (id: string) => {
    const user = getStoredUser();
    if (user) {
      await deleteAddressFromBackend(id);
    }
    setAddresses(deleteSavedAddress(id));
    setConfirmDeleteId(null);
    showToast("Address deleted", "info");
  };

  const handleSetDefault = async (id: string) => {
    const user = getStoredUser();
    if (user) {
      await setDefaultAddressInBackend(id, user.id);
    }
    setAddresses(setDefaultAddress(id));
    showToast("Default address updated", "success");
  };

  const isDefault = addresses.find((a) => a.isDefault);

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900 font-sans selection:bg-orange-100 selection:text-orange-700">
      <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-400 hover:text-orange-600 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to profile
          </Link>
        </div>

        {/* Title card */}
        <div className="bg-white rounded-2xl shadow-sm border p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-lg shadow-orange-500/25">
                <MapPin size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">My Addresses</h1>
                <p className="text-gray-500 text-sm mt-0.5">
                  {addresses.length > 0
                    ? `${addresses.length} saved address${addresses.length > 1 ? "es" : ""} — stored on this device`
                    : "Save addresses for faster checkout"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setModal({ mode: "add" })}
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white px-6 py-3.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-orange-600/25 active:scale-[0.98]"
            >
              <Plus size={18} strokeWidth={3} />
              Add New Address
            </button>
          </div>
        </div>

        {/* Address list */}
        {addresses.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 sm:p-16 text-center"
          >
            <div className="mx-auto w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center mb-4">
              <BookmarkCheck size={30} className="text-orange-500" />
            </div>
            <h2 className="text-xl font-black text-gray-900">No saved addresses yet</h2>
            <p className="text-gray-500 text-sm mt-1.5 max-w-sm mx-auto">
              Add your home or office address to breeze through checkout next time.
            </p>
            <button
              onClick={() => setModal({ mode: "add" })}
              className="mt-6 inline-flex items-center gap-2 bg-gray-900 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all"
            >
              <Plus size={16} strokeWidth={3} />
              Add your first address
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <AnimatePresence>
              {addresses.map((address) => (
                <motion.div
                  key={address.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`bg-white rounded-2xl border p-5 sm:p-6 transition-all duration-300 ${
                    address.isDefault
                      ? "border-orange-300 shadow-lg shadow-orange-100/60 ring-1 ring-orange-200"
                      : "border-gray-100 shadow-sm hover:shadow-md hover:border-orange-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-gray-900 text-white">
                        {address.addressType === "home" ? <Building2 size={11} /> : <Briefcase size={11} />}
                        {address.addressType === "home" ? "Home" : "Work / Office"}
                      </span>
                      {address.isDefault && (
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-orange-100 text-orange-700">
                          <Star size={11} className="fill-orange-500 text-orange-500" />
                          Default
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setModal({ mode: "edit", address })}
                        className="p-2 rounded-lg text-gray-400 hover:text-orange-600 hover:bg-orange-50 transition-all"
                        aria-label="Edit address"
                      >
                        <Pencil size={16} />
                      </button>
                      {confirmDeleteId === address.id ? (
                        <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200">
                          <button
                            onClick={() => handleDelete(address.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors"
                          >
                            Delete?
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-gray-100 text-gray-600 text-xs font-bold hover:bg-gray-200 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(address.id)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
                          aria-label="Delete address"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="font-black text-gray-900 text-base">{address.fullName}</h3>
                  <p className="text-sm font-semibold text-gray-500 mt-0.5">
                    {address.phone}
                    {address.altPhone && <span className="font-medium text-gray-400"> · Alt: {address.altPhone}</span>}
                  </p>
                  <p className="text-sm text-gray-600 mt-2.5 leading-relaxed">{formatAddress(address)}</p>

                  {!address.isDefault && (
                    <button
                      onClick={() => handleSetDefault(address.id)}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors"
                    >
                      <Star size={13} />
                      Set as default
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Default address note */}
        {addresses.length > 1 && !isDefault && (
          <p className="mt-6 text-center text-xs text-gray-400 font-medium">
            Tip: Set a default address to auto-fill it during checkout.
          </p>
        )}
      </div>

      {/* Add / Edit modal */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/50 backdrop-blur-sm"
            onClick={() => setModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 60, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 60, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-4xl lg:max-w-5xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[94vh] overflow-y-auto custom-scrollbar"
            >
              <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-100 px-6 sm:px-8 py-4 flex items-center justify-between">
                <h2 className="text-lg font-black text-gray-900">
                  {modal.mode === "edit" ? "Edit Address" : "Add New Address"}
                </h2>
                <button
                  onClick={() => setModal(null)}
                  className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="px-6 sm:px-8 py-6">
                <AddressForm
                  key={modal.mode === "edit" ? modal.address.id : "new"}
                  initialValues={
                    modal.mode === "edit"
                      ? modal.address
                      : { addressType: "home", saveAddress: true, isDefault: addresses.length === 0 }
                  }
                  onSubmit={handleSave}
                  showHeader={false}
                  submitLabel={modal.mode === "edit" ? "Update Address" : "Save Address"}
                  showSaveCheckbox={false}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.03);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.15);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
