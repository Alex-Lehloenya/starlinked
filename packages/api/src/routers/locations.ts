import { randomUUID } from "node:crypto";
import { db } from "@starlinked/db";
import { organizations } from "@starlinked/db/schema/auth";
import { locations } from "@starlinked/db/schema/locations";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import { paginateQuery } from "../lib/pagination.js";
import {
  createLocationSchema,
  locationParamsSchema,
  updateLocationSchema,
} from "../lib/schemas/location.js";

export const locationRouter = {
  // Get all locations
  getAll: protectedProcedure
    .input(
      z
        .object({
          organizationId: z.string().min(1).optional(),
          status: z
            .enum(["pending", "approved", "rejected", "active", "deactivated"])
            .optional(),
          page: z.number().int().positive().optional().default(1),
          limit: z.number().int().positive().max(100).optional().default(20),
        })
        .optional()
    )
    .handler(async ({ input }) => {
      const page = input?.page || 1;
      const limit = input?.limit || 20;

      let query = db.select().from(locations);

      if (input?.organizationId) {
        query = query.where(eq(locations.organizationId, input.organizationId));
      }
      if (input?.status) {
        query = query.where(eq(locations.status, input.status));
      }

      return await paginateQuery(query, page, limit);
    }),

  // Get single location by ID
  getById: protectedProcedure
    .input(locationParamsSchema)
    .handler(async ({ input }) => {
      const [location] = await db
        .select()
        .from(locations)
        .where(eq(locations.id, input.id))
        .limit(1);

      if (!location) {
        throw new Error("Location not found");
      }

      return location;
    }),

  // Create new location
  create: protectedProcedure
    .input(createLocationSchema)
    .handler(async ({ input }) => {
      // Verify organization exists
      const [org] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, input.organizationId))
        .limit(1);

      if (!org) {
        throw new Error("Organization not found");
      }

      const locationId = randomUUID();

      const [newLocation] = await db
        .insert(locations)
        .values({
          id: locationId,
          organizationId: input.organizationId,
          name: input.name,
          address: input.address,
          city: input.city,
          state: input.state ?? null,
          zipCode: input.zipCode,
          country: input.country,
          latitude: input.latitude ?? null,
          longitude: input.longitude ?? null,
          contactName: input.contactName ?? null,
          contactEmail: input.contactEmail ?? null,
          contactPhone: input.contactPhone ?? null,
          instructions: input.instructions ?? null,
          metadata: input.metadata ?? null,
          status: "pending",
        })
        .returning();

      return newLocation;
    }),

  // Update location
  update: protectedProcedure
    .input(updateLocationSchema.extend({ id: z.string().min(1) }))
    .handler(async ({ input }) => {
      const { id, ...updateData } = input;

      // Check if location exists
      const [existing] = await db
        .select()
        .from(locations)
        .where(eq(locations.id, id))
        .limit(1);

      if (!existing) {
        throw new Error("Location not found");
      }

      const [updated] = await db
        .update(locations)
        .set(updateData)
        .where(eq(locations.id, id))
        .returning();

      return updated;
    }),

  // Delete location (soft delete by setting status to deactivated)
  delete: protectedProcedure
    .input(locationParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(locations)
        .set({ status: "deactivated" })
        .where(eq(locations.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Location not found");
      }

      return updated;
    }),

  // Approve location
  approve: protectedProcedure
    .input(locationParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(locations)
        .set({ status: "approved" })
        .where(eq(locations.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Location not found");
      }

      return updated;
    }),

  // Reject location
  reject: protectedProcedure
    .input(locationParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(locations)
        .set({ status: "rejected" })
        .where(eq(locations.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Location not found");
      }

      return updated;
    }),
};
