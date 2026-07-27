import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { getSessionUser } from "@/lib/auth";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/constants";

/** GET /api/orders — orders for the signed-in customer */
export async function GET() {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    const orders = await Order.find({ user: session.id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        _id: o._id.toString(),
        user: o.user?.toString(),
      })),
    });
  } catch (err) {
    console.error("orders GET error:", err);
    return NextResponse.json({ orders: [] });
  }
}

/** POST /api/orders — place an order */
export async function POST(req) {
  const session = await getSessionUser();
  if (!session)
    return NextResponse.json(
      { error: "Please sign in to place your order." },
      { status: 401 }
    );

  try {
    const { items, shippingAddress, paymentMethod, notes } = await req.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const required = ["fullName", "phone", "line1", "city", "state", "pincode"];
    for (const key of required) {
      if (!shippingAddress?.[key]) {
        return NextResponse.json(
          { error: "Please complete the delivery address." },
          { status: 400 }
        );
      }
    }

    await connectDB();

    // Re-price from the database so the client can't dictate totals.
    const priced = [];
    for (const item of items) {
      const product = await Product.findById(item.productId).lean();
      if (!product) continue;
      const qty = Math.max(1, Number(item.qty) || 1);
      priced.push({
        productId: product._id.toString(),
        title: product.title,
        slug: product.slug,
        image: product.images?.[0] || "",
        price: product.price,
        size: item.size || "",
        color: item.color || "",
        qty,
      });
    }

    if (!priced.length) {
      return NextResponse.json(
        { error: "None of the cart items are available anymore." },
        { status: 400 }
      );
    }

    const subtotal = priced.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;

    const orderNumber =
      "SG" +
      Date.now().toString().slice(-8) +
      Math.floor(Math.random() * 90 + 10);

    const order = await Order.create({
      orderNumber,
      user: session.id,
      email: session.email,
      items: priced,
      shippingAddress,
      subtotal,
      shipping,
      total,
      paymentMethod: paymentMethod || "COD",
      paymentStatus: paymentMethod === "COD" ? "Pending" : "Paid",
      status: "Confirmed",
      notes: notes || "",
    });

    // Move stock and bump the best-seller counter.
    await Promise.all(
      priced.map((i) =>
        Product.updateOne(
          { _id: i.productId },
          { $inc: { stock: -i.qty, sold: i.qty } }
        )
      )
    );

    return NextResponse.json({
      order: { ...order.toObject(), _id: order._id.toString() },
    });
  } catch (err) {
    console.error("order POST error:", err);
    return NextResponse.json(
      { error: err.message || "Could not place the order." },
      { status: 500 }
    );
  }
}
