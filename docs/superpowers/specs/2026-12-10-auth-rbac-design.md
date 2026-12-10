# Authentication and Role-Based Access Control (RBAC) Design Doc

## Intent
Modernize and secure DenBooks' authentication and authorization layers across all operational roles: Super Admin, Business Owner, Manager, Staff, Receptionist, and Cashier. Ensure server-side validation, secure token handling, and robust permission boundaries.

## Goals & Non-Goals
### Goals
- Define strict, type-safe permission matrices for all 6 roles.
- Implement server-side session cookies validated via Next.js middleware.
- Seamlessly synchronize local storage fallback with Supabase database tables (`employees`, `tenants`) for high-availability offline-first resilience.
- Provide granular operational controls (Counter POS billing, Khata settlements, Cash drawer reconciliation, Token issuance).

### Non-Goals
- Complete replacement of existing staff PIN convenience workflows (operators can still log in quickly via PIN while maintaining secure session tokens).

## RBAC Permission Matrix
1. **Super Admin**: Full global system access, subscription management, payment UTR approval, master config.
2. **Business Owner / Branch Supervisor**: Center-wide management, staff creation, financial reports, EOD shift cash handover.
3. **Manager**: Operational oversight, expense recording, credit khata management, request approvals.
4. **Staff / Counter Operator**: POS billing, thermal printing, petty expense logging.
5. **Receptionist**: Queue token issuance, citizen service request intake, customer check-in.
6. **Cashier**: Counter sales, cash drawer cash management, payment collections.

## Implementation Steps
1. Enhance `types/index.ts` with comprehensive role and permission definitions.
2. Update `lib/services/employee.service.ts` to enforce strict server-side and client-side RBAC validation.
3. Add Next.js Middleware (`middleware.ts`) for secure route protection on `/admin`, `/dashboard`, and `/staff`.
4. Verify build and test compilation.
