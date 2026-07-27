import Link from "next/link";

/**
 * The supplied logo is a square lockup (SD monogram over the SIGMA wordmark).
 * `monogram` crops just the SD mark so it sits cleanly beside a text wordmark.
 */
export function Monogram({ size = 34, invert = false, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        backgroundImage: "url(/logo.jpg)",
        backgroundSize: "290%",
        backgroundPosition: "50% 31%",
        backgroundRepeat: "no-repeat",
        filter: invert ? "invert(1)" : "none",
      }}
    />
  );
}

export default function Logo({
  invert = false,
  size = 32,
  withTagline = false,
  className = "",
  href = "/",
}) {
  const content = (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <Monogram size={size} invert={invert} />
      <span className="flex flex-col leading-none">
        <span
          className="font-display text-[1.35rem] leading-none"
          style={{ letterSpacing: "0.22em" }}
        >
          SIGMA
        </span>
        {withTagline && (
          <span
            className="mt-1 text-[0.5rem] opacity-60"
            style={{ letterSpacing: "0.26em" }}
          >
            DIGI COMMERCE
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="Sigma — home" className="inline-flex">
      {content}
    </Link>
  );
}
