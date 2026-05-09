const express = require("express");
const protect = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");
const {
  createIssue,
  getDepartmentIssues,
  updateIssueStatus,
  assignIssueToAdmin,
  getStudentIssues,
  getAllIssues,
  getIssueById,
} = require("../controllers/issues.controller");

const router = express.Router();

// ✅ Student creates issue
router.post(
  "/",
  protect,
  authorizeRoles("student"),
  createIssue
);

// ✅ Student views own issues
router.get(
  "/my-issues",
  protect,
  authorizeRoles("student"),
  getStudentIssues
);

// ✅ Admin views department issues
router.get(
  "/department",
  protect,
  authorizeRoles("department_admin"),
  getDepartmentIssues
);

// ✅ Management views all issues (with filters)
router.get(
  "/all",
  protect,
  authorizeRoles("management", "super_admin"),
  getAllIssues
);

// ✅ Get single issue detail
router.get(
  "/:issue_id",
  protect,
  getIssueById
);

// ✅ Admin updates issue status
router.patch(
  "/:issue_id/status",
  protect,
  authorizeRoles("department_admin"),
  updateIssueStatus
);

// ✅ Admin assigns issue to self
router.patch(
  "/:issue_id/assign",
  protect,
  authorizeRoles("department_admin"),
  assignIssueToAdmin
);

module.exports = router;