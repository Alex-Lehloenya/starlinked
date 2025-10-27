import { decimal, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { jobApplicationStatus } from "../utils/enums.js";
import { organizations } from "./auth.js";
import { jobs } from "./jobs.js";

export const jobApplications = pgTable("job_applications", {
  id: text("id").primaryKey(),
  jobId: text("job_id")
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),
  partnerId: text("partner_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }), // Partner org
  status: jobApplicationStatus("status").default("pending").notNull(),
  proposedTimeline: text("proposed_timeline"), // Estimated completion time
  proposedBudget: decimal("proposed_budget", { precision: 12, scale: 2 }),
  coverLetter: text("cover_letter"),
  relevantExperience: text("relevant_experience"), // JSON array of past similar jobs
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: text("reviewed_by").references(() => organizations.id, {
    onDelete: "set null",
  }), // Admin/Staff org
});
