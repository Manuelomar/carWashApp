import { TopBar } from "@/components/top-bar"
import { NewOrderForm } from "./new-order-form"

export default function NewOrderPage() {
  return (
    <>
      <TopBar title="Nueva Orden" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <NewOrderForm />
      </div>
    </>
  )
}
