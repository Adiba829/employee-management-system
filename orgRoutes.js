const Employee = require("../models/Employee");
const { wouldCreateCycle } = require("../utils/orgUtils");

// Recursively builds a nested tree starting from a given parent id (or root/null)
const buildTree = async (parentId = null) => {
  const children = await Employee.find({ reportingManager: parentId }).select(
    "name employeeId email designation department role status profileImage reportingManager"
  );

  const tree = [];
  for (const child of children) {
    const subTree = await buildTree(child._id);
    tree.push({ ...child.toJSON(), directReports: subTree });
  }
  return tree;
};

// @route GET /api/organization/tree
const getOrgTree = async (req, res) => {
  try {
    const tree = await buildTree(null);
    res.status(200).json({ tree });
  } catch (err) {
    res.status(500).json({ message: "Failed to build organization tree", error: err.message });
  }
};

// @route GET /api/employees/:id/reportees
const getReportees = async (req, res) => {
  try {
    const { id } = req.params;
    const reportees = await Employee.find({ reportingManager: id }).select(
      "name employeeId email designation department status profileImage"
    );
    res.status(200).json({ reportees });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch direct reports", error: err.message });
  }
};

// @route PATCH /api/employees/:id/manager
// super_admin and hr_manager only
const assignManager = async (req, res) => {
  try {
    const { id } = req.params;
    const { managerId } = req.body;

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    if (managerId) {
      const manager = await Employee.findById(managerId);
      if (!manager) {
        return res.status(400).json({ message: "Reporting manager not found" });
      }
      const cycle = await wouldCreateCycle(id, managerId);
      if (cycle) {
        return res.status(400).json({ message: "This assignment would create a circular reporting chain" });
      }
    }

    employee.reportingManager = managerId || null;
    await employee.save();

    res.status(200).json({ message: "Reporting manager updated successfully", employee });
  } catch (err) {
    res.status(500).json({ message: "Failed to assign reporting manager", error: err.message });
  }
};

module.exports = { getOrgTree, getReportees, assignManager };
