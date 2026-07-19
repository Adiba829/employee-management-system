const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      match: [/^[0-9]{10}$/, "Phone number must be 10 digits"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, "Designation is required"],
      trim: true,
    },
    salary: {
      type: Number,
      required: [true, "Salary is required"],
      min: [0, "Salary cannot be negative"],
    },
    joiningDate: {
      type: Date,
      required: [true, "Joining date is required"],
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    role: {
      type: String,
      enum: ["super_admin", "hr_manager", "employee"],
      default: "employee",
    },
    reportingManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },
    profileImage: {
      type: String,
      default: "",
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
  },
  { timestamps: true }
);

// Auto-generate a human friendly employeeId like EMP0001
employeeSchema.pre("save", async function (next) {
  if (!this.isNew) return next();
  if (this.employeeId) return next();

  const last = await this.constructor
    .findOne({}, {}, { sort: { createdAt: -1 } })
    .select("employeeId");

  let nextNumber = 1;
  if (last && last.employeeId) {
    const match = last.employeeId.match(/(\d+)$/);
    if (match) nextNumber = parseInt(match[1], 10) + 1;
  }
  this.employeeId = `EMP${String(nextNumber).padStart(4, "0")}`;
  next();
});

// Hash password before saving
employeeSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

employeeSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Never return password/isDeleted in JSON
employeeSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.isDeleted;
    delete ret.__v;
    return ret;
  },
});

// Exclude soft-deleted docs by default on find queries
function excludeDeleted(next) {
  if (this.getFilter().includeDeleted) {
    delete this.getFilter().includeDeleted;
    return next();
  }
  this.where({ isDeleted: { $ne: true } });
  next();
}
employeeSchema.pre("find", excludeDeleted);
employeeSchema.pre("findOne", excludeDeleted);
employeeSchema.pre("countDocuments", excludeDeleted);

module.exports = mongoose.model("Employee", employeeSchema);
