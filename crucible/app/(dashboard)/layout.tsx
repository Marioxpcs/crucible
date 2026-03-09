import { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar placeholder */}
      <aside className="w-64 border-r bg-gray-50 p-4">
        <div className="font-bold text-lg mb-8">Crucible</div>
        <nav className="space-y-1 text-sm text-gray-600">
          <a href="/dashboard" className="block py-2 px-3 rounded hover:bg-gray-100">
            Dashboard
          </a>
          <a href="/dashboard/settings" className="block py-2 px-3 rounded hover:bg-gray-100">
            Settings
          </a>
          <a href="/dashboard/analytics" className="block py-2 px-3 rounded hover:bg-gray-100">
            Analytics
          </a>
          <a href="/dashboard/billing" className="block py-2 px-3 rounded hover:bg-gray-100">
            Billing
          </a>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
