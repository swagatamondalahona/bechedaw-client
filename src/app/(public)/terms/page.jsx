export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
          Legal &amp; Safety
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
          Terms of Service &amp; Community Guidelines
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Last updated: December 2026
        </p>
      </div>

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="text-base font-bold text-slate-900">
            1. Verified Accounts &amp; Roles
          </h2>
          <p className="mt-2">
            Bechedaw.com operates with three distinct roles: Buyer (User),
            Seller, and Admin. Sellers must complete identity and business
            verification and be approved by an administrator before creating
            public listings.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-slate-900">
            2. Listing Moderation Standards
          </h2>
          <p className="mt-2">
            All submitted listings remain in pending status until approved by an
            administrator. Listings must accurately state the item condition
            (new, like-new, used, or refurbished), real photos, and truthful
            pricing.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-slate-900">
            3. Payments, Delivery &amp; Refunds
          </h2>
          <p className="mt-2">
            All online payments are processed securely through Stripe and
            verified on the backend against authoritative database prices. Buyers
            can confirm delivery once the product arrives and request refunds
            through the Admin support desk if an issue occurs.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-slate-900">
            4. Authentic Community Reviews
          </h2>
          <p className="mt-2">
            Only buyers with completed, delivered orders may submit a single
            rating and review per order. Abusive or fraudulent reviews may be
            removed by moderators.
          </p>
        </section>
      </div>
    </div>
  );
}
