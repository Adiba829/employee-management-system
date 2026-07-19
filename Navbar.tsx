export type Role = "super_admin" | "hr_manager" | "employee";
export type Status = "active" | "inactive";

export interface ManagerRef {
  _id: string;
  name: string;
  employeeId: string;
  designation?: string;
  email?: string;
}

export interface Employee {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: string;
  status: Status;
  role: Role;
  reportingManager: ManagerRef | string | null;
  profileImage?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface EmployeeListResponse {
  employees: Employee[];
  pagination: Pagination;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  departmentCount: number;
  departmentBreakdown: { department: string; count: number }[];
  roleBreakdown: { role: string; count: number }[];
}

export interface OrgNode extends Omit<Employee, "reportingManager"> {
  reportingManager: string | null;
  directReports: OrgNode[];
}

export interface ApiError {
  message: string;
  errors?: { field: string; message: string }[];
}
