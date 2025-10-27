# New Schema Features - Tools, Packages, and Payment Management

## Overview
Added three major feature areas to the Starlink installation management platform:

1. **Tools Management** - Partner companies can manage their tool inventory
2. **Service Packages** - Comprehensive package details for Starlink services
3. **Payment Schedules** - Automated recurring billing management with amortization support

---

## 1. Tools Management (`tools.ts`)

### Purpose
Allow partner companies to manage their own tool inventory and track tool assignments to jobs.

### Schema Tables

#### `toolCategories`
Organizes tools into categories that can be required for specific jobs.

**Key Features:**
- Categories like "Heavy Duty Drills", "Super Long Ladders", "Safety Equipment"
- `isRequired` flag marks critical categories for job completion
- Centralized management of tool types

**Example Use:**
```typescript
// Certain jobs may require specific tool categories
// e.g., high-rise installations require "Super Long Ladders"
```

#### `tools`
Individual tools owned by partner organizations.

**Key Features:**
- Each tool belongs to a partner org (type="partner")
- Links to tool category
- Tracks serial numbers, purchase cost, condition
- Availability and active status
- Maintenance tracking with last service date

**Partner Management:**
- Partners can add their own tools
- Track condition and availability
- Maintenance scheduling
- Cost tracking for financial purposes

#### `jobToolAssignments`
Tracks which tools are assigned to specific jobs.

**Key Features:**
- Links tools to jobs
- Assignment and return dates
- Notes on tool usage
- Required by field (job requirements or site reports)

#### `jobToolRequirements`
Requirements specified for jobs (e.g., from site reports).

**Key Features:**
- Category-based requirements
- Quantity needed
- Critical vs. optional requirements
- Description for specific needs

**Workflow:**
1. Partner reviews job → sees tool requirements
2. Assigns available tools from their inventory
3. Tool status updated to "assigned"
4. After job → tools marked as "returned"

---

## 2. Service Packages (`packages.ts`)

### Purpose
Comprehensive service package definitions with detailed pricing, performance, and equipment specifications.

### Schema: `servicePackages`

#### Pricing Details
- `upfrontCost`: One-time installation/equipment cost
- `recurringCost`: Monthly subscription fee
- `durationMonths`: Contract length

#### Performance Specifications
- `downloadSpeedMbps`: Download bandwidth
- `uploadSpeedMbps`: Upload bandwidth
- `latencyMs`: Expected latency

#### Data Limits & Throttling
- `isCapped`: Whether service has data caps
- `dataCapGB`: Hard data cap (if applicable)
- `fairUsePolicyGB`: FUP limit
- `throttleSpeedMbps`: Speed after FUP exceeded
- `unthrottleDate`: When throttling resets (e.g., "monthly")

#### Equipment
- `baseEquipment`: JSON array of equipment IDs included with package

#### Additional Details
- `features`: JSON array of feature descriptions
- `restrictions`: Service restrictions
- `geographicalCoverage`: Where service is available
- `serviceLevel`: "residential" | "business" | "enterprise"
- `prioritySupport`: Whether premium support included

**Example Packages:**
- **Starlink Light**: Entry-level, capped data, lower speeds
- **Starlink Standard**: Uncapped, higher speeds, business grade
- **Starlink Business**: Priority support, enhanced performance

---

## 3. Payment Schedules (`payment-schedules.ts`)

### Purpose
Automate recurring billing, manage contract payments, and handle amortization of upfront costs.

### Schema Tables

#### `paymentSchedules`
Manages the entire payment schedule for a job/contract.

**Key Fields:**
- `totalAmount`: Total contract value
- `recurringAmount`: Regular payment amount
- `upfrontAmount`: First invoice (includes one-time costs)
- `billingCycleMonths`: How often to invoice
- `totalInstallments`: Total invoices to generate
- `currentInstallment`: Progress tracking
- `startDate`, `nextDueDate`, `endDate`: Timeline
- `isAmortized`: Whether upfront costs spread over contract
- `amortizationPeriodMonths`: Amortization length

**Payment Flow:**
1. Job completed → Quote accepted
2. Create payment schedule with package details
3. First invoice includes upfront costs + any additional costs
4. Subsequent invoices for recurring amount
5. System auto-generates invoices based on `nextDueDate`

#### `additionalCosts`
One-time costs identified during site visits.

**Key Fields:**
- Links to job and payment schedule
- Category: "equipment" | "labor" | "materials" | "permits" | "other"
- Quantity, unit price, total price
- `isAmortized`: Whether to spread cost over contract
- `isInvoiced`: Whether already invoiced
- `invoiceNumber`: Which invoice it appears on

**Examples of Additional Costs:**
- Extra equipment not in base package
- Extended labor for difficult installation
- Permits and regulatory fees
- Material for custom mounting solution

### Amortization Support

**Scenario:** Client pays upfront for expensive equipment, want to amortize over contract.

**Process:**
1. Site visit identifies need for $500 special mounting hardware
2. Create `additionalCost` with `isAmortized: true`, `amortizationPeriodMonths: 12`
3. Payment schedule splits this across 12 months
4. Each invoice includes base recurring + amortized portion
5. After 12 months, invoices drop to base recurring only

**Benefits:**
- Makes large upfront costs more manageable
- Improves client payment acceptance
- Better cash flow for partners
- Flexible payment terms

---

## Updated Subscriptions Schema

### Changes to `subscriptions.ts`

**Removed:**
- Old `subscriptionPlans` table (replaced by `servicePackages`)

**Enhanced:**
- Links to `servicePackages` instead of old plans
- Added `jobId` to link subscription to completed job
- Added `paymentScheduleId` for automated billing
- Added `lastBilledAt` and `nextBillingDate` for schedule tracking

---

## Complete Workflow with New Features

### 1. Client Request Flow
- Client creates location → Admin creates job
- Job assigned to partner
- Partner reviews, assigns their team

### 2. Site Visit
- Team visits → creates site report
- Identifies:
  - **Equipment needed**: Base package + extras
  - **Tools required**: Heavy duty drills, specific ladders
  - **Additional costs**: Permits, custom materials

### 3. Quote Generation
- System creates quote with:
  - Base service package (from `servicePackages`)
  - Additional equipment
  - One-time installation costs
  - Recurring monthly fee

### 4. Client Acceptance
- Quote accepted → create payment schedule
- **First Invoice** includes:
  - Upfront installation cost
  - All additional costs from site visit
  - First month's service (if applicable)
- Determine amortization:
  - Spread large costs over contract?
  - Or charge everything upfront?

### 5. Recurring Billing
- System generates invoices automatically
- Based on payment schedule:
  - Next due date reached
  - Generate invoice for recurring amount
  - Plus any amortized costs (if applicable)
- Continue for duration of contract

### 6. Tool Management (Parallel)
- Partner assigns tools to job
- Tool status: available → assigned → returned
- Track maintenance needs
- Manage inventory efficiently

---

## Integration Points

### With Jobs
- Jobs can specify tool requirements
- Jobs linked to payment schedules
- Jobs generate quotes and invoices

### With Equipment
- Base packages include equipment
- Additional equipment can be added to quotes
- Equipment tracked per location via subscription

### With Partners
- Partners own and manage tools
- Tools assigned to their jobs
- Track maintenance and availability

### With Clients
- Clients choose service packages
- Payment schedules manage their payments
- Additional costs from site visits handled seamlessly

---

## Database Benefits

1. **Type Safety**: All enums use `pgEnum` for PostgreSQL-level validation
2. **Referential Integrity**: Foreign keys ensure data consistency
3. **Audit Trail**: All tables have createdAt/updatedAt
4. **Flexibility**: JSON metadata fields for custom data
5. **Performance**: Proper indexing on relationships

---

## Next Steps for Implementation

1. **Generate Migrations**:
   ```bash
   npm run db:generate
   ```

2. **Apply to Database**:
   ```bash
   npm run db:push
   ```

3. **Populate Seed Data**:
   - Create service packages (Starlink Light, Standard, Business)
   - Create tool categories
   - Add example tools for partners

4. **API Endpoints Needed**:
   - Tools: CRUD for partner tools
   - Packages: Read-only for public packages
   - Payment Schedules: Create, update, list
   - Additional Costs: Create, update during site reports

5. **Automated Jobs**:
   - Invoice generation based on payment schedules
   - Reminders for upcoming payments
   - Tool maintenance reminders

