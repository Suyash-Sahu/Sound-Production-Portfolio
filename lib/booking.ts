import { z } from "zod";
export const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  city: z.string().trim().min(2).max(120),
  event: z.string().trim().min(2).max(120),
  date: z.union([
    z.literal(""),
    z.iso
      .date()
      .refine(
        (d) => d >= new Date().toISOString().slice(0, 10),
        "Choose a future date",
      ),
  ]),
  message: z.string().trim().min(10).max(2000),
  website: z.literal(""),
});
