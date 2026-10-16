
import { z } from "zod";

export const quoteSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  company: z.string().trim().max(150),
  languagePair: z.enum([
    "en-pt", "pt-en",
    "en-es", "es-en",
    "pt-es", "es-pt"
  ]),
  service: z.enum([
    "translation",
    "revision",
    "audiovisual"
  ]),
  deadline: z.string(),
  description: z.string().trim().min(10).max(500)
});

export type QuoteFormData = z.infer<typeof quoteSchema>;
