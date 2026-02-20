import { z } from "zod";
import { SORT_FIELDS, SORT_ORDER, FILTER_ALL, USER_ROLES, USER_STATUS_FILTERS, USER_VERIFIED_FILTERS } from "@/lib/constants";

export const usersSearchSchema = z.object({
  search: z.string().optional(),
  role: z.enum([FILTER_ALL, USER_ROLES.ADMIN, USER_ROLES.USER]).optional(),
  status: z.enum([USER_STATUS_FILTERS.ALL, USER_STATUS_FILTERS.ACTIVE, USER_STATUS_FILTERS.LOCKED]).optional(),
  verified: z.enum([USER_VERIFIED_FILTERS.ALL, USER_VERIFIED_FILTERS.VERIFIED, USER_VERIFIED_FILTERS.UNVERIFIED]).optional(),
  sortBy: z.enum([SORT_FIELDS.EMAIL, SORT_FIELDS.FIRST_NAME, SORT_FIELDS.LAST_NAME, SORT_FIELDS.IS_LOCKED, SORT_FIELDS.IS_EMAIL_VERIFIED]).optional(),
  sortOrder: z.enum([SORT_ORDER.ASC, SORT_ORDER.DESC]).optional(),
  page: z.number().optional(),
});

export type UsersSearch = z.infer<typeof usersSearchSchema>;
