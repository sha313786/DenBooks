import Link from "next/link";
import { Shield, CheckCircle, Database, Building } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

export const metadata = {
  title: "Privacy Policy | DenBooks",
  description: "Privacy policy detailing data isolation, local storage, citizen records security, and statutory compliance on DenBooks.",
};

export default function PrivacyPage() {
  return (
    <MarketingShell>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-8 space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 dark:border-indigo-700/60 bg-white dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5b3ff5] dark:text-indigo-300 shadow-2xs">
            <Shield size={13} />
            <span>Data Protection Policy</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Last Updated: December 2026 · Compliant with Digital Personal Data Protection Act (DPDPA), 2023 &amp; Consumer Protection Rules, 2020 (India)
          </p>
        </div>

        <div className="space-y-8 rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-6 sm:p-10 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed shadow-[0_12px_34px_rgba(37,43,104,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.35)]">
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                1
              </span>
              Overview &amp; Privacy Commitment
            </h2>
            <p>
              At <b>DenBooks</b> (operated by <b>SRB Studios</b>), we respect and protect the privacy of citizen service kiosk entrepreneurs, cyber center owners, and the citizens whose service records are managed through our point-of-sale platform.
            </p>
            <p>
              This Privacy Policy explains how information is collected, stored, processed, and safeguarded when using the DenBooks web applications and cloud services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                2
              </span>
              Data We Collect
            </h2>
            <p>
              Depending on your subscription and module usage, we process the following categories of data:
            </p>
            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-2xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/40 p-4 space-y-2">
                <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-1.5 text-xs sm:text-sm">
                  <Building size={14} className="text-[#5b3ff5] dark:text-indigo-300" /> Center Operator Profile
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300 text-xs">
                  <li>Center Name, Owner Name, Contact Phone &amp; Email</li>
                  <li>Kiosk Physical Address, State, and CSC/e-District Center ID</li>
                  <li>Staff employee names, role definitions, and hashed operator PINs</li>
                  <li>Razorpay order/payment reference IDs for subscription billing</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-blue-100 dark:border-indigo-900/60 bg-blue-50/50 dark:bg-indigo-950/40 p-4 space-y-2">
                <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-1.5 text-xs sm:text-sm">
                  <Database size={14} className="text-blue-600 dark:text-sky-300" /> Operational Business Records
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300 text-xs">
                  <li>Citizen customer names &amp; phone numbers for Khata (Udhar) and WhatsApp receipts</li>
                  <li>Daybook service transactions, portal government fee breakdowns, and shop margins</li>
                  <li>Portal advance wallet balances (e-District, CSC, BBPS)</li>
                  <li>Cash drawer tallies and shift handover logs</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                3
              </span>
              Strict Non-Monetization Pledge: We Never Sell Citizen Data
            </h2>
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-950/25 p-4 space-y-2">
              <h3 className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 text-xs sm:text-sm">
                <CheckCircle size={15} /> 100% Tenant Isolation &amp; Zero Advertising
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Your customer contacts, citizen phone numbers, Aadhaar/certificate application transaction notes, and financial balances belong exclusively to your center.
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                <b>We do not monetize, aggregate for credit profiling, or sell your customer directory to telemarketers, loan brokers, or ad platforms.</b>
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                4
              </span>
              Local-First Storage &amp; Security
            </h2>
            <p>
              To maintain high counter speed during morning citizen rushes and tolerate broadband outages, DenBooks uses local browser cache synced over encrypted HTTPS (TLS) with Supabase Cloud PostgreSQL guarded by strict Row-Level Security (RLS) policies and server-side session verification.
            </p>
            <p>
              Clerks operating the <b>/staff</b> counter POS have restricted permissions: they cannot access the owner&rsquo;s cloud database keys, total center profit summaries, or owner settings. Staff PINs are stored as salted cryptographic hashes.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                5
              </span>
              Third-Party Services &amp; Integrations
            </h2>
            <p>
              DenBooks interacts with limited third-party services exclusively to facilitate essential software functionality:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
              <li><b>Razorpay Payment Gateway:</b> Subscription payments via UPI, Cards, and NetBanking are processed securely by Razorpay. DenBooks never stores your full card number, CVV, or banking passwords — only verified payment reference IDs and signatures.</li>
              <li><b>WhatsApp Web / Deep Linking:</b> Used to generate formatted slips or balance alerts directly from your device; we do not intercept your personal WhatsApp chats.</li>
              <li><b>Cloud Database Hosting:</b> Infrastructure managed via Supabase with automated backups and strict tenant segregation.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                6
              </span>
              Data Retention &amp; Account Deletion
            </h2>
            <p>
              You maintain full authority to export your center&rsquo;s daybook invoices and customer lists in CSV/Excel formats at any time. If you decide to cancel your subscription or terminate your account, you may request permanent deletion of your cloud records by contacting our support desk.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                7
              </span>
              Grievance Officer &amp; Data Protection Contact
            </h2>
            <div className="rounded-2xl border border-slate-200 dark:border-indigo-900/60 bg-slate-50 dark:bg-indigo-950/40 p-5 space-y-2.5">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                If you have questions regarding this Privacy Policy, your data rights, or suspect any security discrepancy, you may directly reach our Grievance Redressal Officer:
              </p>
              <div className="grid sm:grid-cols-2 gap-3 text-xs pt-1">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Designated Officer:</span>
                  <span className="font-semibold text-slate-950 dark:text-white">Muhammed Anees E K V</span>
                  <span className="block text-[11px] text-[#5b3ff5] dark:text-indigo-300">Lead Operations &amp; Compliance</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Contact Phone:</span>
                  <a href="tel:+917012584152" className="font-semibold text-slate-950 dark:text-white hover:text-[#5b3ff5]">
                    +91 70125 84152
                  </a>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Support Email:</span>
                  <a href="mailto:support@denbooks.in" className="font-semibold text-[#5b3ff5] dark:text-indigo-300 hover:underline">
                    support@denbooks.in
                  </a>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Merchant Hotline:</span>
                  <a href="https://wa.me/917012584152" className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                    +91 70125 84152 (WhatsApp)
                  </a>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400 block">Geographic Office Address:</span>
                  <span className="font-semibold text-slate-950 dark:text-white">SRB Studios, Kerala, India</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-[#5b3ff5] dark:hover:text-white transition font-medium">
              Terms of Service
            </Link>
            <span>·</span>
            <Link href="/refund-policy" className="hover:text-[#5b3ff5] dark:hover:text-white transition font-medium">
              Refund &amp; Cancellation Policy
            </Link>
          </div>
          <p>© {new Date().getFullYear()} DenBooks · SRB Studios</p>
        </div>
      </section>
    </MarketingShell>
  );
}
