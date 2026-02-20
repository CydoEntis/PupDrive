import { z } from "zod";

export const profileSchema = z.object({
  firstName: z.string().max(50, "First name must be at most 50 characters").optional(),
  lastName: z.string().max(50, "Last name must be at most 50 characters").optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
