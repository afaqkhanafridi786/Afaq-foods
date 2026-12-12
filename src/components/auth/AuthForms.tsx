"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { loginAction, registerCustomerAction } from "@/server/actions/auth";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await loginAction({ email, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-error"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-text">
          Email address
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3.5 py-2 text-sm text-text focus:border-brand-black focus:outline-none focus:ring-2 focus:ring-brand-yellow"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-text">
          Password
        </label>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3.5 py-2 pr-11 text-sm text-text focus:border-brand-black focus:outline-none focus:ring-2 focus:ring-brand-yellow"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted hover:text-text"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <Button type="submit" isLoading={pending} loadingText="Signing in..." className="w-full">
        Sign In
      </Button>

      <p className="text-center text-sm text-muted">
        New to Afaq Foods?{" "}
        <Link href="/register" className="font-semibold text-brand-red hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setPending(true);
    try {
      const res = await registerCustomerAction({ name, email, phone, password });
      if (!res.ok) {
        setError(res.error);
        setFieldErrors(res.fieldErrors || {});
        return;
      }

      const loginRes = await loginAction({ email, password });
      if (loginRes.ok) {
        router.push("/account");
        router.refresh();
      } else {
        router.push("/login");
      }
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-error"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="reg-name" className="mb-1.5 block text-sm font-medium text-text">
          Full name
        </label>
        <input
          id="reg-name"
          type="text"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ali Raza"
          className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3.5 py-2 text-sm text-text focus:border-brand-black focus:outline-none focus:ring-2 focus:ring-brand-yellow"
        />
        {fieldErrors.name?.[0] && (
          <p className="mt-1 text-xs text-error">{fieldErrors.name[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-text">
          Email address
        </label>
        <input
          id="reg-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3.5 py-2 text-sm text-text focus:border-brand-black focus:outline-none focus:ring-2 focus:ring-brand-yellow"
        />
        {fieldErrors.email?.[0] && (
          <p className="mt-1 text-xs text-error">{fieldErrors.email[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-phone" className="mb-1.5 block text-sm font-medium text-text">
          Phone number
        </label>
        <input
          id="reg-phone"
          type="tel"
          required
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0300-1234567"
          className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3.5 py-2 text-sm text-text focus:border-brand-black focus:outline-none focus:ring-2 focus:ring-brand-yellow"
        />
        {fieldErrors.phone?.[0] && (
          <p className="mt-1 text-xs text-error">{fieldErrors.phone[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-text">
          Password
        </label>
        <div className="relative">
          <input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3.5 py-2 pr-11 text-sm text-text focus:border-brand-black focus:outline-none focus:ring-2 focus:ring-brand-yellow"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted hover:text-text"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {fieldErrors.password?.[0] && (
          <p className="mt-1 text-xs text-error">{fieldErrors.password[0]}</p>
        )}
      </div>

      <Button type="submit" isLoading={pending} loadingText="Creating account..." className="w-full">
        Create Account
      </Button>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-red hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
