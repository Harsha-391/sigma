import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { getSessionUser } from "@/lib/auth";

export async function GET(_req, { params }) {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    const { id } = await params;
    await connectDB();

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { orderNumber: id };

    const order = await Order.findOne({ ...query, user: session.id }).lean();
    if (!order)
      return NextResponse.json({ error: "Order not found." }, { status: 404 });

    return NextResponse.json({
      order: { ...order, _id: order._id.toString(), user: order.user?.toString() },
    });
  } catch (err) {
    console.error("order GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

/** Customer-initiated cancellation, allowed before dispatch. */
export async function PATCH(req, { params }) {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    const { id } = await params;
    const { action } = await req.json();
    if (action !== "cancel")
      return NextResponse.json({ error: "Unsupported action." }, { status: 400 });

    await connectDB();
    const order = await Order.findOne({ _id: id, user: session.id });
    if (!order)
      return NextResponse.json({ error: "Order not found." }, { status: 404 });

    if (["Shipped", "Delivered", "Cancelled"].includes(order.status)) {
      return NextResponse.json(
        { error: `This order can no longer be cancelled (${order.status}).` },
        { status: 400 }
      );
    }

    order.status = "Cancelled";
    await order.save();

    return NextResponse.json({
      order: { ...order.toObject(), _id: order._id.toString() },
    });
  } catch (err) {
    console.error("order PATCH error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
