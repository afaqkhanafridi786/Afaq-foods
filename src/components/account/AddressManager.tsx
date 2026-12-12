"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { createAddressAction, deleteAddressAction } from "@/server/actions/account";

export interface SavedAddress {
  id: string;
  label: string;
  line1: string;
  line2: string | null;
  sector: string;
  city: string;
  notes: string | null;
  isDefault: boolean;
}

export function AddressManager({ addresses }: { addresses: SavedAddress[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [sector, setSector] = useState("");
  const [notes, setNotes] = useState("");
  const [isDefault, setIsDefault] = useState(addresses.length === 0);
  const [pending, setPending] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await createAddressAction({
        label,
        line1,
        line2,
        sector,
        city: "Islamabad",
        notes,
        isDefault,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setLabel("");
      setLine1("");
      setLine2("");
      setSector("");
      setNotes("");
      setShowForm(false);
      router.refresh();
    } catch {
      setError("Could not save address.");
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteAddressAction(id);
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Manage your saved Islamabad delivery addresses.
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {showForm ? "Cancel" : "Add New Address"}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="space-y-4 rounded-[16px] border border-border bg-surface p-5"
        >
          <h3 className="text-base font-bold text-text">New Delivery Address</h3>
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-error">
              {error}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-label" className="mb-1 block text-sm font-medium text-text">
                Label
              </label>
              <input
                id="addr-label"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Home, Hostel, Office"
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="addr-sector" className="mb-1 block text-sm font-medium text-text">
                Sector / Area (Islamabad)
              </label>
              <input
                id="addr-sector"
                required
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="e.g. F-8, G-10, I-8"
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="addr-line1" className="mb-1 block text-sm font-medium text-text">
              Street / House / Flat
            </label>
            <input
              id="addr-line1"
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="House 12, Street 4"
              className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-line2" className="mb-1 block text-sm font-medium text-text">
                Landmark (optional)
              </label>
              <input
                id="addr-line2"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                placeholder="Near main market"
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="addr-notes" className="mb-1 block text-sm font-medium text-text">
                Delivery notes (optional)
              </label>
              <input
                id="addr-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Call on arrival"
                className="w-full min-h-[42px] rounded-[8px] border border-border px-3 py-2 text-sm"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 rounded border-border"
            />
            <span>Set as default delivery address</span>
          </label>
          <Button type="submit" isLoading={pending} loadingText="Saving...">
            Save Address
          </Button>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="rounded-[16px] border border-border bg-surface p-8 text-center text-sm text-muted">
          No saved addresses yet. Add one above for faster delivery checkout.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex flex-col justify-between rounded-[16px] border border-border bg-surface p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-brand-red" aria-hidden="true" />
                    <span className="font-semibold text-text">{addr.label}</span>
                  </div>
                  {addr.isDefault && <StatusBadge tone="brand">Default</StatusBadge>}
                </div>
                <p className="mt-2 text-sm text-text">{addr.line1}</p>
                {addr.line2 && <p className="text-sm text-muted">{addr.line2}</p>}
                <p className="text-sm font-medium text-muted">
                  {addr.sector}, {addr.city}
                </p>
                {addr.notes && <p className="mt-1 text-xs text-muted">Note: {addr.notes}</p>}
              </div>
              <div className="mt-4 flex justify-end border-t border-border pt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  isLoading={deletingId === addr.id}
                  onClick={() => handleDelete(addr.id)}
                  className="text-error hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
