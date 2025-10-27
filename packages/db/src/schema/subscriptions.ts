import { decimal, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { subscriptionStatus } from "../utils/enums.js";
import { organizations } from "./auth.js";
import { jobs } from "./jobs.js";
import { locations } from "./locations.js";
import { servicePackages } from "./packages.js";

/**
 * Active client subscriptions
 * Links jobs, locations, and service packages
 */
export const subscriptions = pgTable("subscriptions", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }), // Client org
  jobId: text("job_id").references(() => jobs.id, { onDelete: "cascade" }), // Link to completed job
  locationId: text("location_id")
    .notNull()
    .references(() => locations.id, { onDelete: "cascade" }),
  packageId: text("package_id")
    .notNull()
    .references(() => servicePackages.id, { onDelete: "restrict" }),
  paymentScheduleId: text("payment_schedule_id"),

  status: subscriptionStatus("status").default("active").notNull(),
  currentPrice: decimal("current_price", { precision: 12, scale: 2 }).notNull(), // Current subscription price
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date"), // Contract end date
  lastBilledAt: timestamp("last_billed_at"),
  nextBillingDate: timestamp("next_billing_date"),

  cancelledAt: timestamp("cancelled_at"),
  cancelledBy: text("cancelled_by").references(() => organizations.id, {
    onDelete: "set null",
  }),
  cancellationReason: text("cancellation_reason"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
