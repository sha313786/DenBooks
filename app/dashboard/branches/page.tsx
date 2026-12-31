"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import AdminHeaderLayout from "@/components/AdminHeaderLayout";
import {
  GitBranch,
  Plus,
  Building2,
  MapPin,
  Phone,
  Pencil,
  Trash2,
  CheckCircle2,
  Lock,
  Sparkles,
  RefreshCw,
  X,
} from "lucide-react";
import {
  Branch,
  MAX_BRANCHES_MULTI_PLAN,
  getBranches,
  createBranch,
  updateBranch,
  deleteBranch,
  getActiveBranchIdSync,
  setActiveBranchId,
} from "@/lib/services/branch.service";
import { getCurrentTenantSubscription } from "@/lib/services/subscription.service";
import { resolveCurrentTenantId } from "@/lib/services/tenant";

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [activeBranchId, setActiveBranchIdState] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [isAllowed, setIsAllowed] = useState(true);
  const [planName, setPlanName] = useState("Multi-Branch");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Add / Edit modal
  const [showModal, setShowModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const sub = getCurrentTenantSubscription();
      const allowed = sub.plan === "multi" || sub.plan === "trial";
      setIsAllowed(allowed);
      setPlanName(sub.plan || "single");
      const [list, tid] = await Promise.all([
        getBranches(),
        resolveCurrentTenantId(),
      ]);
      setBranches(list);
      setActiveBranchIdState(getActiveBranchIdSync(tid || undefined));
    } catch (err: any) {
      setError(err?.message || "Failed to load branches.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const onChanged = () => loadData();
    window.addEventListener("denbooks:branch-changed", onChanged);
    return () => window.removeEventListener("denbooks:branch-changed", onChanged);
  }, [loadData]);

  function openAddModal() {
    setEditingBranch(null);
    setName("");
    setCode("");
    setAddress("");
    setPhone("");
    setError("");
    setShowModal(true);
  }

  function openEditModal(b: Branch) {
    setEditingBranch(b);
    setName(b.name);
    setCode(b.code || "");
    setAddress(b.address || "");
    setPhone(b.phone || "");
    setError("");
    setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a branch name.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (editingBranch) {
        await updateBranch(editingBranch.id, { name, code, address, phone });
        setMsg(`Updated "${name.trim()}"`);
      } else {
        await createBranch({ name, code, address, phone });
        setMsg(`Added branch "${name.trim()}"`);
      }
      setShowModal(false);
      await loadData();
      setTimeout(() => setMsg(""), 3000);
    } catch (err: any) {
      setError(err?.message || "Unable to save branch.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(b: Branch) {
    if (!confirm(`Delete branch "${b.name}"?`)) return;
    try {
      await deleteBranch(b.id);
      setMsg(`Deleted "${b.name}"`);
      await loadData();
      setTimeout(() => setMsg(""), 3000);
    } catch (err: any) {
      setError(err?.message || "Unable to delete branch.");
    }
  }

  async function handleSelectBranch(id: string) {
    await setActiveBranchId(id);
    setActiveBranchIdState(id);
    setMsg(
      id === "all"
        ? "Switched to All Branches view."
        : `Active branch switched to ${branches.find((b) => b.id === id)?.name || "Branch"}.`
    );
    setTimeout(() => setMsg(""), 2500);
  }

  return (
    <AdminHeaderLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-indigo-900/50 bg-white dark:bg-[#111736] p-4 shadow-[0_8px_24px_rgba(37,43,104,0.06)]">
          <div className="flex items-center gap-3">
            <div
              className="keep-gradient keep-white flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-md shadow-indigo-500/20"
              style={{
                background: "linear-gradient(135deg, #5b3ff5 0%, #3b82f6 100%)",
                color: "#ffffff",
              }}
            >
              <GitBranch size={20} />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                Branches &amp; Locations
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage up to {MAX_BRANCHES_MULTI_PLAN} branch locations under one owner login ({branches.length}/{MAX_BRANCHES_MULTI_PLAN} used)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-white dark:bg-indigo-950/60 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition cursor-pointer"
              title="Refresh branches"
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-[#5b3ff5]" : ""} />
            </button>

            {isAllowed ? (
              <button
                type="button"
                disabled={branches.length >= MAX_BRANCHES_MULTI_PLAN}
                onClick={openAddModal}
                className="keep-gradient keep-white inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold shadow-md shadow-indigo-500/25 hover:brightness-110 transition disabled:opacity-50 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #5b3ff5 0%, #3b82f6 100%)",
                  color: "#ffffff",
                }}
              >
                <Plus size={14} />
                <span>Add Branch</span>
              </button>
            ) : (
              <Link
                href="/dashboard/subscription"
                className="keep-gradient keep-white inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold shadow-md shadow-amber-500/25 hover:brightness-110 transition"
                style={{
                  background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                  color: "#ffffff",
                }}
              >
                <Sparkles size={14} />
                <span>Upgrade to Multi-Branch</span>
              </Link>
            )}
          </div>
        </div>

        {/* Upgrade Notice if not on Multi-Branch / Trial */}
        {!isAllowed && (
          <div className="rounded-2xl border border-amber-200 dark:border-amber-700/50 bg-amber-50/80 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Lock size={18} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                <strong className="font-bold">Multi-Branch Plan Required:</strong> You are currently on the{" "}
                <span className="uppercase font-bold">{planName}</span> plan. Upgrade to{" "}
                <strong>Multi-Branch (₹699/mo or ₹4,999/yr)</strong> to add up to {MAX_BRANCHES_MULTI_PLAN} branch locations under this account.
              </div>
            </div>
            <Link
              href="/dashboard/subscription"
              className="rounded-xl bg-amber-600 hover:bg-amber-700 px-3.5 py-1.5 text-xs font-bold text-white transition"
            >
              View Plans &rarr;
            </Link>
          </div>
        )}

        {msg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-700/50 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={15} />
            <span>{msg}</span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 dark:border-rose-700/50 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Branch Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {branches.map((b) => {
            const isSelected = activeBranchId === b.id || (activeBranchId === "all" && b.is_default);
            return (
              <div
                key={b.id}
                className={`rounded-2xl border p-5 bg-white dark:bg-[#111736] shadow-[0_8px_24px_rgba(37,43,104,0.06)] flex flex-col justify-between gap-4 transition ${
                  isSelected
                    ? "border-[#5b3ff5] ring-2 ring-indigo-500/15"
                    : "border-slate-200/80 dark:border-indigo-900/50"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-[#5b3ff5] dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/30">
                        <Building2 size={17} />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                          {b.name}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {b.code && (
                            <span className="font-mono text-[10px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 px-1.5 py-0.5 rounded">
                              {b.code}
                            </span>
                          )}
                          {b.is_default && (
                            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                              Primary
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(b)}
                        className="rounded-lg p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition cursor-pointer"
                        title="Edit branch"
                      >
                        <Pencil size={14} />
                      </button>
                      {!b.is_default && (
                        <button
                          type="button"
                          onClick={() => handleDelete(b)}
                          className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition cursor-pointer"
                          title="Delete branch"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  {b.address && (
                    <p className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <MapPin size={13} className="text-slate-400 shrink-0" />
                      <span>{b.address}</span>
                    </p>
                  )}
                  {b.phone && (
                    <p className="flex items-center gap-1.5 text-xs font-mono text-slate-600 dark:text-slate-300">
                      <Phone size={13} className="text-slate-400 shrink-0" />
                      <span>{b.phone}</span>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-indigo-900/40 flex items-center justify-between">
                  {activeBranchId === b.id ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 size={14} />
                      <span>Active Branch</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSelectBranch(b.id)}
                      className="text-xs font-bold text-[#5b3ff5] dark:text-indigo-300 hover:underline cursor-pointer"
                    >
                      Set Active Branch &rarr;
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add / Edit Branch Modal */}
        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShowModal(false);
            }}
          >
            <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-indigo-800/70 bg-white dark:bg-[#111736] p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {editingBranch ? "Edit Branch" : "Add New Branch"}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-3.5">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                    Branch Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kozhikode Town Branch"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/50 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                      Branch Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. BR02"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/50 px-3.5 py-2.5 text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="text"
                      placeholder="10-digit number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/50 px-3.5 py-2.5 text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                    Address / Location
                  </label>
                  <input
                    type="text"
                    placeholder="Street, Town, District"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/50 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="keep-gradient keep-white flex-1 rounded-xl py-2.5 text-xs font-extrabold shadow-md shadow-indigo-500/25 hover:brightness-110 transition disabled:opacity-60 cursor-pointer"
                    style={{
                      background: "linear-gradient(135deg, #5b3ff5 0%, #3b82f6 100%)",
                      color: "#ffffff",
                    }}
                  >
                    {saving ? "Saving..." : editingBranch ? "Save Changes" : "Create Branch"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-xl border border-slate-200 dark:border-indigo-800/70 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminHeaderLayout>
  );
}
