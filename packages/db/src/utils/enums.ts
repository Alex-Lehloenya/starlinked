import { pgEnum } from "drizzle-orm/pg-core";

/**
 * Organization types
 */
export const organizationType = pgEnum("organization_type", [
  "internal",
  "partner",
  "client",
]);

/**
 * Organization status
 */
export const organizationStatus = pgEnum("organization_status", [
  "active",
  "inactive",
  "pending",
]);

/**
 * Invitation status
 */
export const invitationStatus = pgEnum("invitation_status", [
  "pending",
  "accepted",
  "rejected",
  "expired",
]);

/**
 * Location status
 */
export const locationStatus = pgEnum("location_status", [
  "pending",
  "approved",
  "rejected",
  "active",
  "deactivated",
]);

/**
 * Job priority
 */
export const jobPriority = pgEnum("job_priority", [
  "low",
  "normal",
  "high",
  "urgent",
]);

/**
 * Job status
 */
export const jobStatus = pgEnum("job_status", [
  "pending_approval",
  "approved",
  "assigned",
  "in_progress",
  "completed",
  "cancelled",
]);

/**
 * Job application status
 */
export const jobApplicationStatus = pgEnum("job_application_status", [
  "pending",
  "approved",
  "rejected",
  "withdrawn",
]);

/**
 * Equipment category
 */
export const equipmentCategory = pgEnum("equipment_category", [
  "terminal",
  "router",
  "accessory",
  "tool",
]);

/**
 * Equipment inventory status
 */
export const equipmentInventoryStatus = pgEnum("equipment_inventory_status", [
  "available",
  "assigned",
  "installed",
  "maintenance",
  "retired",
]);

/**
 * Quote status
 */
export const quoteStatus = pgEnum("quote_status", [
  "draft",
  "sent",
  "accepted",
  "rejected",
  "expired",
]);

/**
 * Invoice status
 */
export const invoiceStatus = pgEnum("invoice_status", [
  "draft",
  "sent",
  "paid",
  "overdue",
  "cancelled",
]);

/**
 * Subscription status
 */
export const subscriptionStatus = pgEnum("subscription_status", [
  "active",
  "suspended",
  "cancelled",
  "expired",
]);

/**
 * Subscription billing cycle
 */
export const subscriptionBillingCycle = pgEnum("subscription_billing_cycle", [
  "monthly",
  "yearly",
]);

/**
 * Site report type (DEPRECATED - Use reportTemplates instead)
 */
export const siteReportType = pgEnum("site_report_type", [
  "pre_install",
  "install",
  "post_install",
  "troubleshooting",
]);

/**
 * Site report status (DEPRECATED - Use reportInstanceStatus instead)
 */
export const siteReportStatus = pgEnum("site_report_status", [
  "draft",
  "submitted",
  "reviewed",
]);

/**
 * Signal quality rating
 */
export const signalQuality = pgEnum("signal_quality", [
  "excellent",
  "good",
  "fair",
  "poor",
]);

/**
 * Report category
 */
export const reportCategory = pgEnum("report_category", [
  "inspection",
  "installation",
  "maintenance",
  "incident",
  "other",
]);

/**
 * Report instance status
 */
export const reportInstanceStatus = pgEnum("report_instance_status", [
  "draft",
  "submitted",
  "reviewed",
  "rejected",
]);

/**
 * Report field type
 */
export const reportFieldType = pgEnum("report_field_type", [
  "text",
  "textarea",
  "number",
  "boolean",
  "select",
  "multiselect",
  "date",
  "datetime",
  "rating",
  "photo",
  "json",
]);

/**
 * Report change type
 */
export const reportChangeType = pgEnum("report_change_type", [
  "created",
  "updated",
  "deleted",
]);

/**
 * Rating recommendation
 */
export const ratingRecommendation = pgEnum("rating_recommendation", [
  "yes",
  "no",
  "unsure",
]);
