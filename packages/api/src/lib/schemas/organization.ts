import { z } from "zod";

const MAX_NAME_LENGTH = 255;
const MAX_SLUG_LENGTH = 100;

export const createOrganizationSchema = z.object({
  name: z.string().min(1).max(MAX_NAME_LENGTH),
  slug: z
    .string()
    .min(1)
    .max(MAX_SLUG_LENGTH)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens"
    ),
  logo: z.string().url().optional().nullable(),
  type: z.enum(["internal", "partner", "client"]),
  metadata: z.string().optional().nullable(),
});

export const updateOrganizationSchema = createOrganizationSchema.partial();

export const organizationParamsSchema = z.object({
  id: z.string().min(1),
});
