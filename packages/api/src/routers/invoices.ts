import { randomUUID } from "node:crypto";
import { db } from "@starlinked/db";
import { invoiceLineItems, invoices } from "@starlinked/db/schema/invoices";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "../index";
import {
  createInvoiceSchema,
  invoiceFiltersSchema,
  invoiceParamsSchema,
  updateInvoiceSchema,
} from "../lib/schemas/invoice.js";

export const invoiceRouter = {
  getAll: protectedProcedure
    .input(invoiceFiltersSchema.optional())
    .handler(async ({ input }) => {
      let query = db.select().from(invoices);

      if (input?.jobId) {
        query = query.where(eq(invoices.jobId, input.jobId));
      }
      if (input?.status) {
        query = query.where(eq(invoices.status, input.status));
      }
      if (input?.billingOrganizationId) {
        query = query.where(
          eq(invoices.billingOrganizationId, input.billingOrganizationId)
        );
      }

      return await query;
    }),

  getById: protectedProcedure
    .input(invoiceParamsSchema)
    .handler(async ({ input }) => {
      const [invoice] = await db
        .select()
        .from(invoices)
        .where(eq(invoices.id, input.id))
        .limit(1);

      if (!invoice) {
        throw new Error("Invoice not found");
      }

      // Get line items
      const lineItems = await db
        .select()
        .from(invoiceLineItems)
        .where(eq(invoiceLineItems.invoiceId, invoice.id));

      return { ...invoice, lineItems };
    }),

  create: protectedProcedure
    .input(createInvoiceSchema)
    .handler(async ({ input }) => {
      const invoiceId = randomUUID();
      const invoiceNumber = `INV-${Date.now()}`;

      // Calculate totals from line items
      const lineItemsTotal = input.lineItems.reduce(
        (sum, item) =>
          sum +
          Number.parseFloat(item.unitPrice) * Number.parseFloat(item.quantity),
        0
      );
      const tax = 0;
      const discount = 0;
      const total = lineItemsTotal + tax - discount;

      const [newInvoice] = await db
        .insert(invoices)
        .values({
          id: invoiceId,
          invoiceNumber,
          jobId: input.jobId,
          billingOrganizationId: input.billingOrganizationId,
          subtotal: lineItemsTotal.toString(),
          tax: tax.toString(),
          discount: discount.toString(),
          total: total.toString(),
          status: "draft",
          dueDate: input.dueDate ? new Date(input.dueDate) : null,
          notes: input.notes ?? null,
        })
        .returning();

      // Insert line items
      if (input.lineItems.length > 0) {
        await db.insert(invoiceLineItems).values(
          input.lineItems.map((item) => ({
            id: randomUUID(),
            invoiceId,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: (
              Number.parseFloat(item.unitPrice) *
              Number.parseFloat(item.quantity)
            ).toString(),
          }))
        );
      }

      return newInvoice;
    }),

  update: protectedProcedure
    .input(updateInvoiceSchema.extend({ id: z.string().min(1) }))
    .handler(async ({ input }) => {
      const { id, ...updateData } = input;

      const [updated] = await db
        .update(invoices)
        .set(updateData)
        .where(eq(invoices.id, id))
        .returning();

      return updated;
    }),

  send: protectedProcedure
    .input(invoiceParamsSchema)
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(invoices)
        .set({
          status: "sent",
          sentAt: new Date(),
        })
        .where(eq(invoices.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Invoice not found");
      }

      return updated;
    }),

  markPaid: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        paidAmount: z.string(),
      })
    )
    .handler(async ({ input }) => {
      const [updated] = await db
        .update(invoices)
        .set({
          status: "paid",
          paidAt: new Date(),
          paidAmount: input.paidAmount,
        })
        .where(eq(invoices.id, input.id))
        .returning();

      if (!updated) {
        throw new Error("Invoice not found");
      }

      return updated;
    }),
};
