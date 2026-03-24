"use client"

import { useState } from "react"
import { Plus, Sparkles, ToggleLeft, ToggleRight, Pencil, Trash2 } from "lucide-react"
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
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { useStore } from "@/lib/store"
import { formatMoney } from "@/lib/format"
import type { Package } from "@/lib/types"

export default function PackagesPage() {
  const { packages, services, extras, addPackage, updatePackage, deletePackage } = useStore()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingPackage, setEditingPackage] = useState<Package | null>(null)

  // Form state
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])
  const [active, setActive] = useState(true)
  const [isDirty, setIsDirty] = useState(false)
  const isFormValid = !!name.trim() && !!price.toString().trim() && selectedServices.length > 0

  const resetForm = () => {
    setName("")
    setPrice("")
    setSelectedServices([])
    setSelectedExtras([])
    setActive(true)
    setIsDirty(false)
  }

  const openEditDialog = (pkg: Package) => {
    setEditingPackage(pkg)
    setName(pkg.name)
    setPrice(pkg.price.toString())
    setSelectedServices(pkg.serviceIds)
    setSelectedExtras(pkg.extraIds)
    setActive(pkg.active)
  }

  const handleSave = async () => {
    if (!isFormValid) return

    try {
      if (editingPackage) {
        await updatePackage(editingPackage.id, {
          name,
          price: parseFloat(price),
          serviceIds: selectedServices,
          extraIds: selectedExtras,
          active,
        })
        setEditingPackage(null)
      } else {
        await addPackage({
          name,
          price: parseFloat(price),
          serviceIds: selectedServices,
          extraIds: selectedExtras,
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
    deletePackage(id)
  }

  const toggleActive = (pkg: Package) => {
    updatePackage(pkg.id, { active: !pkg.active })
  }

  const toggleService = (serviceId: string) => {
    setIsDirty(true)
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

  const getServiceNames = (ids: string[]) =>
    ids.map((id) => services.find((s) => s.id === id)?.name).filter(Boolean)

  const getExtraNames = (ids: string[]) =>
    ids.map((id) => extras.find((e) => e.id === id)?.name).filter(Boolean)

  const renderPackageForm = () => (
    <form noValidate className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Nombre</Label>
        <Input
          className={`bg-muted text-foreground ${!name.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
          placeholder="Nombre del paquete"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setIsDirty(true)
          }}
        />
        {!name.trim() && isDirty && <span className="text-xs text-destructive">El nombre es requerido</span>}
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Precio (RD$)</Label>
        <Input
          className={`bg-muted text-foreground ${!price.toString().trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
          type="number"
          placeholder="0.00"
          value={price}
          onChange={(e) => {
            setPrice(e.target.value)
            setIsDirty(true)
          }}
        />
        {!price.toString().trim() && isDirty && <span className="text-xs text-destructive">El precio es requerido</span>}
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Servicios Incluidos</Label>
        <div className={`grid grid-cols-1 gap-2 rounded-lg border ${selectedServices.length === 0 && isDirty ? "border-destructive" : "border-border"} bg-muted p-3`}>
          {services.filter((s) => s.active).map((service) => (
            <label key={service.id} className="flex items-center gap-2 text-sm text-foreground">
              <Checkbox
                checked={selectedServices.includes(service.id)}
                onCheckedChange={() => toggleService(service.id)}
              />
              {service.name} - {formatMoney(service.basePrice)}
            </label>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Extras Incluidos (opcional)</Label>
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-muted p-3">
          {extras.filter((e) => e.active).map((extra) => (
            <label key={extra.id} className="flex items-center gap-2 text-sm text-foreground">
              <Checkbox
                checked={selectedExtras.includes(extra.id)}
                onCheckedChange={() => toggleExtra(extra.id)}
              />
              {extra.name} - {formatMoney(extra.price)}
            </label>
          ))}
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
        {editingPackage ? "Guardar Cambios" : "Guardar"}
      </Button>
    </form>
  )

  return (
    <>
      <TopBar title="Paquetes" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">Paquetes</h2>
              <p className="text-sm text-muted-foreground">{packages.length} paquetes disponibles</p>
            </div>
            <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="size-4" />
                  Nuevo Paquete
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border text-foreground">
                <DialogHeader>
                  <DialogTitle className="text-foreground">Nuevo Paquete</DialogTitle>
                </DialogHeader>
                <div className="py-4">{renderPackageForm()}</div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <Card key={pkg.id} className="border-border bg-card">
                <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardTitle className="text-foreground">{pkg.name}</CardTitle>
                    <span className="text-2xl font-bold text-primary">{formatMoney(pkg.price)}</span>
                  </div>
                  <button onClick={() => toggleActive(pkg)} className="focus:outline-none">
                    {pkg.active ? (
                      <ToggleRight className="size-5 text-[#4ade80]" />
                    ) : (
                      <ToggleLeft className="size-5 text-muted-foreground" />
                    )}
                  </button>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3">
                    <div>
                      <p className="text-xs font-medium uppercase text-muted-foreground">Servicios Incluidos</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {getServiceNames(pkg.serviceIds).map((name) => (
                          <span key={name} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                            <Sparkles className="size-3" /> {name}
                          </span>
                        ))}
                      </div>
                    </div>
                    {pkg.extraIds.length > 0 && (
                      <div>
                        <p className="text-xs font-medium uppercase text-muted-foreground">Extras Incluidos</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {getExtraNames(pkg.extraIds).map((name) => (
                            <span key={name} className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 border-t border-border pt-3">
                      <Dialog onOpenChange={(open) => { if (!open) { setEditingPackage(null); resetForm(); }}}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                            onClick={() => openEditDialog(pkg)}
                          >
                            <Pencil className="size-3" />
                            Editar
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-card border-border text-foreground">
                          <DialogHeader>
                            <DialogTitle className="text-foreground">Editar Paquete</DialogTitle>
                          </DialogHeader>
                          <div className="py-4">{renderPackageForm()}</div>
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
                            <AlertDialogTitle className="text-foreground">Eliminar Paquete</AlertDialogTitle>
                            <AlertDialogDescription className="text-muted-foreground">
                              Esta seguro que desea eliminar el paquete "{pkg.name}"? Esta accion no se puede deshacer.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                              Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => handleDelete(pkg.id)}
                            >
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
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
