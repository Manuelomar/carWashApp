"use client"

import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TopBar } from "@/components/top-bar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useStore } from "@/lib/store"
import { formatMoney } from "@/lib/format"
import { useMemo, useState, useEffect } from "react"

const COLORS = ["#dc2626", "#ef4444", "#f87171", "#fca5a5", "#fee2e2"]

export default function ReportsPage() {
  const { orders, employees, payments, services } = useStore()

  // Backend-provided report data
  const [serviceData, setServiceData] = useState<{name: string, count: number, total: number}[]>([])
  const [employeeData, setEmployeeData] = useState<{name: string, ordenes: number, ingresos: number}[]>([])

  useEffect(() => {
    import("@/lib/api").then(({ api }) => {
      api.get<any[]>("/reports/by-service").then(data => {
        setServiceData(data.map(d => ({ 
          name: d.name || 'Desconocido', 
          count: parseInt(d.count || '0', 10), 
          total: parseFloat(d.total || '0') 
        })))
      }).catch(console.error)
      
      api.get<any[]>("/reports/by-employee").then(data => {
        setEmployeeData(data.map(d => ({ 
          name: d.name ? d.name.split(" ")[0] : 'No Asignado', 
          ordenes: parseInt(d.count || '0', 10), 
          ingresos: parseFloat(d.total || '0') 
        })))
      }).catch(console.error)
    })
  }, [])

  // Payment method breakdown
  const paymentMethodData = useMemo(() => [
    { name: "Efectivo", value: payments.filter((p) => p.method === "Cash").reduce((acc, p) => acc + p.amount, 0) },
    { name: "Tarjeta", value: payments.filter((p) => p.method === "Card").reduce((acc, p) => acc + p.amount, 0) },
    { name: "Transferencia", value: payments.filter((p) => p.method === "Transfer").reduce((acc, p) => acc + p.amount, 0) },
  ].filter((d) => d.value > 0), [payments])

  // Revenue by status
  const statusData = useMemo(() => [
    { name: "Pagado", value: orders.filter((o) => o.status === "Paid").reduce((acc, o) => acc + o.total, 0) },
    { name: "Pendiente", value: orders.filter((o) => o.status === "Pending").reduce((acc, o) => acc + o.total, 0) },
    { name: "Lavando", value: orders.filter((o) => o.status === "Washing").reduce((acc, o) => acc + o.total, 0) },
    { name: "Terminado", value: orders.filter((o) => o.status === "Finished").reduce((acc, o) => acc + o.total, 0) },
  ], [orders])

  // Weekly Revenue (Calculated from orders in the last 7 days)
  const weeklyRevenue = useMemo(() => {
    const days = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"]
    const data = days.map(day => ({ day, amount: 0 }))
    
    orders.forEach(order => {
      const date = new Date(order.createdAt)
      const dayIndex = date.getDay()
      data[dayIndex].amount += order.total
    })
    
    return data
  }, [orders])

  return (
    <>
      <TopBar title="Reportes" />
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="text-xl font-bold text-foreground">Reportes</h2>
            <p className="text-sm text-muted-foreground">Analisis de ventas, servicios y productividad</p>
          </div>

          <Tabs defaultValue="sales">
            <TabsList className="bg-muted">
              <TabsTrigger value="sales" className="text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Ventas
              </TabsTrigger>
              <TabsTrigger value="services" className="text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Servicios
              </TabsTrigger>
              <TabsTrigger value="employees" className="text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Empleados
              </TabsTrigger>
            </TabsList>

            {/* Sales Tab */}
            <TabsContent value="sales" className="mt-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card className="border-border bg-card">
                  <CardHeader>
                    <CardTitle className="text-foreground">Ingresos Semanales</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={weeklyRevenue}>
                          <XAxis dataKey="day" stroke="#a0a0a0" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="#a0a0a0" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
                          <Tooltip
                            cursor={{ fill: "rgba(220, 38, 38, 0.08)" }}
                            contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#f0f0f0" }}
                            formatter={(value: number) => [formatMoney(value), "Ingresos"]}
                          />
                          <Bar dataKey="amount" fill="#dc2626" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border bg-card">
                  <CardHeader>
                    <CardTitle className="text-foreground">Metodos de Pago</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex h-[300px] items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={paymentMethodData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {paymentMethodData.map((_, i) => (
                              <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#f0f0f0" }}
                            formatter={(value: number) => [formatMoney(value), "Total"]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border bg-card lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="text-foreground">Ingresos por Estado de Orden</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[250px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={statusData} layout="vertical">
                          <XAxis type="number" stroke="#a0a0a0" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v: number) => formatMoney(v)} />
                          <YAxis type="category" dataKey="name" stroke="#a0a0a0" fontSize={12} tickLine={false} axisLine={false} width={80} />
                          <Tooltip
                            cursor={{ fill: "rgba(220, 38, 38, 0.08)" }}
                            contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#f0f0f0" }}
                            formatter={(value: number) => [formatMoney(value), "Ingresos"]}
                          />
                          <Bar dataKey="value" fill="#dc2626" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services" className="mt-6">
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Servicios Mas Solicitados</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={serviceData}>
                        <XAxis dataKey="name" stroke="#a0a0a0" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#a0a0a0" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip
                          cursor={{ fill: "rgba(220, 38, 38, 0.08)" }}
                          contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#f0f0f0" }}
                        />
                        <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Employees Tab */}
            <TabsContent value="employees" className="mt-6">
              <Card className="border-border bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Productividad de Lavadores</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={employeeData}>
                        <XAxis dataKey="name" stroke="#a0a0a0" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#a0a0a0" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip
                          cursor={{ fill: "rgba(220, 38, 38, 0.08)" }}
                          contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "8px", color: "#f0f0f0" }}
                        />
                        <Bar dataKey="ordenes" fill="#f87171" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}
