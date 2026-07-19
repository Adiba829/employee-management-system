import { useState, FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to log in");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role: "admin" | "hr" | "employee") => {
    const creds = {
      admin: { email: "admin@ems.com", password: "Admin@123" },
      hr: { email: "hr@ems.com", password: "Hr@12345" },
      employee: { email: "priya.nair@ems.com", password: "Employee@123" },
    }[role];
    setEmail(creds.email);
    setPassword(creds.password);
  };

  return (
    <div className="flex min-h-screen bg-paper dark:bg-ink-900">
      {/* Left: ledger panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-brand-600 px-12 py-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 font-display text-base font-bold text-amber-300">
            E
          </div>
          <span className="font-display text-lg font-semibold">EMS Ledger</span>
        </div>

        <div>
          <p className="label-eyebrow text-amber-300/80">Org Ledger &middot; Live entry {new Date().getFullYear()}</p>
          <h2 className="mt-3 max-w-md font-display text-4xl font-semibold leading-tight">
            Every hire, every report line, one clean record.
          </h2>
          <p className="mt-4 max-w-sm text-sm text-white/70">
            Track roles, reporting lines, and headcount without spreadsheets that fall out of sync.
          </p>
        </div>

        <div className="flex gap-6 font-mono text-xs text-white/50">
          <span>EMP0001&mdash;EMP00NN</span>
          <span>RBAC: 3 roles</span>
          <span>Cycle-safe hierarchy</span>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/5" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-10 h-64 w-64 rounded-full bg-amber-400/10" />
      </div>

      {/* Right: form */}
      <div className="flex w-full flex-1 items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">Welcome back</h1>
          <p className="mt-1 text-sm text-ink-400">Sign in to manage your organization.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-400">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-ink-100 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-400 dark:border-ink-600 dark:bg-ink-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-400">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-ink-100 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-400 dark:border-ink-600 dark:bg-ink-800 dark:text-white"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-ink-700 dark:text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-8 border-t border-ink-100 pt-5 dark:border-ink-700">
            <p className="label-eyebrow mb-3">Demo accounts</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => fillDemo("admin")}
                className="rounded-full border border-ink-100 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-ink-700"
              >
                Super Admin
              </button>
              <button
                onClick={() => fillDemo("hr")}
                className="rounded-full border border-ink-100 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-ink-700"
              >
                HR Manager
              </button>
              <button
                onClick={() => fillDemo("employee")}
                className="rounded-full border border-ink-100 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-ink-700"
              >
                Employee
              </button>
            </div>
            <p className="mt-3 text-xs text-ink-400">Run the seed script first: <code className="font-mono">npm run seed</code></p>
          </div>
        </div>
      </div>
    </div>
  );
}
