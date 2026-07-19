import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import ProtectedRoute from "@/components/ProtectedRoute";
import Layout from "@/components/Layout";
import StatCard from "@/components/StatCard";
import { api, getErrorMessage } from "@/lib/api";
import { DashboardStats } from "@/types";

const PIE_COLORS = ["#14213D", "#E8A33D", "#4C7A6B"];

function DashboardContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get<DashboardStats>("/dashboard/stats");
        setStats(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <Layout title="Dashboard">
      {loading && <p className="text-sm text-ink-400">Loading dashboard...</p>}
      {error && <p className="text-sm text-rose-500">{error}</p>}

      {stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total Employees" value={stats.totalEmployees} accent="brand" />
            <StatCard label="Active Employees" value={stats.activeEmployees} accent="sage" />
            <StatCard label="Inactive Employees" value={stats.inactiveEmployees} accent="rose" />
            <StatCard label="Departments" value={stats.departmentCount} accent="amber" />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="card p-5 lg:col-span-2">
              <p className="label-eyebrow mb-4">Headcount by Department</p>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stats.departmentBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E9EE" vertical={false} />
                  <XAxis dataKey="department" tick={{ fontSize: 12 }} stroke="#9AA2B5" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#9AA2B5" />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, borderColor: "#E7E9EE", fontSize: 12 }}
                  />
                  <Bar dataKey="count" fill="#14213D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card p-5">
              <p className="label-eyebrow mb-4">Roles Breakdown</p>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={stats.roleBreakdown}
                    dataKey="count"
                    nameKey="role"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {stats.roleBreakdown.map((entry, index) => (
                      <Cell key={entry.role} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#E7E9EE", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                {stats.roleBreakdown.map((entry, index) => (
                  <span key={entry.role} className="flex items-center gap-1.5 text-xs text-ink-500 dark:text-ink-300">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                    />
                    {entry.role.replace("_", " ")}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute allow={["super_admin", "hr_manager"]}>
      <DashboardContent />
    </ProtectedRoute>
  );
}
