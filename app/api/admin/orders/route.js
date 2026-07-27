import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { getSessionAdmin } from "@/lib/auth";

export async function GET(req) {
  const admin = await getSessionAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const filter = {};
    if (status && status !== "all") filter.status = status;

    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(200).lean();

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        _id: o._id.toString(),
        user: o.user?.toString(),
      })),
    });
  } catch (err) {
    console.error("admin orders error:", err);
    return NextResponse.json({ orders: [] });
  }
}
