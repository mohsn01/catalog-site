import Link from "next/link";
import { loginCustomer } from "@/lib/actions/auth-actions";
import { ErrorBanner } from "@/components/Banner";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-16">
      <h1 className="text-2xl font-bold text-gray-900">Log in</h1>
      <ErrorBanner message={error} />
      <form action={loginCustomer} className="space-y-4 rounded-xl border border-black/10 bg-white p-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            name="email"
            required
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Password</label>
          <input
            type="password"
            name="password"
            required
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark"
        >
          Log in
        </button>
      </form>
      <p className="text-center text-sm text-gray-600">
        No account yet?{" "}
        <Link href="/register" className="text-brand hover:underline">
          Sign up
        </Link>
      </p>
      <p className="text-center text-xs text-gray-400">
        <Link href="/staff/login" className="hover:underline">
          Staff &amp; admin login
        </Link>
      </p>
    </div>
  );
}
