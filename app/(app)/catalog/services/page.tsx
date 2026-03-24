"use client"

import { useState } from "react"
import { Plus, Clock, ToggleLeft, ToggleRight, Pencil, Trash2 } from "lucide-react"
import { TopBar } from "@/components/top-bar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { useStore } from "@/lib/store"
import { formatMoney } from "@/lib/format"
import type { Service } from "@/lib/types"

export default function ServicesPage() {
  const { services, addService, updateService, deleteService } = useStore()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)

  // Form state
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [basePrice, setBasePrice] = useState("")
  const [durationMinutes, setDurationMinutes] = useState("")
  const [active, setActive] = useState(true)
  const [isDirty, setIsDirty] = useState(false)
  const isFormValid = !!name.trim() && !!basePrice.toString().trim()

  const resetForm = () => {
    setName("")
    setDescription("")
    setBasePrice("")
    setDurationMinutes("")
    setActive(true)
    setIsDirty(false)
  }

  const openEditDialog = (service: Service) => {
    setEditingService(service)
    setName(service.name)
    setDescription(service.description || "")
    setBasePrice(service.basePrice.toString())
    setDurationMinutes(service.durationMinutes?.toString() || "")
    setActive(service.active)
  }

  const handleSave = async () => {
    if (!isFormValid) return

    try {
      if (editingService) {
        await updateService(editingService.id, {
          name,
          description: description || undefined,
          basePrice: parseFloat(basePrice),
          durationMinutes: durationMinutes ? parseInt(durationMinutes) : undefined,
          active,
        })
        setEditingService(null)
      } else {
        await addService({
          name,
          description: description || undefined,
          basePrice: parseFloat(basePrice),
          durationMinutes: durationMinutes ? parseInt(durationMinutes) : undefined,
          active,
        })
        setIsAddOpen(false)
      }
      resetForm()
    } catch (error) {
      // Error handled by sweetalert
    }
  }

  const handleDelete = (id: string) => {
    deleteService(id)
  }

  const toggleActive = (service: Service) => {
    updateService(service.id, { active: !service.active })
  }

  const renderServiceForm = () => (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Nombre</Label>
        <Input
          className={`bg-muted text-foreground ${!name.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
          placeholder="Nombre del servicio"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setIsDirty(true)
          }}
        />
        {!name.trim() && isDirty && <span className="text-xs text-destructive">El nombre es requerido</span>}
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Descripcion</Label>
        <Textarea
          className="bg-muted text-foreground"
          placeholder="Descripcion del servicio"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Precio Base (RD$)</Label>
          <Input
            className={`bg-muted text-foreground ${!basePrice.toString().trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
            type="number"
            placeholder="0.00"
            value={basePrice}
            onChange={(e) => {
              setBasePrice(e.target.value)
              setIsDirty(true)
            }}
          />
          {!basePrice.toString().trim() && isDirty && <span className="text-xs text-destructive">El precio es requerido</span>}
        </div>
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Duracion (min)</Label>
          <Input
            className="bg-muted text-foreground"
            type="number"
            placeholder="30"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
          />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <Label className="text-muted-foreground">Activo</Label>
        <Switch checked={active} onCheckedChange={setActive} />
      </div>
      <Button
        type="submit"
        className="bg-primary text-primary-foreground hover:bg-primary/90"
        disabled={!isFormValid}
      >
        {editingService ? "Guardar Cambios" : "Guardar"}
      </Button>
    </form>
  )

  return (
    <>
      <TopBar title="Servicios" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">Catalogo de Servicios</h2>
              <p className="text-sm text-muted-foreground">{services.length} servicios configurados</p>
            </div>
            <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="size-4" />
                  Nuevo Servicio
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border text-foreground">
                <DialogHeader>
                  <DialogTitle className="text-foreground">Nuevo Servicio</DialogTitle>
                </DialogHeader>
                <div className="py-4">{renderServiceForm()}</div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Card key={service.id} className="group border-border bg-card">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{service.name}</h3>
                      {service.description && (
                        <p className="mt-1 text-sm text-muted-foreground">{service.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleActive(service)}
                        className="focus:outline-none"
                      >
                        {service.active ? (
                          <ToggleRight className="size-5 text-[#4ade80]" />
                        ) : (
                          <ToggleLeft className="size-5 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-primary">{formatMoney(service.basePrice)}</span>
                    {service.durationMinutes && (
                      <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="size-3" /> {service.durationMinutes} min
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 border-t border-border pt-3">
                    <Dialog onOpenChange={(open) => { if (!open) { setEditingService(null); resetForm(); }}}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                          onClick={() => openEditDialog(service)}
                        >
                          <Pencil className="size-3" />
                          Editar
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-card border-border text-foreground">
                        <DialogHeader>
                          <DialogTitle className="text-foreground">Editar Servicio</DialogTitle>
                        </DialogHeader>
                        <div className="py-4">{renderServiceForm()}</div>
                      </DialogContent>
                    </Dialog>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-border text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-card border-border">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-foreground">Eliminar Servicio</AlertDialogTitle>
                          <AlertDialogDescription className="text-muted-foreground">
                            Esta seguro que desea eliminar el servicio "{service.name}"? Esta accion no se puede deshacer.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                            Cancelar
                          </AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => handleDelete(service.id)}
                          >
                            Eliminar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
