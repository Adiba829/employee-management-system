import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  hr_manager: "HR Manager",
  employee: "Employee",
};

const Navbar = ({ title }: { title: string }) => {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();

  return (
    <header className="flex items-center justify-between border-b border-ink-100 bg-white px-6 py-4 dark:border-ink-700 dark:bg-ink-800">
      <div>
        <p className="label-eyebrow">Employee Management System</p>
        <h1 className="font-display text-xl font-semibold text-ink-900 dark:text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <span className="hidden rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600 dark:bg-ink-700 dark:text-amber-300 sm:inline-block">
            {ROLE_LABEL[user.role]}
          </span>
        )}

        <button
          onClick={toggle}
          aria-label="Toggle dark mode"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-100 text-ink-500 transition-colors hover:bg-ink-50 dark:border-ink-600 dark:text-ink-300 dark:hover:bg-ink-700"
        >
          {dark ? (
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" stroke="currentColor" className="h-4 w-4">
              <circle cx="12" cy="12" r="4.5" />
              <path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" stroke="currentColor" className="h-4 w-4">
              <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" />
            </svg>
          )}
        </button>

        <button
          onClick={() => logout()}
          className="rounded-lg border border-ink-100 px-3 py-2 text-sm font-medium text-ink-500 transition-colors hover:bg-ink-50 dark:border-ink-600 dark:text-ink-300 dark:hover:bg-ink-700"
        >
          Log out
        </button>
      </div>
    </header>
  );
};

export default Navbar;
