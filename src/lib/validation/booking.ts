import { z } from "zod";
export const bookingRequestSchema = z.object({
  serviceId: z.string().min(2).max(80),
  startsAt: z.string().datetime({ offset: true }),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(8).max(30).transform((phone) => {
    const compact = phone.replace(/[\s().-]/g, "");
    if (/^0[1-9]\d{8}$/.test(compact)) return `+33${compact.slice(1)}`;
    if (/^0033[1-9]\d{8}$/.test(compact)) return `+${compact.slice(2)}`;
    if (/^33[1-9]\d{8}$/.test(compact)) return `+${compact}`;
    return compact;
  }).refine((phone) => /^\+[1-9]\d{7,14}$/.test(phone), "Entrez un numéro international valide."),
  note: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true),
  smsConsent: z.literal(true),
});
