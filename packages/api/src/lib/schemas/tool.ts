import { z } from "zod";

const MAX_NAME_LENGTH = 255;
const MAX_MANUFACTURER_LENGTH = 255;
const MAX_MODEL_LENGTH = 255;

export const createToolCategorySchema = z.object({
  name: z.string().min(1).max(MAX_NAME_LENGTH),
  description: z.string().optional().nullable(),
  isRequired: z.boolean().default(false),
});

export const createToolSchema = z.object({
  partnerOrgId: z.string().min(1),
  categoryId: z.string().min(1),
  name: z.string().min(1).max(MAX_NAME_LENGTH),
  manufacturer: z.string().max(MAX_MANUFACTURER_LENGTH).optional().nullable(),
  model: z.string().max(MAX_MODEL_LENGTH).optional().nullable(),
  description: z.string().optional().nullable(),
  serialNumber: z.string().optional().nullable(),
  purchasedDate: z.string().datetime().optional().nullable(),
  purchasedCost: z.string().optional().nullable(),
  condition: z.string().optional().nullable(),
  isAvailable: z.boolean().default(true),
});

export const toolParamsSchema = z.object({
  id: z.string().min(1),
});

export const toolFiltersSchema = z.object({
  partnerOrgId: z.string().optional(),
  categoryId: z.string().optional(),
  isAvailable: z.boolean().optional(),
});
