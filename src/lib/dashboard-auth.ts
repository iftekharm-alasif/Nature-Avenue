
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function requireDashboardUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user as typeof session.user & {
    role?: string;
  };

  const role = user.role;

  if (
    !role ||
    !["admin", "store_manager", "customer"].includes(role)
  ) {
    redirect("/");
  }

  return {
    session,
    role: role as "admin" | "store_manager" | "customer",
  };
}
