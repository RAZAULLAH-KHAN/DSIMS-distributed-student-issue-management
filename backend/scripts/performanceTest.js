/**
 * DSIMS Performance Testing Script
 * Phase 8 — Enterprise Performance Benchmarks
 * 
 * Tests query speed, pagination performance, and aggregation pipeline efficiency.
 * Usage: node scripts/performanceTest.js
 */

require("dotenv").config();
const mongoose = require("mongoose");
const Issue = require("../models/issues.model");
const Student = require("../models/students.model");
const Department = require("../models/departments.model");
const Campus = require("../models/campuses.model");

async function measureQuery(label, queryFn) {
  const start = process.hrtime.bigint();
  const result = await queryFn();
  const end = process.hrtime.bigint();
  const ms = Number(end - start) / 1e6;
  const count = Array.isArray(result) ? result.length : (result?.length || 1);
  console.log(`  ${ms < 100 ? "⚡" : ms < 500 ? "⏱" : "🐢"} ${label}: ${ms.toFixed(2)}ms (${count} results)`);
  return { label, ms: parseFloat(ms.toFixed(2)), count };
}

async function runPerformanceTests() {
  console.log("╔══════════════════════════════════════════════╗");
  console.log("║  DSIMS Performance Benchmark — Phase 8       ║");
  console.log("╚══════════════════════════════════════════════╝");

  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to:", mongoose.connection.name);

  // Get sample data for queries
  const campus = await Campus.findOne();
  const department = await Department.findOne();
  const student = await Student.findOne();

  if (!campus || !department || !student) {
    console.log("❌ No data found. Run seedLargeDataset.js first.");
    process.exit(1);
  }

  const results = [];
  const totalIssues = await Issue.countDocuments();
  console.log(`\n📊 Total Issues in DB: ${totalIssues.toLocaleString()}`);

  // ========================================
  // 1. Simple Queries
  // ========================================
  console.log("\n── 1. Simple Queries ──────────────────────────");

  results.push(await measureQuery("Count all issues", () => Issue.countDocuments()));

  results.push(await measureQuery("Find by campus_id", () =>
    Issue.find({ campus_id: campus._id }).limit(10).lean()
  ));

  results.push(await measureQuery("Find by department + status", () =>
    Issue.find({ department_id: department._id, status: "submitted" }).limit(10).lean()
  ));

  results.push(await measureQuery("Find by student_id", () =>
    Issue.find({ student_id: student._id }).lean()
  ));

  // ========================================
  // 2. Pagination Performance
  // ========================================
  console.log("\n── 2. Pagination Tests ────────────────────────");

  results.push(await measureQuery("Page 1 (limit 20)", () =>
    Issue.find().sort({ createdAt: -1 }).skip(0).limit(20).lean()
  ));

  results.push(await measureQuery("Page 50 (limit 20)", () =>
    Issue.find().sort({ createdAt: -1 }).skip(980).limit(20).lean()
  ));

  results.push(await measureQuery("Page 500 (limit 20)", () =>
    Issue.find().sort({ createdAt: -1 }).skip(9980).limit(20).lean()
  ));

  // With projection (only required fields)
  results.push(await measureQuery("Page 1 with projection", () =>
    Issue.find()
      .select("title status priority category campus_id department_id createdAt")
      .sort({ createdAt: -1 })
      .skip(0)
      .limit(20)
      .lean()
  ));

  // ========================================
  // 3. Aggregation Pipelines
  // ========================================
  console.log("\n── 3. Aggregation Pipelines ───────────────────");

  results.push(await measureQuery("Issues per department", () =>
    Issue.aggregate([
      { $group: { _id: "$department_id", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ])
  ));

  results.push(await measureQuery("Issues per campus", () =>
    Issue.aggregate([
      { $group: { _id: "$campus_id", count: { $sum: 1 } } },
    ])
  ));

  results.push(await measureQuery("Issues by status", () =>
    Issue.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ])
  ));

  results.push(await measureQuery("Monthly trend (12 months)", () => {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 12);
    return Issue.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);
  }));

  results.push(await measureQuery("Resolution time stats", () =>
    Issue.aggregate([
      { $match: { status: { $in: ["resolved", "closed"] } } },
      {
        $addFields: {
          resolution_hours: {
            $divide: [{ $subtract: ["$updatedAt", "$createdAt"] }, 3600000],
          },
        },
      },
      {
        $group: {
          _id: null,
          avg_hours: { $avg: "$resolution_hours" },
          min_hours: { $min: "$resolution_hours" },
          max_hours: { $max: "$resolution_hours" },
          count: { $sum: 1 },
        },
      },
    ])
  ));

  results.push(await measureQuery("Priority distribution", () =>
    Issue.aggregate([
      { $group: { _id: "$priority", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ])
  ));

  results.push(await measureQuery("Category analysis", () =>
    Issue.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          urgent: { $sum: { $cond: [{ $eq: ["$priority", "urgent"] }, 1, 0] } },
        },
      },
      { $sort: { count: -1 } },
    ])
  ));

  // ========================================
  // 4. Complex Queries
  // ========================================
  console.log("\n── 4. Complex Queries ─────────────────────────");

  results.push(await measureQuery("Full issue + lookup (populate)", () =>
    Issue.find({ campus_id: campus._id })
      .populate("student_id", "name email")
      .populate("department_id", "name")
      .limit(10)
      .lean()
  ));

  results.push(await measureQuery("Text search on title", () =>
    Issue.find({ title: { $regex: "WiFi", $options: "i" } }).limit(10).lean()
  ));

  // ========================================
  // Summary
  // ========================================
  console.log("\n╔══════════════════════════════════════════════╗");
  console.log("║         PERFORMANCE SUMMARY                  ║");
  console.log("╚══════════════════════════════════════════════╝");

  const avgMs = results.reduce((sum, r) => sum + r.ms, 0) / results.length;
  const maxResult = results.reduce((max, r) => (r.ms > max.ms ? r : max));
  const minResult = results.reduce((min, r) => (r.ms < min.ms ? r : min));

  console.log(`  📊 Total queries tested: ${results.length}`);
  console.log(`  ⚡ Fastest: ${minResult.label} (${minResult.ms}ms)`);
  console.log(`  🐢 Slowest: ${maxResult.label} (${maxResult.ms}ms)`);
  console.log(`  📈 Average: ${avgMs.toFixed(2)}ms`);
  console.log(`  📋 Total issues: ${totalIssues.toLocaleString()}`);

  const under100 = results.filter((r) => r.ms < 100).length;
  const under500 = results.filter((r) => r.ms < 500).length;
  console.log(`  ⚡ Under 100ms: ${under100}/${results.length}`);
  console.log(`  ⏱  Under 500ms: ${under500}/${results.length}`);

  await mongoose.connection.close();
  console.log("\n🔌 Connection closed.");
}

runPerformanceTests().catch(console.error);
