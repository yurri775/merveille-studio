import { z } from "zod";
export const bookingRequestSchema = z.object({
  serviceId: z.string().min(2).max(80),
  startsAt: z.string().datetime({ offset: true }),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(30).optional().default(""),
  note: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true),
});
