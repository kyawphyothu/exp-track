import { z } from "zod";

import { CATEGORY_KINDS } from "@/db/schema";

export const categoryFormSchema = z.object({
  name: z.string().trim().min(1, "Give the category a name").max(40, "Keep it under 40 characters"),
  kind: z.enum(CATEGORY_KINDS),
  icon: z.string().min(1),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
