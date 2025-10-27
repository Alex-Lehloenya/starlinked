import { randomUUID } from "node:crypto";
import { db } from "@starlinked/db";
import { organizations } from "@starlinked/db/schema/auth";
import { jobs } from "@starlinked/db/schema/jobs";
import { locations } from "@starlinked/db/schema/locations";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import { paginateQuery } from "../lib/pagination.js";
import {
  createJobSchema,
  jobFiltersSchema,
  jobParamsSchema,
  updateJobSchema,
} from "../lib/schemas/job.js";

export const jobRouter = {
  // Get all jobs with optional filters and pagination
  getAll: protectedProcedure
    .input(
      jobFiltersSchema
        .extend({
          page: z.number().int().positive().optional().default(1),
          limit: z.number().int().positive().max(100).optional().default(20),
        })
        .optional()
    )
    .handler(async ({ input }) => {
      const page = input?.page || 1;
      const limit = input?.limit || 20;

      let query = db.select().from(jobs);

      if (input?.status) {
        query = query.where(eq(jobs.status, input.status));
      }
      if (input?.priority) {
        query = query.where(eq(jobs.priority, input.priority));
      }
      if (input?.assignedPartnerId) {
        query = query.where(
          eq(jobs.assignedPartnerId, input.assignedPartnerId)
        );
      }
      if (input?.requestedBy) {
        query = query.where(eq(jobs.requestedBy, input.requestedBy));
      }
      if (input?.locationId) {
        query = query.where(eq(jobs.locationId, input.locationId));
      }
      if (input?.createdBy) {
        query = query.where(eq(jobs.createdBy, input.createdBy));
      }

      return await paginateQuery(query, page, limit);
    }),

  // Get single job by ID
  getById: protectedProcedure
    .input(jobParamsSchema)
    .handler(async ({ input }) => {
      const [job] = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, input.id))
        .limit(1);

      if (!job) {
        throw new Error("Job not found");
      }

      return job;
    }),

  // Create new job
  create: protectedProcedure
    .input(createJobSchema)
    .handler(async ({ input, context }) => {
      // Verify location exists
      const [location] = await db
        .select()
        .from(locations)
        .where(eq(locations.id, input.locationId))
        .limit(1);

      if (!location) {
        throw new Error("Location not found");
      }

      // Verify requesting organization exists
      const [reqOrg] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, input.requestedBy))
        .limit(1);

      if (!reqOrg) {
        throw new Error("Requesting organization not found");
      }

      const jobId = randomUUID();
      const jobNumber = input.jobNumber ?? `JOB-${Date.now()}`;

      const [newJob] = await db
        .insert(jobs)
        .values({
          id: jobId,
          jobNumber,
          locationId: input.locationId,
          requestedBy: input.requestedBy,
          priority: input.priority,
          description: input.description ?? null,
          metadata: input.metadata ?? null,
          status: "pending_approval",
          createdBy: context.session?.user?.id ?? input.requestedBy,
        })
        .returning();

      return newJob;
    }),

  // Update job
  update: protectedProcedure
    .input(updateJobSchema.extend({ id: z.string().min(1) }))
    .handler(async ({ input }) => {
      const { id, ...updateData } = input;

      // Check if job exists
      const [existing] = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, id))
        .limit(1);

      if (!existing) {
        throw new Error("Job not found");
      }

      const [updated] = await db
        .update(jobs)
        .set(updateData)
        .where(eq(jobs.id, id))
        .returning();

      return updated;
    }),

  // Delete job (set status to cancelled)
  delete: protectedProcedure
    .input(jobParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(jobs)
        .set({ status: "cancelled" })
        .where(eq(jobs.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Job not found");
      }

      return updated;
    }),

  // Approve job
  approve: protectedProcedure
    .input(jobParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(jobs)
        .set({ status: "approved" })
        .where(eq(jobs.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Job not found");
      }

      return updated;
    }),

  // Assign job to partner
  assignToPartner: protectedProcedure
    .input(
      z.object({
        jobId: z.string().min(1),
        partnerId: z.string().min(1),
      })
    )
    .handler(async ({ input }) => {
      // Check if job exists
      const [job] = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, input.jobId))
        .limit(1);

      if (!job) {
        throw new Error("Job not found");
      }

      // Verify partner organization exists
      const [partner] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, input.partnerId))
        .limit(1);

      if (!partner || partner.type !== "partner") {
        throw new Error("Partner organization not found or invalid");
      }

      const [updated] = await db
        .update(jobs)
        .set({
          assignedPartnerId: input.partnerId,
          status: "assigned",
        })
        .where(eq(jobs.id, input.jobId))
        .returning();

      return updated;
    }),

  // Assign job to team
  assignToTeam: protectedProcedure
    .input(
      z.object({
        jobId: z.string().min(1),
        teamId: z.string().min(1),
      })
    )
    .handler(async ({ input }) => {
      // Check if job exists
      const [job] = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, input.jobId))
        .limit(1);

      if (!job) {
        throw new Error("Job not found");
      }

      // Import teams to verify it exists
      const { teams } = await import("@starlinked/db/schema/auth");
      const [team] = await db
        .select()
        .from(teams)
        .where(eq(teams.id, input.teamId))
        .limit(1);

      if (!team) {
        throw new Error("Team not found");
      }

      const [updated] = await db
        .update(jobs)
        .set({ assignedTeamId: input.teamId })
        .where(eq(jobs.id, input.jobId))
        .returning();

      return updated;
    }),

  // Complete job
  complete: protectedProcedure
    .input(jobParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(jobs)
        .set({
          status: "completed",
          completedAt: new Date(),
        })
        .where(eq(jobs.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Job not found");
      }

      return updated;
    }),
};
