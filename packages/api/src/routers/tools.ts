import { randomUUID } from "node:crypto";
import { db } from "@starlinked/db";
import {
  jobToolAssignments,
  jobToolRequirements,
  toolCategories,
  tools,
} from "@starlinked/db/schema/tools";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import {
  createToolCategorySchema,
  createToolSchema,
  toolFiltersSchema,
  toolParamsSchema,
} from "../lib/schemas/tool.js";

export const toolRouter = {
  getCategories: protectedProcedure.handler(() =>
    db.select().from(toolCategories)
  ),

  createCategory: protectedProcedure
    .input(createToolCategorySchema)
    .handler(async ({ input }) => {
      const [existing] = await db
        .select()
        .from(toolCategories)
        .where(eq(toolCategories.name, input.name))
        .limit(1);

      if (existing) {
        throw new Error("Tool category with this name already exists");
      }

      const id = randomUUID();

      const [newCategory] = await db
        .insert(toolCategories)
        .values({
          id,
          name: input.name,
          description: input.description ?? null,
          isRequired: input.isRequired,
        })
        .returning();

      return newCategory;
    }),

  getTools: protectedProcedure
    .input(toolFiltersSchema.optional())
    .handler(async ({ input }) => {
      let query = db.select().from(tools);

      if (input?.partnerOrgId) {
        query = query.where(eq(tools.partnerOrgId, input.partnerOrgId));
      }
      if (input?.categoryId) {
        query = query.where(eq(tools.categoryId, input.categoryId));
      }
      if (input?.isAvailable !== undefined) {
        query = query.where(eq(tools.isAvailable, input.isAvailable));
      }

      return await query;
    }),

  getToolById: protectedProcedure
    .input(toolParamsSchema)
    .handler(async ({ input }) => {
      const [tool] = await db
        .select()
        .from(tools)
        .where(eq(tools.id, input.id))
        .limit(1);

      if (!tool) {
        throw new Error("Tool not found");
      }

      return tool;
    }),

  createTool: protectedProcedure
    .input(createToolSchema)
    .handler(async ({ input }) => {
      const toolId = randomUUID();

      const [newTool] = await db
        .insert(tools)
        .values({
          id: toolId,
          partnerOrgId: input.partnerOrgId,
          categoryId: input.categoryId,
          name: input.name,
          manufacturer: input.manufacturer ?? null,
          model: input.model ?? null,
          description: input.description ?? null,
          serialNumber: input.serialNumber ?? null,
          purchasedDate: input.purchasedDate
            ? new Date(input.purchasedDate)
            : null,
          purchasedCost: input.purchasedCost ?? null,
          condition: input.condition ?? null,
          isAvailable: input.isAvailable,
          isActive: true,
        })
        .returning();

      return newTool;
    }),

  assignToJob: protectedProcedure
    .input(
      z.object({
        jobId: z.string().min(1),
        toolId: z.string().min(1),
        requiredBy: z.string().optional().nullable(),
      })
    )
    .handler(async ({ input }) => {
      const id = randomUUID();

      const [assignment] = await db
        .insert(jobToolAssignments)
        .values({
          id,
          jobId: input.jobId,
          toolId: input.toolId,
          requiredBy: input.requiredBy ?? null,
        })
        .returning();

      return assignment;
    }),

  getJobToolRequirements: protectedProcedure
    .input(z.object({ jobId: z.string().min(1) }))
    .handler(({ input }) =>
      db
        .select()
        .from(jobToolRequirements)
        .where(eq(jobToolRequirements.jobId, input.jobId))
    ),

  addJobToolRequirement: protectedProcedure
    .input(
      z.object({
        jobId: z.string().min(1),
        categoryId: z.string().min(1),
        quantity: z.number().int().positive().default(1),
        description: z.string().optional().nullable(),
        isCritical: z.boolean().default(false),
      })
    )
    .handler(async ({ input }) => {
      const id = randomUUID();

      const [requirement] = await db
        .insert(jobToolRequirements)
        .values({
          id,
          jobId: input.jobId,
          categoryId: input.categoryId,
          quantity: input.quantity,
          description: input.description ?? null,
          isCritical: input.isCritical,
        })
        .returning();

      return requirement;
    }),
};
