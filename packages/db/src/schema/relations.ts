import { relations } from "drizzle-orm";
import { members, organizations, teamMembers, teams } from "./auth.js";
import { equipmentInventory, equipmentTypes } from "./equipment.js";
import { invoiceLineItems, invoices } from "./invoices.js";
import { jobApplications } from "./job-applications.js";
import { jobs } from "./jobs.js";
import { locations } from "./locations.js";
import { servicePackages } from "./packages.js";
import { additionalCosts, paymentSchedules } from "./payment-schedules.js";
import { quoteLineItems, quotes } from "./quotes.js";
import { ratings } from "./ratings.js";
import {
  reportFieldHistory,
  reportFields,
  reportInstances,
  reportTemplates,
  reportValues,
} from "./reports.js";
import { subscriptions } from "./subscriptions.js";
import {
  jobToolAssignments,
  jobToolRequirements,
  toolCategories,
  tools,
} from "./tools.js";

// Organizations relations
export const organizationsRelations = relations(organizations, ({ many }) => ({
  locations: many(locations),
  jobsRequested: many(jobs, {
    relationName: "requested_by",
  }),
  jobsAssigned: many(jobs, {
    relationName: "assigned_partner",
  }),
  jobsCreated: many(jobs, {
    relationName: "created_by",
  }),
  members: many(members),
  invoices: many(invoices),
  tools: many(tools),
  subscriptions: many(subscriptions),
}));

export const teamsRelations = relations(teams, ({ many }) => ({
  members: many(teamMembers),
  jobs: many(jobs),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
  team: one(teams, {
    fields: [teamMembers.teamId],
    references: [teams.id],
  }),
  user: one(organizations, {
    fields: [teamMembers.userId],
    references: [organizations.id],
  }),
}));

export const membersRelations = relations(members, ({ one }) => ({
  organization: one(organizations, {
    fields: [members.organizationId],
    references: [organizations.id],
  }),
}));

// Locations relations
export const locationsRelations = relations(locations, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [locations.organizationId],
    references: [organizations.id],
  }),
  jobs: many(jobs),
}));

// Jobs relations
export const jobsRelations = relations(jobs, ({ one, many }) => ({
  location: one(locations, {
    fields: [jobs.locationId],
    references: [locations.id],
  }),
  requestedByOrg: one(organizations, {
    fields: [jobs.requestedBy],
    references: [organizations.id],
    relationName: "requested_by",
  }),
  assignedPartner: one(organizations, {
    fields: [jobs.assignedPartnerId],
    references: [organizations.id],
    relationName: "assigned_partner",
  }),
  assignedTeam: one(teams, {
    fields: [jobs.assignedTeamId],
    references: [teams.id],
  }),
  createdByOrg: one(organizations, {
    fields: [jobs.createdBy],
    references: [organizations.id],
    relationName: "created_by",
  }),
  applications: many(jobApplications),
  quotes: many(quotes),
  invoices: many(invoices),
  subscriptions: many(subscriptions),
  paymentSchedules: many(paymentSchedules),
  ratings: many(ratings),
  toolAssignments: many(jobToolAssignments),
  toolRequirements: many(jobToolRequirements),
}));

export const jobApplicationsRelations = relations(
  jobApplications,
  ({ one }) => ({
    job: one(jobs, {
      fields: [jobApplications.jobId],
      references: [jobs.id],
    }),
    partner: one(organizations, {
      fields: [jobApplications.partnerId],
      references: [organizations.id],
    }),
  })
);

// Equipment relations
export const equipmentTypesRelations = relations(
  equipmentTypes,
  ({ many }) => ({
    inventory: many(equipmentInventory),
    quoteLineItems: many(quoteLineItems),
  })
);

export const equipmentInventoryRelations = relations(
  equipmentInventory,
  ({ one }) => ({
    equipmentType: one(equipmentTypes, {
      fields: [equipmentInventory.equipmentTypeId],
      references: [equipmentTypes.id],
    }),
  })
);

// Quotes relations
export const quotesRelations = relations(quotes, ({ one, many }) => ({
  job: one(jobs, {
    fields: [quotes.jobId],
    references: [jobs.id],
  }),
  basePackage: one(servicePackages, {
    fields: [quotes.basePackageId],
    references: [servicePackages.id],
  }),
  lineItems: many(quoteLineItems),
}));

export const quoteLineItemsRelations = relations(quoteLineItems, ({ one }) => ({
  quote: one(quotes, {
    fields: [quoteLineItems.quoteId],
    references: [quotes.id],
  }),
  equipmentType: one(equipmentTypes, {
    fields: [quoteLineItems.equipmentTypeId],
    references: [equipmentTypes.id],
  }),
}));

// Invoices relations
export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  job: one(jobs, {
    fields: [invoices.jobId],
    references: [jobs.id],
  }),
  billingOrganization: one(organizations, {
    fields: [invoices.billingOrganizationId],
    references: [organizations.id],
  }),
  lineItems: many(invoiceLineItems),
}));

export const invoiceLineItemsRelations = relations(
  invoiceLineItems,
  ({ one }) => ({
    invoice: one(invoices, {
      fields: [invoiceLineItems.invoiceId],
      references: [invoices.id],
    }),
  })
);

// Packages relations
export const servicePackagesRelations = relations(
  servicePackages,
  ({ many }) => ({
    subscriptions: many(subscriptions),
    quotes: many(quotes),
  })
);

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  job: one(jobs, {
    fields: [subscriptions.jobId],
    references: [jobs.id],
  }),
  package: one(servicePackages, {
    fields: [subscriptions.packageId],
    references: [servicePackages.id],
  }),
  organization: one(organizations, {
    fields: [subscriptions.organizationId],
    references: [organizations.id],
  }),
  location: one(locations, {
    fields: [subscriptions.locationId],
    references: [locations.id],
  }),
  cancelledByOrg: one(organizations, {
    fields: [subscriptions.cancelledBy],
    references: [organizations.id],
    relationName: "cancelled_by",
  }),
}));

// Payment schedules relations
export const paymentSchedulesRelations = relations(
  paymentSchedules,
  ({ one, many }) => ({
    job: one(jobs, {
      fields: [paymentSchedules.jobId],
      references: [jobs.id],
    }),
    package: one(servicePackages, {
      fields: [paymentSchedules.packageId],
      references: [servicePackages.id],
    }),
    subscriptions: many(subscriptions),
    additionalCosts: many(additionalCosts),
  })
);

export const additionalCostsRelations = relations(
  additionalCosts,
  ({ one }) => ({
    job: one(jobs, {
      fields: [additionalCosts.jobId],
      references: [jobs.id],
    }),
    paymentSchedule: one(paymentSchedules, {
      fields: [additionalCosts.paymentScheduleId],
      references: [paymentSchedules.id],
    }),
  })
);

// Ratings relations
export const ratingsRelations = relations(ratings, ({ one }) => ({
  job: one(jobs, {
    fields: [ratings.jobId],
    references: [jobs.id],
  }),
  raterOrganization: one(organizations, {
    fields: [ratings.raterOrganizationId],
    references: [organizations.id],
    relationName: "rater",
  }),
  ratedOrganization: one(organizations, {
    fields: [ratings.ratedOrganizationId],
    references: [organizations.id],
    relationName: "rated",
  }),
}));

// Tools relations
export const toolCategoriesRelations = relations(
  toolCategories,
  ({ many }) => ({
    tools: many(tools),
    jobToolRequirements: many(jobToolRequirements),
  })
);

export const toolsRelations = relations(tools, ({ one, many }) => ({
  partner: one(organizations, {
    fields: [tools.partnerOrgId],
    references: [organizations.id],
  }),
  category: one(toolCategories, {
    fields: [tools.categoryId],
    references: [toolCategories.id],
  }),
  assignments: many(jobToolAssignments),
}));

export const jobToolAssignmentsRelations = relations(
  jobToolAssignments,
  ({ one }) => ({
    job: one(jobs, {
      fields: [jobToolAssignments.jobId],
      references: [jobs.id],
    }),
    tool: one(tools, {
      fields: [jobToolAssignments.toolId],
      references: [tools.id],
    }),
  })
);

export const jobToolRequirementsRelations = relations(
  jobToolRequirements,
  ({ one }) => ({
    job: one(jobs, {
      fields: [jobToolRequirements.jobId],
      references: [jobs.id],
    }),
    category: one(toolCategories, {
      fields: [jobToolRequirements.categoryId],
      references: [toolCategories.id],
    }),
  })
);

// Reports relations
export const reportTemplatesRelations = relations(
  reportTemplates,
  ({ one, many }) => ({
    createdByOrg: one(organizations, {
      fields: [reportTemplates.createdBy],
      references: [organizations.id],
      relationName: "created_by",
    }),
    fields: many(reportFields),
    instances: many(reportInstances),
  })
);

export const reportFieldsRelations = relations(
  reportFields,
  ({ one, many }) => ({
    template: one(reportTemplates, {
      fields: [reportFields.templateId],
      references: [reportTemplates.id],
    }),
    values: many(reportValues),
    history: many(reportFieldHistory),
  })
);

export const reportInstancesRelations = relations(
  reportInstances,
  ({ one, many }) => ({
    job: one(jobs, {
      fields: [reportInstances.jobId],
      references: [jobs.id],
    }),
    template: one(reportTemplates, {
      fields: [reportInstances.templateId],
      references: [reportTemplates.id],
    }),
    reviewedByOrg: one(organizations, {
      fields: [reportInstances.reviewedBy],
      references: [organizations.id],
      relationName: "reviewed_by",
    }),
    values: many(reportValues),
  })
);

export const reportValuesRelations = relations(reportValues, ({ one }) => ({
  reportInstance: one(reportInstances, {
    fields: [reportValues.reportInstanceId],
    references: [reportInstances.id],
  }),
  field: one(reportFields, {
    fields: [reportValues.fieldId],
    references: [reportFields.id],
  }),
}));

export const reportFieldHistoryRelations = relations(
  reportFieldHistory,
  ({ one }) => ({
    field: one(reportFields, {
      fields: [reportFieldHistory.fieldId],
      references: [reportFields.id],
    }),
    changedByOrg: one(organizations, {
      fields: [reportFieldHistory.changedBy],
      references: [organizations.id],
      relationName: "changed_by",
    }),
  })
);
