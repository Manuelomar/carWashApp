import type { OrderStatus } from "./types"

export function formatMoney(amount: number): string {
  return `RD$ ${amount.toLocaleString("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("es-DO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("es-DO", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatDateTime(dateStr: string): string {
  return `${formatDate(dateStr)} ${formatTime(dateStr)}`
}

export function getStatusColor(status: OrderStatus): string {
  switch (status) {
    case "Pending":
      return "bg-[#3a3a3a] text-[#d0d0d0]"
    case "Washing":
      return "bg-[#422006] text-[#fbbf24]"
    case "Finished":
      return "bg-[#052e16] text-[#4ade80]"
    case "Paid":
      return "bg-[#14532d] text-[#22c55e]"
    case "Canceled":
      return "bg-[#450a0a] text-[#f87171]"
    default:
      return "bg-[#3a3a3a] text-[#d0d0d0]"
  }
}

export function getStatusLabel(status: OrderStatus): string {
  switch (status) {
    case "Pending":
      return "Pendiente"
    case "Washing":
      return "Lavando"
    case "Finished":
      return "Terminado"
    case "Paid":
      return "Pagado"
    case "Canceled":
      return "Cancelado"
    default:
      return status
  }
}
