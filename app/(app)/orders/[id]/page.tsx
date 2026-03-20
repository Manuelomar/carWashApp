import { TopBar } from "@/components/top-bar"
import { OrderDetail } from "./order-detail"
import { orders } from "@/lib/mock-data"
import { notFound } from "next/navigation"

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const order = orders.find((o) => o.id === id)
  if (!order) notFound()

  return (
    <>
      <TopBar title={`Orden ${order.orderCode}`} />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <OrderDetail order={order} />
      </div>
    </>
  )
}
