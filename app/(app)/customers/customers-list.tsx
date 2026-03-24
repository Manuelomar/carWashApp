"use client"

import { useState } from "react"
import { Plus, Search, Phone, Mail, Pencil, Trash2 } from "lucide-react"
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
import { useStore } from "@/lib/store"
import { formatDate } from "@/lib/format"
import type { Customer } from "@/lib/types"

export function CustomersList() {
  const { customers, vehicles, addCustomer, updateCustomer, deleteCustomer } = useStore()
  const [search, setSearch] = useState("")
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)

  // Form state
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [documentId, setDocumentId] = useState("")
  const [isDirty, setIsDirty] = useState(false)
  const isFormValid = !!fullName.trim() && !!email.trim()

  const resetForm = () => {
    setFullName("")
    setPhone("")
    setEmail("")
    setDocumentId("")
    setIsDirty(false)
  }

  const openEditDialog = (customer: Customer) => {
    setEditingCustomer(customer)
    setFullName(customer.fullName)
    setPhone(customer.phone || "")
    setEmail(customer.email || "")
    setDocumentId(customer.documentId || "")
  }

  const handleSave = async () => {
    if (!isFormValid) return

    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, {
          fullName,
          phone: phone || undefined,
          email: email || undefined,
          documentId: documentId || undefined,
        })
        setEditingCustomer(null)
      } else {
        await addCustomer({
          fullName,
          phone: phone || undefined,
          email: email || undefined,
          documentId: documentId || undefined,
        })
        setIsAddOpen(false)
      }
      resetForm()
    } catch (error) {
      // Error is handled globally by api.ts SweetAlert
    }
  }

  const handleDelete = (id: string) => {
    deleteCustomer(id)
  }

  const filtered = customers.filter(
    (c) =>
      c.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  )

  const renderCustomerForm = () => (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Nombre Completo</Label>
        <Input
          className={`bg-muted text-foreground ${!fullName.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
          placeholder="Nombre del cliente"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value)
            setIsDirty(true)
          }}
        />
        {!fullName.trim() && isDirty && <span className="text-xs text-destructive">Este campo es requerido</span>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Telefono</Label>
          <Input
            className="bg-muted text-foreground"
            placeholder="809-555-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Email</Label>
          <Input
            className={`bg-muted text-foreground ${!email.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
            placeholder="email@ejemplo.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setIsDirty(true)
            }}
          />
          {!email.trim() && isDirty && <span className="text-xs text-destructive">Este campo es requerido</span>}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Cedula (opcional)</Label>
        <Input
          className="bg-muted text-foreground"
          placeholder="001-0000000-0"
          value={documentId}
          onChange={(e) => setDocumentId(e.target.value)}
        />
      </div>
      <Button
        type="submit"
        className="bg-primary text-primary-foreground hover:bg-primary/90"
        disabled={!isFormValid}
      >
        {editingCustomer ? "Guardar Cambios" : "Guardar Cliente"}
      </Button>
    </form>
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Clientes</h2>
          <p className="text-sm text-muted-foreground">{customers.length} clientes registrados</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="size-4" />
              Nuevo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-foreground">
            <DialogHeader>
              <DialogTitle className="text-foreground">Nuevo Cliente</DialogTitle>
            </DialogHeader>
            <div className="py-4">{renderCustomerForm()}</div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre, telefono o email..."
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
                <TableHead className="text-muted-foreground">Nombre</TableHead>
                <TableHead className="text-muted-foreground">Contacto</TableHead>
                <TableHead className="text-muted-foreground">Cedula</TableHead>
                <TableHead className="text-muted-foreground">Vehiculos</TableHead>
                <TableHead className="text-muted-foreground">Registro</TableHead>
                <TableHead className="text-muted-foreground">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((customer) => {
                const customerVehicles = vehicles.filter((v) => v.customerId === customer.id)
                return (
                  <TableRow key={customer.id} className="border-border hover:bg-muted/50">
                    <TableCell className="font-medium text-foreground">{customer.fullName}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        {customer.phone && (
                          <span className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Phone className="size-3" /> {customer.phone}
                          </span>
                        )}
                        {customer.email && (
                          <span className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Mail className="size-3" /> {customer.email}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{customer.documentId || "-"}</TableCell>
                    <TableCell>
                      <span className="text-sm font-medium text-primary">{customerVehicles.length}</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(customer.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog onOpenChange={(open) => { if (!open) { setEditingCustomer(null); resetForm(); }}}>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-muted-foreground hover:bg-muted hover:text-foreground"
                              onClick={() => openEditDialog(customer)}
                            >
                              <Pencil className="size-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-card border-border text-foreground">
                            <DialogHeader>
                              <DialogTitle className="text-foreground">Editar Cliente</DialogTitle>
                            </DialogHeader>
                            <div className="py-4">{renderCustomerForm()}</div>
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
                              <AlertDialogTitle className="text-foreground">Eliminar Cliente</AlertDialogTitle>
                              <AlertDialogDescription className="text-muted-foreground">
                                Esta seguro que desea eliminar a "{customer.fullName}"? Esta accion no se puede deshacer.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                                Cancelar
                              </AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => handleDelete(customer.id)}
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
    </div>
  )
}
