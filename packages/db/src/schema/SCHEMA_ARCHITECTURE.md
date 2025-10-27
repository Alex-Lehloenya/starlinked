# Starlink Installation Management Platform - Database Schema

## Overview

This schema supports a Starlink installation management platform that coordinates between:
- **Internal staff** (operations team)
- **Partner companies** (installation service providers)
- **Clients** (end customers)

## Core Enhancements to Auth Schema

### Organizations (`auth.ts`)
Enhanced the organizations table with:
- `type`: "internal" | "partner" | "client" - Distinguishes org types
- `status`: "active" | "inactive" | "pending" - Manages org lifecycle
- `updatedAt` with auto-update functionality
- `metadata`: JSON field for org-specific data (license numbers, preferences, etc.)

This allows the platform to:
- Distinguish between internal staff orgs, partner companies, and clients
- Track organization status throughout onboarding and operation
- Store flexible metadata per org type

## Schema Files by Domain

### 1. Locations (`locations.ts`)
Stores client installation sites.

**Key Features:**
- Links to client organizations
- Full address with geocoding support (latitude/longitude)
- Contact information per location
- Special access instructions
- Status tracking: "pending" | "approved" | "rejected" | "active" | "deactivated"

**Use Case:** When a client creates an account, they can add multiple locations for installation.

### 2. Jobs (`jobs.ts`)
Manages installation job lifecycle.

**Key Features:**
- Unique job numbers for tracking
- Links to locations, client orgs, partner orgs, and teams
- Priority levels: "low" | "normal" | "high" | "urgent"
- Status flow: "pending_approval" → "approved" → "assigned" → "in_progress" → "completed"
- Tracks estimated vs actual install dates
- Assigns jobs to partner companies and their teams

**Use Case:** Admin reviews a client location application → creates a job → assigns to partner.

### 3. Job Applications (`job-applications.ts`)
Partner companies apply for jobs.

**Key Features:**
- Partners can apply for available jobs
- Proposed timeline and budget
- Cover letter and relevant experience
- Admin review workflow
- Status: "pending" | "approved" | "rejected" | "withdrawn"

**Use Case:** Multiple partners can apply for a job, admin selects the best fit.

### 4. Equipment (`equipment.ts`)
Manages equipment catalog and inventory.

**Tables:**
- `equipmentTypes`: Catalog of equipment (terminals, routers, accessories, tools)
- `equipmentInventory`: Physical inventory tracking

**Key Features:**
- Equipment types with pricing
- Serial number tracking
- Status: "available" | "assigned" | "installed" | "maintenance" | "retired"
- Assign equipment to jobs or locations

**Use Case:** Track which equipment is needed for each job and where it's deployed.

### 5. Quotes (`quotes.ts`)
Handles quoting system.

**Tables:**
- `quotes`: Main quote with totals
- `quoteLineItems`: Individual items in the quote

**Key Features:**
- Base package + optional equipment
- Automatic total calculations (subtotal, tax, discount, total)
- Expiration dates
- Status: "draft" | "sent" | "accepted" | "rejected" | "expired"

**Use Case:** After site visit, create quote with base service + recommended equipment → send to client.

### 6. Invoices (`invoices.ts`)
Handles invoicing (no payment processing per local infra constraints).

**Tables:**
- `invoices`: Main invoice with totals
- `invoiceLineItems`: Individual items in the invoice

**Key Features:**
- Links to jobs
- Billing org (client)
- Payment status tracking
- Due dates and payment tracking
- Status: "draft" | "sent" | "paid" | "overdue" | "cancelled"

**Use Case:** After successful installation, generate and send invoice to client.

### 7. Subscriptions (`subscriptions.ts`)
Manages client service subscriptions.

**Tables:**
- `subscriptionPlans`: Available service plans
- `subscriptions`: Active client subscriptions

**Key Features:**
- Plan definitions with monthly/yearly pricing
- Links subscriptions to locations
- Billing cycle management
- Cancellation tracking
- Status: "active" | "suspended" | "cancelled" | "expired"

**Use Case:** Client subscribes to Starlink service after accepting quote.

### 8. Site Reports (`site-reports.ts`)
Tracks installation and site visit reports.

**Tables:**
- `siteVisitReports`: Pre-installation site visits
- `installationReports`: Post-installation reports

**Key Features:**
- Report types: "pre_install" | "install" | "post_install" | "troubleshooting"
- Detailed observations and site conditions
- Recommended equipment and tools
- Photo attachments
- For installation reports: signal quality, speeds, latency, obstructions

**Use Case:** 
- Before install: Team visits site → reports conditions → recommends equipment
- After install: Team reports on installation quality and performance

### 9. Ratings (`ratings.ts`)
Client ratings of installations.

**Key Features:**
- Multi-dimensional ratings (overall, quality, professionalism, timeliness, communication, value)
- Links to job, rater org (client), and rated org (partner/staff)
- Recommendation field
- Written comments

**Use Case:** After installation completes and client is satisfied, they rate the service.

## Complete Workflow

### Standard Client Flow
1. Client signs up via website CTA
2. Client creates organization and profile
3. Client adds installation location (`locations`)
4. Admin reviews → creates job (`jobs`) for that location
5. Multiple partners apply for job (`jobApplications`)
6. Admin assigns job to partner
7. Partner assigns their team to job
8. Team visits site → creates pre-install report (`siteVisitReports`) with equipment needs
9. Quote created (`quotes`) with base package + equipment
10. Quote sent to client
11. If accepted → team deployed for install
12. Team completes install → creates install report (`installationReports`)
13. Client rates installation (`ratings`)
14. Invoice generated (`invoices`) and sent to client
15. Subscription created (`subscriptions`) for ongoing service

### Internal Team Created Client Flow
1. Internal staff creates client org and sends invite
2. Flow continues from step 2 above

### Partner Onboarding Flow
1. Admin creates partner org
2. Invite sent to partner email
3. Partner completes org profile
4. Partner manages their teams
5. Partner can now apply for jobs

## Key Design Decisions

1. **Organization-Centric**: Leverages existing org/team structure from auth
   - Staff = members of internal org with teams
   - Partners = separate orgs with their own teams
   - Clients = separate orgs

2. **Flexible Metadata**: JSON metadata fields throughout for extensibility

3. **No Payment Processing**: Per local infrastructure constraints

4. **Status Tracking**: Comprehensive status fields for workflow management

5. **Audit Trail**: Created/updated timestamps with auto-update on all entities

6. **Soft Deletes**: Use status fields for soft deletion instead of hard deletes

7. **Equipment Tracking**: Separate catalog from inventory for scalable management

8. **Financial Separation**: Quotes (pre-sale) vs Invoices (post-sale) clearly separated

## Usage Notes

- All foreign keys use appropriate cascade/set null/restrict behaviors
- Decimal fields for money use precision 12, scale 2
- Text fields for enums allow for easy expansion
- Photo/document storage references URLs (storage layer separate)
- JSON metadata fields for flexible schema evolution

