import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { jobPriority, jobStatus } from "../utils/enums.js";
import { organizations, teams } from "./auth.js";
import { locations } from "./locations.js";

export const jobs = pgTable("jobs", {
  id: text("id").primaryKey(),
  jobNumber: text("job_number").notNull().unique(),
  locationId: text("location_id")
    .notNull()
    .references(() => locations.id, { onDelete: "cascade" }),
  requestedBy: text("requested_by")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }), // Client org
  assignedPartnerId: text("assigned_partner_id").references(
    () => organizations.id,
    { onDelete: "set null" }
  ), // Partner org
  assignedTeamId: text("assigned_team_id").references(() => teams.id, {
    onDelete: "set null",
  }),
  priority: jobPriority("priority").default("normal").notNull(),
  status: jobStatus("status").default("pending_approval").notNull(),
  description: text("description"),
  estimatedInstallDate: timestamp("estimated_install_date"),
  actualInstallDate: timestamp("actual_install_date"),
  completedAt: timestamp("completed_at"),
  metadata: text("metadata"), // JSON for additional job details
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  createdBy: text("created_by")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }), // Admin/Staff org
});
