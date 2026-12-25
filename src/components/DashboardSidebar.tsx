
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShoppingBag,
  ClipboardList,
  Receipt,
  UserRound,
  LogOut,
  PlusCircle,
  ShoppingCart,
  Leaf,
} from "lucide-react";

const menus: Record<string, any[]> = {
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Store Managers", href: "/dashboard/admin/managers", icon: Users },
    { label: "Stores", href: "/dashboard/admin/stores", icon: Store },
    { label: "Products", href: "/dashboard/admin/products", icon: Package },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ClipboardList },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
    { label: "Profile", href: "/dashboard/admin/profile", icon: UserRound },
  ],

  store_manager: [
    { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard },
    { label: "My Store", href: "/dashboard/manager/store", icon: Store },
    { label: "My Products", href: "/dashboard/manager/products", icon: Package },
    { label: "Add Product", href: "/dashboard/manager/add-product", icon: PlusCircle },
    { label: "Incoming Orders", href: "/dashboard/manager/orders", icon: ClipboardList },
    { label: "Profile", href: "/dashboard/manager/profile", icon: UserRound },
  ],

  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "Shop", href: "/shop", icon: ShoppingBag },
    { label: "My Orders", href: "/dashboard/customer/orders", icon: ClipboardList },
    { label: "My Cart", href: "/cart", icon: ShoppingCart },
    { label: "Profile", href: "/dashboard/customer/profile", icon: UserRound },
  ],
};

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const role =
    (session?.user as typeof session.user & { role?: string })?.role ||
    "customer";

  const items = menus[role] || menus.customer;

  const handleLogout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="border-b border-[#E8E5DC] px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF0E5] text-[#1B4332]">
            <Leaf size={21} />
          </div>

          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-base font-bold text-[#1B4332]">
              Nature Avenue
            </span>
            <span className="text-xs capitalize text-gray-500">
              {role.replace("_", " ")} Dashboard
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3 py-5">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400 group-data-[collapsible=icon]:hidden">
          Main Menu
        </p>

        <SidebarMenu className="gap-2">

{items.map((item) => {
  const Icon = item.icon;

  const active =
    pathname === item.href ||
    pathname.startsWith(`${item.href}/`);

  return (
    <SidebarMenuItem key={item.href}>
      <SidebarMenuButton
        isActive={active}
        tooltip={item.label}
        onClick={() => router.push(item.href)}
        className={`h-11 w-full rounded-xl px-3 text-sm ${
          active
            ? "bg-[#EAF0E5] font-semibold text-[#1B4332] hover:bg-[#EAF0E5] hover:text-[#1B4332]"
            : "text-gray-600 hover:bg-gray-100 hover:text-[#1B4332]"
        }`}
      >
        <Icon size={19} />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
})}

        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="border-t border-[#E8E5DC] p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              tooltip="Logout"
              className="h-11 rounded-xl text-gray-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={19} />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
