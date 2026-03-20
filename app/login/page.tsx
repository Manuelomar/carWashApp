"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Droplets, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { api } from "@/lib/api"
import { toast } from "sonner"

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [identifier, setIdentifier] = useState("zaimon321@gmail.com")
  const [password, setPassword] = useState("zaimon123")
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const response = await api.post<{ access_token: string }>("/auth/login", {
        identifier,
        password,
      })
      localStorage.setItem("auth_token", response.access_token)
      router.push("/dashboard")
      toast.success("Bienvenido a AutoWash")
    } catch (error: any) {
      toast.error(error.message || "Error al iniciar sesion")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md border-border bg-card">
        <CardHeader className="items-center">
          <div className="flex size-14 items-center justify-center rounded-xl bg-primary">
            <Droplets className="size-7 text-primary-foreground" />
          </div>
          <h1 className="mt-2 text-2xl font-bold text-foreground">AutoWash</h1>
          <p className="text-sm text-muted-foreground">Inicia sesion para acceder al sistema</p>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleLogin}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-2">
              <Label className="text-muted-foreground">Usuario o Email</Label>
              <Input
                className="bg-muted text-foreground placeholder:text-muted-foreground"
                placeholder="zaimon321@gmail.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-muted-foreground">Contrasena</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  className="bg-muted pr-10 text-foreground placeholder:text-muted-foreground"
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" disabled={isLoading} className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90">
              {isLoading ? "Iniciando..." : "Iniciar Sesion"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Demo: presiona Iniciar Sesion para entrar
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
