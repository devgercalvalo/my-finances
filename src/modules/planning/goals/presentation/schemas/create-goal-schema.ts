import { z } from "zod";
import {
  goalDescriptionSchema,
  goalNameSchema,
  goalPrioritySchema,
  goalTargetAmountSchema,
  goalTargetDateSchema,
  goalTypeSchema,
} from "./shared";

export const createGoalSchema = z.object({
  name: goalNameSchema,
  description: goalDescriptionSchema,
  goalType: goalTypeSchema,
  targetAmount: goalTargetAmountSchema,
  targetDate: goalTargetDateSchema,
  priority: goalPrioritySchema,
});

export type CreateGoalFormValues = z.infer<typeof createGoalSchema>;
