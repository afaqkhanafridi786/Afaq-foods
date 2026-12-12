import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(10, "Please enter a valid phone number.")
    .max(20, "Phone number is too long."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password is too long."),
});

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name is too long."),
  phone: z
    .string()
    .trim()
    .min(10, "Please enter a valid phone number.")
    .max(20, "Phone number is too long.")
    .optional()
    .or(z.literal("")),
});

export const addressSchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, "Label is required (e.g. Home, Office).")
    .max(40, "Label is too long."),
  line1: z
    .string()
    .trim()
    .min(4, "Street address is required.")
    .max(160, "Address line is too long."),
  line2: z.string().trim().max(160).optional().or(z.literal("")),
  sector: z
    .string()
    .trim()
    .min(2, "Sector / area is required.")
    .max(60, "Sector is too long."),
  city: z.string().trim().min(2).max(60).default("Islamabad"),
  notes: z.string().trim().max(200).optional().or(z.literal("")),
  isDefault: z.boolean().optional().default(false),
});
