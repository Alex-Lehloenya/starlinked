# Database Relations Summary

## Overview
This file defines all the relational mappings between database tables using Drizzle ORM's relations API. These relations enable type-safe relational queries across the entire schema.

## Relation Groups

### 1. Authentication & Organizations
- **organizationsRelations**: Links orgs to locations, jobs, members, invoices, tools, and subscriptions
- **teamsRelations**: Links teams to members and jobs
- **teamMembersRelations**: Links team members to their team and user (organization)
- **membersRelations**: Links members to their organization

### 2. Locations
- **locationsRelations**: Links locations to their organization and associated jobs

### 3. Jobs
- **jobsRelations**: Comprehensive relation linking jobs to:
  - Location, requested org, assigned partner, assigned team, created by org
  - Applications, quotes, invoices, subscriptions, payment schedules
  - Ratings, tool assignments, tool requirements

### 4. Job Applications
- **jobApplicationsRelations**: Links applications to their job and partner organization

### 5. Equipment
- **equipmentTypesRelations**: Links equipment types to inventory items and quote line items
- **equipmentInventoryRelations**: Links inventory items to their equipment type

### 6. Quotes
- **quotesRelations**: Links quotes to jobs, base packages, and line items
- **quoteLineItemsRelations**: Links quote line items to their quote and equipment type

### 7. Invoices
- **invoicesRelations**: Links invoices to jobs, billing organization, and line items
- **invoiceLineItemsRelations**: Links invoice line items to their invoice

### 8. Packages
- **servicePackagesRelations**: Links service packages to subscriptions and quotes

### 9. Subscriptions
- **subscriptionsRelations**: Links subscriptions to:
  - Job, package, organization, location, cancelled by org

### 10. Payment Schedules
- **paymentSchedulesRelations**: Links payment schedules to jobs and packages
- **additionalCostsRelations**: Links additional costs to jobs and payment schedules

### 11. Ratings
- **ratingsRelations**: Links ratings to jobs, rater organization, and rated organization

### 12. Tools
- **toolCategoriesRelations**: Links categories to tools and job tool requirements
- **toolsRelations**: Links tools to their partner org, category, and assignments
- **jobToolAssignmentsRelations**: Links tool assignments to jobs and tools
- **jobToolRequirementsRelations**: Links job tool requirements to jobs and categories

### 13. Reports
- **reportTemplatesRelations**: Links templates to creator org, fields, and instances
- **reportFieldsRelations**: Links fields to template, values, and history
- **reportInstancesRelations**: Links instances to job, template, reviewer org, and values
- **reportValuesRelations**: Links values to their report instance and field
- **reportFieldHistoryRelations**: Links field history to the field and the user who made the change

## Usage

These relations enable rich queries like:

```typescript
// Get job with all related data
const job = await db.query.jobs.findFirst({
  where: eq(jobs.id, jobId),
  with: {
    location: true,
    requestedByOrg: true,
    assignedPartner: true,
    assignedTeam: true,
    applications: true,
    quotes: {
      with: {
        lineItems: {
          with: {
            equipmentType: true,
          },
        },
      },
    },
    invoices: true,
    subscriptions: true,
    toolRequirements: true,
    ratings: true,
  },
});
```

## Benefits

1. **Type Safety**: Full TypeScript support for relational queries
2. **IntelliSense**: Autocomplete for nested relation paths
3. **Data Integrity**: Foreign key constraints ensure referential integrity
4. **Performance**: Drizzle optimizes queries efficiently
5. **Maintainability**: Centralized relation definitions

## Cascade Rules

- **CASCADE**: Deletes child records when parent is deleted
  - Locations when org is deleted
  - Jobs when location is deleted
  - Quotes/Invoices when job is deleted
  
- **RESTRICT**: Prevents parent deletion if children exist
  - Service packages with active subscriptions
  - Report templates with instances
  
- **SET NULL**: Sets foreign key to null when parent is deleted
  - Assigned partner when partner org is deleted
  - Teams when parent org is deleted

