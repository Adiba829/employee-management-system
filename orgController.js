import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Layout from "@/components/Layout";
import EmployeeForm, { EmployeeFormValues } from "@/components/EmployeeForm";
import { useAuth } from "@/context/AuthContext";
import { api, getErrorMessage } from "@/lib/api";
import { ManagerRef } from "@/types";

function NewEmployeeContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [managers, setManagers] = useState<ManagerRef[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/employees", { params: { limit: 100 } });
        setManagers(data.employees.map((e: any) => ({ _id: e._id, name: e.name, designation: e.designation, employeeId: e.employeeId })));
      } catch {
        // non-fatal
      }
    })();
  }, []);

  const handleSubmit = async (values: EmployeeFormValues) => {
    setSubmitting(true);
    setError("");
    try {
      const payload = { ...values, reportingManager: values.reportingManager || null };
      const { data } = await api.post("/employees", payload);
      router.push(`/employees/${data.employee._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="Add Employee">
      <Link href="/employees" className="mb-4 inline-block text-sm text-ink-400 hover:text-ink-600 dark:hover:text-ink-100">
        &larr; Back to employees
      </Link>
      {error && <p className="mb-4 text-sm text-rose-500">{error}</p>}
      <EmployeeForm
        mode="create"
        managers={managers}
        currentUserRole={user!.role}
        isSelf={false}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </Layout>
  );
}

export default function NewEmployeePage() {
  return (
    <ProtectedRoute allow={["super_admin", "hr_manager"]}>
      <NewEmployeeContent />
    </ProtectedRoute>
  );
}
