"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Car,
  LogOut,
  Plus,
  Clock,
  CheckCircle,
  Loader2,
  AlertCircle,
  Ticket,
  Droplets,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useStore } from "@/lib/store"
import { formatDateTime, formatMoney } from "@/lib/format"

export default function CustomerDashboardPage() {
  const router = useRouter()
  const { customers, vehicles, orders, tickets, services } = useStore()
  const [customerId, setCustomerId] = useState<string | null>(null)
  const [customerName, setCustomerName] = useState("")

  useEffect(() => {
    const session = localStorage.getItem("customerSession")
    if (!session) {
      router.push("/cliente")
      return
    }

    const { customerId: cid } = JSON.parse(session)
    setCustomerId(cid)
    const customer = customers.find((c) => c.id === cid)
    setCustomerName(customer?.fullName || "")
  }, [router, customers])

  const handleLogout = () => {
    localStorage.removeItem("customerSession")
    router.push("/cliente")
  }

  if (!customerId) return null

  const myVehicles = vehicles.filter((v) => v.customerId === customerId)
  const myOrders = orders.filter((o) => o.customerId === customerId)
  const myTickets = tickets.filter((t) => t.customerId === customerId)

  // Get current active orders/tickets
  const activeOrders = myOrders.filter((o) => 
    o.status === "Pending" || o.status === "Washing" || o.status === "Finished"
  )
  const activeTickets = myTickets.filter((t) => 
    t.status === "Queued" || t.status === "Pending"
  )

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Queued":
        return <Clock className="size-5 text-[#fbbf24]" />
      case "Pending":
        return <Clock className="size-5 text-[#93c5fd]" />
      case "Washing":
        return <Loader2 className="size-5 animate-spin text-[#c084fc]" />
      case "Finished":
        return <CheckCircle className="size-5 text-[#4ade80]" />
      case "Paid":
        return <CheckCircle className="size-5 text-[#4ade80]" />
      default:
        return <AlertCircle className="size-5 text-muted-foreground" />
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Queued":
        return "En Cola de Espera"
      case "Pending":
        return "Pendiente de Lavado"
      case "Washing":
        return "Lavando tu Vehiculo"
      case "Finished":
        return "Listo para Recoger"
      case "Paid":
        return "Completado"
      default:
        return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Queued":
        return "bg-[#422006] text-[#fbbf24] border-[#fbbf24]/30"
      case "Pending":
        return "bg-[#1e3a5f] text-[#93c5fd] border-[#93c5fd]/30"
      case "Washing":
        return "bg-[#3b1f54] text-[#c084fc] border-[#c084fc]/30"
      case "Finished":
        return "bg-[#052e16] text-[#4ade80] border-[#4ade80]/30"
      case "Paid":
        return "bg-[#052e16] text-[#4ade80] border-[#4ade80]/30"
      default:
        return "bg-muted text-muted-foreground border-border"
    }
  }

  const getServiceNames = (serviceIds: string[]) => {
    return serviceIds
      .map((id) => services.find((s) => s.id === id)?.name)
      .filter(Boolean)
      .join(", ")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary">
              <Car className="size-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-foreground">AutoWash</h1>
              <p className="text-xs text-muted-foreground">Hola, {customerName}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-muted-foreground hover:text-foreground"
          >
            <LogOut className="size-4" />
            Salir
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4">
        <div className="flex flex-col gap-6">
          {/* Quick Action */}
          <Link href="/cliente/nuevo-turno">
            <Card className="border-primary/50 bg-primary/5 transition-colors hover:bg-primary/10">
              <CardContent className="flex items-center gap-4 py-4">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary">
                  <Plus className="size-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Crear Nuevo Turno</h3>
                  <p className="text-sm text-muted-foreground">Reserva tu lugar en la cola</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Active Status */}
          {(activeTickets.length > 0 || activeOrders.length > 0) && (
            <div className="flex flex-col gap-4">
              <h2 className="text-lg font-bold text-foreground">Estado Actual</h2>

              {/* Active Tickets */}
              {activeTickets.map((ticket) => (
                <Card key={ticket.id} className={`border ${getStatusColor(ticket.status)}`}>
                  <CardContent className="py-4">
                    <div className="flex items-start gap-4">
                      {getStatusIcon(ticket.status)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-primary">{ticket.ticketNumber}</span>
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                            Posicion #{ticket.position}
                          </span>
                        </div>
                        <p className="mt-1 font-medium text-foreground">{getStatusLabel(ticket.status)}</p>
                        <div className="mt-2 text-sm text-muted-foreground">
                          <p><span className="font-mono text-primary">{ticket.vehiclePlate}</span> - {ticket.vehicleDescription}</p>
                          <p className="mt-1">Servicios: {getServiceNames(ticket.serviceIds)}</p>
                        </div>
                        {ticket.estimatedTime && (
                          <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="size-4" />
                            Tiempo estimado: ~{ticket.estimatedTime} min
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Active Orders */}
              {activeOrders.map((order) => (
                <Card key={order.id} className={`border ${getStatusColor(order.status)}`}>
                  <CardContent className="py-4">
                    <div className="flex items-start gap-4">
                      {getStatusIcon(order.status)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-lg font-bold text-primary">{order.orderCode}</span>
                        </div>
                        <p className="mt-1 font-medium text-foreground">{getStatusLabel(order.status)}</p>
                        <div className="mt-2 text-sm text-muted-foreground">
                          <p><span className="font-mono text-primary">{order.vehiclePlate}</span> - {order.vehicleDescription}</p>
                          <p className="mt-1">Servicios: {order.services.map((s) => s.serviceName).join(", ")}</p>
                          {order.assignedToEmployeeName && (
                            <p className="mt-1">Lavador: {order.assignedToEmployeeName}</p>
                          )}
                        </div>
                        <p className="mt-2 text-lg font-bold text-foreground">{formatMoney(order.total)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* My Vehicles */}
          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-bold text-foreground">Mis Vehiculos</h2>
            {myVehicles.length === 0 ? (
              <Card className="border-border bg-card">
                <CardContent className="py-8 text-center">
                  <Car className="mx-auto mb-2 size-8 text-muted-foreground" />
                  <p className="text-muted-foreground">No tienes vehiculos registrados</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {myVehicles.map((vehicle) => (
                  <Card key={vehicle.id} className="border-border bg-card">
                    <CardContent className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                          <Car className="size-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-mono font-bold text-primary">{vehicle.plate}</p>
                          <p className="text-sm text-muted-foreground">
                            {vehicle.brand} {vehicle.model}
                          </p>
                          {vehicle.color && (
                            <p className="text-xs text-muted-foreground">{vehicle.color}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Recent History */}
          {myOrders.filter((o) => o.status === "Paid").length > 0 && (
            <div className="flex flex-col gap-4">
              <h2 className="text-lg font-bold text-foreground">Historial Reciente</h2>
              {myOrders
                .filter((o) => o.status === "Paid")
                .slice(0, 5)
                .map((order) => (
                  <Card key={order.id} className="border-border bg-card">
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-mono text-sm font-medium text-primary">{order.orderCode}</p>
                          <p className="text-sm text-muted-foreground">{order.vehiclePlate}</p>
                          <p className="text-xs text-muted-foreground">{formatDateTime(order.createdAt)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-foreground">{formatMoney(order.total)}</p>
                          <span className="inline-flex items-center gap-1 text-xs text-[#4ade80]">
                            <CheckCircle className="size-3" /> Completado
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
