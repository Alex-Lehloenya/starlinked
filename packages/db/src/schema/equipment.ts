import {
  boolean,
  decimal,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { equipmentCategory, equipmentInventoryStatus } from "../utils/enums.js";

export const equipmentTypes = pgTable("equipment_types", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(), // "Starlink Terminal", "Router", "Access Point", etc.
  category: equipmentCategory("category").notNull(),
  manufacturer: text("manufacturer"),
  model: text("model"),
  description: text("description"),
  defaultPrice: decimal("default_price", { precision: 12, scale: 2 }),
  isActive: boolean("is_active").default(true).notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const equipmentInventory = pgTable("equipment_inventory", {
  id: text("id").primaryKey(),
  equipmentTypeId: text("equipment_type_id")
    .notNull()
    .references(() => equipmentTypes.id, { onDelete: "cascade" }),
  serialNumber: text("serial_number").unique(),
  status: equipmentInventoryStatus("status").default("available").notNull(),
  assignedTo: text("assigned_to"), // Job ID or Location ID
  assignedAt: timestamp("assigned_at"),
  lastMaintenanceAt: timestamp("last_maintenance_at"),
  notes: text("notes"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
