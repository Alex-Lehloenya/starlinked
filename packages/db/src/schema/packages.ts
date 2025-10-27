import {
  boolean,
  decimal,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Service packages (e.g., Starlink Light, Starlink Standard, Starlink Business)
 * These define the base service plan details
 */
export const servicePackages = pgTable("service_packages", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(), // e.g., "Starlink Light", "Starlink Standard"
  slug: text("slug").notNull().unique(),
  description: text("description"),

  // Pricing
  upfrontCost: decimal("upfront_cost", { precision: 12, scale: 2 })
    .default("0")
    .notNull(), // One-time installation/equipment cost
  recurringCost: decimal("recurring_cost", {
    precision: 12,
    scale: 2,
  }).notNull(), // Monthly subscription cost
  durationMonths: integer("duration_months").notNull(), // Contract duration in months

  // Performance
  downloadSpeedMbps: integer("download_speed_mbps"), // Download speed in Mbps
  uploadSpeedMbps: integer("upload_speed_mbps"), // Upload speed in Mbps
  latencyMs: integer("latency_ms"), // Expected latency in milliseconds

  // Data limits and throttling
  isCapped: boolean("is_capped").default(false).notNull(), // Whether service has data cap
  dataCapGB: integer("data_cap_gb"), // Data cap in GB (if capped)
  fairUsePolicyGB: integer("fair_use_policy_gb"), // Fair Use Policy limit in GB
  throttleSpeedMbps: integer("throttle_speed_mbps"), // Speed after FUP exceeded
  unthrottleDate: text("unthrottle_date"), // When throttling resets (e.g., "monthly", "daily")

  // Equipment included
  baseEquipment: text("base_equipment"), // JSON array of equipment IDs included with package

  // Additional details
  features: text("features"), // JSON array of feature descriptions
  restrictions: text("restrictions"), // JSON array of service restrictions
  geographicalCoverage: text("geographical_coverage"), // Coverage areas
  serviceLevel: text("service_level"), // "residential" | "business" | "enterprise"
  prioritySupport: boolean("priority_support").default(false).notNull(),

  // Status
  isActive: boolean("is_active").default(true).notNull(),
  isPublic: boolean("is_public").default(true).notNull(), // Whether shown to public

  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
