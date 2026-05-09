const express = require("express");
const protect = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");
const {
  issuesPerDepartment,
  issuesPerCampus,
  issuesByStatus,
  monthlyIssueTrend,
  resolutionTimeStats,
  priorityDistribution,
  categoryAnalysis,
} = require("../controllers/reports.controller");

const router = express.Router();

// ✅ All report routes require authentication + management or super_admin role
router.get(
  "/issues-per-department",
  protect,
  authorizeRoles("management", "super_admin"),
  issuesPerDepartment
);

router.get(
  "/issues-per-campus",
  protect,
  authorizeRoles("management", "super_admin"),
  issuesPerCampus
);

router.get(
  "/issues-by-status",
  protect,
  authorizeRoles("management", "super_admin"),
  issuesByStatus
);

router.get(
  "/monthly-trend",
  protect,
  authorizeRoles("management", "super_admin"),
  monthlyIssueTrend
);

router.get(
  "/resolution-time",
  protect,
  authorizeRoles("management", "super_admin"),
  resolutionTimeStats
);

router.get(
  "/priority-distribution",
  protect,
  authorizeRoles("management", "super_admin"),
  priorityDistribution
);

router.get(
  "/category-analysis",
  protect,
  authorizeRoles("management", "super_admin"),
  categoryAnalysis
);

module.exports = router;
