"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import AdminHeaderLayout from "@/components/AdminHeaderLayout";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  CreditCard,
  Receipt,
  Download,
  Printer,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Users,
  Sparkles,
} from "lucide-react";
import {
  AccountTransaction,
  getAccountTransactions,
  isOpeningOverrideTx,
  isNonExpenseCashOut,
  matchesActiveBranch,
} from "@/lib/services/accounts.service";
import { getActiveBranchIdSync } from "@/lib/services/branch.service";
import { getEmployees, Employee } from "@/lib/services/employee.service";

interface DayRow {
  date: string;
  bills: number;
  cashIn: number;
  upiIn: number;
  govtFees: number;
  shopRevenue: number;
  expenses: number;
  netProfit: number;
}

function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(y, (m || 1) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  if (!y || !m) return monthKey;
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

export default function MonthlyReportsPage() {
  const [transactions, setTransactions] = useState<AccountTransaction[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthKey);
  const [staffFilter, setStaffFilter] = useState<string>("all");
  const [activeBranchId, setActiveBranchId] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const syncBranch = () => setActiveBranchId(getActiveBranchIdSync());
    syncBranch();
    window.addEventListener("denbooks:branch-changed", syncBranch);
    return () => window.removeEventListener("denbooks:branch-changed", syncBranch);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [txList, empList] = await Promise.all([
        getAccountTransactions(),
        getEmployees().catch(() => [] as Employee[]),
      ]);
      setTransactions(txList || []);
      setEmployees(empList || []);
    } catch (err) {
      console.error("Monthly reports load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const report = useMemo(() => {
    const filtered = transactions.filter((tx) => {
      if (!tx.transaction_date?.startsWith(selectedMonth)) return false;
      if (isOpeningOverrideTx(tx)) return false;
      if (!matchesActiveBranch(tx.branch_id, activeBranchId)) return false;
      if (staffFilter !== "all" && tx.employee_id !== staffFilter) return false;
      return true;
    });

    const dayMap = new Map<string, DayRow>();
    let totalBills = 0;
    let totalCashIn = 0;
    let totalUpiIn = 0;
    let totalGovtFees = 0;
    let totalShopRevenue = 0;
    let totalExpenses = 0;
    let totalCreditDue = 0;

    for (const tx of filtered) {
      const date = tx.transaction_date;
      let row = dayMap.get(date);
      if (!row) {
        row = {
          date,
          bills: 0,
          cashIn: 0,
          upiIn: 0,
          govtFees: 0,
          shopRevenue: 0,
          expenses: 0,
          netProfit: 0,
        };
        dayMap.set(date, row);
      }

      if (tx.type === "income") {
        row.bills += 1;
        totalBills += 1;
        const gFee = Number(tx.govt_fee) || 0;
        const amt = Number(tx.amount) || 0;

        if (tx.payment_split) {
          const c = Number(tx.payment_split.cash) || 0;
          const u = Number(tx.payment_split.upi) || 0;
          const k = Number(tx.payment_split.credit) || 0;
          row.cashIn += c;
          row.upiIn += u;
          totalCashIn += c;
          totalUpiIn += u;
          totalCreditDue += k;

          if (c + u > 0) {
            row.govtFees += gFee;
            totalGovtFees += gFee;
            const shopCharge =
              tx.service_charge !== undefined && tx.service_charge !== null
                ? Number(tx.service_charge) || 0
                : amt - gFee;
            const rev = tx.is_settled
              ? shopCharge
              : Math.max(0, c + u - gFee);
            row.shopRevenue += rev;
            totalShopRevenue += rev;
          }
        } else if (tx.is_settled) {
          row.govtFees += gFee;
          totalGovtFees += gFee;
          const shopCharge =
            tx.service_charge !== undefined && tx.service_charge !== null
              ? Number(tx.service_charge) || 0
              : amt - gFee;
          row.shopRevenue += shopCharge;
          totalShopRevenue += shopCharge;

          if (tx.payment_method === "Cash") {
            row.cashIn += amt;
            totalCashIn += amt;
          } else if (
            tx.payment_method === "UPI" ||
            tx.payment_method === "Bank Transfer"
          ) {
            row.upiIn += amt;
            totalUpiIn += amt;
          }
        } else {
          totalCreditDue += amt;
        }
      } else if (tx.type === "expense" && !isNonExpenseCashOut(tx)) {
        const expAmt = Number(tx.amount) || 0;
        row.expenses += expAmt;
        totalExpenses += expAmt;
      }
    }

    const dailyRows = Array.from(dayMap.values())
      .map((r) => ({ ...r, netProfit: r.shopRevenue - r.expenses }))
      .sort((a, b) => b.date.localeCompare(a.date));

    return {
      dailyRows,
      totalBills,
      totalCashIn,
      totalUpiIn,
      totalGovtFees,
      totalShopRevenue,
      totalExpenses,
      totalCreditDue,
      netProfit: totalShopRevenue - totalExpenses,
      activeDays: dailyRows.length,
    };
  }, [transactions, selectedMonth, staffFilter, activeBranchId]);

  function handleExportCsv() {
    const headers = [
      "Date",
      "Bills",
      "Cash In",
      "UPI In",
      "Govt Fees",
      "Shop Revenue",
      "Expenses",
      "Net Profit",
    ];
    const rows = report.dailyRows.map((r) => [
      r.date,
      r.bills,
      r.cashIn.toFixed(2),
      r.upiIn.toFixed(2),
      r.govtFees.toFixed(2),
      r.shopRevenue.toFixed(2),
      r.expenses.toFixed(2),
      r.netProfit.toFixed(2),
    ]);
    rows.push([
      "TOTAL",
      report.totalBills,
      report.totalCashIn.toFixed(2),
      report.totalUpiIn.toFixed(2),
      report.totalGovtFees.toFixed(2),
      report.totalShopRevenue.toFixed(2),
      report.totalExpenses.toFixed(2),
      report.netProfit.toFixed(2),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `denbooks-monthly-report-${selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminHeaderLayout>
      <div className="space-y-5">
        {/* Header & Month Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-indigo-900/50 bg-white dark:bg-[#111736] p-4 shadow-[0_8px_24px_rgba(37,43,104,0.06)]">
          <div className="flex items-center gap-3">
            <div
              className="keep-gradient keep-white flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-md shadow-indigo-500/20"
              style={{
                background: "linear-gradient(135deg, #5b3ff5 0%, #3b82f6 100%)",
                color: "#ffffff",
              }}
            >
              <BarChart3 size={20} />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                Monthly Profit Report
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatMonthLabel(selectedMonth)} &bull; {report.activeDays} active{" "}
                {report.activeDays === 1 ? "day" : "days"} &bull; {report.totalBills} bills
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Month Switcher */}
            <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/60 p-0.5">
              <button
                type="button"
                onClick={() => setSelectedMonth((m) => shiftMonth(m, -1))}
                className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-indigo-900/60 transition cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft size={15} />
              </button>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  if (e.target.value) setSelectedMonth(e.target.value);
                }}
                className="bg-transparent px-2 text-xs font-bold text-slate-900 dark:text-white outline-none cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setSelectedMonth((m) => shiftMonth(m, 1))}
                className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-indigo-900/60 transition cursor-pointer"
                title="Next Month"
              >
                <ChevronRight size={15} />
              </button>
            </div>

            {/* Staff Filter */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-slate-50 dark:bg-indigo-950/60 px-2.5 py-1.5">
              <Users size={13} className="text-slate-400" />
              <select
                value={staffFilter}
                onChange={(e) => setStaffFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none cursor-pointer"
              >
                <option value="all">All Staff</option>
                <option value="emp-owner">Admin (Owner)</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-white dark:bg-indigo-950/60 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-indigo-900/60 transition cursor-pointer"
            >
              <Download size={13} />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-white dark:bg-indigo-950/60 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-indigo-900/60 transition cursor-pointer"
            >
              <Printer size={13} />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="rounded-xl border border-slate-200 dark:border-indigo-800/70 bg-white dark:bg-indigo-950/60 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-indigo-900/60 transition cursor-pointer"
              title="Refresh from Supabase"
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-[#5b3ff5]" : ""} />
            </button>
          </div>
        </div>

        {/* 5 KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Net Monthly Profit */}
          <div
            className="keep-gradient keep-white rounded-2xl p-4 shadow-lg shadow-indigo-500/20 flex flex-col justify-between"
            style={{
              background:
                report.netProfit >= 0
                  ? "linear-gradient(135deg, #0d9488 0%, #059669 100%)"
                  : "linear-gradient(135deg, #e11d48 0%, #be123c 100%)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="keep-white text-xs font-bold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.88)" }}>
                {report.netProfit >= 0 ? "Net Profit" : "Net Loss"}
              </span>
              {report.netProfit >= 0 ? (
                <TrendingUp size={16} className="keep-white" style={{ color: "#ffffff" }} />
              ) : (
                <TrendingDown size={16} className="keep-white" style={{ color: "#ffffff" }} />
              )}
            </div>
            <div className="keep-white mt-2 text-2xl font-black font-mono" style={{ color: "#ffffff" }}>
              {report.netProfit < 0 ? "-" : ""}₹{Math.abs(report.netProfit).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </div>
            <p className="keep-white text-[11px] mt-1" style={{ color: "rgba(255,255,255,0.82)" }}>
              Revenue − Expenses
            </p>
          </div>

          {/* Monthly Shop Revenue */}
          <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-800/50 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 flex flex-col justify-between shadow-[0_8px_24px_rgba(37,43,104,0.05)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Shop Revenue
              </span>
              <Sparkles size={15} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="mt-2 text-2xl font-black font-mono text-indigo-950 dark:text-white">
              ₹{report.totalShopRevenue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </div>
            <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 mt-1">
              Service charges + Xerox
            </p>
          </div>

          {/* Monthly Expenses */}
          <div className="rounded-2xl border border-rose-200/80 dark:border-rose-800/50 bg-rose-50/70 dark:bg-rose-950/25 p-4 flex flex-col justify-between shadow-[0_8px_24px_rgba(37,43,104,0.05)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                Expenses
              </span>
              <TrendingDown size={15} className="text-rose-600 dark:text-rose-400" />
            </div>
            <div className="mt-2 text-2xl font-black font-mono text-rose-900 dark:text-rose-200">
              ₹{report.totalExpenses.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </div>
            <p className="text-[11px] text-rose-700/80 dark:text-rose-300/80 mt-1">
              Excludes owner withdrawals
            </p>
          </div>

          {/* Cash In */}
          <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/50 bg-emerald-50/70 dark:bg-emerald-950/25 p-4 flex flex-col justify-between shadow-[0_8px_24px_rgba(37,43,104,0.05)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Cash In
              </span>
              <IndianRupee size={15} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-black font-mono text-emerald-900 dark:text-emerald-200">
              ₹{report.totalCashIn.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </div>
            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 mt-1">
              {report.totalBills} total bills
            </p>
          </div>

          {/* UPI / Bank In */}
          <div className="rounded-2xl border border-sky-200/80 dark:border-sky-800/50 bg-sky-50/70 dark:bg-sky-950/25 p-4 flex flex-col justify-between shadow-[0_8px_24px_rgba(37,43,104,0.05)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                UPI / Bank In
              </span>
              <CreditCard size={15} className="text-sky-600 dark:text-sky-400" />
            </div>
            <div className="mt-2 text-2xl font-black font-mono text-sky-900 dark:text-sky-200">
              ₹{report.totalUpiIn.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </div>
            <p className="text-[11px] text-sky-700/80 dark:text-sky-300/80 mt-1">
              Govt fees: ₹{report.totalGovtFees.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>

        {/* Day-by-Day Profit Breakdown Table */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-indigo-900/50 bg-white dark:bg-[#111736] overflow-hidden shadow-[0_8px_24px_rgba(37,43,104,0.06)]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 dark:border-indigo-900/40">
            <div className="flex items-center gap-2">
              <Receipt size={15} className="text-[#5b3ff5] dark:text-indigo-400" />
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                Day-by-Day Breakdown &mdash; {formatMonthLabel(selectedMonth)}
              </h2>
            </div>
            {report.totalCreditDue > 0 && (
              <span className="rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-700/50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                Credit Due: ₹{report.totalCreditDue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-indigo-900/40 bg-[#f6f8fe] dark:bg-[#0d1330] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Bills</th>
                  <th className="px-4 py-3 text-right">Cash In</th>
                  <th className="px-4 py-3 text-right">UPI In</th>
                  <th className="px-4 py-3 text-right">Govt / Wallet Fee</th>
                  <th className="px-4 py-3 text-right">Shop Revenue</th>
                  <th className="px-4 py-3 text-right">Expenses</th>
                  <th className="px-4 py-3 text-right">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-indigo-900/30 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-slate-500 dark:text-slate-400">
                      <RefreshCw size={20} className="animate-spin mx-auto mb-2 text-[#5b3ff5]" />
                      Loading monthly report...
                    </td>
                  </tr>
                ) : report.dailyRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-slate-500 dark:text-slate-400">
                      No transactions recorded for {formatMonthLabel(selectedMonth)}.
                    </td>
                  </tr>
                ) : (
                  report.dailyRows.map((row) => (
                    <tr
                      key={row.date}
                      className="hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 transition"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {new Date(`${row.date}T00:00:00`).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          weekday: "short",
                        })}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        {row.bills}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-emerald-700 dark:text-emerald-300">
                        {row.cashIn > 0 ? `₹${row.cashIn.toFixed(0)}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sky-700 dark:text-sky-300">
                        {row.upiIn > 0 ? `₹${row.upiIn.toFixed(0)}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-600 dark:text-slate-300">
                        {row.govtFees > 0 ? `₹${row.govtFees.toFixed(0)}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-indigo-700 dark:text-indigo-300">
                        {row.shopRevenue > 0 ? `₹${row.shopRevenue.toFixed(0)}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-rose-600 dark:text-rose-400">
                        {row.expenses > 0 ? `-₹${row.expenses.toFixed(0)}` : "—"}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono font-extrabold whitespace-nowrap ${
                          row.netProfit >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {row.netProfit < 0 ? "-" : "+"}₹{Math.abs(row.netProfit).toFixed(0)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {report.dailyRows.length > 0 && (
                <tfoot>
                  <tr className="border-t-2 border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/50 font-extrabold text-slate-900 dark:text-white">
                    <td className="px-4 py-3 uppercase tracking-wider text-[11px]">
                      Monthly Total
                    </td>
                    <td className="px-4 py-3 text-right font-mono">{report.totalBills}</td>
                    <td className="px-4 py-3 text-right font-mono text-emerald-700 dark:text-emerald-300">
                      ₹{report.totalCashIn.toFixed(0)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sky-700 dark:text-sky-300">
                      ₹{report.totalUpiIn.toFixed(0)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      ₹{report.totalGovtFees.toFixed(0)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-indigo-700 dark:text-indigo-300">
                      ₹{report.totalShopRevenue.toFixed(0)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-rose-600 dark:text-rose-400">
                      -₹{report.totalExpenses.toFixed(0)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono whitespace-nowrap ${
                        report.netProfit >= 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {report.netProfit < 0 ? "-" : "+"}₹{Math.abs(report.netProfit).toFixed(0)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>
    </AdminHeaderLayout>
  );
}
