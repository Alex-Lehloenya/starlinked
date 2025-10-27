# EAV-Based Flexible Reports System

## Overview
Replaced rigid report schemas with a flexible Entity-Attribute-Value (EAV) pattern that allows admins to dynamically create, update, and version report questionnaires without database schema changes.

## Key Benefits

1. **Dynamic Report Definitions**: Admins can create new report types via UI
2. **Field-Level Flexibility**: Add/remove/reorder fields without migrations
3. **Version Control**: Track changes to report templates over time
4. **Type Safety**: Strong typing with pgEnum for report categories, field types, and statuses
5. **Audit Trail**: Full history of field definition changes
6. **Conditional Logic**: Fields can show/hide based on other values
7. **Extensible**: Add new report types (maintenance, incident response, etc.) on the fly

## Schema Structure

### 1. `reportTemplates` - Report Type Definitions
Defines the different types of reports in the system.

**Purpose**: Catalog of report types admins can create and manage

**Key Fields:**
- `name`: Report name (e.g., "Pre-Install Inspection")
- `slug`: URL-friendly identifier
- `category`: Inspection, installation, maintenance, incident, other
- `version`: For tracking template changes
- `isActive`: Enable/disable templates
- `isRequired`: Whether report is required for job completion
- `requiredAtStage`: When in the job lifecycle this report is needed
- `estimatedMinutes`: Expected completion time

**Admin Use Cases:**
- Create "Maintenance Report" template
- Create "Incident Response" template
- Update existing templates
- Archive old templates

### 2. `reportFields` - Field Definitions
Defines the questions/fields for each report template.

**Purpose**: Flexible form builder for reports

**Key Fields:**
- `templateId`: Links to report template
- `fieldKey`: Unique identifier (e.g., "signal_quality")
- `label`: Display label
- `type`: Field type (text, textarea, number, boolean, select, photo, etc.)
- `isRequired`: Whether field is mandatory
- `defaultValue`: Default value (JSON)
- `options`: For select fields (JSON array)
- `validation`: Min/max, regex validation rules
- `displayOrder`: Visual ordering
- `fieldGroup`: Group related fields (e.g., "Site Conditions")
- `showIf`/`enableIf`: Conditional display logic (JSON)

**Supported Field Types:**
- `text`: Single-line text input
- `textarea`: Multi-line text
- `number`: Numeric input with validation
- `boolean`: Yes/No checkbox
- `select`: Dropdown selection
- `multiselect`: Multiple selection
- `date`: Date picker
- `datetime`: Date and time
- `rating`: Star rating (1-5)
- `photo`: Image upload (URLs stored)
- `json`: Complex nested data

**Admin Use Cases:**
- Add new field to "Installation Report"
- Remove obsolete field
- Reorder fields
- Add conditional logic (e.g., show "obstruction details" only if obstruction exists)

### 3. `reportInstances` - Actual Reports
The actual reports created for jobs.

**Purpose**: Stores report submissions for each job

**Key Fields:**
- `jobId`: Links to job
- `templateId`: Which report template this uses
- `status`: Draft, submitted, reviewed, rejected
- `summary`: Executive summary of the report
- `submittedAt`: When submitted
- `reviewedAt`: When admin reviewed
- `reviewedBy`: Admin who reviewed
- `reviewNotes`: Admin feedback
- `photos`/`documents`: JSON arrays of file URLs

**Workflow:**
1. Team fills out report (creates instance)
2. Status: "draft" → "submitted"
3. Admin reviews → "reviewed" or "rejected"

### 4. `reportValues` - EAV Data Storage
The actual data collected for each field (the "Value" in EAV).

**Purpose**: Flexible data storage that handles any field type

**Key Fields:**
- `reportInstanceId`: Links to report instance
- `fieldId`: Which field this value is for
- `value`: The actual value (stored as text, converted by type)
- `valueJson`: For complex values (arrays, objects)
- `unit`: Unit of measurement (e.g., "Mbps", "dBm")
- `notes`: Additional context
- `fieldVersion`: Snapshot of field version when value was created

**Data Conversion:**
- Numbers: Store as text, parse on retrieval
- Booleans: Store as "true"/"false"
- Dates: ISO 8601 strings
- Select: Selected option value
- Photo: JSON array of URLs
- JSON: Complex nested data as JSON string

### 5. `reportFieldHistory` - Change Audit Trail
Tracks all changes to field definitions for versioning and auditing.

**Purpose**: Full audit trail of report evolution

**Key Fields:**
- `fieldId`: Which field was changed
- `changeType`: Created, updated, deleted
- `oldData`/`newData`: JSON snapshots before/after
- `version`: Field version number
- `changedBy`: Admin who made change
- `changeReason`: Why change was made

**Use Cases:**
- Roll back to previous field definition
- Track who changed what and when
- Compliance and auditing
- Understand report evolution

## Example Workflows

### Creating a New Report Type

**Scenario**: Admin wants to add "Incident Response Report" for equipment failures.

**Steps:**
1. Admin creates template:
   ```json
   {
     "name": "Incident Response Report",
     "slug": "incident-response",
     "category": "incident",
     "version": 1,
     "isRequired": false,
     "requiredAtStage": "after_install"
   }
   ```

2. Admin adds fields via UI:
   - "Incident Type" (select)
   - "Equipment Affected" (text)
   - "Issue Description" (textarea)
   - "Resolution Time" (number, unit: "minutes")
   - "Photos" (photo)
   - "Customer Impact" (select)
   - "Preventive Actions" (textarea)

3. System generates form dynamically from field definitions

4. Teams can now submit incident reports

### Updating Existing Report

**Scenario**: Admin wants to add "Roof Access Required" field to pre-install inspection.

**Steps:**
1. Admin adds new field to template:
   - Field: `roofAccessRequired` (boolean)
   - Label: "Is roof access required?"
   - Group: "Access Requirements"

2. Field appears in all future reports for that template

3. Old reports retain their original structure (field version tracking)

### Conditional Field Logic

**Scenario**: "Obstruction Details" field only shows if "Obstructions Present" is true.

**Field Configuration:**
```json
{
  "fieldKey": "obstruction_details",
  "label": "Obstruction Details",
  "type": "textarea",
  "showIf": {
    "field": "obstructions_present",
    "operator": "equals",
    "value": true
  }
}
```

## Data Flow

### Report Submission Flow

1. **Team creates report instance** for a job
   - Links to specific job and template
   - Status: "draft"

2. **Team fills in fields**
   - System reads field definitions from `reportFields`
   - Renders appropriate input types
   - Validates based on field rules
   - Saves values to `reportValues` (EAV pattern)

3. **Team submits report**
   - Status: "submitted"
   - Triggers notification to admin

4. **Admin reviews**
   - View all field values
   - Edit if needed
   - Add review notes
   - Status: "reviewed" or "rejected"

### Querying Report Data

**Get all fields for a report:**
```sql
SELECT * FROM report_fields 
WHERE template_id = ? 
ORDER BY display_order;
```

**Get report values:**
```sql
SELECT f.field_key, f.label, f.type, v.value, v.value_json
FROM report_values v
JOIN report_fields f ON v.field_id = f.id
WHERE v.report_instance_id = ?;
```

**Reconstruct report as JSON:**
- Query field definitions + values
- Convert values based on field types
- Build JSON object with field keys as keys

## Type Safety

### Enums Used

**reportCategory**: Categorizes report types
- `inspection`: Pre-install inspections
- `installation`: Installation reports
- `maintenance`: Maintenance/service reports
- `incident`: Incident/issue reports
- `other`: Miscellaneous

**reportInstanceStatus**: Lifecycle of reports
- `draft`: Being filled out
- `submitted`: Submitted for review
- `reviewed`: Admin reviewed and approved
- `rejected`: Rejected by admin

**reportFieldType**: Supported field types
- Text inputs: `text`, `textarea`
- Structured: `number`, `boolean`
- Selections: `select`, `multiselect`
- Date/time: `date`, `datetime`
- Media: `photo`
- Special: `rating`, `json`

**reportChangeType**: Audit trail types
- `created`: New field added
- `updated`: Field definition changed
- `deleted`: Field removed

## Advantages Over Rigid Schema

### Before (Rigid Schema)
- Separate table for each report type
- Need migration for every field change
- Hard to add new report types
- Limited to predefined fields

### After (EAV Pattern)
- Single flexible schema for all reports
- No migrations for field changes
- Admin can add report types via UI
- Unlimited field types and configurations
- Full version history
- Conditional logic support

## Migration Strategy

The old `siteVisitReports` and `installationReports` tables remain for backward compatibility (marked as DEPRECATED).

**Migration Path:**
1. Create new report templates matching old report structures
2. Migrate existing data to new EAV structure
3. Update application code to use new reports schema
4. Eventually deprecate old tables after full migration

## Performance Considerations

- **Indexing**: Index on `report_instance_id` and `field_id` in `reportValues`
- **Querying**: Consider materialized views for frequently accessed report data
- **Normalization**: Trade-off between flexibility and query performance
- **Data Access Patterns**: Use JSON aggregation for reconstructing reports

## Future Enhancements

1. **Field Dependencies**: Fields that auto-populate from other fields
2. **Calculated Fields**: Fields computed from other values
3. **Templates Library**: Share report templates across organizations
4. **Report Analytics**: Aggregate data across report instances
5. **Approval Workflows**: Multi-level approval chains
6. **Templates Marketplace**: Partners can create/share custom report templates

