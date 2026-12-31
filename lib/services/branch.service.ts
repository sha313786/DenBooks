import { supabase } from "@/lib/supabase";
import { resolveCurrentTenantId } from "./tenant";

export interface Branch {
  id: string;
  tenant_id: string;
  name: string;
  code?: string;
  address?: string;
  phone?: string;
  is_default: boolean;
  created_at: string;
  updated_at?: string;
}

export const MAX_BRANCHES_MULTI_PLAN = 5;

function storageKey(tenantId: string) {
  return `denbooks_branches_${tenantId}`;
}

function activeBranchKey(tenantId: string) {
  return `denbooks_active_branch_${tenantId}`;
}

function notifyBranchChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("denbooks:branch-changed"));
  }
}

function makeDefaultBranch(tenantId: string): Branch {
  const now = new Date().toISOString();
  return {
    id: `br-main-${tenantId.slice(0, 8)}`,
    tenant_id: tenantId,
    name: "Main Branch",
    code: "MAIN",
    address: "",
    phone: "",
    is_default: true,
    created_at: now,
    updated_at: now,
  };
}

function readLocalBranches(tenantId: string): Branch[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(storageKey(tenantId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalBranches(tenantId: string, list: Branch[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(storageKey(tenantId), JSON.stringify(list));
  } catch {}
}

export async function getBranches(): Promise<Branch[]> {
  const tenantId = await resolveCurrentTenantId();
  if (!tenantId) return [];

  try {
    const { data, error } = await supabase
      .from("branches")
      .select("*")
      .eq("tenant_id", tenantId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: true });

    if (!error && Array.isArray(data)) {
      if (data.length > 0) {
        // Ensure a default Main Branch always exists even if an older branch was created first
        const hasDefault = data.some((b: any) => b.is_default);
        if (!hasDefault) {
          const mainBranch = makeDefaultBranch(tenantId);
          await supabase.from("branches").upsert(mainBranch, { onConflict: "id" });
          const combined = [mainBranch, ...(data as Branch[])];
          writeLocalBranches(tenantId, combined);
          return combined;
        }
        writeLocalBranches(tenantId, data as Branch[]);
        return data as Branch[];
      }

      // First visit after migration: persist Main Branch in Supabase so creating a 2nd branch never hides it
      const mainBranch = makeDefaultBranch(tenantId);
      const { data: inserted } = await supabase
        .from("branches")
        .upsert(mainBranch, { onConflict: "id" })
        .select("*")
        .maybeSingle();
      const seeded = [(inserted || mainBranch) as Branch];
      writeLocalBranches(tenantId, seeded);
      return seeded;
    }
  } catch {
    // Fallback cleanly to localStorage if table migration hasn't been executed yet
  }

  const local = readLocalBranches(tenantId);
  if (local.length > 0) return local;

  const fallback = [makeDefaultBranch(tenantId)];
  writeLocalBranches(tenantId, fallback);
  return fallback;
}

export function getActiveBranchIdSync(tenantId?: string): string {
  if (typeof window === "undefined") return "all";
  try {
    if (tenantId) {
      return localStorage.getItem(activeBranchKey(tenantId)) || "all";
    }
    const storedTenant = localStorage.getItem("denbooks_current_tenant");
    const parsed = storedTenant ? JSON.parse(storedTenant) : null;
    if (parsed?.id) {
      return localStorage.getItem(activeBranchKey(parsed.id)) || "all";
    }
  } catch {}
  return "all";
}

export async function setActiveBranchId(branchId: string): Promise<void> {
  const tenantId = await resolveCurrentTenantId();
  if (!tenantId || typeof window === "undefined") return;
  try {
    localStorage.setItem(activeBranchKey(tenantId), branchId);
    notifyBranchChanged();
  } catch {}
}

export async function createBranch(input: {
  name: string;
  code?: string;
  address?: string;
  phone?: string;
}): Promise<Branch> {
  const tenantId = await resolveCurrentTenantId();
  if (!tenantId) throw new Error("Not authenticated.");

  const existing = await getBranches();
  if (existing.length >= MAX_BRANCHES_MULTI_PLAN) {
    throw new Error(`Maximum ${MAX_BRANCHES_MULTI_PLAN} branches allowed on the Multi-Branch plan.`);
  }

  // Ensure existing default Main Branch is persisted in Supabase before adding another branch
  const defaultBranch = existing.find((b) => b.is_default);
  if (defaultBranch) {
    try {
      await supabase.from("branches").upsert(defaultBranch, { onConflict: "id" });
    } catch {}
  }

  const now = new Date().toISOString();
  const branch: Branch = {
    id: `br-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    tenant_id: tenantId,
    name: input.name.trim(),
    code: (input.code || "").trim().toUpperCase().slice(0, 10),
    address: (input.address || "").trim(),
    phone: (input.phone || "").trim(),
    is_default: false,
    created_at: now,
    updated_at: now,
  };

  try {
    const { data, error } = await supabase
      .from("branches")
      .insert(branch)
      .select("*")
      .maybeSingle();
    if (!error && data) {
      const next = [...existing, data as Branch];
      writeLocalBranches(tenantId, next);
      notifyBranchChanged();
      return data as Branch;
    }
  } catch {}

  const next = [...existing, branch];
  writeLocalBranches(tenantId, next);
  notifyBranchChanged();
  return branch;
}

export async function updateBranch(
  branchId: string,
  updates: Partial<Pick<Branch, "name" | "code" | "address" | "phone">>
): Promise<Branch | null> {
  const tenantId = await resolveCurrentTenantId();
  if (!tenantId) throw new Error("Not authenticated.");

  const existing = await getBranches();
  const target = existing.find((b) => b.id === branchId);
  if (!target) return null;

  const updated: Branch = {
    ...target,
    ...(updates.name !== undefined ? { name: updates.name.trim() } : {}),
    ...(updates.code !== undefined ? { code: updates.code.trim().toUpperCase().slice(0, 10) } : {}),
    ...(updates.address !== undefined ? { address: updates.address.trim() } : {}),
    ...(updates.phone !== undefined ? { phone: updates.phone.trim() } : {}),
    updated_at: new Date().toISOString(),
  };

  try {
    await supabase
      .from("branches")
      .update({
        name: updated.name,
        code: updated.code,
        address: updated.address,
        phone: updated.phone,
        updated_at: updated.updated_at,
      })
      .eq("id", branchId)
      .eq("tenant_id", tenantId);
  } catch {}

  const next = existing.map((b) => (b.id === branchId ? updated : b));
  writeLocalBranches(tenantId, next);
  notifyBranchChanged();
  return updated;
}

export async function deleteBranch(branchId: string): Promise<void> {
  const tenantId = await resolveCurrentTenantId();
  if (!tenantId) throw new Error("Not authenticated.");

  const existing = await getBranches();
  const target = existing.find((b) => b.id === branchId);
  if (!target) return;
  if (target.is_default || existing.length <= 1) {
    throw new Error("Main Branch cannot be deleted.");
  }

  try {
    await supabase
      .from("branches")
      .delete()
      .eq("id", branchId)
      .eq("tenant_id", tenantId);
  } catch {}

  const next = existing.filter((b) => b.id !== branchId);
  writeLocalBranches(tenantId, next);
  if (getActiveBranchIdSync(tenantId) === branchId) {
    await setActiveBranchId("all");
  } else {
    notifyBranchChanged();
  }
}
