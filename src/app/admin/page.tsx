import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboard() {
  const [categoryCount, productCount, pendingQuotes, commentCount] = await Promise.all([
    prisma.category.count(),
    prisma.product.count(),
    prisma.quoteRequest.count({ where: { status: "PENDING" } }),
    prisma.comment.count(),
  ]);

  const cards = [
    { label: "Industries", value: categoryCount, href: "/admin/categories" },
    { label: "Products", value: productCount, href: "/admin/products" },
    { label: "Pending Quote Requests", value: pendingQuotes, href: "/admin/quotes" },
    { label: "Total Comments", value: commentCount, href: "/admin/products" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-xl border border-black/10 bg-white p-5 shadow-sm hover:shadow-md"
          >
            <p className="text-sm text-gray-500">{c.label}</p>
            <p className="mt-2 text-3xl font-bold text-brand-dark">{c.value}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
