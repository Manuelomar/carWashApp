import { TopBar } from "@/components/top-bar"
import { CustomersList } from "./customers-list"

export default function CustomersPage() {
  return (
    <>
      <TopBar title="Clientes" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <CustomersList />
      </div>
    </>
  )
}
