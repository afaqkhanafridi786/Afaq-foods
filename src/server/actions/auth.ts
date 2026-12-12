"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth/auth";
import { registerCustomerService, type ActionResult } from "@/server/services/auth";

export async function registerCustomerAction(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<ActionResult<{ id: string; email: string }>> {
  return registerCustomerService(input);
}

export async function loginAction(input: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  try {
    await signIn("credentials", {
      email: input.email,
      password: input.password,
      redirect: false,
    });
    return { ok: true, data: undefined };
  } catch (error) {
    if (error instanceof AuthError) {
      return { ok: false, error: "Invalid email or password." };
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
