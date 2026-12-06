import { z } from "zod";

export const budgetFormSchema = z.object({
  categoryId: z.number({ error: "Choose a category" }).int().positive("Choose a category"),
  currencyId: z.number({ error: "Choose a currency" }).int().positive("Choose a currency"),
  amount: z.string().trim().min(1, "Enter a monthly limit"),
});

export type BudgetFormValues = z.infer<typeof budgetFormSchema>;
