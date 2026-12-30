import { loginStaff } from "@/lib/actions/auth-actions";
import { ErrorBanner } from "@/components/Banner";

export default async function StaffLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-center text-xl font-bold text-gray-900">Danida</h1>
        <p className="mb-6 text-center text-sm text-gray-500">Staff &amp; admin sign in</p>
        <ErrorBanner message={error} />
        <form
          action={loginStaff}
          className="mt-4 space-y-4 rounded-xl border border-black/10 bg-white p-6 shadow-sm"
        >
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
            className="w-full rounded-md bg-brand-dark px-4 py-2 text-sm font-medium text-white hover:bg-brand"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
