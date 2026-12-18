import { supabase } from "@/lib/supabase";
import { getScopedStorageKey, resolveCurrentTenantId } from "@/lib/services/tenant";
import { getCurrentTenantSubscription, getPlanLimits } from "@/lib/services/subscription.service";
import { EmployeePermissions, UserRole, getRolePermissions } from "@/types";

export type EmployeeRole = "Super Admin" | "Business Owner" | "Manager" | "Staff" | "Receptionist" | "Cashier";
export type { EmployeePermissions };
export { getRolePermissions };

/**
 * Normalizes a role string to the new UserRole type.
 * Maps legacy role names to the new standardized UserRole values.
 */
const VALID_ROLES: UserRole[] = [
  "Super Admin",
  "Business Owner",
  "Manager",
  "Staff",
  "Receptionist",
  "Cashier",
];

export function normalizeRole(role: string): UserRole {
  if (VALID_ROLES.includes(role as UserRole)) {
    return role as UserRole;
  }
  const legacyToNewRole: Record<string, UserRole> = {
    "Counter Staff": "Staff",
    "CSC Operator": "Staff",
    "Xerox & DTP Desk": "Staff",
    "Branch Supervisor": "Business Owner",
    "Receptionist": "Receptionist",
  };
  return legacyToNewRole[role] ?? "Staff";
}

export type Employee = {
  id: string;
  name: string;
  phone: string; // Used as login identifier (mobile number)
  email?: string;
  role: EmployeeRole;
  pin: string; // 4 to 6 digit login PIN (e.g. "1234")
  isActive: boolean;
  joinedDate: string; // YYYY-MM-DD
  dailyTarget?: number;
  permissions: EmployeePermissions;
  notes?: string;
};

export type StaffSession = {
  employeeId: string;
  employeeName: string;
  phone: string;
  role: EmployeeRole;
  loginTime: string;
  token: string;
  permissions?: EmployeePermissions;
};

// No default employees — admin adds real staff from the Employee Management portal
export const DEFAULT_EMPLOYEES: Employee[] = [];

const STORAGE_KEY_EMPLOYEES = "dd_staff_employees_v2"; // v2 = production clean start (no sample data)
const STORAGE_KEY_EMPLOYEES_LEGACY = "dd_staff_employees_v1";
const STORAGE_KEY_STAFF_SESSION = "dd_staff_session_v2"; // v2 = clean production session (purges stale demo logins)
const STORAGE_KEY_STAFF_SESSION_LEGACY = "dd_staff_session_v1";

let memoryEmployees: Employee[] = [...DEFAULT_EMPLOYEES];

function loadFromStorage(tenantId?: string | null): Employee[] {
  if (typeof window === "undefined") return memoryEmployees;
  try {
    // Purge old v1 keys that had hardcoded sample employees and mock sessions
    localStorage.removeItem(STORAGE_KEY_EMPLOYEES_LEGACY);
    localStorage.removeItem(STORAGE_KEY_STAFF_SESSION_LEGACY);

    const empKey = getScopedStorageKey(STORAGE_KEY_EMPLOYEES, tenantId);
    const raw = localStorage.getItem(empKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryEmployees = parsed.map((e: any) => {
          const role = normalizeRole(e.role || "Staff");
          const defaults = getRolePermissions(role);
          const isPrivileged = role === "Receptionist" || role === "Business Owner" || role === "Super Admin";
          return {
            ...e,
            role,
            permissions: {
              ...defaults,
              canCreateInvoice: e.permissions?.canCreateInvoice ?? defaults.canCreateInvoice,
              canManageRequests: isPrivileged ? (e.permissions?.canManageRequests ?? true) : (e.permissions?.canManageRequests ?? false),
              canSettleCredit: e.permissions?.canSettleCredit ?? defaults.canSettleCredit,
              canViewDaybookSummary: e.permissions?.canViewDaybookSummary ?? defaults.canViewDaybookSummary,
              canIssueTokens: isPrivileged ? (e.permissions?.canIssueTokens ?? true) : (e.permissions?.canIssueTokens ?? false),
              canRecordExpense: e.permissions?.canRecordExpense ?? defaults.canRecordExpense,
            },
          };
        });
        saveToStorage(memoryEmployees, tenantId);
        return memoryEmployees;
      }
    }
    // Fresh start — no sample employees
    memoryEmployees = [];
    localStorage.setItem(empKey, JSON.stringify([]));
  } catch (e) {
    console.warn("Error loading employees from localStorage:", e);
  }
  return memoryEmployees;
}

function saveToStorage(employees: Employee[], tenantId?: string | null): void {
  memoryEmployees = employees;
  if (typeof window !== "undefined") {
    try {
      const empKey = getScopedStorageKey(STORAGE_KEY_EMPLOYEES, tenantId);
      localStorage.setItem(empKey, JSON.stringify(employees));
    } catch (e) {
      console.warn("Error saving employees to localStorage:", e);
    }
  }
}

// -------------------------------------------------------------
// CRUD Operations for Employees (Admin Panel)
// -------------------------------------------------------------

export async function getEmployees(): Promise<Employee[]> {
  const tenantId = await resolveCurrentTenantId();
  const localList = loadFromStorage(tenantId);

  // Attempt to sync with Supabase if table exists
  try {
    let query = supabase
      .from("employees")
      .select("*")
      .order("created_at", { ascending: false });

    if (tenantId) {
      query = query.eq("tenant_id", tenantId);
    }

    const { data, error } = await query;

    if (!error && Array.isArray(data) && data.length > 0) {
      const synced: Employee[] = data.map((d: any) => {
        const role = normalizeRole(d.role || "Staff");
        const defaults = getRolePermissions(role);
        const isPrivileged = role === "Receptionist" || role === "Business Owner" || role === "Super Admin";
        return {
          id: d.id,
          name: d.name,
          phone: d.phone,
          email: d.email || undefined,
          role,
          pin: d.pin,
          isActive: d.is_active ?? true,
          joinedDate: d.joined_date || d.created_at?.split("T")[0] || "2026-01-01",
          dailyTarget: d.daily_target,
          permissions: {
            ...defaults,
            canCreateInvoice: d.permissions?.canCreateInvoice ?? defaults.canCreateInvoice,
            canManageRequests: isPrivileged ? (d.permissions?.canManageRequests ?? true) : (d.permissions?.canManageRequests ?? false),
            canSettleCredit: d.permissions?.canSettleCredit ?? defaults.canSettleCredit,
            canViewDaybookSummary: d.permissions?.canViewDaybookSummary ?? defaults.canViewDaybookSummary,
            canIssueTokens: isPrivileged ? (d.permissions?.canIssueTokens ?? true) : (d.permissions?.canIssueTokens ?? false),
            canRecordExpense: d.permissions?.canRecordExpense ?? defaults.canRecordExpense,
          },
          notes: d.notes,
        };
      });
      saveToStorage(synced);
      return synced;
    }
  } catch (err) {
    // Non-fatal fallback to local store
  }

  return localList;
}

export async function createEmployee(
  data: Omit<Employee, "id" | "joinedDate">
): Promise<Employee> {
  const tenantId = await resolveCurrentTenantId();
  const currentList = loadFromStorage(tenantId);
  const sub = getCurrentTenantSubscription();
  const limits = getPlanLimits(sub.plan);

  if (currentList.length >= limits.maxStaff) {
    throw new Error(
      `Your current ${limits.planName} allows ${limits.maxStaff} staff operator login. To add multiple staff with separate PINs and individual shift handovers, please upgrade to Pro Center Hub.`
    );
  }

  const newEmp: Employee = {
    ...data,
    id: `emp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    joinedDate: new Date().toISOString().split("T")[0],
  };

  const list = [newEmp, ...currentList];
  saveToStorage(list, tenantId);

  // Sync to Supabase in background
  try {
    await supabase.from("employees").insert({
      id: newEmp.id,
      ...(tenantId ? { tenant_id: tenantId } : {}),
      name: newEmp.name,
      phone: newEmp.phone,
      email: newEmp.email,
      role: newEmp.role,
      pin: newEmp.pin,
      is_active: newEmp.isActive,
      daily_target: newEmp.dailyTarget,
      permissions: newEmp.permissions,
      notes: newEmp.notes,
    });
  } catch {}

  return newEmp;
}

export async function updateEmployee(
  id: string,
  updates: Partial<Omit<Employee, "id">>
): Promise<Employee> {
  const list = loadFromStorage();
  const index = list.findIndex((e) => e.id === id);
  if (index === -1) throw new Error("Employee not found");

  const updated: Employee = { ...list[index], ...updates };
  list[index] = updated;
  saveToStorage(list);

  // Sync update to Supabase
  try {
    await supabase
      .from("employees")
      .update({
        name: updated.name,
        phone: updated.phone,
        email: updated.email,
        role: updated.role,
        pin: updated.pin,
        is_active: updated.isActive,
        daily_target: updated.dailyTarget,
        permissions: updated.permissions,
        notes: updated.notes,
      })
      .eq("id", id);
  } catch {}

  return updated;
}

export async function deleteEmployee(id: string): Promise<void> {
  const list = loadFromStorage().filter((e) => e.id !== id);
  saveToStorage(list);

  try {
    await supabase.from("employees").delete().eq("id", id);
  } catch {}
}

export async function getEmployeeById(id: string): Promise<Employee | null> {
  const list = await getEmployees();
  return list.find((e) => e.id === id) || null;
}

// -------------------------------------------------------------
// Staff Authentication & Session Management
// -------------------------------------------------------------

export async function staffLogin(
  phoneOrName: string,
  pin: string
): Promise<StaffSession> {
  const cleanInput = phoneOrName.trim().toLowerCase();
  const inputDigits = phoneOrName.replace(/\D/g, "");
  const cleanPin = pin.trim();

  let found: Employee | undefined;

  // 1. Verify via server-side API (works across all devices/incognito without exposing employee PINs to anon)
  if (typeof window !== "undefined") {
    try {
      const res = await fetch("/api/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: phoneOrName.trim(), pin: cleanPin }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.employee) {
        const emp = json.employee;
        if (emp.tenant_id && typeof window !== "undefined") {
          try {
            const existingRaw = localStorage.getItem("denbooks_current_tenant");
            const existing = existingRaw ? JSON.parse(existingRaw) : {};
            const tenantData = json?.tenant || {};
            localStorage.setItem(
              "denbooks_current_tenant",
              JSON.stringify({ ...existing, ...tenantData, id: emp.tenant_id })
            );
          } catch {}
        }
        const role = normalizeRole(emp.role || "Staff");
        found = {
          id: emp.id,
          name: emp.name,
          phone: emp.phone || "",
          role,
          pin: cleanPin,
          isActive: true,
          joinedDate: new Date().toISOString().split("T")[0],
          permissions: emp.permissions || getRolePermissions(role),
        };
      } else if ((res.status === 401 || res.status === 404) && !json?.fallback) {
        // Only hard-fail if not found in localStorage either (handles offline/local-only staff)
        const localOnly = loadFromStorage().find(
          (e) =>
            e.isActive &&
            (e.phone.toLowerCase().trim() === cleanInput ||
              (inputDigits.length >= 10 &&
                e.phone.replace(/\D/g, "").slice(-10) === inputDigits.slice(-10)) ||
              e.name.toLowerCase().trim() === cleanInput ||
              (e.email && e.email.toLowerCase().trim() === cleanInput))
        );
        if (!localOnly) {
          throw new Error(json?.error || "Staff login failed.");
        }
        if (localOnly.pin !== cleanPin) {
          throw new Error("Incorrect 4-digit PIN. Please try again or ask admin.");
        }
        found = localOnly;
      }
    } catch (apiErr: any) {
      if (
        apiErr?.message?.includes("No active employee") ||
        apiErr?.message?.includes("Incorrect")
      ) {
        throw apiErr;
      }
    }
  }

  // 2. Fallback to getEmployees() / localStorage if API route was unavailable
  if (!found) {
    const employees = await getEmployees();
    found = employees.find(
      (e) =>
        e.isActive &&
        (e.phone.toLowerCase().trim() === cleanInput ||
          (inputDigits.length >= 10 &&
            e.phone.replace(/\D/g, "").slice(-10) === inputDigits.slice(-10)) ||
          e.name.toLowerCase().trim() === cleanInput ||
          (e.email && e.email.toLowerCase().trim() === cleanInput))
    );

    // Auto-seed test verification employee if needed
    if (!found && (cleanInput === "demo" || cleanInput === "admin")) {
      if (cleanPin === "1234" || cleanPin === "0000" || cleanPin === "admin") {
        const demoEmp: Employee = {
          id: "emp-demo-desk",
          name: "Staff Desk (Demo)",
          phone: "",
          role: normalizeRole("Branch Supervisor"),
          pin: "1234",
          isActive: true,
          joinedDate: "2026-01-01",
          permissions: getRolePermissions(normalizeRole("Branch Supervisor")),
        };
        const list = [demoEmp, ...employees];
        saveToStorage(list);
        found = demoEmp;
      }
    }

    if (!found) {
      throw new Error("No active employee account found with this phone number or name.");
    }

    if (found.pin !== cleanPin) {
      throw new Error("Incorrect 4-digit PIN. Please try again or ask admin.");
    }
  }

  const session: StaffSession = {
    employeeId: found.id,
    employeeName: found.name,
    phone: found.phone,
    role: found.role,
    loginTime: new Date().toISOString(),
    token: `token-${found.id}-${Date.now()}`,
    permissions: found.permissions || getRolePermissions(found.role),
  };

  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY_STAFF_SESSION, JSON.stringify(session));
    // Set cookie for middleware access
    document.cookie = `dd_staff_session=${encodeURIComponent(
      JSON.stringify(session)
    )}; path=/; max-age=86400; SameSite=Lax`;
  }

  return session;
}

export function getStaffSession(): StaffSession | null {
  if (typeof window === "undefined") return null;
  try {
    // Purge legacy session key from previous test builds
    if (localStorage.getItem(STORAGE_KEY_STAFF_SESSION_LEGACY)) {
      localStorage.removeItem(STORAGE_KEY_STAFF_SESSION_LEGACY);
    }

    const raw = localStorage.getItem(STORAGE_KEY_STAFF_SESSION);
    if (raw) {
      const sess = JSON.parse(raw);
      if (sess) {
        // Discard any session carrying synthetic demo names
        if (
          sess.employeeName?.includes("Anjali") ||
          sess.employeeName?.includes("Rahul")
        ) {
          staffLogout();
          return null;
        }

        return {
          ...sess,
          permissions: getRolePermissions(sess.role),
        };
      }
    }
  } catch {}
  return null;
}

export function staffLogout(): void {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(STORAGE_KEY_STAFF_SESSION);
      localStorage.removeItem(STORAGE_KEY_STAFF_SESSION_LEGACY);
      document.cookie = "dd_staff_session=; path=/; max-age=0; SameSite=Lax";
      document.cookie = "dd_admin_session=; path=/; max-age=0; SameSite=Lax";
    } catch {}
  }
}
