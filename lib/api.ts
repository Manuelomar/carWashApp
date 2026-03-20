const API_URL = "http://localhost:3001/api"

export interface ApiResponse<T> {
  status: number
  success: boolean
  message: string
  data: T
  errors: any
}

// Helper to get token
const getAuthHeaders = (): HeadersInit => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }
  
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("auth_token")
    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }
  }
  
  return headers
}

export const api = {
  get: async <T>(endpoint: string): Promise<T> => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: getAuthHeaders()
    })
    const json: ApiResponse<T> = await res.json()
    if (!res.ok || !json.success) {
      if (res.status === 401 && typeof window !== "undefined") {
        window.location.href = "/login"
      }
      throw new Error(json.message || "An error occurred")
    }
    return json.data
  },

  post: async <T>(endpoint: string, data: any): Promise<T> => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    })
    const json: ApiResponse<T> = await res.json()
    if (!res.ok || !json.success) {
      if (res.status === 401 && typeof window !== "undefined") {
         window.location.href = "/login"
      }
      throw new Error(json.message || "An error occurred")
    }
    return json.data
  },

  patch: async <T>(endpoint: string, data: any): Promise<T> => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    })
    const json: ApiResponse<T> = await res.json()
    if (!res.ok || !json.success) {
      if (res.status === 401 && typeof window !== "undefined") {
         window.location.href = "/login"
      }
      throw new Error(json.message || "An error occurred")
    }
    return json.data
  },

  delete: async <T>(endpoint: string): Promise<T> => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "DELETE",
      headers: getAuthHeaders()
    })
    const json: ApiResponse<T> = await res.json()
    if (!res.ok || !json.success) {
      if (res.status === 401 && typeof window !== "undefined") {
         window.location.href = "/login"
      }
      throw new Error(json.message || "An error occurred")
    }
    return json.data
  },
}
