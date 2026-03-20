"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Car, LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useStore } from "@/lib/store"

export default function CustomerLoginPage() {
  const router = useRouter()
  const { getCustomerByEmail } = useStore()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const user = getCustomerByEmail(email)
    if (!user) {
      setError("Email no registrado")
      return
    }

    if (user.password !== password) {
      setError("Contrasena incorrecta")
      return
    }

    // Store customer session in localStorage for demo
    localStorage.setItem("customerSession", JSON.stringify({ customerId: user.customerId, email: user.email }))
    router.push("/cliente/dashboard")
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl bg-primary">
          <Car className="size-7 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">AutoWash</h1>
          <p className="text-sm text-muted-foreground">Portal de Clientes</p>
        </div>
      </div>

      <Card className="w-full max-w-md border-border bg-card">
        <CardHeader className="text-center">
          <CardTitle className="text-xl text-foreground">Iniciar Sesion</CardTitle>
          <CardDescription className="text-muted-foreground">
            Accede para ver el estado de tu vehiculo y crear turnos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label className="text-muted-foreground">Email</Label>
              <Input
                type="email"
                className="bg-muted text-foreground"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-muted-foreground">Contrasena</Label>
              <Input
                type="password"
                className="bg-muted text-foreground"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <Button type="submit" className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90">
              <LogIn className="size-4" />
              Ingresar
            </Button>
          </form>

          <div className="mt-6 rounded-lg bg-muted p-4">
            <p className="text-xs font-medium text-muted-foreground">Usuarios de prueba:</p>
            <p className="mt-2 text-sm text-foreground">juan@email.com / 123456</p>
            <p className="text-sm text-foreground">maria@email.com / 123456</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
