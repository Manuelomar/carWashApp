const API_URL = "http://localhost:3001/api"
import Swal from 'sweetalert2'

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

const handleApiError = (res: Response, json: ApiResponse<any>) => {
  if (res.status === 401 && typeof window !== "undefined") {
    window.location.href = "/login"
  } else if (typeof window !== "undefined") {
    const errorMsg = json.errors && json.errors.length > 0 
      ? json.errors.join('\n') 
      : (json.message || "Ocurrió un error inesperado");
      
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: errorMsg,
      confirmButtonColor: '#ef4444'
    });
  }
  throw new Error(json.message || "Ocurrió un error")
}

const handleApiSuccess = (method: string, endpoint: string) => {
  if (typeof window === "undefined" || endpoint.includes("/auth")) return;
  
  let msg = "";
  if (method === "POST") msg = "Creado correctamente";
  else if (method === "PATCH") msg = "Editado correctamente";
  else if (method === "DELETE") msg = "Eliminado correctamente";
  
  if (msg) {
    Swal.fire({
      icon: 'success',
      title: '¡Éxito!',
      text: msg,
      timer: 2000,
      showConfirmButton: false
    });
  }
}

export const api = {
  get: async <T>(endpoint: string): Promise<T> => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: getAuthHeaders()
    })
    const json: ApiResponse<T> = await res.json()
    if (!res.ok || !json.success) {
      handleApiError(res, json)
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
      handleApiError(res, json)
    } else {
      handleApiSuccess("POST", endpoint)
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
      handleApiError(res, json)
    } else {
      handleApiSuccess("PATCH", endpoint)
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
      handleApiError(res, json)
    } else {
      handleApiSuccess("DELETE", endpoint)
    }
    return json.data
  },
}
