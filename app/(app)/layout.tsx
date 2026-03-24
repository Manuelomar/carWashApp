import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { StoreInitializer } from "@/components/store-initializer"
import { GlobalLoader } from "@/components/global-loader"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <GlobalLoader>
      <SidebarProvider>
        <StoreInitializer />
        <AppSidebar />
        <SidebarInset>
          {children}
        </SidebarInset>
      </SidebarProvider>
    </GlobalLoader>
  )
}
