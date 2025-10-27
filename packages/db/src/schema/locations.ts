import { decimal, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { locationStatus } from "../utils/enums.js";
import { organizations } from "./auth.js";

export const locations = pgTable("locations", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }), // Client org
  name: text("name").notNull(), // e.g., "Main Office", "Warehouse A"
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state"),
  zipCode: text("zip_code").notNull(),
  country: text("country").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  instructions: text("instructions"), // Special access instructions
  status: locationStatus("status").default("pending").notNull(),
  metadata: text("metadata"), // JSON for additional details
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
