import {
  boolean,
  decimal,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { organizations } from "./auth.js";
import { jobs } from "./jobs.js";

/**
 * Tool categories for organizing different types of tools
 * Some jobs may require specific tool categories
 */
export const toolCategories = pgTable("tool_categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(), // e.g., "Heavy Duty Drills", "Super Long Ladders", "Safety Equipment"
  description: text("description"),
  isRequired: boolean("is_required").default(false).notNull(), // If this category is required for certain jobs
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

/**
 * Individual tools owned by partners
 * Each partner can add and manage their own tool inventory
 */
export const tools = pgTable("tools", {
  id: text("id").primaryKey(),
  partnerOrgId: text("partner_org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }), // Partner org
  categoryId: text("category_id")
    .notNull()
    .references(() => toolCategories.id, { onDelete: "restrict" }),
  name: text("name").notNull(), // e.g., "Bosch GSR120-LI"
  manufacturer: text("manufacturer"),
  model: text("model"),
  description: text("description"),
  serialNumber: text("serial_number"),
  purchasedDate: timestamp("purchased_date"),
  purchasedCost: decimal("purchased_cost", { precision: 12, scale: 2 }),
  condition: text("condition"), // "new" | "good" | "fair" | "poor"
  isAvailable: boolean("is_available").default(true).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  maintenanceNotes: text("maintenance_notes"),
  lastMaintenanceAt: timestamp("last_maintenance_at"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

/**
 * Job tool assignments
 * Tracks which tools are assigned to which jobs
 */
export const jobToolAssignments = pgTable("job_tool_assignments", {
  id: text("id").primaryKey(),
  jobId: text("job_id")
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),
  toolId: text("tool_id")
    .notNull()
    .references(() => tools.id, { onDelete: "restrict" }),
  requiredBy: text("required_by"), // Job requirement or site report
  assignedAt: timestamp("assigned_at").defaultNow().notNull(),
  returnedAt: timestamp("returned_at"),
  notes: text("notes"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/**
 * Job tool requirements
 * Requirements for tools specified in site reports
 */
export const jobToolRequirements = pgTable("job_tool_requirements", {
  id: text("id").primaryKey(),
  jobId: text("job_id")
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),
  categoryId: text("category_id")
    .notNull()
    .references(() => toolCategories.id, { onDelete: "restrict" }),
  quantity: integer("quantity").default(1).notNull(),
  description: text("description"), // Specific requirements
  isCritical: boolean("is_critical").default(false).notNull(), // Must-have vs nice-to-have
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
