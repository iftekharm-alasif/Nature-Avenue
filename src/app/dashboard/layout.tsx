import type { CSSProperties } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { requireDashboardUser } from "@/lib/dashboard-auth";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { role } = await requireDashboardUser();

  return (
    <SidebarProvider
      defaultOpen={true}
      style={
        {
          "--sidebar-width": "16rem",
          "--sidebar-width-icon": "4rem",
        } as CSSProperties
      }
    >
      <DashboardSidebar />

      <SidebarInset className="min-h-screen min-w-0">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-4 border-b border-[#E8E5DC] bg-white px-5 md:px-8">
          <SidebarTrigger className="h-9 w-9 text-[#1B4332] hover:bg-[#EAF0E5]" />

          <h2 className="font-semibold capitalize text-[#1B4332]">
            {role.replace("_", " ")} Dashboard
          </h2>
        </header>

        <main className="min-h-[calc(100vh-4rem)] bg-[#FAF8F2] p-5 md:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}