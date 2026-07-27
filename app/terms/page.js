import { COMPANY_DETAILS } from "@/lib/constants";
import Reveal from "@/components/Reveal";

export const metadata = {
  title: "Terms & Conditions · SIGMA",
  description:
    "Terms and Conditions of use for Sigma Digi Commerce Pvt Ltd including corporate address and legal terms.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-[900px] px-6 py-16 lg:px-10 lg:py-24">
      <Reveal>
        <p className="eyebrow">Legal & Terms</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">Terms & Conditions</h1>
        <p className="mt-2 text-[0.85rem] text-muted">
          Last updated: July 2026
        </p>
      </Reveal>

      <div className="mt-10 space-y-8 text-[0.93rem] leading-relaxed text-ink-soft/90">
        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl text-ink">1. Legal Entity & Ownership</h2>
          <p className="mt-3">
            This website is owned and operated by <strong>{COMPANY_DETAILS.name}</strong>, a company registered in India.
          </p>
          <div className="mt-4 border-l-2 border-ink bg-paper-2/50 p-4 text-[0.88rem]">
            <p className="font-medium text-ink">Registered Office & Address Proof:</p>
            <p>{COMPANY_DETAILS.name}</p>
            <p>{COMPANY_DETAILS.address.formatted}</p>
            <p className="mt-1">Contact Email: {COMPANY_DETAILS.email}</p>
          </div>
        </section>

        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl text-ink">2. Terms of Sale</h2>
          <p className="mt-3">
            By placing an order on our site, you offer to purchase a product subject to these terms. All orders are subject to availability and confirmation of the order price.
          </p>
        </section>

        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl text-ink">3. Shipping & Delivery</h2>
          <p className="mt-3">
            We deliver across India. Dispatch times may vary according to availability and delivery promises are subject to courier delays or force majeure events.
          </p>
        </section>

        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl text-ink">4. Governing Law</h2>
          <p className="mt-3">
            These terms and conditions are governed by and construed in accordance with the laws of India. Any disputes arising in connection with these terms shall be subject to the exclusive jurisdiction of the courts of New Delhi, India.
          </p>
        </section>

        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl text-ink">5. Official Correspondence Address</h2>
          <p className="mt-3">
            For legal notices, billing queries, or official corporate communications:
          </p>
          <p className="mt-2 font-medium text-ink">
            {COMPANY_DETAILS.name}<br />
            {COMPANY_DETAILS.address.formatted}<br />
            Email: {COMPANY_DETAILS.email}
          </p>
        </section>
      </div>
    </div>
  );
}
