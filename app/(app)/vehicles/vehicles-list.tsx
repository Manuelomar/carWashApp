"use client"

import { useState } from "react"
import { Plus, Search, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStore } from "@/lib/store"
import type { Vehicle, VehicleType } from "@/lib/types"

const vehicleTypeColors: Record<string, string> = {
  Car: "bg-[#1e3a5f] text-[#93c5fd]",
  SUV: "bg-[#3b1f54] text-[#c084fc]",
  Truck: "bg-[#422006] text-[#fbbf24]",
  Motorcycle: "bg-[#052e16] text-[#4ade80]",
}

export function VehiclesList() {
  const { vehicles, customers, addVehicle, updateVehicle, deleteVehicle } = useStore()
  const [search, setSearch] = useState("")
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)

  // Form state
  const [customerId, setCustomerId] = useState<string>("")
  const [plate, setPlate] = useState("")
  const [type, setType] = useState<VehicleType>("Car")
  const [brand, setBrand] = useState("")
  const [model, setModel] = useState("")
  const [color, setColor] = useState("")
  const [isDirty, setIsDirty] = useState(false)
  const isFormValid = !!plate.trim() && !!brand.trim() && !!model.trim()

  const resetForm = () => {
    setCustomerId("")
    setPlate("")
    setType("Car")
    setBrand("")
    setModel("")
    setColor("")
    setIsDirty(false)
  }

  const openEditDialog = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle)
    setCustomerId(vehicle.customerId || "")
    setPlate(vehicle.plate)
    setType(vehicle.type)
    setBrand(vehicle.brand)
    setModel(vehicle.model)
    setColor(vehicle.color || "")
  }

  const handleSave = async () => {
    if (!isFormValid) return

    try {
      if (editingVehicle) {
        await updateVehicle(editingVehicle.id, {
          customerId: customerId || undefined,
          plate,
          type,
          brand,
          model,
          color: color || undefined,
        })
        setEditingVehicle(null)
      } else {
        await addVehicle({
          customerId: customerId || undefined,
          plate,
          type,
          brand,
          model,
          color: color || undefined,
        })
        setIsAddOpen(false)
      }
      resetForm()
    } catch (error) {
      // Error handled by sweetalert
    }
  }

  const handleDelete = (id: string) => {
    deleteVehicle(id)
  }

  const filtered = vehicles.filter(
    (v) =>
      v.plate?.toLowerCase().includes(search.toLowerCase()) ||
      v.brand?.toLowerCase().includes(search.toLowerCase()) ||
      v.model?.toLowerCase().includes(search.toLowerCase())
  )

  const getCustomerName = (custId?: string) => {
    if (!custId) return "-"
    return customers.find((c) => c.id === custId)?.fullName ?? "-"
  }

  const renderVehicleForm = () => (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Cliente (opcional)</Label>
        <Select value={customerId} onValueChange={setCustomerId}>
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
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Placa</Label>
          <Input
            className={`bg-muted text-foreground ${!plate.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
            placeholder="A123456"
            value={plate}
            onChange={(e) => {
              setPlate(e.target.value)
              setIsDirty(true)
            }}
          />
          {!plate.trim() && isDirty && <span className="text-xs text-destructive">La placa es requerida</span>}
        </div>
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Tipo</Label>
          <Select required value={type} onValueChange={(v) => setType(v as VehicleType)}>
            <SelectTrigger className="bg-muted text-foreground">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent className="bg-card text-foreground border-border">
              <SelectItem value="Car">Car</SelectItem>
              <SelectItem value="SUV">SUV</SelectItem>
              <SelectItem value="Truck">Truck</SelectItem>
              <SelectItem value="Motorcycle">Motorcycle</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Marca</Label>
          <Input
            className={`bg-muted text-foreground ${!brand.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
            placeholder="Toyota"
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value)
              setIsDirty(true)
            }}
          />
          {!brand.trim() && isDirty && <span className="text-xs text-destructive">La marca es requerida</span>}
        </div>
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Modelo</Label>
          <Input
            className={`bg-muted text-foreground ${!model.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
            placeholder="Corolla 2024"
            value={model}
            onChange={(e) => {
              setModel(e.target.value)
              setIsDirty(true)
            }}
          />
          {!model.trim() && isDirty && <span className="text-xs text-destructive">El modelo es requerido</span>}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Color</Label>
        <Input
          className="bg-muted text-foreground"
          placeholder="Blanco"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
      </div>
      <Button
        type="submit"
        className="bg-primary text-primary-foreground hover:bg-primary/90"
        disabled={!isFormValid}
      >
        {editingVehicle ? "Guardar Cambios" : "Guardar Vehiculo"}
      </Button>
    </form>
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Vehiculos</h2>
          <p className="text-sm text-muted-foreground">{vehicles.length} vehiculos registrados</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="size-4" />
              Nuevo Vehiculo
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-foreground">
            <DialogHeader>
              <DialogTitle className="text-foreground">Nuevo Vehiculo</DialogTitle>
            </DialogHeader>
            <div className="py-4">{renderVehicleForm()}</div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por placa, marca o modelo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-muted pl-10 text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <Card className="border-border bg-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Placa</TableHead>
                <TableHead className="text-muted-foreground">Tipo</TableHead>
                <TableHead className="text-muted-foreground">Marca / Modelo</TableHead>
                <TableHead className="text-muted-foreground">Color</TableHead>
                <TableHead className="text-muted-foreground">Cliente</TableHead>
                <TableHead className="text-muted-foreground">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((vehicle) => (
                <TableRow key={vehicle.id} className="border-border hover:bg-muted/50">
                  <TableCell className="font-mono font-medium text-primary">{vehicle.plate}</TableCell>
                  <TableCell>
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${vehicleTypeColors[vehicle.type] || ""}`}>
                      {vehicle.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-foreground">{vehicle.brand} {vehicle.model}</TableCell>
                  <TableCell className="text-muted-foreground">{vehicle.color || "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{getCustomerName(vehicle.customerId)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog onOpenChange={(open) => { if (!open) { setEditingVehicle(null); resetForm(); }}}>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:bg-muted hover:text-foreground"
                            onClick={() => openEditDialog(vehicle)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-card border-border text-foreground">
                          <DialogHeader>
                            <DialogTitle className="text-foreground">Editar Vehiculo</DialogTitle>
                          </DialogHeader>
                          <div className="py-4">{renderVehicleForm()}</div>
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-card border-border">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-foreground">Eliminar Vehiculo</AlertDialogTitle>
                            <AlertDialogDescription className="text-muted-foreground">
                              Esta seguro que desea eliminar el vehiculo "{vehicle.plate}"? Esta accion no se puede deshacer.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                              Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => handleDelete(vehicle.id)}
                            >
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
