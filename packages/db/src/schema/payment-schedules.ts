import {
  boolean,
  decimal,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { jobs } from "./jobs.js";
import { servicePackages } from "./packages.js";

/**
 * Payment schedules for managing recurring client payments
 * Tracks when invoices should be generated based on package duration
 */
export const paymentSchedules = pgTable("payment_schedules", {
  id: text("id").primaryKey(),
  jobId: text("job_id")
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),
  packageId: text("package_id")
    .notNull()
    .references(() => servicePackages.id, { onDelete: "restrict" }),

  // Schedule details
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  recurringAmount: decimal("recurring_amount", {
    precision: 12,
    scale: 2,
  }).notNull(),
  upfrontAmount: decimal("upfront_amount", { precision: 12, scale: 2 })
    .default("0")
    .notNull(), // First invoice amount (includes one-time costs)

  // Billing cycle
  billingCycleMonths: integer("billing_cycle_months").default(1).notNull(), // Invoice every N months
  totalInstallments: integer("total_installments").notNull(), // Total number of invoices to generate
  currentInstallment: integer("current_installment").default(0).notNull(),

  // Dates
  startDate: timestamp("start_date").notNull(),
  nextDueDate: timestamp("next_due_date"), // When next invoice is due
  endDate: timestamp("end_date"), // When schedule completes
  lastInvoicedAt: timestamp("last_invoiced_at"),

  // Status
  status: text("status").default("active").notNull(), // "active" | "completed" | "paused" | "cancelled"

  // Amortization options
  isAmortized: boolean("is_amortized").default(false).notNull(), // Whether upfront costs amortized over contract
  amortizationPeriodMonths: integer("amortization_period_months"), // Period to amortize upfront costs

  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

/**
 * Line items for additional one-time costs identified during site visit
 * These appear on the first invoice only
 */
export const additionalCosts = pgTable("additional_costs", {
  id: text("id").primaryKey(),
  jobId: text("job_id")
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),
  paymentScheduleId: text("payment_schedule_id").references(
    () => paymentSchedules.id,
    { onDelete: "cascade" }
  ),

  description: text("description").notNull(), // What the cost is for
  category: text("category"), // "equipment" | "labor" | "materials" | "permits" | "other"
  quantity: integer("quantity").default(1).notNull(),
  unitPrice: decimal("unit_price", { precision: 12, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).notNull(),

  // Whether to amortize this cost
  isAmortized: boolean("is_amortized").default(false).notNull(),
  amortizationPeriodMonths: integer("amortization_period_months"),

  // Invoicing
  invoiceNumber: text("invoice_number"), // Invoice this appears on (first invoice)
  isInvoiced: boolean("is_invoiced").default(false).notNull(),
  invoicedAt: timestamp("invoiced_at"),

  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
