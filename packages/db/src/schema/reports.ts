import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import {
  reportCategory,
  reportChangeType,
  reportFieldType,
  reportInstanceStatus,
} from "../utils/enums.js";
import { organizations } from "./auth.js";
import { jobs } from "./jobs.js";

/**
 * Report templates define the structure and fields for different report types
 * Admins can create, update, and version these templates
 * Examples: "Pre-Install Inspection", "Installation Report", "Maintenance Report", "Incident Response"
 */
export const reportTemplates = pgTable("report_templates", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(), // e.g., "Pre-Install Inspection"
  slug: text("slug").notNull().unique(), // URL-friendly version
  description: text("description"),
  category: reportCategory("category").notNull(),

  // Version control
  version: integer("version").default(1).notNull(),
  isActive: boolean("is_active").default(true).notNull(),

  // Metadata
  instructions: text("instructions"), // Instructions for filling out the report
  estimatedMinutes: integer("estimated_minutes"), // How long to complete
  isRequired: boolean("is_required").default(false).notNull(), // Required for job completion
  requiredAtStage: text("required_at_stage"), // "before_install" | "during_install" | "after_install"

  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
  createdBy: text("created_by").references(() => organizations.id, {
    onDelete: "set null",
  }), // Admin org
});

/**
 * Field definitions for report templates
 * Defines what questions/fields appear in each report type
 * Admins can add, remove, or reorder fields
 */
export const reportFields = pgTable("report_fields", {
  id: text("id").primaryKey(),
  templateId: text("template_id")
    .notNull()
    .references(() => reportTemplates.id, { onDelete: "cascade" }),

  // Field metadata
  fieldKey: text("field_key").notNull(), // Unique key within template (e.g., "signal_quality")
  label: text("label").notNull(), // Display label (e.g., "Signal Quality")
  description: text("description"), // Help text
  type: reportFieldType("type").notNull(),

  // Field configuration
  placeholder: text("placeholder"),
  isRequired: boolean("is_required").default(false).notNull(),
  defaultValue: text("default_value"), // JSON format
  options: text("options"), // JSON array for select/multiselect fields
  validation: text("validation"), // JSON object with min/max, regex, etc.

  // Display
  displayOrder: integer("display_order").notNull(), // Order in form
  fieldGroup: text("field_group"), // Group fields visually (e.g., "Site Conditions", "Equipment")
  isHidden: boolean("is_hidden").default(false).notNull(),

  // Conditional logic
  showIf: text("show_if"), // JSON object for conditional display
  enableIf: text("enable_if"), // JSON object for conditional enabling

  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

/**
 * Actual report instances
 * Each job can have multiple reports of different types
 */
export const reportInstances = pgTable("report_instances", {
  id: text("id").primaryKey(),
  jobId: text("job_id")
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),
  templateId: text("template_id")
    .notNull()
    .references(() => reportTemplates.id, { onDelete: "restrict" }),

  // Status tracking
  status: reportInstanceStatus("status").default("draft").notNull(),

  // Submission data
  summary: text("summary"), // Executive summary
  submittedAt: timestamp("submitted_at"),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: text("reviewed_by").references(() => organizations.id, {
    onDelete: "set null",
  }), // Admin org
  reviewNotes: text("review_notes"),

  // Attachments
  photos: text("photos"), // JSON array of photo URLs
  documents: text("documents"), // JSON array of document URLs

  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

/**
 * EAV pattern: Report field values
 * Stores the actual values for each field in each report instance
 * This is the flexible data layer that allows schema-free data collection
 */
export const reportValues = pgTable("report_values", {
  id: text("id").primaryKey(),
  reportInstanceId: text("report_instance_id")
    .notNull()
    .references(() => reportInstances.id, { onDelete: "cascade" }),
  fieldId: text("field_id")
    .notNull()
    .references(() => reportFields.id, { onDelete: "cascade" }),

  // Value storage (flexible - handles all field types)
  value: text("value"), // Stored as text, convert based on field type
  valueJson: text("value_json"), // For complex values (JSON arrays/objects)

  // Optional additional data
  unit: text("unit"), // For number fields (e.g., "Mbps", "dBm", "%")
  notes: text("notes"), // Additional context for this value

  // Version tracking if field definition changes
  fieldVersion: integer("field_version"),

  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

/**
 * Report field definitions history
 * Tracks changes to field definitions for audit and versioning
 */
export const reportFieldHistory = pgTable("report_field_history", {
  id: text("id").primaryKey(),
  fieldId: text("field_id")
    .notNull()
    .references(() => reportFields.id, { onDelete: "cascade" }),

  // Historical data (snapshot when changed)
  changeType: reportChangeType("change_type").notNull(),
  oldData: text("old_data"), // JSON snapshot of previous field definition
  newData: text("new_data"), // JSON snapshot of new field definition
  version: integer("version").notNull(),

  // Change tracking
  changedBy: text("changed_by").references(() => organizations.id, {
    onDelete: "set null",
  }),
  changeReason: text("change_reason"), // Why the change was made

  metadata: text("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
