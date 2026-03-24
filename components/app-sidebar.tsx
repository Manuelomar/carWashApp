"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Car,
  Sparkles,
  DollarSign,
  UserCog,
  Package,
  BarChart3,
  Droplets,
  Ticket,
  Key,
  LogOut,
} from "lucide-react"
import { toast } from "sonner"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar"

const mainNavItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Turnos", url: "/tickets", icon: Ticket },
  { title: "Ordenes", url: "/orders", icon: ClipboardList },
  { title: "Caja", url: "/cashier", icon: DollarSign },
]

const managementNavItems = [
  { title: "Clientes", url: "/customers", icon: Users },
  { title: "Vehiculos", url: "/vehicles", icon: Car },
  { title: "Empleados", url: "/employees", icon: UserCog },
]

const catalogNavItems = [
  { title: "Servicios", url: "/catalog/services", icon: Sparkles },
  { title: "Extras", url: "/catalog/extras", icon: Sparkles },
  { title: "Paquetes", url: "/catalog/packages", icon: Package },
]

const systemNavItems = [
  { title: "Inventario", url: "/inventory", icon: Package },
  { title: "Reportes", url: "/reports", icon: BarChart3 },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
            <Droplets className="size-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-sidebar-foreground">AutoWash</span>
            <span className="text-xs text-muted-foreground">Car Wash System</span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url || pathname.startsWith(item.url + "/")}
                    tooltip={item.title}
                  >
                    <Link href={item.url}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Gestion</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {managementNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url || pathname.startsWith(item.url + "/")}
                    tooltip={item.title}
                  >
                    <Link href={item.url}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Catalogo</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {catalogNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url || pathname.startsWith(item.url + "/")}
                    tooltip={item.title}
                  >
                    <Link href={item.url}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Sistema</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {systemNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url || pathname.startsWith(item.url + "/")}
                    tooltip={item.title}
                  >
                    <Link href={item.url}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              RD
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-sidebar-foreground">Roberto Diaz</span>
              <span className="text-xs text-muted-foreground">Admin</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const token = localStorage.getItem("auth_token");
                if (token) {
                  navigator.clipboard.writeText(token);
                  toast.success("Token copiado al portapapeles");
                } else {
                  toast.error("No hay token disponible");
                }
              }}
              className="text-muted-foreground hover:text-foreground"
              title="Copiar Token JWT"
            >
              <Key className="size-4" />
            </button>
            <button
              onClick={() => {
                localStorage.removeItem("auth_token");
                window.location.href = "/login";
              }}
              className="text-muted-foreground hover:text-destructive transition-colors"
              title="Cerrar Sesión"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
