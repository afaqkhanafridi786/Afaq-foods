"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { updateProfileAction } from "@/server/actions/account";

interface ProfileFormProps {
  initialName: string;
  initialPhone: string;
  email: string;
}

export function ProfileForm({ initialName, initialPhone, email }: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setPending(true);
    try {
      const res = await updateProfileAction({ name, phone });
      if (!res.ok) {
        setMessage({ type: "error", text: res.error });
        return;
      }
      setMessage({ type: "success", text: "Profile updated." });
      router.refresh();
    } catch {
      setMessage({ type: "error", text: "Could not update profile." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {message && (
        <div
          role={message.type === "error" ? "alert" : "status"}
          className={`rounded-[10px] border px-3.5 py-2.5 text-sm ${
            message.type === "success"
              ? "border-green-200 bg-green-50 text-success"
              : "border-red-200 bg-red-50 text-error"
          }`}
        >
          {message.text}
        </div>
      )}

      <div>
        <label htmlFor="profile-email" className="mb-1.5 block text-sm font-medium text-text">
          Email address
        </label>
        <input
          id="profile-email"
          type="email"
          value={email}
          disabled
          className="w-full min-h-[44px] rounded-[10px] border border-border bg-page px-3.5 py-2 text-sm text-muted"
        />
      </div>

      <div>
        <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium text-text">
          Full name
        </label>
        <input
          id="profile-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3.5 py-2 text-sm text-text focus:border-brand-black focus:outline-none focus:ring-2 focus:ring-brand-yellow"
        />
      </div>

      <div>
        <label htmlFor="profile-phone" className="mb-1.5 block text-sm font-medium text-text">
          Phone number
        </label>
        <input
          id="profile-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0300-1234567"
          className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3.5 py-2 text-sm text-text focus:border-brand-black focus:outline-none focus:ring-2 focus:ring-brand-yellow"
        />
      </div>

      <Button type="submit" isLoading={pending} loadingText="Saving...">
        Save Changes
      </Button>
    </form>
  );
}
