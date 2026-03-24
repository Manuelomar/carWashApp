"use client"

import { useState } from "react"
import { Plus, ToggleLeft, ToggleRight, Pencil, Trash2 } from "lucide-react"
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
import { Switch } from "@/components/ui/switch"
import { useStore } from "@/lib/store"
import { formatMoney } from "@/lib/format"
import type { Extra } from "@/lib/types"

export default function ExtrasPage() {
  const { extras, addExtra, updateExtra, deleteExtra } = useStore()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingExtra, setEditingExtra] = useState<Extra | null>(null)

  // Form state
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [active, setActive] = useState(true)
  const [isDirty, setIsDirty] = useState(false)
  const isFormValid = !!name.trim() && !!price.toString().trim()

  const resetForm = () => {
    setName("")
    setPrice("")
    setActive(true)
    setIsDirty(false)
  }

  const openEditDialog = (extra: Extra) => {
    setEditingExtra(extra)
    setName(extra.name)
    setPrice(extra.price.toString())
    setActive(extra.active)
  }

  const handleSave = async () => {
    if (!isFormValid) return

    try {
      if (editingExtra) {
        await updateExtra(editingExtra.id, {
          name,
          price: parseFloat(price),
          active,
        })
        setEditingExtra(null)
      } else {
        await addExtra({
          name,
          price: parseFloat(price),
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
    deleteExtra(id)
  }

  const toggleActive = (extra: Extra) => {
    updateExtra(extra.id, { active: !extra.active })
  }

  const renderExtraForm = () => (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Nombre</Label>
        <Input
          className={`bg-muted text-foreground ${!name.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
          placeholder="Nombre del extra"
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
      <div className="flex items-center justify-between">
        <Label className="text-muted-foreground">Activo</Label>
        <Switch checked={active} onCheckedChange={setActive} />
      </div>
      <Button
        type="submit"
        className="bg-primary text-primary-foreground hover:bg-primary/90"
        disabled={!isFormValid}
      >
        {editingExtra ? "Guardar Cambios" : "Guardar"}
      </Button>
    </form>
  )

  return (
    <>
      <TopBar title="Extras" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">Catalogo de Extras</h2>
              <p className="text-sm text-muted-foreground">{extras.length} extras configurados</p>
            </div>
            <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="size-4" />
                  Nuevo Extra
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border text-foreground">
                <DialogHeader>
                  <DialogTitle className="text-foreground">Nuevo Extra</DialogTitle>
                </DialogHeader>
                <div className="py-4">{renderExtraForm()}</div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {extras.map((extra) => (
              <Card key={extra.id} className="border-border bg-card">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-foreground">{extra.name}</h3>
                      <span className="text-lg font-bold text-primary">{formatMoney(extra.price)}</span>
                    </div>
                    <button onClick={() => toggleActive(extra)} className="focus:outline-none">
                      {extra.active ? (
                        <ToggleRight className="size-5 text-[#4ade80]" />
                      ) : (
                        <ToggleLeft className="size-5 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center gap-2 border-t border-border pt-3">
                    <Dialog onOpenChange={(open) => { if (!open) { setEditingExtra(null); resetForm(); }}}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                          onClick={() => openEditDialog(extra)}
                        >
                          <Pencil className="size-3" />
                          Editar
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-card border-border text-foreground">
                        <DialogHeader>
                          <DialogTitle className="text-foreground">Editar Extra</DialogTitle>
                        </DialogHeader>
                        <div className="py-4">{renderExtraForm()}</div>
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
                          <AlertDialogTitle className="text-foreground">Eliminar Extra</AlertDialogTitle>
                          <AlertDialogDescription className="text-muted-foreground">
                            Esta seguro que desea eliminar el extra "{extra.name}"? Esta accion no se puede deshacer.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                            Cancelar
                          </AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => handleDelete(extra.id)}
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
