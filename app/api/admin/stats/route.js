import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import { getSessionAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectDB();

    const [productCount, orderCount, userCount, revenueAgg, recentOrders, lowStock] =
      await Promise.all([
        Product.countDocuments({}),
        Order.countDocuments({}),
        User.countDocuments({}),
        Order.aggregate([
          { $match: { status: { $ne: "Cancelled" } } },
          { $group: { _id: null, total: { $sum: "$total" } } },
        ]),
        Order.find({}).sort({ createdAt: -1 }).limit(6).lean(),
        Product.find({ stock: { $lte: 5 } })
          .select("title stock slug")
          .limit(6)
          .lean(),
      ]);

    return NextResponse.json({
      productCount,
      orderCount,
      userCount,
      revenue: revenueAgg[0]?.total || 0,
      recentOrders: recentOrders.map((o) => ({
        ...o,
        _id: o._id.toString(),
        user: o.user?.toString(),
      })),
      lowStock: lowStock.map((p) => ({ ...p, _id: p._id.toString() })),
    });
  } catch (err) {
    console.error("stats error:", err);
    return NextResponse.json({
      productCount: 0,
      orderCount: 0,
      userCount: 0,
      revenue: 0,
      recentOrders: [],
      lowStock: [],
    });
  }
}
