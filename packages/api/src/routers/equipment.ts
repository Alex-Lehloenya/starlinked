import { randomUUID } from "node:crypto";
import { db } from "@starlinked/db";
import {
  equipmentInventory,
  equipmentTypes,
} from "@starlinked/db/schema/equipment";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import {
  createEquipmentTypeSchema,
  equipmentFiltersSchema,
  equipmentParamsSchema,
} from "../lib/schemas/equipment.js";

export const equipmentRouter = {
  getTypes: protectedProcedure
    .input(equipmentFiltersSchema.optional())
    .handler(async ({ input }) => {
      let query = db.select().from(equipmentTypes);

      if (input?.category) {
        query = query.where(eq(equipmentTypes.category, input.category));
      }
      if (input?.isActive !== undefined) {
        query = query.where(eq(equipmentTypes.isActive, input.isActive));
      }

      return await query;
    }),

  getTypeById: protectedProcedure
    .input(equipmentParamsSchema)
    .handler(async ({ input }) => {
      const [equipmentType] = await db
        .select()
        .from(equipmentTypes)
        .where(eq(equipmentTypes.id, input.id))
        .limit(1);

      if (!equipmentType) {
        throw new Error("Equipment type not found");
      }

      return equipmentType;
    }),

  createType: protectedProcedure
    .input(createEquipmentTypeSchema)
    .handler(async ({ input }) => {
      const [existing] = await db
        .select()
        .from(equipmentTypes)
        .where(eq(equipmentTypes.name, input.name))
        .limit(1);

      if (existing) {
        throw new Error("Equipment type with this name already exists");
      }

      const id = randomUUID();

      const [newType] = await db
        .insert(equipmentTypes)
        .values({
          id,
          name: input.name,
          category: input.category,
          manufacturer: input.manufacturer ?? null,
          model: input.model ?? null,
          description: input.description ?? null,
          defaultPrice: input.defaultPrice ?? null,
          isActive: true,
        })
        .returning();

      return newType;
    }),

  getInventory: protectedProcedure
    .input(
      z.object({
        status: z
          .enum([
            "available",
            "assigned",
            "installed",
            "maintenance",
            "retired",
          ])
          .optional(),
      })
    )
    .handler(async ({ input }) => {
      let query = db.select().from(equipmentInventory);

      if (input?.status) {
        query = query.where(eq(equipmentInventory.status, input.status));
      }

      return await query;
    }),

  addToInventory: protectedProcedure
    .input(
      z.object({
        equipmentTypeId: z.string().min(1),
        serialNumber: z.string().optional().nullable(),
        notes: z.string().optional().nullable(),
      })
    )
    .handler(async ({ input }) => {
      const id = randomUUID();

      const [newItem] = await db
        .insert(equipmentInventory)
        .values({
          id,
          equipmentTypeId: input.equipmentTypeId,
          serialNumber: input.serialNumber ?? null,
          notes: input.notes ?? null,
          status: "available",
        })
        .returning();

      return newItem;
    }),
};
