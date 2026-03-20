// ============================
// Car Wash Management System Types
// ============================

export type Role = "Admin" | "Cashier" | "Washer" | "Manager"

export type VehicleType = "Car" | "SUV" | "Truck" | "Motorcycle"

export type OrderStatus = "Pending" | "Washing" | "Finished" | "Paid" | "Canceled"

export type PaymentMethod = "Cash" | "Card" | "Transfer"

export type CommissionType = "Fixed" | "Percent"

export type InventoryUnit = "Unit" | "Gallon" | "Bottle" | "Box"

export interface Customer {
  id: string
  fullName: string
  phone?: string
  email?: string
  documentId?: string
  createdAt: string
}

export interface Vehicle {
  id: string
  customerId?: string
  plate: string
  brand: string
  model: string
  color?: string
  type: VehicleType
  notes?: string
}

export interface Service {
  id: string
  name: string
  description?: string
  basePrice: number
  durationMinutes?: number
  active: boolean
}

export interface Extra {
  id: string
  name: string
  price: number
  active: boolean
}

export interface Package {
  id: string
  name: string
  serviceIds: string[]
  extraIds: string[]
  price: number
  active: boolean
}

export interface Employee {
  id: string
  fullName: string
  role: Role
  active: boolean
  commissionType?: CommissionType
  commissionValue?: number
}

export interface OrderServiceItem {
  serviceId: string
  serviceName: string
  price: number
}

export interface OrderExtraItem {
  extraId: string
  extraName: string
  price: number
}

export interface Order {
  id: string
  orderCode: string
  customerId?: string
  customerName?: string
  vehicleId: string
  vehiclePlate: string
  vehicleDescription: string
  services: OrderServiceItem[]
  extras: OrderExtraItem[]
  assignedToEmployeeId?: string
  assignedToEmployeeName?: string
  status: OrderStatus
  subtotal: number
  discount?: number
  tax?: number
  total: number
  createdAt: string
}

export interface Payment {
  id: string
  orderId: string
  orderCode: string
  method: PaymentMethod
  amount: number
  reference?: string
  paidAt: string
  cashierId: string
  cashierName: string
}

export interface InventoryItem {
  id: string
  name: string
  unit: InventoryUnit
  stock: number
  minStock?: number
  active: boolean
}

export interface InventoryMovement {
  id: string
  itemId: string
  itemName: string
  type: "In" | "Out"
  quantity: number
  reason: string
  date: string
}

export interface DashboardMetrics {
  ordersToday: number
  revenueToday: number
  pendingOrders: number
  activeWashers: number
  topServices: { name: string; count: number }[]
  recentOrders: Order[]
  weeklyRevenue: { day: string; amount: number }[]
}

export interface Ticket {
  id: string
  ticketNumber: string
  customerId: string
  customerName?: string
  vehicleId: string
  vehiclePlate: string
  vehicleDescription: string
  serviceIds: string[]
  extraIds: string[]
  status: "Queued" | "Pending" | "In Progress" | "Completed" | "Cancelled"
  position: number
  createdAt: string
  orderId?: string
}

export interface CashRegisterSession {
  id: string
  employeeId?: string
  employeeName?: string
  openingBalance: number
  closingBalance?: number
  status: "open" | "closed"
  notes?: string
  openedAt: string
  closedAt?: string
}

export interface DailyReport {
  date: string
  totalSales: number
  orderCount: number
  orders: any[]
}
