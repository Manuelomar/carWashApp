import { cn } from "@/lib/utils"
import { getStatusColor, getStatusLabel } from "@/lib/format"
import type { OrderStatus } from "@/lib/types"

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        getStatusColor(status)
      )}
    >
      {getStatusLabel(status)}
    </span>
  )
}
