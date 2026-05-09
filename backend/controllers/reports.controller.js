const Issue = require("../models/issues.model");
const Department = require("../models/departments.model");
const Campus = require("../models/campuses.model");

/* ==============================
   ISSUES PER DEPARTMENT
============================== */
const issuesPerDepartment = async (req, res) => {
  try {
    const startTime = Date.now();

    const { campus_id } = req.query;

    const matchStage = {};
    if (campus_id) matchStage.campus_id = require("mongoose").Types.ObjectId.createFromHexString(campus_id);

    const pipeline = [
      ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
      {
        $group: {
          _id: "$department_id",
          total_issues: { $sum: 1 },
          open_issues: {
            $sum: {
              $cond: [
                { $in: ["$status", ["submitted", "under_review", "in_progress"]] },
                1,
                0,
              ],
            },
          },
          resolved_issues: {
            $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] },
          },
          closed_issues: {
            $sum: { $cond: [{ $eq: ["$status", "closed"] }, 1, 0] },
          },
          rejected_issues: {
            $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: "departments",
          localField: "_id",
          foreignField: "_id",
          as: "department",
        },
      },
      { $unwind: "$department" },
      {
        $project: {
          _id: 0,
          department_id: "$_id",
          department_name: "$department.name",
          department_type: "$department.type",
          total_issues: 1,
          open_issues: 1,
          resolved_issues: 1,
          closed_issues: 1,
          rejected_issues: 1,
        },
      },
      { $sort: { total_issues: -1 } },
    ];

    const result = await Issue.aggregate(pipeline);

    const responseTime = Date.now() - startTime;

    res.json({
      report: "Issues Per Department",
      filter: campus_id ? { campus_id } : "all campuses",
      response_time_ms: responseTime,
      count: result.length,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ==============================
   ISSUES PER CAMPUS
============================== */
const issuesPerCampus = async (req, res) => {
  try {
    const startTime = Date.now();

    const pipeline = [
      {
        $group: {
          _id: "$campus_id",
          total_issues: { $sum: 1 },
          open_issues: {
            $sum: {
              $cond: [
                { $in: ["$status", ["submitted", "under_review", "in_progress"]] },
                1,
                0,
              ],
            },
          },
          resolved_issues: {
            $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] },
          },
          closed_issues: {
            $sum: { $cond: [{ $eq: ["$status", "closed"] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: "campus",
          localField: "_id",
          foreignField: "_id",
          as: "campus",
        },
      },
      { $unwind: "$campus" },
      {
        $project: {
          _id: 0,
          campus_id: "$_id",
          campus_name: "$campus.name",
          campus_location: "$campus.location",
          total_issues: 1,
          open_issues: 1,
          resolved_issues: 1,
          closed_issues: 1,
        },
      },
      { $sort: { total_issues: -1 } },
    ];

    const result = await Issue.aggregate(pipeline);

    const responseTime = Date.now() - startTime;

    res.json({
      report: "Issues Per Campus",
      response_time_ms: responseTime,
      count: result.length,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ==============================
   ISSUES BY STATUS
============================== */
const issuesByStatus = async (req, res) => {
  try {
    const startTime = Date.now();

    const { campus_id } = req.query;

    const matchStage = {};
    if (campus_id) matchStage.campus_id = require("mongoose").Types.ObjectId.createFromHexString(campus_id);

    const pipeline = [
      ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: "$_id",
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ];

    const result = await Issue.aggregate(pipeline);

    const totalIssues = result.reduce((sum, item) => sum + item.count, 0);

    const responseTime = Date.now() - startTime;

    res.json({
      report: "Issues By Status",
      filter: campus_id ? { campus_id } : "all campuses",
      response_time_ms: responseTime,
      total_issues: totalIssues,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ==============================
   MONTHLY ISSUE TREND
============================== */
const monthlyIssueTrend = async (req, res) => {
  try {
    const startTime = Date.now();

    const { campus_id, months } = req.query;
    const monthsBack = parseInt(months) || 12;

    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - monthsBack);

    const matchStage = { createdAt: { $gte: startDate } };
    if (campus_id) matchStage.campus_id = require("mongoose").Types.ObjectId.createFromHexString(campus_id);

    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          total_issues: { $sum: 1 },
          submitted: {
            $sum: { $cond: [{ $eq: ["$status", "submitted"] }, 1, 0] },
          },
          resolved: {
            $sum: { $cond: [{ $eq: ["$status", "resolved"] }, 1, 0] },
          },
          closed: {
            $sum: { $cond: [{ $eq: ["$status", "closed"] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          month: "$_id.month",
          total_issues: 1,
          submitted: 1,
          resolved: 1,
          closed: 1,
          resolution_rate: {
            $cond: [
              { $eq: ["$total_issues", 0] },
              0,
              {
                $round: [
                  {
                    $multiply: [
                      { $divide: [{ $add: ["$resolved", "$closed"] }, "$total_issues"] },
                      100,
                    ],
                  },
                  1,
                ],
              },
            ],
          },
        },
      },
      { $sort: { year: 1, month: 1 } },
    ];

    const result = await Issue.aggregate(pipeline);

    const responseTime = Date.now() - startTime;

    res.json({
      report: "Monthly Issue Trend",
      filter: campus_id ? { campus_id } : "all campuses",
      period: `Last ${monthsBack} months`,
      response_time_ms: responseTime,
      count: result.length,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ==============================
   RESOLUTION TIME STATISTICS
============================== */
const resolutionTimeStats = async (req, res) => {
  try {
    const startTime = Date.now();

    const { campus_id } = req.query;

    const matchStage = {
      status: { $in: ["resolved", "closed"] },
    };
    if (campus_id) matchStage.campus_id = require("mongoose").Types.ObjectId.createFromHexString(campus_id);

    const pipeline = [
      { $match: matchStage },
      {
        $addFields: {
          resolution_time_hours: {
            $divide: [
              { $subtract: ["$updatedAt", "$createdAt"] },
              1000 * 60 * 60, // convert ms to hours
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          total_resolved: { $sum: 1 },
          avg_resolution_hours: { $avg: "$resolution_time_hours" },
          min_resolution_hours: { $min: "$resolution_time_hours" },
          max_resolution_hours: { $max: "$resolution_time_hours" },
          median_data: { $push: "$resolution_time_hours" },
        },
      },
      {
        $project: {
          _id: 0,
          total_resolved: 1,
          avg_resolution_hours: { $round: ["$avg_resolution_hours", 2] },
          min_resolution_hours: { $round: ["$min_resolution_hours", 2] },
          max_resolution_hours: { $round: ["$max_resolution_hours", 2] },
          avg_resolution_days: {
            $round: [{ $divide: ["$avg_resolution_hours", 24] }, 2],
          },
        },
      },
    ];

    const result = await Issue.aggregate(pipeline);

    // Per-department breakdown
    const deptPipeline = [
      { $match: matchStage },
      {
        $addFields: {
          resolution_time_hours: {
            $divide: [
              { $subtract: ["$updatedAt", "$createdAt"] },
              1000 * 60 * 60,
            ],
          },
        },
      },
      {
        $group: {
          _id: "$department_id",
          count: { $sum: 1 },
          avg_hours: { $avg: "$resolution_time_hours" },
        },
      },
      {
        $lookup: {
          from: "departments",
          localField: "_id",
          foreignField: "_id",
          as: "department",
        },
      },
      { $unwind: "$department" },
      {
        $project: {
          _id: 0,
          department_name: "$department.name",
          resolved_count: "$count",
          avg_resolution_hours: { $round: ["$avg_hours", 2] },
          avg_resolution_days: {
            $round: [{ $divide: ["$avg_hours", 24] }, 2],
          },
        },
      },
      { $sort: { avg_resolution_hours: 1 } },
    ];

    const deptResult = await Issue.aggregate(deptPipeline);

    const responseTime = Date.now() - startTime;

    res.json({
      report: "Resolution Time Statistics",
      filter: campus_id ? { campus_id } : "all campuses",
      response_time_ms: responseTime,
      overall: result[0] || { total_resolved: 0 },
      by_department: deptResult,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ==============================
   PRIORITY DISTRIBUTION
============================== */
const priorityDistribution = async (req, res) => {
  try {
    const startTime = Date.now();

    const { campus_id } = req.query;

    const matchStage = {};
    if (campus_id) matchStage.campus_id = require("mongoose").Types.ObjectId.createFromHexString(campus_id);

    const pipeline = [
      ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 },
          open: {
            $sum: {
              $cond: [
                { $in: ["$status", ["submitted", "under_review", "in_progress"]] },
                1,
                0,
              ],
            },
          },
          resolved: {
            $sum: {
              $cond: [{ $in: ["$status", ["resolved", "closed"]] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          priority: "$_id",
          count: 1,
          open: 1,
          resolved: 1,
        },
      },
      { $sort: { count: -1 } },
    ];

    const result = await Issue.aggregate(pipeline);

    const responseTime = Date.now() - startTime;

    res.json({
      report: "Priority Distribution",
      filter: campus_id ? { campus_id } : "all campuses",
      response_time_ms: responseTime,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ==============================
   CATEGORY ANALYSIS
============================== */
const categoryAnalysis = async (req, res) => {
  try {
    const startTime = Date.now();

    const { campus_id } = req.query;

    const matchStage = {};
    if (campus_id) matchStage.campus_id = require("mongoose").Types.ObjectId.createFromHexString(campus_id);

    const pipeline = [
      ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          urgent_count: {
            $sum: { $cond: [{ $eq: ["$priority", "urgent"] }, 1, 0] },
          },
          high_count: {
            $sum: { $cond: [{ $eq: ["$priority", "high"] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          _id: 0,
          category: "$_id",
          count: 1,
          urgent_count: 1,
          high_count: 1,
        },
      },
      { $sort: { count: -1 } },
    ];

    const result = await Issue.aggregate(pipeline);

    const responseTime = Date.now() - startTime;

    res.json({
      report: "Category Analysis",
      filter: campus_id ? { campus_id } : "all campuses",
      response_time_ms: responseTime,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  issuesPerDepartment,
  issuesPerCampus,
  issuesByStatus,
  monthlyIssueTrend,
  resolutionTimeStats,
  priorityDistribution,
  categoryAnalysis,
};
