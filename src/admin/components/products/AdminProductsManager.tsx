"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  ImagePlus,
  IndianRupee,
  Package,
  Percent,
  Search,
  X,
  Upload,
  Check,
  ChevronDown,
} from "lucide-react";
import type { AdminProduct, ProductModalMode } from "@/admin/types/product";
import StatusBadge from "@/admin/components/StatusBadge";
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  productToAdmin,
  seedProductsCatalog,
  updateProduct,
  uploadImage,
} from "@/lib/products";
import { fetchVariables, type ProductVariable } from "@/lib/variables";
import VariationTable from "@/admin/components/products/variations/VariationTable";
import type { VariationFormRow } from "@/types/productVariant";
import {
  getDefaultSelectedValues,
  validateVariationRows,
} from "@/admin/utils/variationCombinations";

const CATEGORY_MAP: Record<number, string> = {
  1: "Men",
  2: "Women",
  3: "Kids",
  4: "Footwear",
  5: "Accessories",
};

const CATEGORIES = [
  { id: 1, name: "Men" },
  { id: 2, name: "Women" },
  { id: 3, name: "Kids" },
  { id: 4, name: "Footwear" },
  { id: 5, name: "Accessories" },
];

const MIN_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const productMenuActions = [
  { mode: "edit" as const, label: "Edit Product", icon: Pencil, color: "text-blue-600" },
  { mode: "delete" as const, label: "Delete Product", icon: Trash2, color: "text-rose-600" },
  { mode: "images" as const, label: "Upload Images", icon: ImagePlus, color: "text-emerald-600" },
  { mode: "price" as const, label: "Change Price", icon: IndianRupee, color: "text-amber-600" },
  { mode: "stock" as const, label: "Manage Stock", icon: Package, color: "text-indigo-600" },
];

function formatPrice(n: number | null | undefined) {
  if (n == null) return "₹0";
  return `₹${n.toLocaleString("en-IN")}`;
}

const emptyForm = {
  name: "",
  categoryId: 1,
  price: "",
  stock: "",
  imageFile: null as File | null,
  isVariableProduct: false,
};

export default function AdminProductsManager() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [activeProduct, setActiveProduct] = useState<AdminProduct | null>(null);
  const [modal, setModal] = useState<ProductModalMode>(null);
  const [form, setForm] = useState(emptyForm);
  const [toast, setToast] = useState<string | null>(null);
  const [catalogVariables, setCatalogVariables] = useState<ProductVariable[]>([]);
  const [variablesLoading, setVariablesLoading] = useState(false);
  const [variationRows, setVariationRows] = useState<VariationFormRow[]>([]);
  const [selectedAttributeValues, setSelectedAttributeValues] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadCatalogVariables() {
    setVariablesLoading(true);
    try {
      const res = await fetchVariables();
      if (res.success && res.data) {
        setCatalogVariables(res.data);
        setSelectedAttributeValues(getDefaultSelectedValues(res.data));
      } else {
        setCatalogVariables([]);
        setSelectedAttributeValues({});
      }
    } catch {
      setCatalogVariables([]);
    } finally {
      setVariablesLoading(false);
    }
  }

  useEffect(() => {
    if (modal === "add" || (modal === "edit" && form.isVariableProduct)) {
      loadCatalogVariables();
    }
  }, [modal, form.isVariableProduct]);

  async function loadProducts() {
    setLoading(true);
    try {
      let res = await fetchProducts();
      if (res.success && res.data) {
        setProducts(res.data.map(productToAdmin));
      } else {
        setProducts([]);
        if (!res.success) {
          showToast(res.message || "Could not load products");
        }
      }
    } catch {
      showToast("Backend connect nahi ho paya");
    } finally {
      setLoading(false);
    }
  }
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        String(p.id).includes(q) ||
        (p.categoryId && CATEGORY_MAP[p.categoryId]?.toLowerCase().includes(q))
    );
  }, [products, search]);

  useEffect(() => {
    if (!openMenuId) return;
    const close = () => setOpenMenuId(null);
    const timer = window.setTimeout(() => {
      document.addEventListener("click", close);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", close);
    };
  }, [openMenuId]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }

  function deriveStatus(stock: number): AdminProduct["status"] {
    if (stock === 0) return "Out of Stock";
    if (stock <= 10) return "Low Stock";
    return "Active";
  }

  function fillForm(product: AdminProduct) {
    setForm({
      name: product.name,
      categoryId: product.categoryId || 1,
      price: String(product.price),
      stock: String(product.stock),
      imageFile: null,
      isVariableProduct: product.isVariableProduct ?? false,
    });

    if (product.variants && product.variants.length > 0) {
      setVariationRows(
        product.variants.map((v) => ({
          id: String(v.id),
          attributes: v.attributes,
          price: String(v.price),
          stock: String(v.stock),
          image: v.image || "",
          imageFile: null,
        }))
      );
    } else {
      setVariationRows([]);
    }
  }

  function openAddModal() {
    setActiveProduct(null);
    setForm(emptyForm);
    setVariationRows([]);
    setSelectedAttributeValues({});
    setModal("add");
    setOpenMenuId(null);
  }

  function openProductModal(product: AdminProduct, mode: Exclude<ProductModalMode, "add" | null>) {
    setActiveProduct(product);
    fillForm(product);
    setModal(mode);
    setOpenMenuId(null);
  }

  function closeModal() {
    setModal(null);
    setForm(emptyForm);
    setVariationRows([]);
    setSelectedAttributeValues({});
    setActiveProduct(null);
  }

  async function handleSave() {
    setSaving(true);
    try {
      // Upload main product image if a file was chosen
      let uploadedImageUrl = "";
      if (form.imageFile) {
        const uploadRes = await uploadImage(form.imageFile);
        if (!uploadRes.success || !uploadRes.data) {
          showToast(uploadRes.message || "Failed to upload image");
          setSaving(false);
          return;
        }
        uploadedImageUrl = uploadRes.data.imageUrl;
      }

      // Upload variant images (for variable products)
      async function uploadVariantImages(rows: typeof variationRows) {
        const uploaded = [];
        for (const row of rows) {
          let variantImageUrl = row.image?.trim() || "";
          if (row.imageFile) {
            const uploadRes = await uploadImage(row.imageFile);
            if (uploadRes.success && uploadRes.data) {
              variantImageUrl = uploadRes.data.imageUrl;
            }
          }
          uploaded.push({
            attributes: row.attributes,
            price: Number(row.price) || 0,
            stock: Number(row.stock) || 0,
            image: variantImageUrl || null,
            sortOrder: uploaded.length,
          });
        }
        return uploaded;
      }

      if (modal === "add") {
        const price = Number(form.price) || 0;
        const stock = Number(form.stock) || 0;
        if (!form.name.trim()) {
          showToast("Product name required");
          return;
        }
        if (form.isVariableProduct) {
          if (catalogVariables.length === 0) {
            showToast("Pehle Variables page se Color, Size wagaira add karein");
            return;
          }
          const variationError = validateVariationRows(variationRows);
          if (variationError) {
            showToast(variationError);
            return;
          }
        }
        const payload: Record<string, unknown> = {
          name: form.name.trim(),
          categoryId: form.categoryId,
          price: form.isVariableProduct ? 0 : price,
          stock: form.isVariableProduct ? 0 : stock,
          isVariableProduct: form.isVariableProduct,
        };
        const finalImage = uploadedImageUrl;
        if (form.isVariableProduct) {
          payload.variants = await uploadVariantImages(variationRows);
        } else {
          payload.variants = [{
            price: price,
            stock: stock,
            image: finalImage || null,
          }];
        }

        if (finalImage) payload.image = finalImage;

        const res = await createProduct(payload);
        if (!res.success || !res.data) {
          showToast(res.message || "Add failed");
          return;
        }
        setProducts((prev) => [productToAdmin(res.data!), ...prev]);
        showToast("Product added — home page par dikhega");
      } else if (activeProduct) {
        if (modal === "delete") {
          const res = await deleteProduct(activeProduct.id);
          if (!res.success) {
            showToast(res.message || "Delete failed");
            return;
          }
          setProducts((prev) => prev.filter((p) => p.id !== activeProduct.id));
          showToast("Product deleted");
        } else if (modal === "images") {
          const finalImage = uploadedImageUrl;
          if (!finalImage) {
            showToast("No new image selected");
            closeModal();
            return;
          }
          const res = await updateProduct(activeProduct.id, {
            image: finalImage,
          });
          if (!res.success || !res.data) {
            showToast(res.message || "Image update failed");
            return;
          }
          setProducts((prev) =>
            prev.map((p) => (p.id === activeProduct.id ? productToAdmin(res.data!) : p))
          );
          showToast("Image updated — home page par dikhegi");
        } else {
          const payload: Record<string, unknown> = {};
          if (modal === "edit") {
            payload.name = form.name.trim() || activeProduct.name;
            payload.categoryId = form.categoryId;
            payload.isVariableProduct = form.isVariableProduct;

            if (form.isVariableProduct) {
              const variationError = validateVariationRows(variationRows);
              if (variationError) {
                showToast(variationError);
                return;
              }
              payload.variants = await uploadVariantImages(variationRows);
            }
          }
          if (modal === "price" || modal === "edit") {
            payload.price = Number(form.price) || activeProduct.price;
          }
          if (modal === "stock" || modal === "edit") {
            payload.stock = Number(form.stock) ?? activeProduct.stock;
          }

          if (uploadedImageUrl) payload.image = uploadedImageUrl;

          const res = await updateProduct(activeProduct.id, payload);
          if (!res.success || !res.data) {
            showToast(res.message || "Update failed");
            return;
          }
          setProducts((prev) =>
            prev.map((p) => (p.id === activeProduct.id ? productToAdmin(res.data!) : p))
          );
          showToast(
            modal === "edit"
              ? "Product updated"
              : modal === "price"
                ? "Price updated"
                : "Stock updated"
          );
        }
      }
      closeModal();
    } finally {
      setSaving(false);
    }
  }

  const modalTitles: Record<Exclude<ProductModalMode, null>, string> = {
    add: "Add New Product",
    edit: "Edit Product",
    delete: "Delete Product",
    images: "Upload Images",
    price: "Change Price",
    stock: "Manage Stock",
    discount: "Set Discount",
  };

  return (
    <>
      {/* Add Product — header ke niche */}
      <div className="border-b border-slate-200/80 bg-white/80 px-6 py-4 backdrop-blur-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/30 transition hover:brightness-110"
          >
            <Plus className="h-5 w-5" />
            Add Product
          </motion.button>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>
        </div>
      </div>

      <div className="admin-page-content p-6">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl bg-slate-200/80"
              />
            ))}
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product, i) => {
                const menuOpen = openMenuId === product.id;

                return (
                  <motion.article
                    key={product.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="relative h-36 overflow-hidden bg-slate-100">
                      {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-2xl font-bold text-violet-400">
                          {product.name.charAt(0)}
                        </div>
                      )}
                      {(product.discount ?? 0) > 0 && (
                        <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          -{product.discount}%
                        </span>
                      )}
                      <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white backdrop-blur-sm">
                        <ImagePlus className="h-3 w-3" />
                        {product.imageCount}
                      </span>
                    </div>

                    <div className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-600">
                            {product.id}
                          </p>
                          <h3 className="truncate font-bold text-slate-900">{product.name}</h3>
                          <p className="text-xs text-slate-500">
                            {product.categoryId ? CATEGORY_MAP[product.categoryId] : "Uncategorized"}
                          </p>
                        </div>
                        <StatusBadge status={product.status} />
                      </div>

                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-lg font-bold text-slate-900">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                        <p className="text-xs text-slate-500">
                          Stock: <span className="font-bold text-slate-800">{product.stock}</span>
                        </p>
                      </div>

                      {/* Edit button → options menu */}
                      <div
                        className="relative border-t border-slate-100 pt-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(menuOpen ? null : product.id);
                          }}
                          className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${menuOpen
                              ? "bg-violet-600 text-white shadow-lg shadow-violet-500/25"
                              : "bg-slate-100 text-slate-700 hover:bg-violet-50 hover:text-violet-700"
                            }`}
                        >
                          <Pencil className="h-4 w-4" />
                          Edit
                          <ChevronDown
                            className={`h-4 w-4 transition ${menuOpen ? "rotate-180" : ""}`}
                          />
                        </button>

                        <AnimatePresence>
                          {menuOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -8, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -8, scale: 0.96 }}
                              transition={{ duration: 0.15 }}
                              className="absolute bottom-full left-0 right-0 z-20 mb-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
                            >
                              <div className="border-b border-slate-100 bg-slate-50 px-3 py-2">
                                <p className="truncate text-xs font-semibold text-slate-700">
                                  {product.name}
                                </p>
                              </div>
                              <ul className="py-1">
                                {productMenuActions.map((action) => {
                                  const Icon = action.icon;
                                  return (
                                    <li key={action.mode}>
                                      <button
                                        type="button"
                                        onClick={() => openProductModal(product, action.mode)}
                                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-violet-50"
                                      >
                                        <Icon className={`h-4 w-4 shrink-0 ${action.color}`} />
                                        {action.label}
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <p className="py-16 text-center text-slate-500">No products found.</p>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {modal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm"
              onClick={closeModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div
                className={`bg-gradient-to-r px-6 py-4 ${modal === "delete"
                    ? "from-rose-600 to-orange-500"
                    : "from-violet-600 to-fuchsia-600"
                  }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">{modalTitles[modal]}</h3>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg p-1 text-white/80 hover:bg-white/20"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {activeProduct && modal !== "add" && (
                  <p className="mt-1 text-sm text-white/80">{activeProduct.name}</p>
                )}
              </div>

              <div className="max-h-[70vh] overflow-y-auto p-6">
                {modal === "delete" ? (
                  <p className="text-slate-600">
                    Delete <strong>{activeProduct?.name}</strong>? This cannot be undone.
                  </p>
                ) : modal === "images" ? (
                  <div className="space-y-4">
                    {activeProduct?.image && (
                      <div className="overflow-hidden rounded-xl border border-slate-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={form.imageFile ? URL.createObjectURL(form.imageFile) : activeProduct.image}
                          alt="Preview"
                          className="h-40 w-full object-cover"
                        />
                        <p className="bg-slate-50 px-3 py-2 text-xs text-slate-500">
                          {form.imageFile ? "New image preview" : "Current image (khali chhodo to yahi rahegi)"}
                        </p>
                      </div>
                    )}
                    <label className="block cursor-pointer">
                      <span className="text-xs font-semibold uppercase text-slate-500 block mb-2">
                        Upload New Image
                      </span>
                      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/50 px-6 py-8 hover:bg-violet-100/50 transition">
                        <Upload className="h-8 w-8 text-violet-500 mb-2" />
                        <p className="text-sm font-medium text-violet-600">
                          Click to browse files
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {form.imageFile ? form.imageFile.name : "Size: 2MB - 5MB (JPG, PNG, WebP)"}
                        </p>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              const file = e.target.files[0];
                              if (file.size < MIN_IMAGE_SIZE) {
                                showToast("Warning: Photo size minimum 2MB honi chahiye. Dusri upload karein.");
                                e.target.value = "";
                                return;
                              }
                              if (file.size > MAX_IMAGE_SIZE) {
                                showToast("Warning: Photo size maximum 5MB honi chahiye. Dusri upload karein.");
                                e.target.value = "";
                                return;
                              }
                              setForm(f => ({ ...f, imageFile: file }));
                            }
                          }}
                        />
                      </div>
                    </label>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {(modal === "add" || modal === "edit") && (
                      <>
                        <label className="block">
                          <span className="text-xs font-semibold uppercase text-slate-500">
                            Product Name
                          </span>
                          <input
                            value={form.name}
                            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs font-semibold uppercase text-slate-500">
                            Category
                          </span>
                          <select
                            value={form.categoryId}
                            onChange={(e) => setForm((f) => ({ ...f, categoryId: Number(e.target.value) }))}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block cursor-pointer">
                          <span className="text-xs font-semibold uppercase text-slate-500 block mb-2">
                            Product Image (optional)
                          </span>
                          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/50 px-6 py-8 hover:bg-violet-100/50 transition">
                            {form.imageFile ? (
                              <div className="mb-3 h-20 w-20 overflow-hidden rounded-xl border border-slate-200 shadow-sm">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={URL.createObjectURL(form.imageFile)}
                                  alt="Preview"
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ) : (
                              <Upload className="h-8 w-8 text-violet-500 mb-2" />
                            )}
                            <p className="text-sm font-medium text-violet-600">
                              {form.imageFile ? "Change image" : "Click to choose image"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {form.imageFile ? form.imageFile.name : "Size: 2MB - 5MB (JPG, PNG, WebP)"}
                            </p>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  const file = e.target.files[0];
                                  if (file.size < MIN_IMAGE_SIZE) {
                                    showToast("Warning: Photo size minimum 2MB honi chahiye. Dusri upload karein.");
                                    e.target.value = "";
                                    return;
                                  }
                                  if (file.size > MAX_IMAGE_SIZE) {
                                    showToast("Warning: Photo size maximum 5MB honi chahiye. Dusri upload karein.");
                                    e.target.value = "";
                                    return;
                                  }
                                  setForm(f => ({ ...f, imageFile: file }));
                                }
                              }}
                            />
                          </div>
                        </label>
                      </>
                    )}

                    {((modal === "add" && !form.isVariableProduct) ||
                      modal === "edit" ||
                      modal === "price") && (
                        <label className="block">
                          <span className="text-xs font-semibold uppercase text-slate-500">
                            Price (₹)
                          </span>
                          <input
                            type="number"
                            value={form.price}
                            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
                          />
                        </label>
                      )}

                    {((modal === "add" && !form.isVariableProduct) ||
                      modal === "edit" ||
                      modal === "stock") && (
                        <label className="block">
                          <span className="text-xs font-semibold uppercase text-slate-500">
                            Stock
                          </span>
                          <input
                            type="number"
                            value={form.stock}
                            onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
                          />
                        </label>
                      )}

                    {(modal === "add" || (modal === "edit" && form.isVariableProduct)) && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3">
                        {modal === "add" && (
                          <label className="flex cursor-pointer items-center justify-between gap-3 mb-4">
                            <span className="text-sm font-medium text-slate-700">
                              This is a variable product
                            </span>
                            <div className="flex items-center gap-3">
                              <span
                                className={`min-w-[28px] text-sm font-semibold ${form.isVariableProduct ? "text-violet-600" : "text-slate-500"
                                  }`}
                              >
                                {form.isVariableProduct ? "Yes" : "No"}
                              </span>
                              <input
                                type="checkbox"
                                checked={form.isVariableProduct}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setForm((f) => ({
                                    ...f,
                                    isVariableProduct: checked,
                                  }));
                                  if (!checked) {
                                    setVariationRows([]);
                                    setSelectedAttributeValues(
                                      catalogVariables.length
                                        ? getDefaultSelectedValues(catalogVariables)
                                        : {}
                                    );
                                  }
                                }}
                                className="h-5 w-5 rounded border-slate-300 text-violet-600 focus:ring-violet-500/20"
                              />
                            </div>
                          </label>
                        )}

                        {form.isVariableProduct && (
                          <div className={modal === "add" ? "mt-4 border-t border-slate-200 pt-4" : ""}>
                            {variablesLoading ? (
                              <p className="text-sm text-slate-500">Variables load ho rahe hain...</p>
                            ) : (
                              <VariationTable
                                catalog={catalogVariables}
                                rows={variationRows}
                                onRowsChange={setVariationRows}
                                selectedValues={selectedAttributeValues}
                                onSelectedValuesChange={setSelectedAttributeValues}
                                defaultPrice={form.price}
                                showToast={showToast}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                )}
              </div>

              <div className="flex gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className={`flex-1 rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${modal === "delete"
                      ? "bg-gradient-to-r from-rose-600 to-orange-500"
                      : "bg-gradient-to-r from-violet-600 to-fuchsia-600"
                    }`}
                >
                  {saving
                    ? "Saving..."
                    : modal === "delete"
                      ? "Delete"
                      : modal === "images"
                        ? "Save Image"
                        : "Save"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-xl"
          >
            <Check className="h-4 w-4 text-emerald-400" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
