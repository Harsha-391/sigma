import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ user: null });

  try {
    await connectDB();
    const user = await User.findById(session.id).select("-password").lean();
    if (!user) return NextResponse.json({ user: null });
    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        addresses: user.addresses || [],
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("me error:", err);
    return NextResponse.json({ user: null });
  }
}

export async function PUT(req) {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    const body = await req.json();
    await connectDB();

    const update = {};
    if (body.name) update.name = body.name;
    if (body.phone !== undefined) update.phone = body.phone;
    if (Array.isArray(body.addresses)) update.addresses = body.addresses;

    const user = await User.findByIdAndUpdate(session.id, update, {
      new: true,
    })
      .select("-password")
      .lean();

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        addresses: user.addresses || [],
      },
    });
  } catch (err) {
    console.error("profile update error:", err);
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}
