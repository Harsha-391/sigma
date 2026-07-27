import { COMPANY_DETAILS } from "@/lib/constants";
import Reveal from "@/components/Reveal";

export const metadata = {
  title: "Privacy Policy · SIGMA",
  description:
    "Privacy Policy for Sigma Digi Commerce Pvt Ltd, specifying our data protection policies and corporate address.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[900px] px-6 py-16 lg:px-10 lg:py-24">
      <Reveal>
        <p className="eyebrow">Legal & Compliance</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">Privacy Policy</h1>
        <p className="mt-2 text-[0.85rem] text-muted">
          Last updated: July 2026
        </p>
      </Reveal>

      <div className="mt-10 space-y-8 text-[0.93rem] leading-relaxed text-ink-soft/90">
        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl text-ink">1. Data Controller Information</h2>
          <p className="mt-3">
            This website is operated by <strong>{COMPANY_DETAILS.name}</strong>. We respect your privacy and are committed to protecting your personal data.
          </p>
          <div className="mt-4 border-l-2 border-ink bg-paper-2/50 p-4 text-[0.88rem]">
            <p className="font-medium text-ink">Registered Office & Address Proof:</p>
            <p>{COMPANY_DETAILS.name}</p>
            <p>{COMPANY_DETAILS.address.formatted}</p>
            <p className="mt-1">Email: {COMPANY_DETAILS.email}</p>
          </div>
        </section>

        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl text-ink">2. Information We Collect</h2>
          <p className="mt-3">
            We collect information you provide directly to us when registering an account, placing an order, contacting support, or subscribing to our newsletter. This includes your name, delivery address, phone number, email address, and transaction history.
          </p>
        </section>

        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl text-ink">3. How We Use Your Information</h2>
          <p className="mt-3">
            Your information is used strictly to process orders, deliver products, communicate updates, process refunds, and prevent fraudulent transactions. We do not sell or rent your personal data to third parties.
          </p>
        </section>

        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl text-ink">4. Contact & Inquiries</h2>
          <p className="mt-3">
            If you have questions or concerns regarding this Privacy Policy or wish to exercise your data rights, please contact our privacy compliance officer at:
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
