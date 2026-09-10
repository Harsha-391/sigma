import { NextResponse } from "next/server";

/** GET /api/pincode/[code] — resolve an Indian PIN code to city/state via India Post. */
export async function GET(_req, { params }) {
  const { code } = await params;
  const pincode = (code || "").trim();

  if (!/^\d{6}$/.test(pincode)) {
    return NextResponse.json(
      { error: "Enter a valid 6-digit pincode." },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: AbortSignal.timeout(6000),
    });
    const data = await res.json();
    const result = data?.[0];
    const office = result?.PostOffice?.[0];

    if (result?.Status !== "Success" || !office) {
      return NextResponse.json(
        { error: "No location found for this pincode." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      city: office.District || office.Name || "",
      state: office.State || "",
      country: office.Country || "India",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not look up this pincode right now." },
      { status: 502 }
    );
  }
}
