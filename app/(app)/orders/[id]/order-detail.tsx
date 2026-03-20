"use client"

import Link from "next/link"
import { ArrowLeft, User, Car, Wrench, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { StatusBadge } from "@/components/status-badge"
import { formatMoney, formatDateTime } from "@/lib/format"
import type { Order } from "@/lib/types"

export function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="flex flex-col gap-6">
      {/* Back + Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/orders">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-foreground">{order.orderCode}</h2>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-sm text-muted-foreground">{formatDateTime(order.createdAt)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {order.status === "Pending" && (
            <Button className="bg-[#422006] text-[#fbbf24] hover:bg-[#422006]/80">
              Iniciar Lavado
            </Button>
          )}
          {order.status === "Washing" && (
            <Button className="bg-[#052e16] text-[#4ade80] hover:bg-[#052e16]/80">
              Marcar Terminado
            </Button>
          )}
          {order.status === "Finished" && (
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              Cobrar
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left - Order Info */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Customer & Vehicle */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <User className="size-4 text-primary" />
                Cliente y Vehiculo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <p className="text-sm text-muted-foreground">Cliente</p>
                  <p className="font-medium text-foreground">{order.customerName || "Sin cliente"}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-sm text-muted-foreground">Vehiculo</p>
                  <p className="font-medium text-foreground">{order.vehiclePlate}</p>
                  <p className="text-sm text-muted-foreground">{order.vehicleDescription}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-sm text-muted-foreground">Asignado a</p>
                  <p className="font-medium text-foreground">{order.assignedToEmployeeName || "Sin asignar"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Services */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Wrench className="size-4 text-primary" />
                Servicios
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                {order.services.map((s) => (
                  <div key={s.serviceId} className="flex items-center justify-between rounded-lg bg-muted p-3">
                    <span className="font-medium text-foreground">{s.serviceName}</span>
                    <span className="font-medium text-foreground">{formatMoney(s.price)}</span>
                  </div>
                ))}
                {order.extras.length > 0 && (
                  <>
                    <Separator className="my-2" />
                    <p className="text-sm font-medium text-muted-foreground">Extras</p>
                    {order.extras.map((e) => (
                      <div key={e.extraId} className="flex items-center justify-between rounded-lg bg-muted p-3">
                        <span className="text-sm text-foreground">{e.extraName}</span>
                        <span className="text-sm font-medium text-foreground">{formatMoney(e.price)}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right - Summary */}
        <div>
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <DollarSign className="size-4 text-primary" />
                Resumen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-foreground">{formatMoney(order.subtotal)}</span>
                </div>
                {order.discount && order.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Descuento</span>
                    <span className="text-[#4ade80]">-{formatMoney(order.discount)}</span>
                  </div>
                )}
                {order.tax && order.tax > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Impuesto</span>
                    <span className="text-foreground">{formatMoney(order.tax)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between">
                  <span className="text-lg font-bold text-foreground">Total</span>
                  <span className="text-lg font-bold text-primary">{formatMoney(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
