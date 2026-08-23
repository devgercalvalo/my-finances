import { z } from "zod";
import { budgetPeriodSchema } from "./shared";

export const duplicateBudgetSchema = z.object({
  period: budgetPeriodSchema,
});

export type DuplicateBudgetFormValues = z.infer<typeof duplicateBudgetSchema>;
