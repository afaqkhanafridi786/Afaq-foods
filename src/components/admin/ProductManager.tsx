"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatPKR } from "@/lib/utils/format";
import {
  createProductAction,
  toggleProductAvailabilityAction,
  updateProductAction,
} from "@/server/actions/admin-catalogue";

interface ProductRow {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  pricePaisa: number;
  imageUrl: string;
  isAvailable: boolean;
  isFeatured: boolean;
  category: { id: string; name: string };
  addOns: { addOnId: string }[];
}

interface CategoryOption {
  id: string;
  name: string;
}

interface AddOnOption {
  id: string;
  name: string;
  pricePaisa: number;
}

export function ProductManager({
  products,
  categories,
  addOns,
}: {
  products: ProductRow[];
  categories: CategoryOption[];
  addOns: AddOnOption[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [pricePkr, setPricePkr] = useState("450");
  const [imageUrl, setImageUrl] = useState("/images/menu/burger.svg");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setCategoryId(categories[0]?.id || "");
    setName("");
    setSlug("");
    setDescription("");
    setPricePkr("450");
    setImageUrl("/images/menu/burger.svg");
    setIsAvailable(true);
    setIsFeatured(false);
    setSelectedAddOns([]);
    setError(null);
    setShowForm(true);
  }

  function openEdit(prod: ProductRow) {
    setEditingId(prod.id);
    setCategoryId(prod.categoryId);
    setName(prod.name);
    setSlug(prod.slug);
    setDescription(prod.description);
    setPricePkr(String(Math.round(prod.pricePaisa / 100)));
    setImageUrl(prod.imageUrl);
    setIsAvailable(prod.isAvailable);
    setIsFeatured(prod.isFeatured);
    setSelectedAddOns(prod.addOns.map((a) => a.addOnId));
    setError(null);
    setShowForm(true);
  }

  function toggleAddOn(id: string) {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const payload = {
        categoryId,
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        description,
        pricePaisa: Math.round(Number(pricePkr) * 100),
        imageUrl,
        isAvailable,
        isFeatured,
        addOnIds: selectedAddOns,
      };
      const res = editingId
        ? await updateProductAction(editingId, payload)
        : await createProductAction(payload);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setShowForm(false);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  async function handleToggle(prod: ProductRow) {
    await toggleProductAvailabilityAction(prod.id, !prod.isAvailable);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Create, edit, or deactivate menu products. Prices are entered in PKR.
        </p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[16px] border border-border bg-surface p-5"
        >
          <h2 className="text-lg font-bold text-text">
            {editingId ? "Edit Product" : "New Product"}
          </h2>
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-error">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full min-h-[42px] rounded-[8px] border border-border bg-surface px-3 py-2 text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Price (PKR)</label>
              <input
                type="number"
                min="1"
                required
                value={pricePkr}
                onChange={(e) => setPricePkr(e.target.value)}
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Product Name</label>
              <input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingId) {
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/(^-|-$)/g, "")
                    );
                  }
                }}
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Slug</label>
              <input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text">Description</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-[8px] border border-border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text">Image Path or URL</label>
            <input
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
            />
          </div>

          {addOns.length > 0 && (
            <div>
              <span className="mb-2 block text-sm font-medium text-text">Linked Add-ons</span>
              <div className="flex flex-wrap gap-3">
                {addOns.map((addon) => (
                  <label
                    key={addon.id}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedAddOns.includes(addon.id)}
                      onChange={() => toggleAddOn(addon.id)}
                    />
                    <span>
                      {addon.name} (+{formatPKR(addon.pricePaisa)})
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-5">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
              />
              <span>Available for order</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>Featured on Home</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" isLoading={pending} loadingText="Saving...">
              {editingId ? "Update Product" : "Create Product"}
            </Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-[16px] border border-border bg-surface">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-border bg-page text-xs font-semibold uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((prod) => (
              <tr key={prod.id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={prod.imageUrl || "/images/menu/burger.svg"}
                      alt=""
                      className="h-10 w-10 rounded-lg object-cover bg-brand-black"
                    />
                    <span className="font-semibold text-text">{prod.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted">{prod.category.name}</td>
                <td className="px-4 py-3 font-semibold text-text">
                  {formatPKR(prod.pricePaisa)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge tone={prod.isAvailable ? "success" : "error"}>
                    {prod.isAvailable ? "Available" : "Unavailable"}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(prod)}>
                      <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => handleToggle(prod)}>
                      {prod.isAvailable ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
