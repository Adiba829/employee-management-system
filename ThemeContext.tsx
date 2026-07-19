import Link from "next/link";
import { Employee } from "@/types";

interface Props {
  employees: Employee[];
  sortBy: string;
  sortOrder: "asc" | "desc";
  onSort: (field: "name" | "joiningDate") => void;
  onDelete?: (employee: Employee) => void;
  canDelete: boolean;
}

const STATUS_STYLE: Record<string, string> = {
  active: "bg-sage-50 text-sage-600 dark:bg-ink-700 dark:text-sage-300",
  inactive: "bg-rose-50 text-rose-500 dark:bg-ink-700 dark:text-rose-300",
};

const ROLE_LABEL: Record<string, string> = {
  super_admin: "Super Admin",
  hr_manager: "HR Manager",
  employee: "Employee",
};

const SortHeader = ({
  label,
  field,
  sortBy,
  sortOrder,
  onSort,
}: {
  label: string;
  field: "name" | "joiningDate";
  sortBy: string;
  sortOrder: "asc" | "desc";
  onSort: (field: "name" | "joiningDate") => void;
}) => (
  <th
    onClick={() => onSort(field)}
    className="cursor-pointer select-none px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-400 hover:text-ink-600 dark:hover:text-ink-100"
  >
    <span className="inline-flex items-center gap-1">
      {label}
      {sortBy === field && <span>{sortOrder === "asc" ? "\u2191" : "\u2193"}</span>}
    </span>
  </th>
);

const EmployeeTable = ({ employees, sortBy, sortOrder, onSort, onDelete, canDelete }: Props) => {
  if (employees.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center gap-2 p-12 text-center">
        <p className="font-display text-lg font-semibold text-ink-700 dark:text-ink-100">No employees found</p>
        <p className="text-sm text-ink-400">Try adjusting your search or filters, or add a new employee.</p>
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-ink-100 dark:border-ink-700">
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">ID</th>
            <SortHeader label="Name" field="name" sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">Department</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">Role</th>
            <SortHeader label="Joined" field="joiningDate" sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">Status</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-ink-400">Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr
              key={emp._id}
              className="border-b border-ink-50 last:border-0 hover:bg-paper dark:border-ink-700/60 dark:hover:bg-ink-700/40"
            >
              <td className="px-4 py-3 font-mono text-xs text-ink-400">{emp.employeeId}</td>
              <td className="px-4 py-3">
                <p className="font-medium text-ink-900 dark:text-white">{emp.name}</p>
                <p className="text-xs text-ink-400">{emp.email}</p>
              </td>
              <td className="px-4 py-3 text-ink-600 dark:text-ink-200">
                {emp.department}
                <p className="text-xs text-ink-400">{emp.designation}</p>
              </td>
              <td className="px-4 py-3 text-ink-600 dark:text-ink-200">{ROLE_LABEL[emp.role]}</td>
              <td className="px-4 py-3 text-ink-600 dark:text-ink-200">
                {new Date(emp.joiningDate).toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[emp.status]}`}>
                  {emp.status}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/employees/${emp._id}`}
                    className="rounded-lg border border-ink-100 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-ink-700"
                  >
                    View / Edit
                  </Link>
                  {canDelete && onDelete && (
                    <button
                      onClick={() => onDelete(emp)}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-500 hover:bg-rose-50 dark:border-rose-400/40 dark:hover:bg-ink-700"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeTable;
