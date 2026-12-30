import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { staffLogout } from "@/lib/actions/auth-actions";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/categories", label: "Industries" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/quotes", label: "Inquiries" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-56 shrink-0 border-r border-black/10 bg-white">
        <div className="border-b border-black/10 px-5 py-4">
          <p className="font-bold text-brand-dark">Danida</p>
          <p className="text-xs text-gray-500">Admin panel</p>
        </div>
        <nav className="flex flex-col gap-1 p-3 text-sm font-medium text-gray-700">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-md px-3 py-2 hover:bg-gray-100">
              {item.label}
            </Link>
          ))}
          {user.role === "ADMIN" && (
            <Link href="/admin/staff" className="rounded-md px-3 py-2 hover:bg-gray-100">
              Staff Accounts
            </Link>
          )}
        </nav>
        <div className="mt-auto border-t border-black/10 p-3">
          <p className="truncate px-3 text-xs text-gray-500">
            {user.name} &middot; {user.role}
          </p>
          <form action={staffLogout}>
            <button className="mt-2 w-full rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
              Log out
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
