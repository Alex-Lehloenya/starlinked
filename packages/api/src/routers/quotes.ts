import { randomUUID } from "node:crypto";
import { db } from "@starlinked/db";
import { quoteLineItems, quotes } from "@starlinked/db/schema/quotes";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import {
  createQuoteSchema,
  quoteFiltersSchema,
  quoteParamsSchema,
  updateQuoteSchema,
} from "../lib/schemas/quote.js";

export const quoteRouter = {
  getAll: protectedProcedure
    .input(quoteFiltersSchema.optional())
    .handler(async ({ input }) => {
      let query = db.select().from(quotes);

      if (input?.jobId) {
        query = query.where(eq(quotes.jobId, input.jobId));
      }
      if (input?.status) {
        query = query.where(eq(quotes.status, input.status));
      }

      return await query;
    }),

  getById: protectedProcedure
    .input(quoteParamsSchema)
    .handler(async ({ input }) => {
      const [quote] = await db
        .select()
        .from(quotes)
        .where(eq(quotes.id, input.id))
        .limit(1);

      if (!quote) {
        throw new Error("Quote not found");
      }

      // Get line items
      const lineItems = await db
        .select()
        .from(quoteLineItems)
        .where(eq(quoteLineItems.quoteId, quote.id));

      return { ...quote, lineItems };
    }),

  create: protectedProcedure
    .input(createQuoteSchema)
    .handler(async ({ input }) => {
      const quoteId = randomUUID();
      const quoteNumber = `QT-${Date.now()}`;

      // Calculate totals from line items
      const lineItemsTotal = input.lineItems.reduce(
        (sum, item) => sum + Number.parseFloat(item.unitPrice) * item.quantity,
        0
      );
      const subtotal = lineItemsTotal + Number.parseFloat("0");
      const tax = 0;
      const discount = 0;
      const total = subtotal + tax - discount;

      const [newQuote] = await db
        .insert(quotes)
        .values({
          id: quoteId,
          quoteNumber,
          jobId: input.jobId,
          basePackageId: input.basePackageId,
          basePackagePrice: "0",
          subtotal: subtotal.toString(),
          tax: tax.toString(),
          discount: discount.toString(),
          total: total.toString(),
          status: "draft",
          expiresAt: new Date(input.expiresAt),
          notes: input.notes ?? null,
        })
        .returning();

      // Insert line items
      if (input.lineItems.length > 0) {
        await db.insert(quoteLineItems).values(
          input.lineItems.map((item) => ({
            id: randomUUID(),
            quoteId,
            equipmentTypeId: item.equipmentTypeId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: (
              Number.parseFloat(item.unitPrice) * item.quantity
            ).toString(),
            description: item.description ?? null,
          }))
        );
      }

      return newQuote;
    }),

  update: protectedProcedure
    .input(updateQuoteSchema.extend({ id: z.string().min(1) }))
    .handler(async ({ input }) => {
      const { id, ...updateData } = input;

      const [updated] = await db
        .update(quotes)
        .set(updateData)
        .where(eq(quotes.id, id))
        .returning();

      return updated;
    }),

  send: protectedProcedure
    .input(quoteParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(quotes)
        .set({
          status: "sent",
          sentAt: new Date(),
        })
        .where(eq(quotes.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Quote not found");
      }

      return updated;
    }),

  accept: protectedProcedure
    .input(quoteParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(quotes)
        .set({
          status: "accepted",
          acceptedAt: new Date(),
        })
        .where(eq(quotes.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Quote not found");
      }

      return updated;
    }),

  reject: protectedProcedure
    .input(quoteParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(quotes)
        .set({
          status: "rejected",
          rejectedAt: new Date(),
        })
        .where(eq(quotes.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Quote not found");
      }

      return updated;
    }),
};
