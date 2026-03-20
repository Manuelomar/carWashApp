import { TopBar } from "@/components/top-bar"
import { DashboardContent } from "./dashboard-content"

export default function DashboardPage() {
  return (
    <>
      <TopBar title="Dashboard" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <DashboardContent />
      </div>
    </>
  )
}
