import { COMPANY_DETAILS } from "@/lib/constants";
import Reveal from "@/components/Reveal";

export const metadata = {
  title: "Contact Us · SIGMA",
  description:
    "Get in touch with Sigma Digi Commerce Pvt Ltd. Registered office address, customer support, and contact details.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-16 lg:px-10 lg:py-24">
      <Reveal>
        <p className="eyebrow">Customer Care & Corporate Office</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl lg:text-6xl">
          Contact & Address Details
        </h1>
        <p className="mt-4 max-w-xl text-[0.95rem] text-ink-soft/80">
          Have a question about an order, product, or partnership? We&apos;re here to help.
          Reach out to our customer care team or visit our registered corporate office.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Address & Corporate Info Card */}
        <Reveal delay={100}>
          <div className="border border-line bg-paper-2/40 p-8 sm:p-10">
            <h2 className="font-display text-2xl sm:text-3xl">
              Registered Office & Address Proof
            </h2>
            <p className="mt-1 text-[0.72rem] uppercase tracking-[0.2em] text-muted">
              Official Corporate Entity
            </p>

            <div className="mt-8 space-y-6 text-[0.92rem] leading-relaxed">
              <div>
                <p className="font-semibold text-ink">Company Name</p>
                <p className="text-ink-soft/80">{COMPANY_DETAILS.name}</p>
              </div>

              <div>
                <p className="font-semibold text-ink">Registered Office Address</p>
                <p className="text-ink-soft/80">{COMPANY_DETAILS.address.line1}</p>
                <p className="text-ink-soft/80">{COMPANY_DETAILS.address.line2}</p>
                <p className="text-ink-soft/80">{COMPANY_DETAILS.address.area}</p>
                <p className="text-ink-soft/80">
                  {COMPANY_DETAILS.address.city} - {COMPANY_DETAILS.address.pincode}
                </p>
                <p className="text-ink-soft/80 font-medium mt-1">India</p>
              </div>

              <div>
                <p className="font-semibold text-ink">Customer Support Email</p>
                <a
                  href={`mailto:${COMPANY_DETAILS.email}`}
                  className="text-ink-soft/80 underline underline-offset-4 hover:text-ink transition-colors"
                >
                  {COMPANY_DETAILS.email}
                </a>
              </div>

              <div>
                <p className="font-semibold text-ink">Phone Support</p>
                <p className="text-ink-soft/80">{COMPANY_DETAILS.phone}</p>
              </div>

              <div>
                <p className="font-semibold text-ink">Working Hours</p>
                <p className="text-ink-soft/80">Monday – Saturday, 10:00 AM – 6:00 PM IST</p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Contact Form */}
        <Reveal delay={200}>
          <div className="border border-line bg-paper p-8 sm:p-10">
            <h2 className="font-display text-2xl sm:text-3xl">Send Us a Message</h2>
            <p className="mt-1 text-[0.85rem] text-muted">
              Fill out the form below and our team will get back to you within 24 hours.
            </p>

            <form className="mt-8 space-y-5">
              <div>
                <label className="block text-[0.72rem] uppercase tracking-[0.16em] text-muted mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  className="w-full border border-line bg-transparent px-4 py-3 text-[0.9rem] outline-none transition-colors focus:border-ink"
                />
              </div>

              <div>
                <label className="block text-[0.72rem] uppercase tracking-[0.16em] text-muted mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="your.email@example.com"
                  className="w-full border border-line bg-transparent px-4 py-3 text-[0.9rem] outline-none transition-colors focus:border-ink"
                />
              </div>

              <div>
                <label className="block text-[0.72rem] uppercase tracking-[0.16em] text-muted mb-2">
                  Subject / Order ID (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Order #SIG-8921"
                  className="w-full border border-line bg-transparent px-4 py-3 text-[0.9rem] outline-none transition-colors focus:border-ink"
                />
              </div>

              <div>
                <label className="block text-[0.72rem] uppercase tracking-[0.16em] text-muted mb-2">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="How can we help you?"
                  className="w-full border border-line bg-transparent px-4 py-3 text-[0.9rem] outline-none transition-colors focus:border-ink"
                />
              </div>

              <button type="submit" className="btn btn-primary w-full justify-center">
                Send Message
              </button>
            </form>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
