import { z } from "zod";
import {
  goalDescriptionSchema,
  goalNameSchema,
  goalPrioritySchema,
  goalTargetAmountSchema,
  goalTargetDateSchema,
} from "./shared";

export const updateGoalSchema = z.object({
  name: goalNameSchema,
  description: goalDescriptionSchema,
  targetAmount: goalTargetAmountSchema,
  targetDate: goalTargetDateSchema,
  priority: goalPrioritySchema,
});

export type UpdateGoalFormValues = z.infer<typeof updateGoalSchema>;
