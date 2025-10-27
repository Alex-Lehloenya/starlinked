import { z } from "zod";

const MAX_NAME_LENGTH = 255;
const MAX_MANUFACTURER_LENGTH = 255;
const MAX_MODEL_LENGTH = 255;

export const createEquipmentTypeSchema = z.object({
  name: z.string().min(1).max(MAX_NAME_LENGTH),
  category: z.enum(["terminal", "router", "accessory", "tool"]),
  manufacturer: z.string().max(MAX_MANUFACTURER_LENGTH).optional().nullable(),
  model: z.string().max(MAX_MODEL_LENGTH).optional().nullable(),
  description: z.string().optional().nullable(),
  defaultPrice: z.string().optional().nullable(),
});

export const createEquipmentInventorySchema = z.object({
  equipmentTypeId: z.string().min(1),
  serialNumber: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const equipmentParamsSchema = z.object({
  id: z.string().min(1),
});

export const equipmentFiltersSchema = z.object({
  category: z.enum(["terminal", "router", "accessory", "tool"]).optional(),
  isActive: z.boolean().optional(),
  status: z
    .enum(["available", "assigned", "installed", "maintenance", "retired"])
    .optional(),
});
