import { z } from "zod";

export const createQuoteSchema = z.object({
  jobId: z.string().min(1),
  basePackageId: z.string().min(1),
  expiresAt: z.string().datetime(),
  notes: z.string().optional().nullable(),
  lineItems: z.array(
    z.object({
      equipmentTypeId: z.string().min(1),
      quantity: z.number().int().positive(),
      unitPrice: z.string(), // Decimal as string
      description: z.string().optional().nullable(),
    })
  ),
});

export const updateQuoteSchema = z.object({
  status: z
    .enum(["draft", "sent", "accepted", "rejected", "expired"])
    .optional(),
  notes: z.string().optional().nullable(),
  terms: z.string().optional().nullable(),
});

export const quoteParamsSchema = z.object({
  id: z.string().min(1),
});

export const quoteFiltersSchema = z.object({
  jobId: z.string().optional(),
  status: z
    .enum(["draft", "sent", "accepted", "rejected", "expired"])
    .optional(),
});
