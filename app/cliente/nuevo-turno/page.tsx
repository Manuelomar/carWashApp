"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Car, ArrowLeft, CheckCircle, Ticket } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStore } from "@/lib/store"
import { formatMoney } from "@/lib/format"

export default function NewTicketPage() {
  const router = useRouter()
  const { customers, vehicles, services, extras, createTicket } = useStore()
  const [customerId, setCustomerId] = useState<string | null>(null)
  const [customerName, setCustomerName] = useState("")

  // Form state
  const [selectedVehicle, setSelectedVehicle] = useState<string>("")
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])
  const [ticketCreated, setTicketCreated] = useState<{ ticketNumber: string; position: number } | null>(null)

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

  if (!customerId) return null

  const myVehicles = vehicles.filter((v) => v.customerId === customerId)
  const activeServices = services.filter((s) => s.active)
  const activeExtras = extras.filter((e) => e.active)

  const selectedVehicleData = vehicles.find((v) => v.id === selectedVehicle)

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    )
  }

  const toggleExtra = (extraId: string) => {
    setSelectedExtras((prev) =>
      prev.includes(extraId)
        ? prev.filter((id) => id !== extraId)
        : [...prev, extraId]
    )
  }

  const calculateTotal = () => {
    const servicesTotal = selectedServices.reduce((sum, id) => {
      const service = services.find((s) => s.id === id)
      return sum + (service?.basePrice || 0)
    }, 0)
    const extrasTotal = selectedExtras.reduce((sum, id) => {
      const extra = extras.find((e) => e.id === id)
      return sum + (extra?.price || 0)
    }, 0)
    return servicesTotal + extrasTotal
  }

  const calculateEstimatedTime = () => {
    return selectedServices.reduce((sum, id) => {
      const service = services.find((s) => s.id === id)
      return sum + (service?.durationMinutes || 0)
    }, 0)
  }

  const handleCreateTicket = () => {
    if (!selectedVehicle || selectedServices.length === 0 || !selectedVehicleData) return

    const ticket = createTicket({
      customerId,
      customerName,
      vehicleId: selectedVehicle,
      vehiclePlate: selectedVehicleData.plate,
      vehicleDescription: `${selectedVehicleData.brand} ${selectedVehicleData.model}${selectedVehicleData.color ? ` - ${selectedVehicleData.color}` : ""}`,
      serviceIds: selectedServices,
      extraIds: selectedExtras,
      estimatedTime: calculateEstimatedTime(),
    })

    setTicketCreated({ ticketNumber: ticket.ticketNumber, position: ticket.position })
  }

  if (ticketCreated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-[#4ade80]/30 bg-card">
          <CardContent className="flex flex-col items-center py-8 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-[#052e16]">
              <CheckCircle className="size-8 text-[#4ade80]" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Turno Creado</h2>
            <div className="mt-4 rounded-lg bg-primary/10 px-6 py-4">
              <p className="text-sm text-muted-foreground">Tu numero de ticket</p>
              <p className="text-3xl font-bold text-primary">{ticketCreated.ticketNumber}</p>
            </div>
            <p className="mt-4 text-lg text-foreground">
              Tu posicion en la cola: <span className="font-bold text-primary">#{ticketCreated.position}</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Te notificaremos cuando sea tu turno
            </p>
            <Link href="/cliente/dashboard" className="mt-6 w-full">
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                Volver al Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-4">
          <Link href="/cliente/dashboard">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary">
              <Ticket className="size-5 text-primary-foreground" />
            </div>
            <h1 className="font-bold text-foreground">Crear Turno</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4">
        <div className="flex flex-col gap-6">
          {/* Select Vehicle */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground">1. Selecciona tu Vehiculo</CardTitle>
            </CardHeader>
            <CardContent>
              {myVehicles.length === 0 ? (
                <p className="text-muted-foreground">
                  No tienes vehiculos registrados. Contacta al car wash para registrar tu vehiculo.
                </p>
              ) : (
                <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                  <SelectTrigger className="bg-muted text-foreground">
                    <SelectValue placeholder="Seleccionar vehiculo" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border text-foreground">
                    {myVehicles.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        <span className="font-mono text-primary">{v.plate}</span> - {v.brand} {v.model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </CardContent>
          </Card>

          {/* Select Services */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground">2. Selecciona los Servicios</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {activeServices.map((service) => (
                  <label
                    key={service.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                      selectedServices.includes(service.id)
                        ? "border-primary bg-primary/5"
                        : "border-border bg-muted hover:bg-muted/80"
                    }`}
                  >
                    <Checkbox
                      checked={selectedServices.includes(service.id)}
                      onCheckedChange={() => toggleService(service.id)}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{service.name}</p>
                      {service.description && (
                        <p className="text-sm text-muted-foreground">{service.description}</p>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-lg font-bold text-primary">{formatMoney(service.basePrice)}</span>
                        {service.durationMinutes && (
                          <span className="text-xs text-muted-foreground">~{service.durationMinutes} min</span>
                        )}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Select Extras */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground">3. Extras (Opcional)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {activeExtras.map((extra) => (
                  <label
                    key={extra.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                      selectedExtras.includes(extra.id)
                        ? "border-primary bg-primary/5"
                        : "border-border bg-muted hover:bg-muted/80"
                    }`}
                  >
                    <Checkbox
                      checked={selectedExtras.includes(extra.id)}
                      onCheckedChange={() => toggleExtra(extra.id)}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{extra.name}</p>
                      <p className="text-sm font-bold text-primary">{formatMoney(extra.price)}</p>
                    </div>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          {selectedServices.length > 0 && (
            <Card className="border-primary/30 bg-card">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Estimado</p>
                    <p className="text-2xl font-bold text-primary">{formatMoney(calculateTotal())}</p>
                    {calculateEstimatedTime() > 0 && (
                      <p className="text-sm text-muted-foreground">
                        Tiempo estimado: ~{calculateEstimatedTime()} min
                      </p>
                    )}
                  </div>
                  <Button
                    size="lg"
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={handleCreateTicket}
                    disabled={!selectedVehicle || selectedServices.length === 0}
                  >
                    <Ticket className="size-5" />
                    Crear Turno
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
