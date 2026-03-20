"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus, Pencil, Trash2 } from "lucide-react"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { StatusBadge } from "@/components/status-badge"
import { useStore } from "@/lib/store"
import { formatMoney, formatDateTime } from "@/lib/format"
import type { OrderStatus, Order } from "@/lib/types"

const statusFilters: { label: string; value: OrderStatus | "All" }[] = [
  { label: "Todos", value: "All" },
  { label: "Pendientes", value: "Pending" },
  { label: "Lavando", value: "Washing" },
  { label: "Terminados", value: "Finished" },
  { label: "Pagados", value: "Paid" },
  { label: "Cancelados", value: "Canceled" },
]

export function OrdersList() {
  const { orders, employees, updateOrder, updateOrderStatus, deleteOrder } = useStore()
  const [activeFilter, setActiveFilter] = useState<OrderStatus | "All">("All")
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)
  
  // Edit form state
  const [editStatus, setEditStatus] = useState<OrderStatus>("Pending")
  const [editEmployeeId, setEditEmployeeId] = useState<string>("")

  const filteredOrders = activeFilter === "All"
    ? orders
    : orders.filter((o) => o.status === activeFilter)

  const washers = employees.filter((e) => e.role === "Washer" && e.active)

  const openEditDialog = (order: Order) => {
    setEditingOrder(order)
    setEditStatus(order.status)
    setEditEmployeeId(order.assignedToEmployeeId || "")
  }

  const handleSaveEdit = () => {
    if (!editingOrder) return

    const employee = employees.find((e) => e.id === editEmployeeId)
    updateOrder(editingOrder.id, {
      status: editStatus,
      assignedToEmployeeId: editEmployeeId || undefined,
      assignedToEmployeeName: employee?.fullName || undefined,
    })
    setEditingOrder(null)
  }

  const handleDelete = (id: string) => {
    deleteOrder(id)
  }

  const handleQuickStatusChange = (orderId: string, status: OrderStatus) => {
    updateOrderStatus(orderId, status)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Cola de Ordenes</h2>
          <p className="text-sm text-muted-foreground">{orders.length} ordenes en total</p>
        </div>
        <Link href="/orders/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="size-4" />
            Nueva Orden
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Tabs value={activeFilter} onValueChange={(v) => setActiveFilter(v as OrderStatus | "All")}>
        <TabsList className="bg-muted">
          {statusFilters.map((f) => (
            <TabsTrigger
              key={f.value}
              value={f.value}
              className="text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Table */}
      <Card className="border-border bg-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Codigo</TableHead>
                <TableHead className="text-muted-foreground">Cliente</TableHead>
                <TableHead className="text-muted-foreground">Vehiculo</TableHead>
                <TableHead className="text-muted-foreground">Asignado a</TableHead>
                <TableHead className="text-muted-foreground">Total</TableHead>
                <TableHead className="text-muted-foreground">Fecha</TableHead>
                <TableHead className="text-muted-foreground">Estado</TableHead>
                <TableHead className="text-muted-foreground">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                    No hay ordenes con este filtro
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => (
                  <TableRow key={order.id} className="border-border hover:bg-muted/50">
                    <TableCell>
                      <Link href={`/orders/${order.id}`} className="font-mono text-sm font-medium text-primary hover:underline">
                        {order.orderCode}
                      </Link>
                    </TableCell>
                    <TableCell className="text-foreground">{order.customerName || "Sin cliente"}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-foreground">{order.vehiclePlate}</span>
                        <span className="text-xs text-muted-foreground">{order.vehicleDescription}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.assignedToEmployeeName || "Sin asignar"}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{formatMoney(order.total)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDateTime(order.createdAt)}</TableCell>
                    <TableCell>
                      <Select
                        value={order.status}
                        onValueChange={(v) => handleQuickStatusChange(order.id, v as OrderStatus)}
                      >
                        <SelectTrigger className="w-32 border-none bg-transparent p-0 h-auto">
                          <StatusBadge status={order.status} />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border text-foreground">
                          <SelectItem value="Pending">Pendiente</SelectItem>
                          <SelectItem value="Washing">Lavando</SelectItem>
                          <SelectItem value="Finished">Terminado</SelectItem>
                          <SelectItem value="Paid">Pagado</SelectItem>
                          <SelectItem value="Canceled">Cancelado</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog onOpenChange={(open) => { if (!open) setEditingOrder(null); }}>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-muted-foreground hover:bg-muted hover:text-foreground"
                              onClick={() => openEditDialog(order)}
                            >
                              <Pencil className="size-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-card border-border text-foreground">
                            <DialogHeader>
                              <DialogTitle className="text-foreground">Editar Orden {order.orderCode}</DialogTitle>
                            </DialogHeader>
                            <div className="flex flex-col gap-4">
                              <div className="flex flex-col gap-2">
                                <Label className="text-muted-foreground">Estado</Label>
                                <Select value={editStatus} onValueChange={(v) => setEditStatus(v as OrderStatus)}>
                                  <SelectTrigger className="bg-muted text-foreground">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="bg-card border-border text-foreground">
                                    <SelectItem value="Pending">Pendiente</SelectItem>
                                    <SelectItem value="Washing">Lavando</SelectItem>
                                    <SelectItem value="Finished">Terminado</SelectItem>
                                    <SelectItem value="Paid">Pagado</SelectItem>
                                    <SelectItem value="Canceled">Cancelado</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="flex flex-col gap-2">
                                <Label className="text-muted-foreground">Asignar a Lavador</Label>
                                <Select value={editEmployeeId} onValueChange={setEditEmployeeId}>
                                  <SelectTrigger className="bg-muted text-foreground">
                                    <SelectValue placeholder="Sin asignar" />
                                  </SelectTrigger>
                                  <SelectContent className="bg-card border-border text-foreground">
                                    <SelectItem value="none">Sin asignar</SelectItem>
                                    {washers.map((w) => (
                                      <SelectItem key={w.id} value={w.id}>{w.fullName}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <Button
                                className="bg-primary text-primary-foreground hover:bg-primary/90"
                                onClick={handleSaveEdit}
                              >
                                Guardar Cambios
                              </Button>
                            </div>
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
                              <AlertDialogTitle className="text-foreground">Eliminar Orden</AlertDialogTitle>
                              <AlertDialogDescription className="text-muted-foreground">
                                Esta seguro que desea eliminar la orden "{order.orderCode}"? Esta accion no se puede deshacer.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                                Cancelar
                              </AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => handleDelete(order.id)}
                              >
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
