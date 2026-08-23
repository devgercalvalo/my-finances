import { z } from "zod";
import {
  budgetAmountSchema,
  budgetCategoryIdsSchema,
  budgetNameSchema,
  warningPercentageSchema,
} from "./shared";

export const updateBudgetSchema = z.object({
  name: budgetNameSchema,
  categoryIds: budgetCategoryIdsSchema,
  amount: budgetAmountSchema,
  warningPercentage: warningPercentageSchema,
});

export type UpdateBudgetFormValues = z.infer<typeof updateBudgetSchema>;
