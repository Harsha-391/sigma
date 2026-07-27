import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { getSessionAdmin } from "@/lib/auth";
import { ORDER_STATUSES } from "@/lib/constants";

export async function PATCH(req, { params }) {
  const admin = await getSessionAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const { status, paymentStatus } = await req.json();

    if (status && !ORDER_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Unknown status." }, { status: 400 });
    }

    await connectDB();
    const update = {};
    if (status) update.status = status;
    if (paymentStatus) update.paymentStatus = paymentStatus;

    const order = await Order.findByIdAndUpdate(id, update, { new: true }).lean();
    if (!order)
      return NextResponse.json({ error: "Order not found." }, { status: 404 });

    return NextResponse.json({
      order: { ...order, _id: order._id.toString(), user: order.user?.toString() },
    });
  } catch (err) {
    console.error("admin order PATCH error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
