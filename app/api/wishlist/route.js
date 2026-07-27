import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getSessionUser } from "@/lib/auth";

/** Wishlist lives in localStorage for guests and syncs here once signed in. */
export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ wishlist: [] });

  try {
    await connectDB();
    const user = await User.findById(session.id).select("wishlist").lean();
    return NextResponse.json({ wishlist: user?.wishlist || [] });
  } catch {
    return NextResponse.json({ wishlist: [] });
  }
}

export async function PUT(req) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ wishlist: [] });

  try {
    const { wishlist } = await req.json();
    await connectDB();
    await User.findByIdAndUpdate(session.id, {
      wishlist: Array.isArray(wishlist) ? wishlist : [],
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
