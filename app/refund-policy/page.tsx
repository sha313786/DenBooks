import Link from "next/link";
import { RefreshCw, AlertCircle, ShieldCheck } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

export const metadata = {
  title: "Refund & Cancellation Policy | DenBooks",
  description: "Official cancellation, duplicate payment, and refund policy for DenBooks subscription services.",
};

export default function RefundPolicyPage() {
  return (
    <MarketingShell>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-8 space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 dark:border-indigo-700/60 bg-white dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5b3ff5] dark:text-indigo-300 shadow-2xs">
            <RefreshCw size={13} />
            <span>Customer Protection &amp; Fair Billing</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Compliant with Consumer Protection (E-Commerce) Rules, 2020 · Last Updated: December 2026
          </p>
        </div>

        <div className="space-y-8 rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-6 sm:p-10 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed shadow-[0_12px_34px_rgba(37,43,104,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.35)]">
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                1
              </span>
              14-Day Free Trial Period
            </h2>
            <p>
              To ensure every CSC, Akshaya, E-Mitra, and cyber-center operator can test thermal printer compatibility (58mm/80mm), daybook fee isolation, and wallet tracking before paying any subscription fee, <b>DenBooks provides a 14-Day Free Trial</b> on newly registered centers.
            </p>
            <p>
              You only pay if you find DenBooks valuable for your daily shop operations.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                2
              </span>
              Duplicate Payments &amp; Accidental Double Charges
            </h2>
            <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/25 p-4 space-y-2">
              <h3 className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5 text-xs sm:text-sm">
                <AlertCircle size={15} /> 100% Refund on Verified Duplicate Transactions
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                If your bank or UPI app debited your account twice for the same billing cycle via Razorpay, <b>the duplicate amount will be refunded in full (100%) to your original payment method within 5 to 7 business days</b> after verification.
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Simply share both <b>Razorpay Payment IDs</b> (e.g., <code className="font-mono">pay_...</code>) with our WhatsApp helpline (+91 70125 84152) or email support@denbooks.in.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                3
              </span>
              Accidental Payments &amp; Plan Changes
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>
                <b>Prorated Upgrade Credit:</b> If you paid for a lower tier by mistake, the full amount is credited toward upgrading your billing cycle or tier with zero penalty.
              </li>
              <li>
                <b>Excess Payment Refund:</b> Any verified overpayment relative to your intended plan can be reversed upon request.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                4
              </span>
              Subscription Cancellation Policy
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>
                <b>No Auto-Debit Surprises:</b> Each payment via Razorpay activates a fixed 30-day or 365-day license with no hidden recurring auto-debit unless you explicitly authorize a mandate.
              </li>
              <li>
                <b>Access Until Period End:</b> If you choose not to renew, your center retains full access until the final paid expiration date.
              </li>
              <li>
                <b>Permanent Data Export:</b> Before expiration, you can freely export all your sales invoices, customer balances, and daybook histories in CSV/Excel formats.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                5
              </span>
              Platform Unavailability SLA
            </h2>
            <p>
              In the rare event of prolonged cloud synchronization failure attributable exclusively to our infrastructure exceeding 72 consecutive hours, affected subscribers will receive an automatic <b>prorated subscription extension (free days credited)</b> or a prorated refund for the unused duration upon written request.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                6
              </span>
              Refund Request Process &amp; Grievance Contact
            </h2>
            <div className="rounded-2xl border border-slate-200 dark:border-indigo-900/60 bg-slate-50 dark:bg-indigo-950/40 p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold text-slate-950 dark:text-white flex items-center gap-1.5 text-sm">
                  <ShieldCheck size={16} className="text-[#5b3ff5] dark:text-indigo-300" /> Grievance Redressal &amp; Refund Desk
                </span>
                <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full">
                  Turnaround: 48-Hour Acknowledgment
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Designated Officer:</span>
                  <span className="font-semibold text-slate-950 dark:text-white">Muhammed Anees E K V</span>
                  <span className="block text-[11px] text-[#5b3ff5] dark:text-indigo-300">Lead Operations &amp; Compliance</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Contact Phone &amp; WhatsApp:</span>
                  <a href="tel:+917012584152" className="font-semibold text-slate-950 dark:text-white hover:text-[#5b3ff5]">
                    +91 70125 84152
                  </a>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Official Support &amp; Refund Email:</span>
                  <a href="mailto:support@denbooks.in" className="font-semibold text-[#5b3ff5] dark:text-indigo-300 hover:underline">
                    support@denbooks.in
                  </a>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Refund Settlement Timeline:</span>
                  <span className="font-semibold text-slate-950 dark:text-white">5–7 Business Days via Razorpay to original source</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400 block">Geographic Office Address:</span>
                  <span className="font-semibold text-slate-950 dark:text-white">SRB Studios, Kerala, India</span>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-slate-200 dark:border-indigo-900/60">
                  <span className="text-slate-500 dark:text-slate-400 block">Required for Claim:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Center Name, Registered Phone &amp; Razorpay Payment ID (<code className="font-mono">pay_...</code>)
                  </span>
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
            <Link href="/privacy" className="hover:text-[#5b3ff5] dark:hover:text-white transition font-medium">
              Privacy Policy
            </Link>
          </div>
          <p>© {new Date().getFullYear()} DenBooks · SRB Studios</p>
        </div>
      </section>
    </MarketingShell>
  );
}
