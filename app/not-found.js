import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="font-display mt-4 text-5xl">This page slipped away</h1>
      <p className="mt-4 text-[0.92rem] text-muted">
        The piece you are looking for may have sold out or moved. Explore the
        rest of the collection instead.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-primary">
          Shop the collection
        </Link>
        <Link href="/" className="btn btn-outline">
          Back home
        </Link>
      </div>
    </div>
  );
}
