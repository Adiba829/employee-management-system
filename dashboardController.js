import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Layout from "@/components/Layout";
import EmployeeTable from "@/components/EmployeeTable";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useAuth } from "@/context/AuthContext";
import { api, getErrorMessage } from "@/lib/api";
import { Employee, EmployeeListResponse } from "@/types";

const DEPARTMENTS = ["Engineering", "Human Resources", "Sales", "Marketing", "Finance", "Operations", "Executive"];

function EmployeesContent() {
  const { user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "joiningDate">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState<Employee | null>(null);
  const [importMsg, setImportMsg] = useState("");

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get<EmployeeListResponse>("/employees", {
        params: {
          search: search || undefined,
          department: department || undefined,
          role: role || undefined,
          status: status || undefined,
          sortBy,
          sortOrder,
          page,
          limit: 10,
        },
      });
      setEmployees(data.employees);
      setTotal(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, department, role, status, sortBy, sortOrder, page]);

  useEffect(() => {
    const timeout = setTimeout(fetchEmployees, 300);
    return () => clearTimeout(timeout);
  }, [fetchEmployees]);

  const handleSort = (field: "name" | "joiningDate") => {
    if (sortBy === field) {
      setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await api.delete(`/employees/${toDelete._id}`);
      setToDelete(null);
      fetchEmployees();
    } catch (err) {
      setError(getErrorMessage(err));
      setToDelete(null);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      const { data } = await api.post("/employees/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setImportMsg(`Imported ${data.created} employees${data.errors?.length ? `, ${data.errors.length} rows skipped` : ""}.`);
      fetchEmployees();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <Layout title="Employees">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-400">{total} total employees</p>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleImport}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-ink-100 px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-ink-700"
          >
            Import CSV
          </button>
          <Link
            href="/employees/new"
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
          >
            + Add Employee
          </Link>
        </div>
      </div>

      {importMsg && (
        <p className="mb-4 rounded-lg bg-sage-50 px-3 py-2 text-sm text-sage-600 dark:bg-ink-700 dark:text-sage-300">
          {importMsg}
        </p>
      )}

      <div className="card mb-5 grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search by name or email"
          className="rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-ink-600 dark:bg-ink-800 dark:text-white"
        />
        <select
          value={department}
          onChange={(e) => {
            setPage(1);
            setDepartment(e.target.value);
          }}
          className="rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-ink-600 dark:bg-ink-800 dark:text-white"
        >
          <option value="">All departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          value={role}
          onChange={(e) => {
            setPage(1);
            setRole(e.target.value);
          }}
          className="rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-ink-600 dark:bg-ink-800 dark:text-white"
        >
          <option value="">All roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="hr_manager">HR Manager</option>
          <option value="employee">Employee</option>
        </select>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-ink-600 dark:bg-ink-800 dark:text-white"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {error && <p className="mb-4 text-sm text-rose-500">{error}</p>}

      {loading ? (
        <p className="text-sm text-ink-400">Loading employees...</p>
      ) : (
        <>
          <EmployeeTable
            employees={employees}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
            canDelete={user?.role === "super_admin"}
            onDelete={(emp) => setToDelete(emp)}
          />

          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-ink-100 px-3 py-1.5 text-sm text-ink-600 disabled:opacity-40 dark:border-ink-600 dark:text-ink-200"
              >
                Previous
              </button>
              <span className="text-sm text-ink-400">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg border border-ink-100 px-3 py-1.5 text-sm text-ink-600 disabled:opacity-40 dark:border-ink-600 dark:text-ink-200"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete employee?"
        description={`This will remove ${toDelete?.name} from active records. This action can only be reversed by a Super Admin directly in the database.`}
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </Layout>
  );
}

export default function EmployeesPage() {
  return (
    <ProtectedRoute allow={["super_admin", "hr_manager"]}>
      <EmployeesContent />
    </ProtectedRoute>
  );
}
