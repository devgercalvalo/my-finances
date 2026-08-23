import { z } from "zod";
import {
  budgetAmountSchema,
  budgetCategoryIdsSchema,
  budgetNameSchema,
  budgetPeriodSchema,
  warningPercentageSchema,
} from "./shared";

export const createBudgetSchema = z.object({
  name: budgetNameSchema,
  categoryIds: budgetCategoryIdsSchema,
  period: budgetPeriodSchema,
  amount: budgetAmountSchema,
  warningPercentage: warningPercentageSchema,
});

export type CreateBudgetFormValues = z.infer<typeof createBudgetSchema>;
