# Starlink Installation Management - API Routes

## Overview
Type-safe API routes built with ORPC, Drizzle ORM, and Zod validation.

## Base Procedures
- **publicProcedure**: Available without authentication
- **protectedProcedure**: Requires user session

## Core Routes

### Organizations Router (`app.organizations.*`)

**Get All Organizations**
- Route: `app.organizations.getAll`
- Auth: Protected
- Filters: `type` (internal/partner/client), `status` (active/inactive/pending)

**Get Organization by ID**
- Route: `app.organizations.getById`
- Auth: Protected
- Input: `{ id: string }`

**Create Organization**
- Route: `app.organizations.create`
- Auth: Protected
- Input:
  ```typescript
  {
    name: string;
    slug: string;
    logo?: string;
    type: "internal" | "partner" | "client";
    metadata?: string;
  }
  ```

**Update Organization**
- Route: `app.organizations.update`
- Auth: Protected
- Input: Partial create schema + `id`

**Delete Organization** (Soft delete)
- Route: `app.organizations.delete`
- Auth: Protected
- Sets status to "inactive"

**Activate Organization**
- Route: `app.organizations.activate`
- Auth: Protected
- Sets status to "active"

---

### Locations Router (`app.locations.*`)

**Get All Locations**
- Route: `app.locations.getAll`
- Auth: Protected
- Filters: `organizationId`, `status` (pending/approved/rejected/active/deactivated)

**Get Location by ID**
- Route: `app.locations.getById`
- Auth: Protected

**Create Location**
- Route: `app.locations.create`
- Auth: Protected
- Automatically sets status to "pending"
- Input:
  ```typescript
  {
    organizationId: string;
    name: string;
    address: string;
    city: string;
    state?: string;
    zipCode: string;
    country: string;
    latitude?: string;
    longitude?: string;
    contactName?: string;
    contactEmail?: string;
    contactPhone?: string;
    instructions?: string;
  }
  ```

**Update Location**
- Route: `app.locations.update`
- Auth: Protected

**Delete Location** (Soft delete)
- Route: `app.locations.delete`
- Sets status to "deactivated"

**Approve Location**
- Route: `app.locations.approve`
- Sets status to "approved"

**Reject Location**
- Route: `app.locations.reject`
- Sets status to "rejected"

---

### Jobs Router (`app.jobs.*`)

**Get All Jobs**
- Route: `app.jobs.getAll`
- Auth: Protected
- Filters:
  - `status`: pending_approval | approved | assigned | in_progress | completed | cancelled
  - `priority`: low | normal | high | urgent
  - `assignedPartnerId`
  - `requestedBy`
  - `locationId`
  - `createdBy`

**Get Job by ID**
- Route: `app.jobs.getById`
- Auth: Protected

**Create Job**
- Route: `app.jobs.create`
- Auth: Protected
- Auto-generates job number if not provided
- Sets status to "pending_approval"
- Input:
  ```typescript
  {
    jobNumber?: string;
    locationId: string;
    requestedBy: string;
    priority?: "low" | "normal" | "high" | "urgent";
    description?: string;
    metadata?: string;
  }
  ```

**Update Job**
- Route: `app.jobs.update`
- Auth: Protected
- Can update:
  - `assignedPartnerId`
  - `assignedTeamId`
  - `priority`
  - `status`
  - `description`
  - `estimatedInstallDate`
  - `actualInstallDate`
  - `completedAt`

**Delete Job** (Soft delete)
- Route: `app.jobs.delete`
- Sets status to "cancelled"

**Approve Job**
- Route: `app.jobs.approve`
- Sets status to "approved"

**Assign to Partner**
- Route: `app.jobs.assignToPartner`
- Input: `{ jobId, partnerId }`
- Sets status to "assigned"

**Assign to Team**
- Route: `app.jobs.assignToTeam`
- Input: `{ jobId, teamId }`

**Complete Job**
- Route: `app.jobs.complete`
- Sets status to "completed" and `completedAt` timestamp

---

## Schema Validation

All routes use Zod schemas for type-safe validation:

- `packages/api/src/lib/schemas/organization.ts`
- `packages/api/src/lib/schemas/location.ts`
- `packages/api/src/lib/schemas/job.ts`

## Error Handling

Routines throw standard errors for:
- Not found (404-equivalent)
- Duplicate entries (e.g., existing slug)
- Invalid relationships (e.g., org not found)

## Best Practices Implemented

1. **Type Safety**: Full TypeScript + Zod validation
2. **Authentication**: Protected routes require session
3. **Input Validation**: All inputs validated with Zod
4. **Error Messages**: Descriptive error messages
5. **Soft Deletes**: Status-based deactivation, not hard deletes
6. **Query Building**: Dynamic Drizzle queries with filters
7. **ID Generation**: Uses crypto.randomUUID() for IDs
8. **Returning Clause**: All inserts/updates use `.returning()` for immediate data
9. **Existence Checks**: Verify related entities before creating relationships

## Usage Example

```typescript
import { api } from "@starlinked/api/client";

// Get all active client organizations
const clients = await api.organizations.getAll({
  type: "client",
  status: "active"
});

// Create a new location
const location = await api.locations.create({
  organizationId: clientId,
  name: "Headquarters",
  address: "123 Main St",
  city: "San Francisco",
  zipCode: "94102",
  country: "USA"
});

// Create a job for the location
const job = await api.jobs.create({
  locationId: location.id,
  requestedBy: clientId,
  priority: "normal"
});
```

