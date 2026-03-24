"use client"

import { DollarSign, CreditCard, Banknote, ArrowRightLeft, Receipt } from "lucide-react"
import { TopBar } from "@/components/top-bar"
import { StatCard } from "@/components/stat-card"
import { StatusBadge } from "@/components/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStore } from "@/lib/store"
import { formatMoney, formatTime, formatDateTime } from "@/lib/format"

export default function CashierPage() {
  const { orders, payments, cashRegisterSessions, openCashRegister, closeCashRegister } = useStore()
  const activeSession = cashRegisterSessions.find(s => s.status === 'open')
  const pendingPayment = orders.filter((o) => o.status === "Finished")
  const todayPayments = payments

  const totalCash = todayPayments
    .filter((p) => p.method === "Cash")
    .reduce((acc, p) => acc + p.amount, 0)
  const totalCard = todayPayments
    .filter((p) => p.method === "Card")
    .reduce((acc, p) => acc + p.amount, 0)
  const totalTransfer = todayPayments
    .filter((p) => p.method === "Transfer")
    .reduce((acc, p) => acc + p.amount, 0)

  return (
    <>
      <TopBar title="Caja" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-6">
          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total del Dia"
              value={formatMoney(totalCash + totalCard + totalTransfer)}
              icon={DollarSign}
            />
            <StatCard
              title="Efectivo"
              value={formatMoney(totalCash)}
              icon={Banknote}
            />
            <StatCard
              title="Tarjeta"
              value={formatMoney(totalCard)}
              icon={CreditCard}
            />
            <StatCard
              title="Transferencia"
              value={formatMoney(totalTransfer)}
              icon={ArrowRightLeft}
            />
          </div>

          {/* Pending Payment Orders */}
          <Card className="border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-foreground">Cobros Pendientes</CardTitle>
              <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {pendingPayment.length}
              </span>
            </CardHeader>
            <CardContent>
              {pendingPayment.length === 0 ? (
                <p className="py-8 text-center text-muted-foreground">No hay cobros pendientes</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {pendingPayment.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between rounded-lg border border-border bg-muted p-4"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-medium text-primary">{order.orderCode}</span>
                          <StatusBadge status={order.status} />
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {order.customerName} - {order.vehiclePlate}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-lg font-bold text-foreground">{formatMoney(order.total)}</span>
                        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                          <Receipt className="size-4" />
                          Cobrar
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment History */}
          <Card className="border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-foreground">Historial de Pagos</CardTitle>
              {activeSession ? (
                <Button 
                  variant="outline" 
                  className="border-red-900 text-red-500 hover:bg-red-950 hover:text-red-400"
                  onClick={() => {
                    closeCashRegister(activeSession.id, { closingBalance: totalCash + totalCard + totalTransfer })
                      .then(() => alert('Caja cerrada exitosamente'))
                      .catch(e => alert(e.message))
                  }}
                >
                  Cerrar Caja
                </Button>
              ) : (
                <Button 
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => {
                    openCashRegister({ openingBalance: 0 })
                      .then(() => alert('Caja abierta exitosamente'))
                      .catch(e => alert(e.message))
                  }}
                >
                  Abrir Caja
                </Button>
              )}
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Orden</TableHead>
                    <TableHead className="text-muted-foreground">Metodo</TableHead>
                    <TableHead className="text-muted-foreground">Monto</TableHead>
                    <TableHead className="text-muted-foreground">Referencia</TableHead>
                    <TableHead className="text-muted-foreground">Cajero</TableHead>
                    <TableHead className="text-muted-foreground">Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {todayPayments.map((payment) => (
                    <TableRow key={payment.id} className="border-border hover:bg-muted/50">
                      <TableCell className="font-mono text-sm font-medium text-primary">
                        {payment.orderCode}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          payment.method === "Cash" ? "bg-[#052e16] text-[#4ade80]" :
                          payment.method === "Card" ? "bg-[#1e3a5f] text-[#93c5fd]" :
                          "bg-[#3b1f54] text-[#c084fc]"
                        }`}>
                          {payment.method === "Cash" ? "Efectivo" :
                           payment.method === "Card" ? "Tarjeta" : "Transferencia"}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-foreground">{formatMoney(payment.amount)}</TableCell>
                      <TableCell className="text-muted-foreground">{payment.reference || "-"}</TableCell>
                      <TableCell className="text-muted-foreground">{payment.cashierName}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDateTime(payment.paidAt)}</TableCell>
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
