# Go Backend + MySQL API Test Report

Date: 2026-12-30

## Test Environment

- Backend: `petshop-go`
- Database: MySQL 8.0
- Database name: `cg`
- Host port: `3307`
- Redis: not required for these API tests
- Backend port: `8080`
- Test suite: `tests-api`
- Python report files:
  - [latest.json](/home/user/codebuddy/petshop/tests-api/reports/latest.json)
  - [latest.md](/home/user/codebuddy/petshop/tests-api/reports/latest.md)

The MySQL schema was initialized with `docker/mysql/init/petshop-dev-dump.sql`, containing 655 tables. The Go startup migration directory was `petshop-go/db/migration`, and the Go backend connected using `PETSHOP_DB_PASSWORD`.

## Test Accounts

The following roles were seeded and used for login verification:

- User: `13412340001`
- Merchant: `13912340001`
- Admin: `admin`

All three login endpoints returned HTTP 200 and issued JWT tokens.

## Overall Results

| Metric | Count |
|---|---:|
| Total | 17,221 |
| Passed | 13,413 |
| Failed | 850 |
| Skipped | 2,958 |

- Total pass rate: 77.89%
- Pass rate excluding skipped tests: 94.04%
- Pytest exit status: 1

## Failed Module Distribution

The modules with the most failures were:

| Module | Failed |
|---|---:|
| core | 322 |
| bi | 79 |
| risk | 69 |
| open-api | 53 |
| analytics | 46 |
| category | 41 |
| oa | 32 |
| currency-i18n-region-operations | 28 |
| finance | 26 |
| merchant | 17 |

The remaining 137 failures were distributed across other modules.

## Verification

The following health and authentication checks succeeded:

- `GET /healthz`
- `POST /api/auth/login`
- `POST /api/auth/merchant/login`
- `POST /api/auth/admin/login`

## Core Partial Repair Progress

On 2026-12-30, the following Core CRUD paths were repaired:

- Aligned `Pet`, `Product`, `Order`, and `Appointment` models with the actual MySQL schema.
- Mapped compatibility fields `remark`/`description` and `remark`/`notes`.
- Added required-field and negative-value validation for Core create operations.
- Preserved existing Pet fields during partial updates.
- Added default values for MySQL enum fields and appointment service data.
- Verified the Core route-ID and success tests: 13 tests passed.

The complete `tests/core` module was also run after this repair:

- Total: 2,213
- Passed: 1,446
- Failed: 321
- Skipped: 446

The remaining failures are concentrated in Core contract endpoints that still use
fallback or placeholder handlers. They are not part of this partial CRUD repair
and remain tracked under MIG-0060/MIG-0065 for the next Core repair batch.

## BI Partial Repair Progress

On 2026-12-30, the BI module handler was connected to MySQL/GORM and its dashboard,
alert, recommendation, merchant weight, analysis, collection, prediction, region,
and report response branches were implemented or aligned.

- BI test suite: 362 passed, 0 failed
- Go full test suite: passed

## Commands

```bash
docker compose up -d mysql

cd petshop-go
PETSHOP_JWT_SECRET='<test-secret>' \
PETSHOP_DB_PASSWORD='petshop_dev_pw' \
MIGRATION_DIR='db/migration' \
CONFIG_PATH='config.yaml' \
go run ./cmd/server

cd ../tests-api
python3 -m pytest
```
