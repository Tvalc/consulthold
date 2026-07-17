import { z } from "zod";

export const consultFormSchema = z.object({
  attorneySlug: z.string().min(1),
  clientName: z.string().min(2, "Name is required"),
  clientPhone: z.string().min(7, "Phone is required"),
  clientEmail: z.string().email("Valid email required"),
  matterType: z.string().min(2, "Pick what the matter is about"),
  description: z.string().min(10, "A few sentences about your situation helps"),
  opposingParty: z.string().optional().default(""),
  preferredTime: z.string().min(3, "A preferred time helps us schedule"),
});

export type ConsultFormInput = z.infer<typeof consultFormSchema>;
