import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { ratingRecommendation } from "../utils/enums.js";
import { organizations } from "./auth.js";
import { jobs } from "./jobs.js";

export const ratings = pgTable("ratings", {
  id: text("id").primaryKey(),
  jobId: text("job_id")
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),
  raterOrganizationId: text("rater_organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }), // Client org
  ratedOrganizationId: text("rated_organization_id").references(
    () => organizations.id,
    { onDelete: "set null" }
  ), // Partner org or Staff org
  overallRating: integer("overall_rating").notNull(), // 1-5 stars
  installationQuality: integer("installation_quality"),
  professionalism: integer("professionalism"),
  timeliness: integer("timeliness"),
  communication: integer("communication"),
  valueForMoney: integer("value_for_money"),
  comment: text("comment"),
  recommended: ratingRecommendation("recommended"),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
