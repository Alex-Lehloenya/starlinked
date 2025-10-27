import { randomUUID } from "node:crypto";
import { db } from "@starlinked/db";
import { organizations } from "@starlinked/db/schema/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import { paginateQuery } from "../lib/pagination.js";
import {
  createOrganizationSchema,
  organizationParamsSchema,
  updateOrganizationSchema,
} from "../lib/schemas/organization.js";

export const organizationRouter = {
  // Get all organizations with optional filters and pagination
  getAll: protectedProcedure
    .input(
      z
        .object({
          type: z.enum(["internal", "partner", "client"]).optional(),
          status: z.enum(["active", "inactive", "pending"]).optional(),
          page: z.number().int().positive().optional().default(1),
          limit: z.number().int().positive().max(100).optional().default(20),
        })
        .optional()
    )
    .handler(async ({ input }) => {
      const page = input?.page || 1;
      const limit = input?.limit || 20;

      let query = db.select().from(organizations);

      if (input?.type) {
        query = query.where(eq(organizations.type, input.type));
      }
      if (input?.status) {
        query = query.where(eq(organizations.status, input.status));
      }

      return await paginateQuery(query, page, limit);
    }),

  // Get single organization by ID
  getById: protectedProcedure
    .input(organizationParamsSchema)
    .handler(async ({ input }) => {
      const [organization] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, input.id))
        .limit(1);

      if (!organization) {
        throw new Error("Organization not found");
      }

      return organization;
    }),

  // Create new organization
  create: protectedProcedure
    .input(createOrganizationSchema)
    .handler(async ({ input }) => {
      // Check if slug already exists
      const [existing] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.slug, input.slug))
        .limit(1);

      if (existing) {
        throw new Error("An organization with this slug already exists");
      }

      const organizationId = randomUUID();

      const [newOrganization] = await db
        .insert(organizations)
        .values({
          id: organizationId,
          name: input.name,
          slug: input.slug,
          logo: input.logo ?? null,
          type: input.type,
          status: "pending",
          metadata: input.metadata ?? null,
        })
        .returning();

      return newOrganization;
    }),

  // Update organization
  update: protectedProcedure
    .input(updateOrganizationSchema.extend({ id: z.string().min(1) }))
    .handler(async ({ input }) => {
      const { id, ...updateData } = input;

      // Check if organization exists
      const [existing] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, id))
        .limit(1);

      if (!existing) {
        throw new Error("Organization not found");
      }

      // If slug is being updated, check uniqueness
      if (updateData.slug && updateData.slug !== existing.slug) {
        const [duplicate] = await db
          .select()
          .from(organizations)
          .where(eq(organizations.slug, updateData.slug))
          .limit(1);

        if (duplicate) {
          throw new Error("An organization with this slug already exists");
        }
      }

      const [updated] = await db
        .update(organizations)
        .set(updateData)
        .where(eq(organizations.id, id))
        .returning();

      return updated;
    }),

  // Delete organization (soft delete by setting status to inactive)
  delete: protectedProcedure
    .input(organizationParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(organizations)
        .set({ status: "inactive" })
        .where(eq(organizations.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Organization not found");
      }

      return updated;
    }),

  // Activate organization
  activate: protectedProcedure
    .input(organizationParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(organizations)
        .set({ status: "active" })
        .where(eq(organizations.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Organization not found");
      }

      return updated;
    }),
};
