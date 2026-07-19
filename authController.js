import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Layout from "@/components/Layout";
import EmployeeForm, { EmployeeFormValues } from "@/components/EmployeeForm";
import { useAuth } from "@/context/AuthContext";
import { api, getErrorMessage } from "@/lib/api";
import { Employee, ManagerRef } from "@/types";

function EmployeeDetailContent() {
  const { user } = useAuth();
  const router = useRouter();
  const { id } = router.query as { id: string };

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [reportees, setReportees] = useState<Employee[]>([]);
  const [managers, setManagers] = useState<ManagerRef[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  const isSelf = !!user && !!id && user._id === id;
  const canManage = user?.role === "super_admin" || user?.role === "hr_manager";

  useEffect(() => {
    if (!id || !user) return;

    if (user.role === "employee" && !isSelf) {
      setForbidden(true);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const { data } = await api.get(`/employees/${id}`);
        setEmployee(data.employee);

        if (canManage) {
          const [reporteesRes, managersRes] = await Promise.all([
            api.get(`/employees/${id}/reportees`),
            api.get("/employees", { params: { limit: 100 } }),
          ]);
          setReportees(reporteesRes.data.reportees);
          setManagers(
            managersRes.data.employees.map((e: any) => ({
              _id: e._id,
              name: e.name,
              designation: e.designation,
              employeeId: e.employeeId,
            }))
          );
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?._id]);

  const handleSubmit = async (values: EmployeeFormValues) => {
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const payload: Record<string, unknown> = { ...values };
      if (!payload.password) delete payload.password;
      if (user?.role === "employee") {
        // Self-edit: only phone & profileImage are sent, matching backend rules
        const restricted = { phone: values.phone, profileImage: values.profileImage };
        const { data } = await api.put(`/employees/${id}`, restricted);
        setEmployee(data.employee);
      } else {
        payload.reportingManager = values.reportingManager || null;
        const { data } = await api.put(`/employees/${id}`, payload);
        setEmployee(data.employee);
      }
      setSuccess("Changes saved successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (forbidden) {
    return (
      <Layout title="Employee">
        <p className="text-sm text-rose-500">You can only view your own profile.</p>
      </Layout>
    );
  }

  return (
    <Layout title={employee ? employee.name : "Employee"}>
      {canManage && (
        <Link href="/employees" className="mb-4 inline-block text-sm text-ink-400 hover:text-ink-600 dark:hover:text-ink-100">
          &larr; Back to employees
        </Link>
      )}

      {loading && <p className="text-sm text-ink-400">Loading...</p>}
      {error && <p className="mb-4 text-sm text-rose-500">{error}</p>}
      {success && <p className="mb-4 text-sm text-sage-600">{success}</p>}

      {employee && user && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <EmployeeForm
              mode="edit"
              defaultValues={employee}
              managers={managers}
              currentUserRole={user.role}
              isSelf={isSelf}
              submitting={submitting}
              onSubmit={handleSubmit}
            />
          </div>

          {canManage && (
            <div className="card h-fit p-5">
              <p className="label-eyebrow mb-3">Direct Reports ({reportees.length})</p>
              {reportees.length === 0 ? (
                <p className="text-sm text-ink-400">No one reports to this employee yet.</p>
              ) : (
                <ul className="space-y-2">
                  {reportees.map((r) => (
                    <li key={r._id}>
                      <Link
                        href={`/employees/${r._id}`}
                        className="flex items-center justify-between rounded-lg border border-ink-100 px-3 py-2 text-sm hover:bg-paper dark:border-ink-600 dark:hover:bg-ink-700"
                      >
                        <span className="text-ink-700 dark:text-ink-100">{r.name}</span>
                        <span className="font-mono text-xs text-ink-400">{r.employeeId}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}

export default function EmployeeDetailPage() {
  return (
    <ProtectedRoute>
      <EmployeeDetailContent />
    </ProtectedRoute>
  );
}
