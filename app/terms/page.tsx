import Link from "next/link";
import { CheckCircle, Scale, Building } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

export const metadata = {
  title: "Terms of Service | DenBooks",
  description: "Terms and conditions governing the use of DenBooks platform, subscription billing, and multi-tenant services.",
};

export default function TermsPage() {
  return (
    <MarketingShell>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-8 space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 dark:border-indigo-700/60 bg-white dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5b3ff5] dark:text-indigo-300 shadow-2xs">
            <Scale size={13} />
            <span>Statutory Agreement</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Last Updated: December 2026 · Compliant with Information Technology Act, 2000 &amp; Consumer Protection (E-Commerce) Rules, 2020 (India)
          </p>
        </div>

        <div className="space-y-8 rounded-3xl border border-white/90 dark:border-indigo-900/60 bg-white dark:bg-[#111736] p-6 sm:p-10 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed shadow-[0_12px_34px_rgba(37,43,104,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.35)]">
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                1
              </span>
              Acceptance of Terms
            </h2>
            <p>
              These Terms of Service (&ldquo;Terms&rdquo;) govern the access and use of the <b>DenBooks</b> cloud platform, desktop web applications, counter point-of-sale (POS) modules, and associated digital services operated by <b>SRB Studios</b> (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;).
            </p>
            <p>
              By accessing, creating an account on, or subscribing to DenBooks, you (&ldquo;User&rdquo;, &ldquo;Tenant&rdquo;, or &ldquo;Center Operator&rdquo;) agree to be legally bound by these Terms and our Privacy Policy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                2
              </span>
              Service Scope &amp; Intended Use
            </h2>
            <p>
              DenBooks is specialized accounting, token management, and point-of-sale software engineered specifically for <b>Citizen Service Centers</b> (including Common Service Centers [CSC], e-District kiosks, Akshaya Centers, E-Mitra, Jan Seva Kendras, and Cyber Cafes across India).
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>
                <b>Pass-Through Fee Isolation:</b> The platform distinguishes government and utility pass-through statutory fees (which are non-revenue advances) from net shop processing margins.
              </li>
              <li>
                <b>Local-First Resilience:</b> Front-desk operators can queue tokens and issue thermal slips even during intermittent shop broadband outages; entries synchronize once internet connection is re-established.
              </li>
              <li>
                <b>Independent Software Provider:</b> DenBooks is an independent administrative software platform and is <i>not</i> affiliated with, endorsed by, or an official agency of CSC e-Governance Services India Limited, state government portals, or any municipal authority.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                3
              </span>
              Subscriptions, Billing &amp; Razorpay Checkout
            </h2>
            <p>
              DenBooks offers subscription tiers (Single Counter, Pro Center, and Multi-Branch) on both monthly and annual billing cycles, starting with a <b>14-Day Free Trial</b>.
            </p>
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-950/35 p-4 space-y-2">
              <h3 className="font-bold text-[#5b3ff5] dark:text-indigo-300 flex items-center gap-1.5 text-xs sm:text-sm">
                <CheckCircle size={15} /> Instant Online Payments via Razorpay
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Subscription payments are processed securely through <b>Razorpay</b> supporting UPI, Debit/Credit Cards, and NetBanking. Displayed plan prices include applicable gateway charges and GST on gateway fees — there are no hidden charges at checkout.
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Subscriptions are verified cryptographically via HMAC-SHA256 signature verification and activated automatically upon successful payment.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                4
              </span>
              Tenant Isolation &amp; Data Ownership
            </h2>
            <p>
              All daybook transactions, citizen customer names, phone numbers, Udhar / Khata balances, and staff PINs recorded on your center&rsquo;s account are protected via row-level security and strict multi-tenant isolation.
            </p>
            <p>
              <b>You retain 100% ownership of your shop data.</b> We do not sell, rent, or monetize your center&rsquo;s customer records or citizen transaction history to third-party advertising brokers or data aggregators.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                5
              </span>
              User Obligations &amp; Prohibited Actions
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
              <li>Maintain confidentiality of master owner credentials and staff operator PINs.</li>
              <li>Provide accurate center identity details during signup and billing.</li>
              <li>Refrain from attempting unauthorized access, tampering with database endpoints, or reverse-engineering platform source code.</li>
              <li>Ensure all citizen customer data entered complies with applicable Indian data protection laws and local guidelines.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                6
              </span>
              &ldquo;As-Is&rdquo; Operational Disclaimer &amp; Liability Shield
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>
                <b>No Physical Cash-Drawer or Wallet Guarantee:</b> The center owner remains exclusively responsible for auditing staff entries, verifying portal advance deductions, and counting physical cash.
              </li>
              <li>
                <b>Liability Cap:</b> To the fullest extent permitted by Indian law, our total cumulative financial liability to any customer is strictly capped at the <b>amount paid by the customer over the preceding 1 to 3 months (or ₹1,000, whichever is lower)</b>.
              </li>
              <li>
                <b>Government Portal &amp; Third-Party Outages:</b> SRB Studios is not liable for indirect damages caused by downtime on CSC Digital Seva, e-District, BBPS, UTIITSL/NSDL, or third-party telecom broadband providers.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                7
              </span>
              WhatsApp Khata Messaging
            </h2>
            <p>
              Message dispatches are initiated solely at the center operator&rsquo;s discretion via their device&rsquo;s WhatsApp client. The center owner is responsible for ensuring customer consent to receive transactional receipts and balance reminders.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-[#5b3ff5] dark:text-indigo-300 text-xs font-bold">
                8
              </span>
              Grievance Redressal Mechanism
            </h2>
            <div className="rounded-2xl border border-slate-200 dark:border-indigo-900/60 bg-slate-50 dark:bg-indigo-950/40 p-5 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold text-slate-950 dark:text-white flex items-center gap-1.5 text-sm">
                  <Building size={15} className="text-[#5b3ff5] dark:text-indigo-300" /> SRB Studios Grievance Office
                </span>
                <span className="text-[11px] font-semibold text-[#5b3ff5] dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-950 px-2.5 py-0.5 rounded-full">
                  SLA: 48-Hour Acknowledgment
                </span>
              </div>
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
                  <span className="text-slate-500 dark:text-slate-400 block">Official Support &amp; Grievance Email:</span>
                  <a href="mailto:support@denbooks.in" className="font-semibold text-[#5b3ff5] dark:text-indigo-300 hover:underline">
                    support@denbooks.in
                  </a>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Direct Merchant Helpline:</span>
                  <a href="https://wa.me/917012584152" className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">
                    +91 70125 84152 (WhatsApp)
                  </a>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400 block">Geographic Office Address:</span>
                  <span className="font-semibold text-slate-950 dark:text-white">SRB Studios, Kerala, India</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-indigo-900/60">
                Complaints will be acknowledged within <b>48 hours</b> and redressed within <b>1 month</b> of receipt as per statutory requirements.
              </p>
            </div>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[#5b3ff5] dark:hover:text-white transition font-medium">
              Privacy Policy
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
