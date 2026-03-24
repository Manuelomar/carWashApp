"use client"

import { useState } from "react"
import { Plus, AlertTriangle, ArrowDown, ArrowUp, Package, Pencil, Trash2 } from "lucide-react"
import { TopBar } from "@/components/top-bar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStore } from "@/lib/store"
import { formatDateTime } from "@/lib/format"
import type { InventoryItem, InventoryUnit } from "@/lib/types"

export default function InventoryPage() {
  const {
    inventoryItems,
    inventoryMovements,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    addInventoryMovement,
  } = useStore()

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isMovementOpen, setIsMovementOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)

  // Item form state
  const [name, setName] = useState("")
  const [unit, setUnit] = useState<InventoryUnit>("Unit")
  const [stock, setStock] = useState("")
  const [minStock, setMinStock] = useState("")
  const [active, setActive] = useState(true)

  // Movement form state
  const [movementItemId, setMovementItemId] = useState("")
  const [movementType, setMovementType] = useState<"In" | "Out">("In")
  const [movementQuantity, setMovementQuantity] = useState("")
  const [movementReason, setMovementReason] = useState("")
  const [isDirty, setIsDirty] = useState(false)
  const [isMovementDirty, setIsMovementDirty] = useState(false)
  const isItemValid = !!name.trim() && !!stock.toString().trim()
  const isMovementValid = !!movementItemId.trim() && !!movementQuantity.toString().trim() && !!movementReason.trim()

  const lowStockItems = inventoryItems.filter(
    (item) => item.minStock && item.stock <= item.minStock
  )

  const resetForm = () => {
    setName("")
    setUnit("Unit")
    setStock("")
    setMinStock("")
    setActive(true)
    setIsDirty(false)
  }

  const resetMovementForm = () => {
    setMovementItemId("")
    setMovementType("In")
    setMovementQuantity("")
    setMovementReason("")
    setIsMovementDirty(false)
  }

  const openEditDialog = (item: InventoryItem) => {
    setEditingItem(item)
    setName(item.name)
    setUnit(item.unit)
    setStock(item.stock.toString())
    setMinStock(item.minStock?.toString() || "")
    setActive(item.active)
  }

  const handleSave = async () => {
    if (!isItemValid) return

    const data = {
      name,
      unit,
      stock: parseInt(stock),
      minStock: minStock ? parseInt(minStock) : undefined,
      active,
    }

    try {
      if (editingItem) {
        await updateInventoryItem(editingItem.id, data)
        setEditingItem(null)
      } else {
        await addInventoryItem(data)
        setIsAddOpen(false)
      }
      resetForm()
    } catch (error) {
      // Error handled by sweetalert
    }
  }

  const handleDelete = (id: string) => {
    deleteInventoryItem(id)
  }

  const handleAddMovement = async () => {
    if (!isMovementValid) return

    const item = inventoryItems.find((i) => i.id === movementItemId)
    if (!item) return

    try {
      await addInventoryMovement({
        itemId: movementItemId,
        itemName: item.name,
        type: movementType,
        quantity: parseInt(movementQuantity),
        reason: movementReason,
      })

      setIsMovementOpen(false)
      resetMovementForm()
    } catch (error) {
      // Error handled by sweetalert
    }
  }

  const renderItemForm = () => (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Nombre</Label>
        <Input
          className={`bg-muted text-foreground ${!name.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
          placeholder="Nombre del producto"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setIsDirty(true)
          }}
        />
        {!name.trim() && isDirty && <span className="text-xs text-destructive">El nombre es requerido</span>}
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Unidad</Label>
        <Select required value={unit} onValueChange={(v) => setUnit(v as InventoryUnit)}>
          <SelectTrigger className="bg-muted text-foreground">
            <SelectValue placeholder="Unidad" />
          </SelectTrigger>
          <SelectContent className="bg-card text-foreground border-border">
            <SelectItem value="Unit">Unidad</SelectItem>
            <SelectItem value="Gallon">Galon</SelectItem>
            <SelectItem value="Bottle">Botella</SelectItem>
            <SelectItem value="Box">Caja</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Stock {editingItem ? "Actual" : "Inicial"}</Label>
          <Input
            className={`bg-muted text-foreground ${!stock.toString().trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
            type="number"
            placeholder="0"
            value={stock}
            onChange={(e) => {
              setStock(e.target.value)
              setIsDirty(true)
            }}
          />
          {!stock.toString().trim() && isDirty && <span className="text-xs text-destructive">El stock es requerido</span>}
        </div>
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Stock Minimo</Label>
          <Input
            className="bg-muted text-foreground"
            type="number"
            placeholder="0"
            value={minStock}
            onChange={(e) => setMinStock(e.target.value)}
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
        disabled={!isItemValid}
      >
        {editingItem ? "Guardar Cambios" : "Guardar"}
      </Button>
    </form>
  )

  const renderMovementForm = () => (
    <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); handleAddMovement(); }}>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Producto</Label>
        <Select required value={movementItemId} onValueChange={(v) => { setMovementItemId(v); setIsMovementDirty(true); }}>
          <SelectTrigger className={`bg-muted text-foreground ${!movementItemId.trim() && isMovementDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}>
            <SelectValue placeholder="Seleccionar producto" />
          </SelectTrigger>
          <SelectContent className="bg-card text-foreground border-border">
            {inventoryItems.filter((i) => i.active).map((item) => (
              <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!movementItemId.trim() && isMovementDirty && <span className="text-xs text-destructive">Seleccione un producto</span>}
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Tipo de Movimiento</Label>
        <Select required value={movementType} onValueChange={(v) => setMovementType(v as "In" | "Out")}>
          <SelectTrigger className="bg-muted text-foreground">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card text-foreground border-border">
            <SelectItem value="In">Entrada</SelectItem>
            <SelectItem value="Out">Salida</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Cantidad</Label>
        <Input
          className={`bg-muted text-foreground ${!movementQuantity.toString().trim() && isMovementDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
          type="number"
          placeholder="0"
          value={movementQuantity}
          onChange={(e) => {
            setMovementQuantity(e.target.value)
            setIsMovementDirty(true)
          }}
        />
        {!movementQuantity.toString().trim() && isMovementDirty && <span className="text-xs text-destructive">La cantidad es requerida</span>}
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Razon</Label>
        <Input
          className={`bg-muted text-foreground ${!movementReason.trim() && isMovementDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
          placeholder="Motivo del movimiento"
          value={movementReason}
          onChange={(e) => {
            setMovementReason(e.target.value)
            setIsMovementDirty(true)
          }}
        />
        {!movementReason.trim() && isMovementDirty && <span className="text-xs text-destructive">El motivo es requerido</span>}
      </div>
      <Button
        type="submit"
        className="bg-primary text-primary-foreground hover:bg-primary/90"
        disabled={!isMovementValid}
      >
        Registrar Movimiento
      </Button>
    </form>
  )

  return (
    <>
      <TopBar title="Inventario" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">Inventario</h2>
              <p className="text-sm text-muted-foreground">{inventoryItems.length} productos registrados</p>
            </div>
            <div className="flex gap-2">
              <Dialog open={isMovementOpen} onOpenChange={(open) => { setIsMovementOpen(open); if (!open) resetMovementForm(); }}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-border text-foreground hover:bg-muted">
                    <ArrowUp className="size-4" />
                    Movimiento
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border text-foreground">
                  <DialogHeader>
                    <DialogTitle className="text-foreground">Registrar Movimiento</DialogTitle>
                  </DialogHeader>
                  <div className="py-4">{renderMovementForm()}</div>
                </DialogContent>
              </Dialog>
              <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="size-4" />
                    Nuevo Producto
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border text-foreground">
                  <DialogHeader>
                    <DialogTitle className="text-foreground">Nuevo Producto</DialogTitle>
                  </DialogHeader>
                  <div className="py-4">{renderItemForm()}</div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {lowStockItems.length > 0 && (
            <Card className="border-[#f87171]/30 bg-[#450a0a]/30">
              <CardContent className="flex items-start gap-3 pt-0">
                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#f87171]" />
                <div>
                  <p className="font-medium text-[#f87171]">Alerta de Stock Bajo</p>
                  <p className="text-sm text-[#fca5a5]">
                    {lowStockItems.map((item) => item.name).join(", ")} {"estan"} por debajo del stock minimo.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="products">
            <TabsList className="bg-muted">
              <TabsTrigger value="products" className="text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Productos
              </TabsTrigger>
              <TabsTrigger value="movements" className="text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Movimientos
              </TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="mt-4">
              <Card className="border-border bg-card">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border hover:bg-transparent">
                        <TableHead className="text-muted-foreground">Producto</TableHead>
                        <TableHead className="text-muted-foreground">Unidad</TableHead>
                        <TableHead className="text-muted-foreground">Stock</TableHead>
                        <TableHead className="text-muted-foreground">Min. Stock</TableHead>
                        <TableHead className="text-muted-foreground">Estado</TableHead>
                        <TableHead className="text-muted-foreground">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {inventoryItems.map((item) => {
                        const isLow = item.minStock && item.stock <= item.minStock
                        return (
                          <TableRow key={item.id} className="border-border hover:bg-muted/50">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
                                  <Package className="size-4 text-primary" />
                                </div>
                                <span className="font-medium text-foreground">{item.name}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{item.unit}</TableCell>
                            <TableCell>
                              <span className={`font-bold ${isLow ? "text-[#f87171]" : "text-foreground"}`}>
                                {item.stock}
                              </span>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{item.minStock ?? "-"}</TableCell>
                            <TableCell>
                              {isLow ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#450a0a] px-2.5 py-0.5 text-xs font-medium text-[#f87171]">
                                  <AlertTriangle className="size-3" /> Bajo
                                </span>
                              ) : (
                                <span className="inline-flex rounded-full bg-[#052e16] px-2.5 py-0.5 text-xs font-medium text-[#4ade80]">
                                  OK
                                </span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Dialog onOpenChange={(open) => { if (!open) { setEditingItem(null); resetForm(); }}}>
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-muted-foreground hover:bg-muted hover:text-foreground"
                                      onClick={() => openEditDialog(item)}
                                    >
                                      <Pencil className="size-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="bg-card border-border text-foreground">
                                    <DialogHeader>
                                      <DialogTitle className="text-foreground">Editar Producto</DialogTitle>
                                    </DialogHeader>
                                    <div className="py-4">{renderItemForm()}</div>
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
                                      <AlertDialogTitle className="text-foreground">Eliminar Producto</AlertDialogTitle>
                                      <AlertDialogDescription className="text-muted-foreground">
                                        Esta seguro que desea eliminar "{item.name}"? Esta accion no se puede deshacer.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                                        Cancelar
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        onClick={() => handleDelete(item.id)}
                                      >
                                        Eliminar
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="movements" className="mt-4">
              <Card className="border-border bg-card">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border hover:bg-transparent">
                        <TableHead className="text-muted-foreground">Producto</TableHead>
                        <TableHead className="text-muted-foreground">Tipo</TableHead>
                        <TableHead className="text-muted-foreground">Cantidad</TableHead>
                        <TableHead className="text-muted-foreground">Razon</TableHead>
                        <TableHead className="text-muted-foreground">Fecha</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {inventoryMovements.map((mov) => (
                        <TableRow key={mov.id} className="border-border hover:bg-muted/50">
                          <TableCell className="font-medium text-foreground">{mov.itemName}</TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              mov.type === "In" ? "bg-[#052e16] text-[#4ade80]" : "bg-[#450a0a] text-[#f87171]"
                            }`}>
                              {mov.type === "In" ? <ArrowDown className="size-3" /> : <ArrowUp className="size-3" />}
                              {mov.type === "In" ? "Entrada" : "Salida"}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium text-foreground">{mov.quantity}</TableCell>
                          <TableCell className="text-muted-foreground">{mov.reason}</TableCell>
                          <TableCell className="text-muted-foreground">{formatDateTime(mov.date)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}
