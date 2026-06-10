import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import RcAdminSidebar from "./RcAdminSidebar";
import RcAdminGuard from "./RcAdminGuard";

export default function RcAdminLayout() {
  return (
    <RcAdminGuard>
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-background">
          <RcAdminSidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <header className="h-12 flex items-center border-b bg-card px-2 gap-2 sticky top-0 z-10">
              <SidebarTrigger />
              <h1 className="text-sm font-semibold">Rohang Computer Admin</h1>
            </header>
            <main className="flex-1 p-4 md:p-6">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </RcAdminGuard>
  );
}
