
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const user = session.user as typeof session.user & {
      role?: string;
    };

    switch (user.role) {
      case "admin":
        router.replace("/dashboard/admin");
        break;

      case "store_manager":
        router.replace("/dashboard/manager");
        break;

      case "customer":
        router.replace("/dashboard/customer");
        break;

      default:
        router.replace("/");
    }
  }, [session, isPending, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF8F2]">
      <div className="text-center">
        <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#1B4332]" />
        <p className="mt-4 text-sm text-gray-500">
          Loading your dashboard...
        </p>
      </div>
    </div>
  );
}
