"use client"

import { useState } from "react"
import { Ticket, Clock, Car, User, PlayCircle } from "lucide-react"
import { TopBar } from "@/components/top-bar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useStore } from "@/lib/store"
import { formatDateTime } from "@/lib/format"

export default function TicketsPage() {
  const {
    tickets,
    employees,
    services,
    convertTicketToOrder,
    updateTicketStatus,
  } = useStore()
  const [processingTicket, setProcessingTicket] = useState<string | null>(null)
  const [selectedEmployee, setSelectedEmployee] = useState<string>("")

  const queuedTickets = tickets
    .filter((t) => t.status === "Queued" || t.status === "Pending")
    .sort((a, b) => a.position - b.position)

  const washers = employees.filter((e) => e.role === "Washer" && e.active)

  const getServiceNames = (serviceIds: string[]) => {
    return serviceIds
      .map((id) => services.find((s) => s.id === id)?.name)
      .filter(Boolean)
      .join(", ")
  }

  const handleProcessTicket = (ticketId: string) => {
    if (!selectedEmployee) return
    
    const order = convertTicketToOrder(ticketId, selectedEmployee)
    if (order) {
      setProcessingTicket(null)
      setSelectedEmployee("")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Queued":
        return "bg-[#422006] text-[#fbbf24]"
      case "Pending":
        return "bg-[#1e3a5f] text-[#93c5fd]"
      case "Washing":
        return "bg-[#3b1f54] text-[#c084fc]"
      case "Finished":
        return "bg-[#052e16] text-[#4ade80]"
      case "Paid":
        return "bg-[#052e16] text-[#4ade80]"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "Queued":
        return "En Cola"
      case "Pending":
        return "Pendiente"
      case "Washing":
        return "Lavando"
      case "Finished":
        return "Terminado"
      case "Paid":
        return "Pagado"
      default:
        return status
    }
  }

  return (
    <>
      <TopBar title="Cola de Turnos" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">Cola de Turnos</h2>
              <p className="text-sm text-muted-foreground">
                {queuedTickets.length} turnos en espera
              </p>
            </div>
          </div>

          {queuedTickets.length === 0 ? (
            <Card className="border-border bg-card">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Ticket className="mb-4 size-12 text-muted-foreground" />
                <h3 className="text-lg font-medium text-foreground">No hay turnos en cola</h3>
                <p className="text-sm text-muted-foreground">
                  Los clientes pueden crear turnos desde el portal de clientes
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {queuedTickets.map((ticket, index) => (
                <Card key={ticket.id} className="border-border bg-card">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                        {ticket.position}
                      </div>
                      <div>
                        <CardTitle className="text-lg text-primary">
                          {ticket.ticketNumber}
                        </CardTitle>
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(ticket.status)}`}>
                          {getStatusLabel(ticket.status)}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="size-4 text-muted-foreground" />
                      <span className="text-foreground">{ticket.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Car className="size-4 text-muted-foreground" />
                      <div>
                        <span className="font-mono font-medium text-primary">{ticket.vehiclePlate}</span>
                        <span className="ml-2 text-muted-foreground">{ticket.vehicleDescription}</span>
                      </div>
                    </div>
                    <div className="rounded-lg bg-muted p-2">
                      <p className="text-xs font-medium uppercase text-muted-foreground">Servicios</p>
                      <p className="mt-1 text-sm text-foreground">{getServiceNames(ticket.serviceIds)}</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="size-4" />
                      <span>{formatDateTime(ticket.createdAt)}</span>
                      {ticket.estimatedTime && (
                        <span className="ml-auto">~{ticket.estimatedTime} min</span>
                      )}
                    </div>

                    {ticket.status === "Queued" && (
                      <Dialog
                        open={processingTicket === ticket.id}
                        onOpenChange={(open) => {
                          setProcessingTicket(open ? ticket.id : null)
                          if (!open) setSelectedEmployee("")
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button className="mt-2 w-full bg-primary text-primary-foreground hover:bg-primary/90">
                            <PlayCircle className="size-4" />
                            Procesar Turno
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-card border-border text-foreground">
                          <DialogHeader>
                            <DialogTitle className="text-foreground">
                              Procesar Turno {ticket.ticketNumber}
                            </DialogTitle>
                          </DialogHeader>
                          <div className="flex flex-col gap-4">
                            <div className="rounded-lg bg-muted p-3">
                              <p className="text-sm text-muted-foreground">Cliente: <span className="text-foreground">{ticket.customerName}</span></p>
                              <p className="text-sm text-muted-foreground">Vehiculo: <span className="font-mono text-primary">{ticket.vehiclePlate}</span></p>
                              <p className="text-sm text-muted-foreground">Servicios: <span className="text-foreground">{getServiceNames(ticket.serviceIds)}</span></p>
                            </div>
                            <div className="flex flex-col gap-2">
                              <Label className="text-muted-foreground">Asignar a Lavador</Label>
                              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                                <SelectTrigger className="bg-muted text-foreground">
                                  <SelectValue placeholder="Seleccionar lavador" />
                                </SelectTrigger>
                                <SelectContent className="bg-card border-border text-foreground">
                                  {washers.map((w) => (
                                    <SelectItem key={w.id} value={w.id}>{w.fullName}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <Button
                              className="bg-primary text-primary-foreground hover:bg-primary/90"
                              onClick={() => handleProcessTicket(ticket.id)}
                              disabled={!selectedEmployee}
                            >
                              Crear Orden y Comenzar
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
