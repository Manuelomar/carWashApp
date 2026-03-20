import { TopBar } from "@/components/top-bar"
import { VehiclesList } from "./vehicles-list"

export default function VehiclesPage() {
  return (
    <>
      <TopBar title="Vehiculos" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <VehiclesList />
      </div>
    </>
  )
}
