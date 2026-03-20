"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { useStore } from "@/lib/store"
import { formatMoney } from "@/lib/format"

export function NewOrderForm() {
  const router = useRouter()
  const { customers, vehicles, services, extras, employees, addOrder } = useStore()
  
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [selectedVehicle, setSelectedVehicle] = useState("")
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])
  const [selectedEmployee, setSelectedEmployee] = useState("")

  const customerVehicles = selectedCustomer
    ? vehicles.filter((v) => v.customerId === selectedCustomer)
    : vehicles

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    )
  }

  const subtotal =
    selectedServices.reduce((acc, id) => {
      const svc = services.find((s) => s.id === id)
      return acc + (svc?.basePrice ?? 0)
    }, 0) +
    selectedExtras.reduce((acc, id) => {
      const ext = extras.find((e) => e.id === id)
      return acc + (ext?.price ?? 0)
    }, 0)

  const washers = employees.filter((e) => e.role === "Washer" && e.active)

  const handleCreateOrder = () => {
    if (selectedServices.length === 0 || !selectedVehicle) return

    const vehicle = vehicles.find((v) => v.id === selectedVehicle)
    const customer = customers.find((c) => c.id === selectedCustomer)
    const employee = employees.find((e) => e.id === selectedEmployee)

    if (!vehicle) return

    const orderServices = selectedServices.map((id) => {
      const svc = services.find((s) => s.id === id)!
      return {
        serviceId: id,
        serviceName: svc.name,
        price: svc.basePrice,
      }
    })

    const orderExtras = selectedExtras.map((id) => {
      const ext = extras.find((e) => e.id === id)!
      return {
        extraId: id,
        extraName: ext.name,
        price: ext.price,
      }
    })

    addOrder({
      customerId: selectedCustomer || undefined,
      customerName: customer?.fullName,
      vehicleId: selectedVehicle,
      vehiclePlate: vehicle.plate,
      vehicleDescription: `${vehicle.brand} ${vehicle.model}${vehicle.color ? ` - ${vehicle.color}` : ""}`,
      services: orderServices,
      extras: orderExtras,
      assignedToEmployeeId: selectedEmployee || undefined,
      assignedToEmployeeName: employee?.fullName,
      status: "Pending",
      subtotal,
      total: subtotal,
    })

    router.push("/orders")
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/orders">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <h2 className="text-xl font-bold text-foreground">Crear Nueva Orden</h2>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Customer + Vehicle */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground">Cliente y Vehiculo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label className="text-muted-foreground">Cliente (opcional)</Label>
                  <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                    <SelectTrigger className="bg-muted text-foreground">
                      <SelectValue placeholder="Seleccionar cliente" />
                    </SelectTrigger>
                    <SelectContent className="bg-card text-foreground border-border">
                      <SelectItem value="none">Sin cliente</SelectItem>
                      {customers.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.fullName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="text-muted-foreground">Vehiculo</Label>
                  <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                    <SelectTrigger className="bg-muted text-foreground">
                      <SelectValue placeholder="Seleccionar vehiculo" />
                    </SelectTrigger>
                    <SelectContent className="bg-card text-foreground border-border">
                      {customerVehicles.map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.plate} - {v.brand} {v.model}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Services */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground">Servicios</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {services.filter((s) => s.active).map((service) => (
                  <button
                    key={service.id}
                    onClick={() => toggleService(service.id)}
                    className={`flex items-center justify-between rounded-lg border p-4 transition-colors ${
                      selectedServices.includes(service.id)
                        ? "border-primary bg-primary/10"
                        : "border-border bg-muted hover:border-primary/50"
                    }`}
                  >
                    <div className="flex flex-col items-start gap-1">
                      <span className="font-medium text-foreground">{service.name}</span>
                      {service.description && (
                        <span className="text-xs text-muted-foreground">{service.description}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-primary">{formatMoney(service.basePrice)}</span>
                      {selectedServices.includes(service.id) && (
                        <div className="flex size-5 items-center justify-center rounded-full bg-primary">
                          <Check className="size-3 text-primary-foreground" />
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Extras */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground">Extras</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {extras.filter((e) => e.active).map((extra) => (
                  <label
                    key={extra.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                      selectedExtras.includes(extra.id)
                        ? "border-primary bg-primary/10"
                        : "border-border bg-muted hover:border-primary/50"
                    }`}
                  >
                    <Checkbox
                      checked={selectedExtras.includes(extra.id)}
                      onCheckedChange={() => toggleExtra(extra.id)}
                      className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <div className="flex flex-1 items-center justify-between">
                      <span className="text-sm text-foreground">{extra.name}</span>
                      <span className="text-sm font-medium text-primary">{formatMoney(extra.price)}</span>
                    </div>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Assign */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground">Asignar Lavador</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger className="bg-muted text-foreground">
                  <SelectValue placeholder="Seleccionar lavador (opcional)" />
                </SelectTrigger>
                <SelectContent className="bg-card text-foreground border-border">
                  <SelectItem value="none">Sin asignar</SelectItem>
                  {washers.map((w) => (
                    <SelectItem key={w.id} value={w.id}>{w.fullName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {/* Summary Sidebar */}
        <div>
          <Card className="border-border bg-card sticky top-6">
            <CardHeader>
              <CardTitle className="text-foreground">Resumen de Orden</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                {selectedServices.length === 0 && selectedExtras.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Selecciona servicios y extras</p>
                ) : (
                  <>
                    {selectedServices.map((id) => {
                      const svc = services.find((s) => s.id === id)
                      if (!svc) return null
                      return (
                        <div key={id} className="flex justify-between text-sm">
                          <span className="text-foreground">{svc.name}</span>
                          <span className="text-foreground">{formatMoney(svc.basePrice)}</span>
                        </div>
                      )
                    })}
                    {selectedExtras.length > 0 && <Separator />}
                    {selectedExtras.map((id) => {
                      const ext = extras.find((e) => e.id === id)
                      if (!ext) return null
                      return (
                        <div key={id} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{ext.name}</span>
                          <span className="text-muted-foreground">{formatMoney(ext.price)}</span>
                        </div>
                      )
                    })}
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-lg font-bold text-foreground">Total</span>
                      <span className="text-lg font-bold text-primary">{formatMoney(subtotal)}</span>
                    </div>
                  </>
                )}
                <Button
                  className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={selectedServices.length === 0 || !selectedVehicle}
                  onClick={handleCreateOrder}
                >
                  Crear Orden
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
