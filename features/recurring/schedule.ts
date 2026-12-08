import { FREQUENCIES } from "@/db/schema";
import { z } from "zod";

export const scheduleSchema = z.object({
  frequency: z.enum(FREQUENCIES),
  interval: z
    .string()
    .trim()
    .regex(/^\d+$/, "Use a whole number")
    .refine((v) => Number(v) >= 1 && Number(v) <= 365, "Use a number from 1 to 365"),
  endDate: z.date().nullable(),
  paused: z.boolean(),
});

export type ScheduleValues = z.infer<typeof scheduleSchema>;
