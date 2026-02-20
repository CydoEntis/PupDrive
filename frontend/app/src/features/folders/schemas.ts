import { z } from "zod";
import { SORT_FIELDS, SORT_ORDER } from "@/lib/constants";

export const folderContentsSearchSchema = z.object({
  search: z.string().optional(),
  sortBy: z.enum([SORT_FIELDS.NAME, SORT_FIELDS.CREATED_AT, SORT_FIELDS.SIZE]).optional(),
  sortOrder: z.enum([SORT_ORDER.ASC, SORT_ORDER.DESC]).optional(),
});

export type FolderContentsSearch = z.infer<typeof folderContentsSearchSchema>;

export const createFolderSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be at most 200 characters"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color").optional(),
});

export type CreateFolderFormData = z.infer<typeof createFolderSchema>;

export const updateFolderSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be at most 200 characters")
    .optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color").optional(),
});

export type UpdateFolderFormData = z.infer<typeof updateFolderSchema>;

export const renameFileSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be at most 200 characters"),
});

export type RenameFileFormData = z.infer<typeof renameFileSchema>;
