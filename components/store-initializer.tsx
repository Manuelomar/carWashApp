"use client"

import { useEffect, useRef } from "react"
import { useStore } from "@/lib/store"

export function StoreInitializer() {
  const initializeStore = useStore((state) => state.initializeStore)
  const initialized = useRef(false)

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true
      initializeStore()
    }
  }, [initializeStore])

  return null
}
