import OrderDetail from "@/components/OrderDetail";

export const metadata = { title: "Order details" };

export default async function OrderPage({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  return <OrderDetail orderId={id} isNew={sp?.new === "1"} />;
}
