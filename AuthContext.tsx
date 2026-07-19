import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/context/AuthContext";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "grid", roles: ["super_admin", "hr_manager"] },
  { href: "/employees", label: "Employees", icon: "users", roles: ["super_admin", "hr_manager"] },
  { href: "/organization", label: "Org Chart", icon: "tree", roles: ["super_admin", "hr_manager"] },
  { href: "/profile", label: "My Profile", icon: "user", roles: ["super_admin", "hr_manager", "employee"] },
];

const ICONS: Record<string, JSX.Element> = {
  grid: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" stroke="currentColor" className="h-5 w-5">
      <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" stroke="currentColor" className="h-5 w-5">
      <circle cx="9" cy="8" r="3.2" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <circle cx="17" cy="8.5" r="2.5" /><path d="M15.5 14.2c2.9.3 5 2.4 5 5.8" />
    </svg>
  ),
  tree: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" stroke="currentColor" className="h-5 w-5">
      <circle cx="12" cy="4.5" r="2.2" /><circle cx="5.5" cy="18.5" r="2.2" /><circle cx="18.5" cy="18.5" r="2.2" />
      <path d="M12 6.7v4.3M12 11l-6.5 5M12 11l6.5 5" />
    </svg>
  ),
  user: (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" stroke="currentColor" className="h-5 w-5">
      <circle cx="12" cy="8" r="3.5" /><path d="M4.5 20c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7" />
    </svg>
  ),
};

const Sidebar = () => {
  const router = useRouter();
  const { user } = useAuth();

  const items = NAV.filter((item) => user && item.roles.includes(user.role));

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-ink-100 bg-white px-4 py-6 dark:border-ink-700 dark:bg-ink-800 md:flex">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-display text-sm font-bold text-amber-300">
          E
        </div>
        <div>
          <p className="font-display text-sm font-semibold leading-none text-ink-900 dark:text-ink-50">EMS</p>
          <p className="text-[11px] leading-none text-ink-400">Ledger</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const active = router.pathname === item.href || router.pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-brand-600 text-white"
                  : "text-ink-500 hover:bg-ink-50 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-700 dark:hover:text-white"
              }`}
            >
              {ICONS[item.icon]}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-lg bg-paper px-3 py-3 text-xs text-ink-400 dark:bg-ink-700 dark:text-ink-300">
        Signed in as
        <p className="mt-0.5 truncate font-medium text-ink-700 dark:text-ink-100">{user?.name}</p>
      </div>
    </aside>
  );
};

export default Sidebar;
