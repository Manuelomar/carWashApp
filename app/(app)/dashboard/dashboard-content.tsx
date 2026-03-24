"use client"

import { ClipboardList, DollarSign, Clock, Users, Ticket } from "lucide-react"
import Link from "next/link"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatCard } from "@/components/stat-card"
import { StatusBadge } from "@/components/status-badge"
import { useStore } from "@/lib/store"
import { formatMoney, formatTime } from "@/lib/format"

export function DashboardContent() {
  const { orders, employees, tickets, services } = useStore()

  // Calculate metrics from store data
  const today = new Date().toISOString().split("T")[0]
  const ordersToday = orders.filter((o) => o.createdAt.startsWith(today)).length
  const revenueToday = orders
    .filter((o) => o.createdAt.startsWith(today) && o.status === "Paid")
    .reduce((sum, o) => sum + o.total, 0)
  const pendingOrders = orders.filter((o) => o.status === "Pending" || o.status === "Washing").length
  const activeWashers = employees.filter((e) => e.role === "Washer" && e.active).length
  const queuedTickets = tickets.filter((t) => t.status === "Queued").length

  // Get recent orders
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  // Calculate top services
  const serviceCount: Record<string, number> = {}
  orders.forEach((order) => {
    order.services.forEach((s) => {
      serviceCount[s.serviceName] = (serviceCount[s.serviceName] || 0) + 1
    })
  })
  const topServices = Object.entries(serviceCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)

  // Weekly revenue calculated from actual orders data
  const weeklyRevenue = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const dateStr = d.toISOString().split("T")[0]
    let dayName = d.toLocaleDateString("es-ES", { weekday: "short" })
    // Remove trailing dot if it exists (e.g., 'sáb.')
    dayName = dayName.replace('.', '')
    
    const amount = orders
      .filter((o) => o.createdAt.startsWith(dateStr) && o.status === "Paid")
      .reduce((sum, o) => sum + o.total, 0)
      
    return { 
      day: dayName.charAt(0).toUpperCase() + dayName.slice(1), 
      amount 
    }
  })

  return (
    <div className="flex flex-col gap-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Ordenes Hoy"
          value={String(ordersToday || orders.length)}
          icon={ClipboardList}
          description="Total de ordenes del dia"
        />
        <StatCard
          title="Ingresos Hoy"
          value={formatMoney(revenueToday || orders.filter((o) => o.status === "Paid").reduce((s, o) => s + o.total, 0))}
          icon={DollarSign}
          description="Ingresos del dia"
        />
        <StatCard
          title="Pendientes"
          value={String(pendingOrders)}
          icon={Clock}
          description="Ordenes por atender"
        />
        <Link href="/tickets">
          <StatCard
            title="Turnos en Cola"
            value={String(queuedTickets)}
            icon={Ticket}
            description="Clientes esperando"
          />
        </Link>
        <StatCard
          title="Lavadores Activos"
          value={String(activeWashers)}
          icon={Users}
          description="Empleados disponibles"
        />
      </div>

      {/* Charts + Top Services */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Weekly Revenue Chart */}
        <Card className="border-border bg-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-foreground">Ingresos Semanales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyRevenue}>
                  <XAxis
                    dataKey="day"
                    stroke="#a0a0a0"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#a0a0a0"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value: number) => `${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(220, 38, 38, 0.08)" }}
                    contentStyle={{
                      backgroundColor: "#1a1a1a",
                      border: "1px solid #2a2a2a",
                      borderRadius: "8px",
                      color: "#f0f0f0",
                    }}
                    formatter={(value: number) => [formatMoney(value), "Ingresos"]}
                  />
                  <Bar
                    dataKey="amount"
                    fill="#dc2626"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Services */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-foreground">Servicios Populares</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              {topServices.length === 0 ? (
                <p className="text-sm text-muted-foreground">No hay datos aun</p>
              ) : (
                topServices.map((service, i) => (
                  <div key={service.name} className="flex items-center gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                      {i + 1}
                    </div>
                    <div className="flex flex-1 flex-col">
                      <span className="text-sm font-medium text-foreground">{service.name}</span>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${(service.count / topServices[0].count) * 100}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">{service.count}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">Ordenes Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Codigo</TableHead>
                <TableHead className="text-muted-foreground">Cliente</TableHead>
                <TableHead className="text-muted-foreground">Vehiculo</TableHead>
                <TableHead className="text-muted-foreground">Hora</TableHead>
                <TableHead className="text-muted-foreground">Total</TableHead>
                <TableHead className="text-muted-foreground">Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id} className="border-border hover:bg-muted/50">
                  <TableCell>
                    <Link href={`/orders/${order.id}`} className="font-mono text-sm font-medium text-primary hover:underline">
                      {order.orderCode}
                    </Link>
                  </TableCell>
                  <TableCell className="text-foreground">{order.customerName || "Sin cliente"}</TableCell>
                  <TableCell className="text-muted-foreground">{order.vehiclePlate}</TableCell>
                  <TableCell className="text-muted-foreground">{formatTime(order.createdAt)}</TableCell>
                  <TableCell className="font-medium text-foreground">{formatMoney(order.total)}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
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
