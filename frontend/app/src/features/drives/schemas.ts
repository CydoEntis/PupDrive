import { z } from "zod";
import { SORT_FIELDS, SORT_ORDER } from "@/lib/constants";

export const drivesSearchSchema = z.object({
  search: z.string().optional(),
  sortBy: z.enum([SORT_FIELDS.NAME, SORT_FIELDS.CREATED_AT, SORT_FIELDS.STORAGE_USED]).optional(),
  sortOrder: z.enum([SORT_ORDER.ASC, SORT_ORDER.DESC]).optional(),
  page: z.number().optional(),
});

export type DrivesSearch = z.infer<typeof drivesSearchSchema>;

export const createDriveSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name must be at most 100 characters"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  allocatedStorageGb: z
    .number()
    .min(1, "Minimum allocation is 1 GB"),
});

export type CreateDriveFormData = z.infer<typeof createDriveSchema>;

export const updateDriveSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name must be at most 100 characters")
    .optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color").optional(),
});

export type UpdateDriveFormData = z.infer<typeof updateDriveSchema>;
