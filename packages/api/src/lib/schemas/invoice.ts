import { z } from "zod";

export const createInvoiceSchema = z.object({
  jobId: z.string().min(1),
  billingOrganizationId: z.string().min(1),
  dueDate: z.string().datetime().optional().nullable(),
  notes: z.string().optional().nullable(),
  lineItems: z.array(
    z.object({
      description: z.string().min(1),
      quantity: z.string(), // Decimal
      unitPrice: z.string(), // Decimal
    })
  ),
});

export const updateInvoiceSchema = z.object({
  status: z.enum(["draft", "sent", "paid", "overdue", "cancelled"]).optional(),
  paidAt: z.string().datetime().optional().nullable(),
  paidAmount: z.string().optional().nullable(), // Decimal
  notes: z.string().optional().nullable(),
});

export const invoiceParamsSchema = z.object({
  id: z.string().min(1),
});

export const invoiceFiltersSchema = z.object({
  jobId: z.string().optional(),
  status: z.enum(["draft", "sent", "paid", "overdue", "cancelled"]).optional(),
  billingOrganizationId: z.string().optional(),
});
