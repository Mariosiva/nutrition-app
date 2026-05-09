import { z } from "zod";

export const UserSettingsSchema = z.object({
  id: z.literal("default").default("default"),
  dailyKcalGoal: z.number().finite().min(1200).max(6000).default(2150),
  proteinGoalG: z.number().finite().min(50).max(350).default(180),
  carbsGoalG: z.number().finite().min(0).max(800).default(210),
  fatGoalG: z.number().finite().min(20).max(250).default(62),
  kcalLowerTolerance: z.number().finite().min(0).max(1000).default(100),
  kcalUpperTolerance: z.number().finite().min(0).max(1000).default(100),
  theme: z.enum(["dark", "light", "system"]).default("dark"),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type UserSettings = z.infer<typeof UserSettingsSchema>;
