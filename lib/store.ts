"use client"

import { create } from "zustand"
import { api } from "./api"
import type {
  Customer,
  Vehicle,
  Service,
  Extra,
  Package,
  Employee,
  Order,
  Payment,
  InventoryItem,
  InventoryMovement,
  OrderStatus,
  Ticket,
  CashRegisterSession,
  DailyReport,
} from "./types"

// Customer Users (for portal login)
export interface CustomerUser {
  id: string
  customerId: string
  email: string
  password: string // In real app, this would be hashed
}

interface AppState {
  // Data
  customers: Customer[]
  vehicles: Vehicle[]
  services: Service[]
  extras: Extra[]
  packages: Package[]
  employees: Employee[]
  orders: Order[]
  payments: Payment[]
  inventoryItems: InventoryItem[]
  inventoryMovements: InventoryMovement[]
  customerUsers: CustomerUser[]
  tickets: Ticket[]
  cashRegisterSessions: CashRegisterSession[]
  dailyReport: DailyReport | null
  isLoading: boolean

  // Ticket counter for generating ticket numbers (fallback for local use)
  ticketCounter: number

  // Initialization
  initializeStore: () => Promise<void>

  // Actions - Customers
  addCustomer: (customer: Omit<Customer, "id" | "createdAt">) => Promise<Customer>
  updateCustomer: (id: string, data: Partial<Customer>) => Promise<void>
  deleteCustomer: (id: string) => Promise<void>

  // Actions - Vehicles
  addVehicle: (vehicle: Omit<Vehicle, "id">) => Promise<Vehicle>
  updateVehicle: (id: string, data: Partial<Vehicle>) => Promise<void>
  deleteVehicle: (id: string) => Promise<void>

  // Actions - Services
  addService: (service: Omit<Service, "id">) => Promise<Service>
  updateService: (id: string, data: Partial<Service>) => Promise<void>
  deleteService: (id: string) => Promise<void>

  // Actions - Extras
  addExtra: (extra: Omit<Extra, "id">) => Promise<Extra>
  updateExtra: (id: string, data: Partial<Extra>) => Promise<void>
  deleteExtra: (id: string) => Promise<void>

  // Actions - Packages
  addPackage: (pkg: Omit<Package, "id">) => Promise<Package>
  updatePackage: (id: string, data: Partial<Package>) => Promise<void>
  deletePackage: (id: string) => Promise<void>

  // Actions - Employees
  addEmployee: (employee: Omit<Employee, "id">) => Promise<Employee>
  updateEmployee: (id: string, data: Partial<Employee>) => Promise<void>
  deleteEmployee: (id: string) => Promise<void>

  // Actions - Orders
  addOrder: (order: Omit<Order, "id" | "orderCode" | "createdAt">) => Promise<Order>
  updateOrder: (id: string, data: Partial<Order>) => Promise<void>
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>
  deleteOrder: (id: string) => Promise<void>

  // Actions - Payments
  addPayment: (payment: Omit<Payment, "id" | "paidAt">) => Promise<Payment>

  // Actions - Inventory
  addInventoryItem: (item: Omit<InventoryItem, "id">) => Promise<InventoryItem>
  updateInventoryItem: (id: string, data: Partial<InventoryItem>) => Promise<void>
  deleteInventoryItem: (id: string) => Promise<void>
  addInventoryMovement: (movement: Omit<InventoryMovement, "id" | "date">) => InventoryMovement

  // Actions - Customer Users
  addCustomerUser: (user: Omit<CustomerUser, "id">) => CustomerUser
  getCustomerByEmail: (email: string) => CustomerUser | undefined
  
  // Actions - Tickets
  fetchTickets: () => Promise<void>
  createTicket: (ticket: Omit<Ticket, "id" | "ticketNumber" | "position" | "status" | "createdAt">) => Promise<Ticket>
  updateTicketStatus: (id: string, status: Ticket["status"]) => Promise<void>
  convertTicketToOrder: (ticketId: string, employeeId?: string) => Promise<Order | null>
  getCustomerTickets: (customerId: string) => Ticket[]
  getQueuedTickets: () => Ticket[]

  // Actions - Cash Register
  fetchCashRegisterSessions: () => Promise<void>
  openCashRegister: (data: any) => Promise<CashRegisterSession>
  closeCashRegister: (id: string, data: any) => Promise<void>

  // Actions - Reports
  fetchDailyReport: () => Promise<void>
}

// Generate unique IDs
const generateId = () => Math.random().toString(36).substring(2, 9)

export const useStore = create<AppState>((set, get) => ({
  // Initial empty data
  customers: [],
  vehicles: [],
  services: [],
  extras: [],
  packages: [],
  employees: [],
  orders: [],
  payments: [],
  inventoryItems: [],
  inventoryMovements: [],
  customerUsers: [],
  tickets: [],
  cashRegisterSessions: [],
  dailyReport: null,
  ticketCounter: 1,
  isLoading: true,

  // Initialization
  initializeStore: async () => {
    try {
      const [
        customers,
        vehicles,
        services,
        extras,
        employees,
        orders,
        inventoryItems,
        tickets,
        cashSessions,
        packages,
        payments
      ] = await Promise.all([
        api.get<Customer[]>("/customers").catch(() => []),
        api.get<Vehicle[]>("/vehicles").catch(() => []),
        api.get<Service[]>("/services").catch(() => []),
        api.get<Extra[]>("/extras").catch(() => []),
        api.get<Employee[]>("/employees").catch(() => []),
        api.get<Order[]>("/orders").catch(() => []),
        api.get<InventoryItem[]>("/inventory").catch(() => []),
        api.get<Ticket[]>("/tickets").catch(() => []),
        api.get<CashRegisterSession[]>("/cash-register").catch(() => []),
        api.get<Package[]>("/packages").catch(() => []),
        api.get<Payment[]>("/payments").catch(() => [])
      ])

      set({
        customers,
        vehicles,
        services,
        extras,
        employees,
        orders,
        inventoryItems,
        tickets,
        cashRegisterSessions: cashSessions,
        packages,
        payments,
        isLoading: false
      })
    } catch (error) {
      console.error("Failed to initialize store", error)
      set({ isLoading: false })
    }
  },

  // Customer actions
  addCustomer: async (data) => {
    const customer = await api.post<Customer>("/customers", data);
    set((state) => ({ customers: [...state.customers, customer] }))
    return customer
  },
  updateCustomer: async (id, data) => {
    const updated = await api.patch<Customer>(`/customers/${id}`, data);
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id ? { ...c, ...updated } : c
      ),
    }))
  },
  deleteCustomer: async (id) => {
    await api.delete(`/customers/${id}`);
    set((state) => ({
      customers: state.customers.filter((c) => c.id !== id),
    }))
  },

  // Vehicle actions
  addVehicle: async (data) => {
    const vehicle = await api.post<Vehicle>("/vehicles", data);
    set((state) => ({ vehicles: [...state.vehicles, vehicle] }))
    return vehicle
  },
  updateVehicle: async (id, data) => {
    const updated = await api.patch<Vehicle>(`/vehicles/${id}`, data);
    set((state) => ({
      vehicles: state.vehicles.map((v) =>
        v.id === id ? { ...v, ...updated } : v
      ),
    }))
  },
  deleteVehicle: async (id) => {
    await api.delete(`/vehicles/${id}`);
    set((state) => ({
      vehicles: state.vehicles.filter((v) => v.id !== id),
    }))
  },

  // Service actions
  addService: async (data) => {
    const service = await api.post<Service>("/services", data);
    set((state) => ({ services: [...state.services, service] }))
    return service
  },
  updateService: async (id, data) => {
    const updated = await api.patch<Service>(`/services/${id}`, data);
    set((state) => ({
      services: state.services.map((s) =>
        s.id === id ? { ...s, ...updated } : s
      ),
    }))
  },
  deleteService: async (id) => {
    await api.delete(`/services/${id}`);
    set((state) => ({
      services: state.services.filter((s) => s.id !== id),
    }))
  },

  // Extra actions
  addExtra: async (data) => {
    const extra = await api.post<Extra>("/extras", data);
    set((state) => ({ extras: [...state.extras, extra] }))
    return extra
  },
  updateExtra: async (id, data) => {
    const updated = await api.patch<Extra>(`/extras/${id}`, data);
    set((state) => ({
      extras: state.extras.map((e) =>
        e.id === id ? { ...e, ...updated } : e
      ),
    }))
  },
  deleteExtra: async (id) => {
    await api.delete(`/extras/${id}`);
    set((state) => ({
      extras: state.extras.filter((e) => e.id !== id),
    }))
  },

  // Package actions
  addPackage: async (data) => {
    const pkg = await api.post<Package>("/packages", data);
    set((state) => ({ packages: [...state.packages, pkg] }))
    return pkg
  },
  updatePackage: async (id, data) => {
    const updated = await api.patch<Package>(`/packages/${id}`, data);
    set((state) => ({
      packages: state.packages.map((p) =>
        p.id === id ? { ...p, ...updated } : p
      ),
    }))
  },
  deletePackage: async (id) => {
    await api.delete(`/packages/${id}`);
    set((state) => ({
      packages: state.packages.filter((p) => p.id !== id),
    }))
  },

  // Employee actions
  addEmployee: async (data) => {
    const employee = await api.post<Employee>("/employees", data);
    set((state) => ({ employees: [...state.employees, employee] }))
    return employee
  },
  updateEmployee: async (id, data) => {
    const updated = await api.patch<Employee>(`/employees/${id}`, data);
    set((state) => ({
      employees: state.employees.map((e) =>
        e.id === id ? { ...e, ...updated } : e
      ),
    }))
  },
  deleteEmployee: async (id) => {
    await api.delete(`/employees/${id}`);
    set((state) => ({
      employees: state.employees.filter((e) => e.id !== id),
    }))
  },

  // Order actions
  addOrder: async (data) => {
    const order = await api.post<Order>("/orders", data);
    set((state) => ({ orders: [...state.orders, order] }))
    return order
  },
  updateOrder: async (id, data) => {
    const updated = await api.patch<Order>(`/orders/${id}`, data);
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === id ? { ...o, ...updated } : o
      ),
    }))
  },
  updateOrderStatus: async (id, status) => {
    const updated = await api.patch<Order>(`/orders/${id}`, { status });
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === id ? { ...o, ...updated } : o
      ),
    }))
  },
  deleteOrder: async (id) => {
    await api.delete(`/orders/${id}`);
    set((state) => ({
      orders: state.orders.filter((o) => o.id !== id),
    }))
  },

  // Payment actions
  addPayment: async (data) => {
    const payment = await api.post<Payment>("/payments", data);
    set((state) => ({ payments: [...state.payments, payment] }))
    return payment
  },

  // Inventory actions
  addInventoryItem: async (data) => {
    const item = await api.post<InventoryItem>("/inventory", data);
    set((state) => ({ inventoryItems: [...state.inventoryItems, item] }))
    return item
  },
  updateInventoryItem: async (id, data) => {
    const updated = await api.patch<InventoryItem>(`/inventory/${id}`, data);
    set((state) => ({
      inventoryItems: state.inventoryItems.map((i) =>
        i.id === id ? { ...i, ...updated } : i
      ),
    }))
  },
  deleteInventoryItem: async (id) => {
    await api.delete(`/inventory/${id}`);
    set((state) => ({
      inventoryItems: state.inventoryItems.filter((i) => i.id !== id),
    }))
  },
  addInventoryMovement: (data) => {
    const movement: InventoryMovement = {
      ...data,
      id: generateId(),
      date: new Date().toISOString(),
    }
    // Update stock locally for now
    const item = get().inventoryItems.find((i) => i.id === data.itemId)
    if (item) {
      const newStock = data.type === "In" 
        ? item.stock + data.quantity 
        : item.stock - data.quantity
      // In a real scenario, this movement should just be an API call which triggers backend logic
      // But we'll fire the API for local state sync just in case
      get().updateInventoryItem(data.itemId, { stock: Math.max(0, newStock) })
    }
    set((state) => ({ inventoryMovements: [...state.inventoryMovements, movement] }))
    return movement
  },

  // Customer User actions (Local)
  addCustomerUser: (data) => {
    const user: CustomerUser = { ...data, id: generateId() }
    set((state) => ({ customerUsers: [...state.customerUsers, user] }))
    return user
  },
  getCustomerByEmail: (email) => {
    return get().customerUsers.find((u) => u.email.toLowerCase() === email.toLowerCase())
  },

  // Ticket actions
  fetchTickets: async () => {
    const tickets = await api.get<Ticket[]>("/tickets")
    set({ tickets })
  },
  createTicket: async (data) => {
    const ticket = await api.post<Ticket>("/tickets", data)
    set((state) => ({ tickets: [...state.tickets, ticket] }))
    return ticket
  },
  updateTicketStatus: async (id, status) => {
    const updated = await api.patch<Ticket>(`/tickets/${id}`, { status })
    set((state) => ({
      tickets: state.tickets.map((t) =>
        t.id === id ? { ...t, ...updated } : t
      ),
    }))
  },
  convertTicketToOrder: async (ticketId, employeeId) => {
    const state = get()
    const ticket = state.tickets.find((t) => t.id === ticketId)
    if (!ticket) return null

    const serviceId = ticket.serviceIds[0] // Simple mapping for now
    const employee = employeeId ? state.employees.find((e) => e.id === employeeId) : undefined

    const order = await get().addOrder({
      customerId: ticket.customerId,
      vehicleId: ticket.vehicleId,
      vehiclePlate: ticket.vehiclePlate,
      vehicleDescription: ticket.vehicleDescription,
      services: [{ serviceId, serviceName: "", price: 0 }],
      extras: ticket.extraIds.map(eid => ({ extraId: eid, extraName: "", price: 0 })),
      assignedToEmployeeId: employeeId,
      status: "Pending" as any,
      subtotal: 0,
      total: 0,
    })

    // Update ticket with order ID and status
    await get().updateTicketStatus(ticketId, "Pending")

    return order
  },
  getCustomerTickets: (customerId) => {
    return get().tickets.filter((t) => t.customerId === customerId)
  },
  getQueuedTickets: () => {
    return get().tickets.filter((t) => t.status === "Queued" || t.status === "Pending").sort((a, b) => a.position - b.position)
  },

  // Cash Register actions
  fetchCashRegisterSessions: async () => {
    const sessions = await api.get<CashRegisterSession[]>("/cash-register")
    set({ cashRegisterSessions: sessions })
  },
  openCashRegister: async (data) => {
    const session = await api.post<CashRegisterSession>("/cash-register", data)
    set((state) => ({ cashRegisterSessions: [...state.cashRegisterSessions, session] }))
    return session
  },
  closeCashRegister: async (id, data) => {
    const updated = await api.patch<CashRegisterSession>(`/cash-register/${id}`, { ...data, status: "closed", closedAt: new Date().toISOString() })
    set((state) => ({
      cashRegisterSessions: state.cashRegisterSessions.map((s) =>
        s.id === id ? { ...s, ...updated } : s
      ),
    }))
  },

  // Report actions
  fetchDailyReport: async () => {
    const report = await api.get<DailyReport>("/reports/daily")
    set({ dailyReport: report })
  },
}))
