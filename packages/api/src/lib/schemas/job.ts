import { z } from "zod";

const MAX_JOB_NUMBER_LENGTH = 50;

export const createJobSchema = z.object({
  jobNumber: z.string().min(1).max(MAX_JOB_NUMBER_LENGTH).optional(),
  locationId: z.string().min(1),
  requestedBy: z.string().min(1),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  description: z.string().optional().nullable(),
  metadata: z.string().optional().nullable(),
});

export const updateJobSchema = z.object({
  assignedPartnerId: z.string().optional().nullable(),
  assignedTeamId: z.string().optional().nullable(),
  priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
  status: z
    .enum([
      "pending_approval",
      "approved",
      "assigned",
      "in_progress",
      "completed",
      "cancelled",
    ])
    .optional(),
  description: z.string().optional().nullable(),
  estimatedInstallDate: z.string().datetime().optional().nullable(),
  actualInstallDate: z.string().datetime().optional().nullable(),
  completedAt: z.string().datetime().optional().nullable(),
  metadata: z.string().optional().nullable(),
});

export const jobParamsSchema = z.object({
  id: z.string().min(1),
});

export const jobFiltersSchema = z.object({
  status: z
    .enum([
      "pending_approval",
      "approved",
      "assigned",
      "in_progress",
      "completed",
      "cancelled",
    ])
    .optional(),
  priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
  assignedPartnerId: z.string().optional(),
  requestedBy: z.string().optional(),
  locationId: z.string().optional(),
  createdBy: z.string().optional(),
});
