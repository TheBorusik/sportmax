import { AdminSideNav } from "@/components/admin/AdminSideNav";
import { AdminShellHeader } from "./shell-header";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#1B1C24] text-gray-100 [--background:#1B1C24] [--foreground:#f3f4f6]">
      <aside className="w-60 shrink-0 border-r border-white/10 bg-[#14151a] px-3 py-4">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#003F93] text-sm font-bold text-white">
            S
          </span>
          <span className="text-lg font-bold text-white">SportMAX</span>
        </div>
        <AdminSideNav />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col bg-[#1B1C24]">
        <AdminShellHeader />
        <main className="min-h-0 flex-1 overflow-x-auto px-4 pb-10 pt-4 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
