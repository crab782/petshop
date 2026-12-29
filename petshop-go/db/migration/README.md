# Go Migration SQL

This directory holds versioned migration SQL for the Go backend.

## Rules
- File name: `V<version>__<description>.sql`
- Each migration must have a rollback file: `R<version>__<description>.sql` (planned)
- Run in order. Do not run in production without review.

## Status
- MIG-DB-001 is in progress.
- Java baseline has 654 Flyway tables. This directory currently contains only starter templates.
