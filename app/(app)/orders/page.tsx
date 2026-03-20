import { TopBar } from "@/components/top-bar"
import { OrdersList } from "./orders-list"

export default function OrdersPage() {
  return (
    <>
      <TopBar title="Ordenes" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <OrdersList />
      </div>
    </>
  )
}
