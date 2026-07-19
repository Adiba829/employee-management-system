const fs = require("fs");
const csv = require("csv-parser");
const Employee = require("../models/Employee");
const { wouldCreateCycle } = require("../utils/orgUtils");

// Fields an "employee" role is allowed to change on their own profile
const SELF_EDITABLE_FIELDS = ["phone", "profileImage", "password"];

// @route GET /api/employees
// Accessible to super_admin and hr_manager. Supports search, filter, sort, pagination.
const getEmployees = async (req, res) => {
  try {
    const {
      search,
      department,
      role,
      status,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (department) filter.department = department;
    if (role) filter.role = role;
    if (status) filter.status = status;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const skip = (pageNum - 1) * limitNum;
    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

    const [employees, total] = await Promise.all([
      Employee.find(filter)
        .populate("reportingManager", "name employeeId designation")
        .sort(sort)
        .skip(skip)
        .limit(limitNum),
      Employee.countDocuments(filter),
    ]);

    res.status(200).json({
      employees,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch employees", error: err.message });
  }
};

// @route GET /api/employees/:id
const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role === "employee" && String(req.user._id) !== id) {
      return res.status(403).json({ message: "You can only view your own profile" });
    }

    const employee = await Employee.findById(id).populate(
      "reportingManager",
      "name employeeId designation email"
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({ employee });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch employee", error: err.message });
  }
};

// @route POST /api/employees
// super_admin and hr_manager only. HR cannot create a super_admin.
const createEmployee = async (req, res) => {
  try {
    const payload = { ...req.body };

    if (req.user.role === "hr_manager" && payload.role === "super_admin") {
      return res.status(403).json({ message: "HR Managers cannot assign the Super Admin role" });
    }

    const existing = await Employee.findOne({ email: payload.email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "An employee with this email already exists" });
    }

    if (payload.reportingManager) {
      const manager = await Employee.findById(payload.reportingManager);
      if (!manager) {
        return res.status(400).json({ message: "Reporting manager not found" });
      }
    }

    const employee = await Employee.create(payload);
    res.status(201).json({ message: "Employee created successfully", employee });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "An employee with this email already exists" });
    }
    res.status(500).json({ message: "Failed to create employee", error: err.message });
  }
};

// @route PUT /api/employees/:id
// RBAC:
//  - super_admin: any field
//  - hr_manager: any field except cannot assign super_admin role, cannot delete
//  - employee: only own profile, only limited fields
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    let updates = { ...req.body };

    if (req.user.role === "employee") {
      if (String(req.user._id) !== id) {
        return res.status(403).json({ message: "You can only edit your own profile" });
      }
      // Strip down to only the fields an employee may self-edit
      updates = Object.fromEntries(
        Object.entries(updates).filter(([key]) => SELF_EDITABLE_FIELDS.includes(key))
      );
    }

    if (req.user.role === "hr_manager" && updates.role === "super_admin") {
      return res.status(403).json({ message: "HR Managers cannot assign the Super Admin role" });
    }

    if (updates.reportingManager) {
      const cycle = await wouldCreateCycle(id, updates.reportingManager);
      if (cycle) {
        return res.status(400).json({ message: "This assignment would create a circular reporting chain" });
      }
    }

    Object.entries(updates).forEach(([key, value]) => {
      employee[key] = value;
    });

    await employee.save();
    res.status(200).json({ message: "Employee updated successfully", employee });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "An employee with this email already exists" });
    }
    res.status(500).json({ message: "Failed to update employee", error: err.message });
  }
};

// @route DELETE /api/employees/:id
// super_admin only. Soft delete.
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    if (String(req.user._id) === id) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Detach anyone who reported to this person so the tree stays consistent
    await Employee.updateMany({ reportingManager: id }, { reportingManager: null });

    employee.isDeleted = true;
    employee.status = "inactive";
    await employee.save();

    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete employee", error: err.message });
  }
};

// @route POST /api/employees/import
// super_admin and hr_manager only. Expects a CSV with headers matching the
// Employee schema (name,email,password,phone,department,designation,salary,joiningDate,role).
const importCSV = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Please upload a CSV file" });
  }

  const results = [];
  const errors = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", (row) => results.push(row))
    .on("end", async () => {
      let created = 0;
      for (const [index, row] of results.entries()) {
        try {
          if (req.user.role === "hr_manager" && row.role === "super_admin") {
            errors.push({ row: index + 1, error: "HR Managers cannot import Super Admin rows" });
            continue;
          }
          const existing = await Employee.findOne({ email: (row.email || "").toLowerCase() });
          if (existing) {
            errors.push({ row: index + 1, error: `Email ${row.email} already exists` });
            continue;
          }
          await Employee.create({
            name: row.name,
            email: row.email,
            password: row.password || "Welcome@123",
            phone: row.phone,
            department: row.department,
            designation: row.designation,
            salary: Number(row.salary),
            joiningDate: row.joiningDate,
            role: row.role || "employee",
          });
          created += 1;
        } catch (err) {
          errors.push({ row: index + 1, error: err.message });
        }
      }

      fs.unlink(req.file.path, () => {});
      res.status(200).json({ message: `Imported ${created} employees`, created, errors });
    })
    .on("error", (err) => {
      res.status(500).json({ message: "Failed to parse CSV", error: err.message });
    });
};

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  importCSV,
};
