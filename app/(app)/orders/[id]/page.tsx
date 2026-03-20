"use client"

import { TopBar } from "@/components/top-bar"
import { OrderDetail } from "./order-detail"
import { useStore } from "@/lib/store"
import { notFound } from "next/navigation"
import { use, useEffect, useState } from "react"
import { Order } from "@/lib/types"

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { orders, initializeStore } = useStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    initializeStore().finally(() => setLoading(false))
  }, [initializeStore])

  const order = orders.find((o) => o.id === id)

  if (loading) {
    return <div className="flex h-full items-center justify-center">Cargando...</div>
  }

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
