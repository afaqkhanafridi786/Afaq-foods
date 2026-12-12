import { z } from "zod";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(60),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugPattern, "Slug must contain lowercase letters, numbers, and hyphens only.")
    .max(80),
  description: z.string().trim().max(240).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const productSchema = z.object({
  categoryId: z.string().trim().min(1, "Category is required."),
  name: z.string().trim().min(2, "Product name is required.").max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugPattern, "Slug must contain lowercase letters, numbers, and hyphens only.")
    .max(120),
  description: z.string().trim().min(5, "Description is required.").max(500),
  pricePaisa: z.coerce.number().int().min(100, "Price must be at least Rs. 1.").max(100_000_00),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Image URL or path is required.")
    .refine(
      (val) => val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
      "Image URL must be a local path (/images/...) or http(s) URL."
    ),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  addOnIds: z.array(z.string()).default([]),
});
