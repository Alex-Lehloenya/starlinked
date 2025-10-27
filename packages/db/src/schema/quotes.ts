import {
  decimal,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { quoteStatus } from "../utils/enums.js";
import { equipmentTypes } from "./equipment.js";
import { jobs } from "./jobs.js";
import { servicePackages } from "./packages.js";

export const quotes = pgTable("quotes", {
  id: text("id").primaryKey(),
  quoteNumber: text("quote_number").notNull().unique(),
  jobId: text("job_id")
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),
  basePackageId: text("base_package_id").references(() => servicePackages.id, {
    onDelete: "restrict",
  }),
  basePackagePrice: decimal("base_package_price", {
    precision: 12,
    scale: 2,
  }).notNull(),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 12, scale: 2 }).default("0").notNull(),
  discount: decimal("discount", { precision: 12, scale: 2 })
    .default("0")
    .notNull(),
  total: decimal("total", { precision: 12, scale: 2 }).notNull(),
  status: quoteStatus("status").default("draft").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  notes: text("notes"),
  terms: text("terms"), // Terms and conditions
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  sentAt: timestamp("sent_at"),
  acceptedAt: timestamp("accepted_at"),
  rejectedAt: timestamp("rejected_at"),
});

export const quoteLineItems = pgTable("quote_line_items", {
  id: text("id").primaryKey(),
  quoteId: text("quote_id")
    .notNull()
    .references(() => quotes.id, { onDelete: "cascade" }),
  equipmentTypeId: text("equipment_type_id")
    .notNull()
    .references(() => equipmentTypes.id, { onDelete: "restrict" }),
  quantity: integer("quantity").notNull(),
  unitPrice: decimal("unit_price", { precision: 12, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).notNull(),
  description: text("description"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
