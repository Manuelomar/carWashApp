"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2 } from "lucide-react"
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
import type { Employee, Role, CommissionType } from "@/lib/types"

const roleColors: Record<string, string> = {
  Admin: "bg-[#450a0a] text-[#f87171]",
  Cashier: "bg-[#1e3a5f] text-[#93c5fd]",
  Washer: "bg-[#052e16] text-[#4ade80]",
  Manager: "bg-[#3b1f54] text-[#c084fc]",
}

const roleLabels: Record<string, string> = {
  Admin: "Administrador",
  Cashier: "Cajero",
  Washer: "Lavador",
  Manager: "Gerente",
}

export default function EmployeesPage() {
  const { employees, orders, addEmployee, updateEmployee, deleteEmployee } = useStore()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)

  // Form state
  const [fullName, setFullName] = useState("")
  const [role, setRole] = useState<Role>("Washer")
  const [active, setActive] = useState(true)
  const [commissionType, setCommissionType] = useState<CommissionType | "">("")
  const [commissionValue, setCommissionValue] = useState("")
  const [isDirty, setIsDirty] = useState(false)
  const isFormValid = !!fullName.trim()

  const resetForm = () => {
    setFullName("")
    setRole("Washer")
    setActive(true)
    setCommissionType("")
    setCommissionValue("")
    setIsDirty(false)
  }

  const openEditDialog = (employee: Employee) => {
    setEditingEmployee(employee)
    setFullName(employee.fullName)
    setRole(employee.role)
    setActive(employee.active)
    setCommissionType(employee.commissionType || "")
    setCommissionValue(employee.commissionValue?.toString() || "")
  }

  const handleSave = async () => {
    if (!isFormValid) return

    const data: Omit<Employee, "id"> = {
      fullName,
      role,
      active,
      commissionType: commissionType as CommissionType | undefined,
      commissionValue: commissionValue ? parseFloat(commissionValue) : undefined,
    }

    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, data)
        setEditingEmployee(null)
      } else {
        await addEmployee(data)
        setIsAddOpen(false)
      }
      resetForm()
    } catch (error) {
      // Error handled by sweetalert
    }
  }

  const handleDelete = (id: string) => {
    deleteEmployee(id)
  }

  const toggleActive = (employee: Employee) => {
    updateEmployee(employee.id, { active: !employee.active })
  }

  const getOrderCount = (empId: string) =>
    orders.filter((o) => o.assignedToEmployeeId === empId).length

  const renderEmployeeForm = () => (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Nombre Completo</Label>
        <Input
          className={`bg-muted text-foreground ${!fullName.trim() && isDirty ? "border-destructive focus-visible:ring-destructive" : ""}`}
          placeholder="Nombre del empleado"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value)
            setIsDirty(true)
          }}
        />
        {!fullName.trim() && isDirty && <span className="text-xs text-destructive">El nombre es requerido</span>}
      </div>
      <div className="flex flex-col gap-2">
        <Label className="text-muted-foreground">Rol</Label>
        <Select value={role} onValueChange={(v) => setRole(v as Role)}>
          <SelectTrigger className="bg-muted text-foreground">
            <SelectValue placeholder="Seleccionar rol" />
          </SelectTrigger>
          <SelectContent className="bg-card text-foreground border-border">
            <SelectItem value="Admin">Administrador</SelectItem>
            <SelectItem value="Cashier">Cajero</SelectItem>
            <SelectItem value="Washer">Lavador</SelectItem>
            <SelectItem value="Manager">Gerente</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Tipo Comision</Label>
          <Select value={commissionType} onValueChange={(v) => setCommissionType(v as CommissionType | "")}>
            <SelectTrigger className="bg-muted text-foreground">
              <SelectValue placeholder="Sin comision" />
            </SelectTrigger>
            <SelectContent className="bg-card text-foreground border-border">
              <SelectItem value="none">Sin comision</SelectItem>
              <SelectItem value="Fixed">Fija</SelectItem>
              <SelectItem value="Percent">Porcentaje</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label className="text-muted-foreground">Valor</Label>
          <Input
            className="bg-muted text-foreground"
            type="number"
            placeholder="0"
            value={commissionValue}
            onChange={(e) => setCommissionValue(e.target.value)}
            disabled={!commissionType}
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
        {editingEmployee ? "Guardar Cambios" : "Guardar"}
      </Button>
    </form>
  )

  return (
    <>
      <TopBar title="Empleados" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">Empleados</h2>
              <p className="text-sm text-muted-foreground">{employees.length} empleados registrados</p>
            </div>
            <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="size-4" />
                  Nuevo Empleado
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border text-foreground">
                <DialogHeader>
                  <DialogTitle className="text-foreground">Nuevo Empleado</DialogTitle>
                </DialogHeader>
                <div className="py-4">{renderEmployeeForm()}</div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="border-border bg-card">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Nombre</TableHead>
                    <TableHead className="text-muted-foreground">Rol</TableHead>
                    <TableHead className="text-muted-foreground">Estado</TableHead>
                    <TableHead className="text-muted-foreground">Comision</TableHead>
                    <TableHead className="text-muted-foreground">Ordenes</TableHead>
                    <TableHead className="text-muted-foreground">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((emp) => (
                    <TableRow key={emp.id} className="border-border hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                            {emp.fullName.split(" ").map((n) => n[0]).join("")}
                          </div>
                          <span className="font-medium text-foreground">{emp.fullName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${roleColors[emp.role] || ""}`}>
                          {roleLabels[emp.role] || emp.role}
                        </span>
                      </TableCell>
                      <TableCell>
                        <button onClick={() => toggleActive(emp)} className="focus:outline-none">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            emp.active ? "bg-[#052e16] text-[#4ade80]" : "bg-[#3a3a3a] text-[#d0d0d0]"
                          }`}>
                            {emp.active ? "Activo" : "Inactivo"}
                          </span>
                        </button>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {emp.commissionType
                          ? `${emp.commissionValue}${emp.commissionType === "Percent" ? "%" : " RD$"} por orden`
                          : "-"
                        }
                      </TableCell>
                      <TableCell className="font-medium text-primary">{getOrderCount(emp.id)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Dialog onOpenChange={(open) => { if (!open) { setEditingEmployee(null); resetForm(); }}}>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:bg-muted hover:text-foreground"
                                onClick={() => openEditDialog(emp)}
                              >
                                <Pencil className="size-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-card border-border text-foreground">
                              <DialogHeader>
                                <DialogTitle className="text-foreground">Editar Empleado</DialogTitle>
                              </DialogHeader>
                              <div className="py-4">{renderEmployeeForm()}</div>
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
                                <AlertDialogTitle className="text-foreground">Eliminar Empleado</AlertDialogTitle>
                                <AlertDialogDescription className="text-muted-foreground">
                                  Esta seguro que desea eliminar a "{emp.fullName}"? Esta accion no se puede deshacer.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                                  Cancelar
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  onClick={() => handleDelete(emp.id)}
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
      </div>
    </>
  )
}
