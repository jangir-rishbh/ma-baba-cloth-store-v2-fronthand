"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  MoreVertical,
} from "lucide-react";
import type { AdminProduct, ProductModalMode } from "@/admin/types/product";
import StatusBadge from "@/admin/components/StatusBadge";
import {
  bulkDeleteProducts,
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

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB



function formatPrice(n: number | null | undefined) {
  if (n == null) return "₹0";
  return `₹${n.toLocaleString("en-IN")}`;
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return "—";
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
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
  const [categoryFilter, setCategoryFilter] = useState<number | "">("");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [activeProduct, setActiveProduct] = useState<AdminProduct | null>(null);
  const [modal, setModal] = useState<ProductModalMode>(null);
  const [form, setForm] = useState(emptyForm);
  const [toast, setToast] = useState<string | null>(null);
  const [catalogVariables, setCatalogVariables] = useState<ProductVariable[]>([]);
  const [variablesLoading, setVariablesLoading] = useState(false);
  const [variationRows, setVariationRows] = useState<VariationFormRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [menuAboveId, setMenuAboveId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  async function loadCatalogVariables() {
    setVariablesLoading(true);
    try {
      const res = await fetchVariables();
      if (res.success && res.data) {
        setCatalogVariables(res.data);
      } else {
        setCatalogVariables([]);
      }
    } catch {
      setCatalogVariables([]);
    } finally {
      setVariablesLoading(false);
    }
  }

  async function loadProducts() {
    setLoading(true);
    try {
      const res = await fetchProducts();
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

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (modal === "add" || (modal === "edit" && form.isVariableProduct)) {
      loadCatalogVariables();
    }
  }, [modal, form.isVariableProduct]);
  const categoryCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const cat of CATEGORIES) {
      counts[cat.id] = 0;
    }
    for (const p of products) {
      if (p.categoryId && counts[p.categoryId] !== undefined) {
        counts[p.categoryId]++;
      }
    }
    return counts;
  }, [products]);

  const filtered = useMemo(() => {
    let list = products;

    if (categoryFilter !== "") {
      list = list.filter((p) => p.categoryId === categoryFilter);
    }

    const q = search.trim().toLowerCase();
    if (!q) return list;

    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        String(p.id).includes(q) ||
        (p.categoryId && CATEGORY_MAP[p.categoryId]?.toLowerCase().includes(q))
    );
  }, [products, search, categoryFilter]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filtered.length / limit)),
    [filtered.length, limit]
  );

  // Clamp inline (instead of an effect) so we never render an empty page
  // briefly after deletions shrink the list.
  const currentPage = Math.min(page, totalPages);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * limit;
    return filtered.slice(start, start + limit);
  }, [filtered, currentPage, limit]);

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

  function toggleSelect(id: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const allSelected = paginated.every((p) => next.has(p.id));
      if (allSelected) {
        paginated.forEach((p) => next.delete(p.id));
      } else {
        paginated.forEach((p) => next.add(p.id));
      }
      return next;
    });
  }

  async function handleBulkDelete() {
    if (selectedIds.size === 0) return;
    setBulkDeleting(true);
    try {
      const res = await bulkDeleteProducts(Array.from(selectedIds));
      if (!res.success) {
        showToast(res.message || "Bulk delete failed");
        return;
      }
      setProducts((prev) => prev.filter((p) => !selectedIds.has(p.id)));
      setSelectedIds(new Set());
      showToast(`${selectedIds.size} product(s) deleted`);
    } catch {
      showToast("Bulk delete failed");
    } finally {
      setBulkDeleting(false);
    }
  }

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
      // Detect if this is an old-style product (has "Size" attribute in variants)
      const hasSizeAttribute = product.variants.some((v) => {
        const sizeKey = Object.keys(v.attributes).find(
          (k) => k.toLowerCase().includes("size")
        );
        return !!sizeKey;
      });

      if (hasSizeAttribute) {
        // Convert old-style (Color x Size combinations) to new format (Color variants with embedded sizes)
        const sizeKey = Object.keys(product.variants[0].attributes).find(
          (k) => k.toLowerCase().includes("size")
        );
        const colorKey = Object.keys(product.variants[0].attributes).find(
          (k) => k.toLowerCase().includes("color") || k.toLowerCase().includes("colour")
        );

        // Group by color
        const colorGroups = new Map<string, typeof product.variants>();
        for (const v of product.variants) {
          const color = colorKey ? v.attributes[colorKey] || "" : "";
          if (!colorGroups.has(color)) colorGroups.set(color, []);
          colorGroups.get(color)!.push(v);
        }

        const converted = Array.from(colorGroups.entries()).map(([color, variants], idx) => {
          const firstVariant = variants[0];
          const imageUrls = firstVariant.images?.length
            ? firstVariant.images
            : firstVariant.image
              ? firstVariant.image.split(",").map(u => u.trim()).filter(Boolean)
              : [];
          const imageSlots = imageUrls.map((url, slotIdx) => ({
            id: `slot-${firstVariant.id}-${slotIdx}-${Date.now()}-${Math.random()}`,
            url,
            file: null,
          }));

          const attributes: Record<string, string> = {};
          if (colorKey) attributes[colorKey] = color;

          const sizes = variants.map((v) => ({
            id: `sz-${v.id}-${Date.now()}-${Math.random()}`,
            size: sizeKey ? v.attributes[sizeKey] || "" : "",
            stock: String(v.stock || 0),
          }));

          return {
            id: `converted-${idx}-${Date.now()}`,
            attributes,
            price: String(firstVariant.price),
            stock: String(firstVariant.stock),
            image: firstVariant.image || "",
            imageFile: null,
            imageSlots,
            sizes,
          };
        });
        setVariationRows(converted);
      } else {
        // New format: variants already use embedded sizes
        setVariationRows(
          product.variants.map((v) => {
            const imageUrls = v.images?.length
              ? v.images
              : v.image
                ? v.image.split(",").map(u => u.trim()).filter(Boolean)
                : [];
            const imageSlots = imageUrls.map((url, idx) => ({
              id: `slot-${v.id}-${idx}-${Date.now()}-${Math.random()}`,
              url,
              file: null,
            }));
            const sizes = v.sizes && v.sizes.length > 0
              ? v.sizes.map((s) => ({
                  id: `sz-${v.id}-${s.size}-${Date.now()}-${Math.random()}`,
                  size: s.size,
                  stock: String(s.stock || 0),
                }))
              : undefined;
            return {
              id: String(v.id),
              attributes: v.attributes,
              price: String(v.price),
              stock: String(v.stock),
              image: v.image || "",
              imageFile: null,
              imageSlots,
              sizes,
            };
          })
        );
      }
    } else {
      setVariationRows([]);
    }
  }

  function openAddModal() {
    setActiveProduct(null);
    setForm(emptyForm);
    setVariationRows([]);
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
    setActiveProduct(null);
  }

  async function handleSave() {
    setSaving(true);
    try {
      // Upload variant images (for variable products)
      async function uploadVariantImages(rows: typeof variationRows) {
        const uploaded = [];
        for (const row of rows) {
          const imageUrls: string[] = [];
          if (row.imageSlots && row.imageSlots.length > 0) {
            for (const slot of row.imageSlots) {
              if (slot.file) {
                const uploadRes = await uploadImage(slot.file);
                if (uploadRes.success && uploadRes.data) {
                  imageUrls.push(uploadRes.data.imageUrl);
                }
              } else if (slot.url) {
                imageUrls.push(slot.url);
              }
            }
          } else {
            let variantImageUrl = row.image?.trim() || "";
            if (row.imageFile) {
              const uploadRes = await uploadImage(row.imageFile);
              if (uploadRes.success && uploadRes.data) {
                variantImageUrl = uploadRes.data.imageUrl;
              }
            }
            if (variantImageUrl) {
              imageUrls.push(variantImageUrl);
            }
          }
          const sizes = row.sizes && row.sizes.length > 0
            ? row.sizes.map((s) => ({
                size: s.size,
                stock: Number(s.stock) || 0,
              }))
            : undefined;
          const stock = sizes
            ? sizes.reduce((sum, s) => sum + s.stock, 0)
            : (Number(row.stock) || 0);
          uploaded.push({
            attributes: row.attributes,
            price: Number(row.price) || 0,
            stock,
            sizes,
            images: imageUrls,
            image: imageUrls[0] || null,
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
        if (form.isVariableProduct) {
          payload.variants = await uploadVariantImages(variationRows);
        } else {
          payload.variants = [{
            price: price,
            stock: stock,
            images: [],
            image: null,
          }];
        }

        const res = await createProduct(payload);
        if (!res.success || !res.data) {
          showToast(res.message || "Add failed");
          return;
        }
        setProducts((prev) => [...prev, productToAdmin(res.data!)]);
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
          if (!form.imageFile) {
            showToast("No new image selected");
            closeModal();
            return;
          }
          const uploadRes = await uploadImage(form.imageFile);
          if (!uploadRes.success || !uploadRes.data) {
            showToast(uploadRes.message || "Failed to upload image");
            return;
          }
          const res = await updateProduct(activeProduct.id, {
            image: uploadRes.data.imageUrl,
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
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Toolbar — header ke niche, scroll nahi hoga */}
      <div className="shrink-0 border-b border-slate-200/80 bg-white/80 px-6 py-4 backdrop-blur-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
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
            <span className="inline-flex items-center rounded-lg bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700 ring-1 ring-inset ring-violet-700/10">
              {categoryFilter === ""
                ? `Total Products: ${filtered.length}`
                : `${CATEGORY_MAP[categoryFilter]}: ${filtered.length} products`}
            </span>
            {selectedIds.size > 0 && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleBulkDelete}
                disabled={bulkDeleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/30 transition hover:brightness-110 disabled:opacity-60"
              >
                <Trash2 className="h-5 w-5" />
                {bulkDeleting ? "Deleting..." : `Delete Selected (${selectedIds.size})`}
              </motion.button>
            )}
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-end">
            <label className="block w-full sm:w-auto">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Category
              </span>
              <select
                value={categoryFilter === "" ? "" : String(categoryFilter)}
                onChange={(e) => {
                  setCategoryFilter(e.target.value === "" ? "" : Number(e.target.value));
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm shadow-sm outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-500/20 sm:min-w-[200px]"
              >
                <option value="">All Categories ({products.length})</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} ({categoryCounts[cat.id] ?? 0})
                  </option>
                ))}
              </select>
            </label>

            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search products..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="admin-page-content min-h-0 flex-1 overflow-y-auto p-6">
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
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/75">
                      <th className="px-4 py-4 w-10">
                        <input
                          type="checkbox"
                          checked={paginated.length > 0 && paginated.every((p) => selectedIds.has(p.id))}
                          onChange={toggleSelectAll}
                          className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500/20"
                        />
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 w-12">S.No</th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Product Image</th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Product Name</th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Category</th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Price</th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Stock</th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Status</th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Variants Count</th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Created Date</th>
                      <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginated.map((product, i) => (
                      <motion.tr
                        key={product.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.02, duration: 0.2 }}
                        className="group transition hover:bg-violet-50/20"
                      >
                        {/* Checkbox */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(product.id)}
                            onChange={() => toggleSelect(product.id)}
                            className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500/20"
                          />
                        </td>
                        {/* Serial Number */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-500">
                          {(currentPage - 1) * limit + i + 1}
                        </td>
                        {/* Product Image */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm transition group-hover:scale-105">
                            {product.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-violet-50 font-bold text-violet-600">
                                {product.name.charAt(0)}
                              </div>
                            )}
                            {(product.discount ?? 0) > 0 && (
                              <span className="absolute left-0.5 top-0.5 rounded-full bg-rose-500 px-1 py-0.2 text-[8px] font-extrabold text-white">
                                -{product.discount}%
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Product Name */}
                        <td className="px-6 py-4">
                          <div className="max-w-[240px]">
                            <h4 className="font-bold text-slate-900 line-clamp-1 group-hover:text-violet-600 transition">
                              {product.name}
                            </h4>
                            <span className="mt-0.5 block font-mono text-[10px] text-slate-400">
                              #{product.id}
                            </span>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">
                            {product.categoryId ? CATEGORY_MAP[product.categoryId] : "Uncategorized"}
                          </span>
                        </td>

                        {/* Price */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-900">
                              {formatPrice(product.price)}
                            </span>
                            {product.discount ? (
                              <span className="text-[11px] text-slate-400 line-through">
                                {formatPrice(Math.round(product.price / (1 - product.discount / 100)))}
                              </span>
                            ) : null}
                          </div>
                        </td>

                        {/* Stock */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`text-sm font-semibold ${
                              product.stock === 0
                                ? "text-rose-600"
                                : product.stock <= 10
                                ? "text-amber-600"
                                : "text-slate-700"
                            }`}
                          >
                            {product.stock}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={product.status} />
                        </td>

                        {/* Variants Count */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {product.isVariableProduct ? (
                            <span className="inline-flex items-center rounded-md bg-violet-50 px-2 py-1 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-700/10">
                              {product.variants?.length || 0} variants
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>

                        {/* Created Date */}
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                          {formatDate(product.createdAt)}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onMouseDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (openMenuId === product.id) {
                                  setOpenMenuId(null);
                                } else {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  const spaceBelow = window.innerHeight - rect.bottom;
                                  setMenuAboveId(spaceBelow < 160 ? product.id : null);
                                  setOpenMenuId(product.id);
                                }
                              }}
                              className={`rounded-lg p-1.5 transition ${
                                openMenuId === product.id
                                  ? "bg-violet-100 text-violet-700"
                                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                              }`}
                            >
                              <MoreVertical className="h-5 w-5" />
                            </button>

                            <AnimatePresence>
                              {openMenuId === product.id && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                                  transition={{ duration: 0.15 }}
                                  className={`absolute right-0 z-50 w-48 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl text-left ${menuAboveId === product.id ? "bottom-full mb-1" : "mt-1"}`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      openProductModal(product, "edit");
                                      setOpenMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-violet-50 hover:text-violet-700"
                                  >
                                    <Pencil className="h-4 w-4 text-blue-600" />
                                    Edit Product
                                  </button>
                                  <div className="my-1 border-t border-slate-100" />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      openProductModal(product, "delete");
                                      setOpenMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                                  >
                                    <Trash2 className="h-4 w-4 text-rose-600" />
                                    Delete Product
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filtered.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/40 px-6 py-3.5">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                    <span className="font-medium">Rows per page</span>
                    <select
                      value={limit}
                      onChange={(e) => {
                        setLimit(Number(e.target.value));
                        setPage(1);
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 outline-none transition-colors focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                    >
                      {[10, 25, 50, 100].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                    <span className="hidden sm:inline">
                      Showing {(currentPage - 1) * limit + 1}–{Math.min(currentPage * limit, filtered.length)} of {filtered.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-500">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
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
              className={`fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl transition-all duration-300 ${
                modal === "add" || modal === "edit" ? "max-w-6xl" : "max-w-lg"
              }`}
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

              <div className={`overflow-y-auto p-6 transition-all duration-300 ${
                modal === "add" || modal === "edit" ? "max-h-[80vh]" : "max-h-[70vh]"
              }`}>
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
                          {form.imageFile ? form.imageFile.name : "Size: maximum 2MB (JPG, PNG, WebP)"}
                        </p>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              const file = e.target.files[0];
                              if (file.size > MAX_IMAGE_SIZE) {
                                showToast("Warning: Photo size maximum 2MB honi chahiye. Dusri upload karein.");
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
                ) : modal === "price" ? (
                  <div className="space-y-4">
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
                  </div>
                ) : modal === "stock" ? (
                  <div className="space-y-4">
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
                  </div>
                ) : (
                  <div className="space-y-6">
                    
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
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </label>

                        {(!form.isVariableProduct || modal === "edit") && (
                          <div className="grid grid-cols-2 gap-4">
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
                          </div>
                        )}

                    {/* Variable Product Settings & VariationTable (Takes full width below basic details) */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-4">
                      {modal === "add" && (
                        <label className="flex cursor-pointer items-center justify-between gap-3 mb-4">
                          <span className="text-sm font-semibold text-slate-700">
                            Product Variants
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
                                }
                              }}
                              className="h-5 w-5 rounded border-slate-300 text-violet-600 focus:ring-violet-500/20"
                            />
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
                              defaultPrice={form.price}
                              showToast={showToast}
                            />
                          )}
                        </div>
                      )}
                    </div>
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
    </div>
  );
}
