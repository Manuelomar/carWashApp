"use client"

import { useStore } from "@/lib/store"
import { Droplets } from "lucide-react"

export function GlobalLoader({ children }: { children: React.ReactNode }) {
  const isLoading = useStore((state) => state.isLoading)

  return (
    <>
      {isLoading && (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background">
          <div className="flex animate-pulse flex-col items-center justify-center gap-6">
            <div className="flex size-24 items-center justify-center rounded-2xl bg-primary shadow-2xl">
              <Droplets className="size-14 text-primary-foreground" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-4xl font-extrabold tracking-tight text-foreground">AutoWash</span>
              <span className="text-sm font-bold tracking-widest text-muted-foreground uppercase">
                Cargando Datos...
              </span>
            </div>
          </div>
        </div>
      )}
      {children}
    </>
  )
}
