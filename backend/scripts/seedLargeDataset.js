/**
 * DSIMS Large Dataset Seed Script
 * Phase 6 — Enterprise Load Testing
 * 
 * Generates:
 * - 5 campuses
 * - 50 departments (10 per campus)
 * - 10,000 students
 * - 30,000 issues with realistic data
 * 
 * Usage: node scripts/seedLargeDataset.js
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Campus = require("../models/campuses.model");
const Department = require("../models/departments.model");
const Student = require("../models/students.model");
const Admin = require("../models/admins.model");
const Issue = require("../models/issues.model");
const Notification = require("../models/notifications.model");

// ========================================
// Configuration
// ========================================
const CONFIG = {
  CAMPUSES: 5,
  DEPARTMENTS_PER_CAMPUS: 10,
  STUDENTS: 10000,
  ISSUES: 30000,
  ADMINS_PER_DEPARTMENT: 1,
  BATCH_SIZE: 500, // Insert in batches for performance
};

// ========================================
// Realistic Data Arrays
// ========================================
const CAMPUS_DATA = [
  { name: "Main Campus", location: "Mianwali" },
  { name: "City Campus", location: "Islamabad" },
  { name: "South Campus", location: "Lahore" },
  { name: "North Campus", location: "Peshawar" },
  { name: "East Campus", location: "Karachi" },
];

const DEPARTMENT_NAMES = [
  "Computer Science",
  "Electrical Engineering",
  "Mathematics",
  "Physics",
  "Business Administration",
  "Civil Engineering",
  "Chemistry",
  "English Literature",
  "Psychology",
  "Mechanical Engineering",
  "Data Science",
  "Information Technology",
  "Software Engineering",
  "Biotechnology",
  "Economics",
];

const DEPARTMENT_TYPES = ["academic", "administrative", "support"];

const ISSUE_CATEGORIES = [
  "academic",
  "infrastructure",
  "hostel",
  "library",
  "examination",
  "transport",
  "canteen",
  "sports",
  "IT_support",
  "financial",
];

const ISSUE_TITLES = [
  "Broken projector in lecture hall",
  "WiFi connectivity issues in hostel",
  "Lab equipment not working properly",
  "Water cooler not functioning",
  "Air conditioner broken in classroom",
  "Examination schedule conflict",
  "Library book reservation issue",
  "Transport route timing problem",
  "Canteen food quality complaint",
  "Sports equipment missing",
  "Attendance system error",
  "Course registration problem",
  "Fee challan duplicate charge",
  "Hostel room maintenance needed",
  "Parking area security concern",
  "Washroom cleanliness issue",
  "Electricity load shedding in labs",
  "Internet speed too slow for research",
  "Missing grades in portal",
  "Scholarship application delay",
  "Lab access card not working",
  "Classroom furniture damaged",
  "Printer not available in library",
  "Bus overcrowding during peak hours",
  "Emergency exit blocked",
];

const ISSUE_DESCRIPTIONS = [
  "This issue has been persisting for several days and needs immediate attention.",
  "Multiple students have reported this problem. It is affecting academic performance.",
  "This is a recurring issue that was reported before but not fully resolved.",
  "Urgent resolution needed as it impacts daily activities of many students.",
  "This needs to be looked into and a permanent solution should be implemented.",
  "Several complaints received from students regarding this matter.",
  "The situation is getting worse day by day and requires prompt action.",
  "Students are finding it very difficult to cope with this ongoing issue.",
  "A proper investigation and resolution plan is needed for this problem.",
  "This directly affects the academic environment and must be prioritized.",
];

const PRIORITIES = ["low", "medium", "high", "urgent"];
const STATUSES = ["submitted", "under_review", "in_progress", "resolved", "closed", "rejected"];

// ========================================
// Helper Functions
// ========================================
function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(startMonthsAgo, endMonthsAgo = 0) {
  const now = new Date();
  const start = new Date(now);
  start.setMonth(start.getMonth() - startMonthsAgo);
  const end = new Date(now);
  end.setMonth(end.getMonth() - endMonthsAgo);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function generateStudentId(index) {
  const year = randomElement(["2020", "2021", "2022", "2023", "2024"]);
  return `NUM-BSCS-${year}-${String(index).padStart(5, "0")}`;
}

function progressBar(current, total, label) {
  const pct = Math.round((current / total) * 100);
  const filled = Math.round(pct / 5);
  const bar = "█".repeat(filled) + "░".repeat(20 - filled);
  process.stdout.write(`\r  [${bar}] ${pct}% — ${label} (${current}/${total})`);
}

// ========================================
// Seeder Functions
// ========================================
async function seedCampuses() {
  console.log("\n📍 Seeding campuses...");
  const campuses = [];
  for (let i = 0; i < CONFIG.CAMPUSES; i++) {
    const campus = await Campus.create({
      name: CAMPUS_DATA[i].name,
      location: CAMPUS_DATA[i].location,
      status: "active",
    });
    campuses.push(campus);
  }
  console.log(`  ✅ ${campuses.length} campuses created`);
  return campuses;
}

async function seedDepartments(campuses) {
  console.log("\n🏛️  Seeding departments...");
  const departments = [];
  let deptIndex = 0;

  for (const campus of campuses) {
    for (let i = 0; i < CONFIG.DEPARTMENTS_PER_CAMPUS; i++) {
      const deptName = DEPARTMENT_NAMES[deptIndex % DEPARTMENT_NAMES.length];
      const dept = await Department.create({
        name: `${deptName}`,
        type: DEPARTMENT_TYPES[i % 3],
        email: `dept_${deptIndex}@namal.edu.pk`,
        office_location: `Building ${String.fromCharCode(65 + (i % 8))}, Room ${randomInt(100, 500)}`,
        campus_id: campus._id,
      });
      departments.push(dept);
      deptIndex++;
    }
  }
  console.log(`  ✅ ${departments.length} departments created`);
  return departments;
}

async function seedAdmins(campuses, departments) {
  console.log("\n👤 Seeding admins...");
  const admins = [];
  const passwordHash = await bcrypt.hash("admin123", 10);

  // Create department admins
  for (let i = 0; i < departments.length; i++) {
    const dept = departments[i];
    const admin = await Admin.create({
      name: `Admin ${i + 1}`,
      email: `admin_${i}@namal.edu.pk`,
      password_hash: passwordHash,
      role: "department_admin",
      campus_id: dept.campus_id,
      department_id: dept._id,
      status: "active",
    });
    admins.push(admin);
  }

  // Create management admins (1 per campus)
  for (let i = 0; i < campuses.length; i++) {
    const admin = await Admin.create({
      name: `Management Admin ${i + 1}`,
      email: `management_${i}@namal.edu.pk`,
      password_hash: passwordHash,
      role: "management",
      campus_id: campuses[i]._id,
      status: "active",
    });
    admins.push(admin);
  }

  // Create super admin
  const superAdmin = await Admin.create({
    name: "Super Admin",
    email: "superadmin@namal.edu.pk",
    password_hash: passwordHash,
    role: "super_admin",
    campus_id: campuses[0]._id,
    status: "active",
  });
  admins.push(superAdmin);

  console.log(`  ✅ ${admins.length} admins created (${departments.length} dept + ${campuses.length} mgmt + 1 super)`);
  return admins;
}

async function seedStudents(campuses, departments) {
  console.log(`\n🎓 Seeding ${CONFIG.STUDENTS} students...`);
  const students = [];
  const passwordHash = await bcrypt.hash("student123", 10);

  const batches = Math.ceil(CONFIG.STUDENTS / CONFIG.BATCH_SIZE);

  for (let b = 0; b < batches; b++) {
    const batch = [];
    const startIdx = b * CONFIG.BATCH_SIZE;
    const endIdx = Math.min(startIdx + CONFIG.BATCH_SIZE, CONFIG.STUDENTS);

    for (let i = startIdx; i < endIdx; i++) {
      const campus = campuses[i % campuses.length];
      const campusDepts = departments.filter(
        (d) => d.campus_id.toString() === campus._id.toString()
      );
      const dept = randomElement(campusDepts);

      batch.push({
        student_id: generateStudentId(i),
        name: `Student ${i + 1}`,
        email: `student_${i}@namal.edu.pk`,
        password_hash: passwordHash,
        campus_id: campus._id,
        department_id: dept._id,
        semester: randomInt(1, 8),
        contact_no: `03${randomInt(100000000, 999999999)}`,
        role: "student",
        status: "active",
        is_email_verified: true,
      });
    }

    const inserted = await Student.insertMany(batch, { ordered: false });
    students.push(...inserted);

    progressBar(endIdx, CONFIG.STUDENTS, "students inserted");
  }

  console.log(`\n  ✅ ${students.length} students created`);
  return students;
}

async function seedIssues(students, departments, campuses, admins) {
  console.log(`\n📋 Seeding ${CONFIG.ISSUES} issues...`);

  const deptAdmins = admins.filter((a) => a.role === "department_admin");
  const batches = Math.ceil(CONFIG.ISSUES / CONFIG.BATCH_SIZE);
  let totalInserted = 0;

  for (let b = 0; b < batches; b++) {
    const batch = [];
    const startIdx = b * CONFIG.BATCH_SIZE;
    const endIdx = Math.min(startIdx + CONFIG.BATCH_SIZE, CONFIG.ISSUES);

    for (let i = startIdx; i < endIdx; i++) {
      const student = randomElement(students);
      const campusDepts = departments.filter(
        (d) => d.campus_id.toString() === student.campus_id.toString()
      );
      const dept = randomElement(campusDepts);

      const createdAt = randomDate(12, 0);
      const status = randomElement(STATUSES);
      const priority = randomElement(PRIORITIES);

      // Find admin for department
      const assignedAdmin = deptAdmins.find(
        (a) => a.department_id.toString() === dept._id.toString()
      );

      const updates = [
        {
          timestamp: createdAt,
          updated_by: assignedAdmin ? assignedAdmin._id : deptAdmins[0]._id,
          updater_role: "department_admin",
          message: "Issue submitted",
          old_status: null,
          new_status: "submitted",
        },
      ];

      // Add status progression updates
      if (status !== "submitted") {
        const statusFlow = {
          under_review: ["under_review"],
          in_progress: ["under_review", "in_progress"],
          resolved: ["under_review", "in_progress", "resolved"],
          closed: ["under_review", "in_progress", "resolved", "closed"],
          rejected: ["under_review", "rejected"],
        };

        const flow = statusFlow[status] || [];
        let prevStatus = "submitted";
        for (const s of flow) {
          const updateDate = new Date(createdAt.getTime() + randomInt(1, 72) * 60 * 60 * 1000);
          updates.push({
            timestamp: updateDate,
            updated_by: assignedAdmin ? assignedAdmin._id : deptAdmins[0]._id,
            updater_role: "department_admin",
            message: `Status changed from ${prevStatus} to ${s}`,
            old_status: prevStatus,
            new_status: s,
          });
          prevStatus = s;
        }
      }

      // Calculate updatedAt based on last update
      const lastUpdate = updates[updates.length - 1];
      const updatedAt = lastUpdate.timestamp || createdAt;

      batch.push({
        title: randomElement(ISSUE_TITLES),
        description: randomElement(ISSUE_DESCRIPTIONS),
        category: randomElement(ISSUE_CATEGORIES),
        priority,
        status,
        campus_id: student.campus_id,
        student_id: student._id,
        department_id: dept._id,
        assigned_to_admin_id: assignedAdmin ? assignedAdmin._id : null,
        is_anonymous: Math.random() < 0.1,
        updates,
        createdAt,
        updatedAt,
      });
    }

    await Issue.insertMany(batch, { ordered: false });
    totalInserted += batch.length;

    progressBar(endIdx, CONFIG.ISSUES, "issues inserted");
  }

  console.log(`\n  ✅ ${totalInserted} issues created`);
  return totalInserted;
}

// ========================================
// Main Execution
// ========================================
async function runSeed() {
  console.log("╔══════════════════════════════════════════════╗");
  console.log("║   DSIMS Large Dataset Seeder — Phase 6      ║");
  console.log("║   Enterprise-Scale Load Testing              ║");
  console.log("╚══════════════════════════════════════════════╝");
  console.log("");
  console.log(`📊 Target: ${CONFIG.CAMPUSES} campuses, ${CONFIG.CAMPUSES * CONFIG.DEPARTMENTS_PER_CAMPUS} departments, ${CONFIG.STUDENTS.toLocaleString()} students, ${CONFIG.ISSUES.toLocaleString()} issues`);

  try {
    // Connect
    console.log("\n🔌 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("  ✅ Connected to:", mongoose.connection.name);

    // Clear existing data
    console.log("\n🗑️  Clearing existing data...");
    await Promise.all([
      Campus.deleteMany({}),
      Department.deleteMany({}),
      Student.deleteMany({}),
      Admin.deleteMany({}),
      Issue.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log("  ✅ Database cleared");

    const startTime = Date.now();

    // Seed in order
    const campuses = await seedCampuses();
    const departments = await seedDepartments(campuses);
    const admins = await seedAdmins(campuses, departments);
    const students = await seedStudents(campuses, departments);
    await seedIssues(students, departments, campuses, admins);

    const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log("\n╔══════════════════════════════════════════════╗");
    console.log("║              SEEDING COMPLETE ✅              ║");
    console.log("╚══════════════════════════════════════════════╝");
    console.log(`  ⏱  Total Time: ${totalTime} seconds`);
    console.log(`  📍 Campuses: ${campuses.length}`);
    console.log(`  🏛️  Departments: ${departments.length}`);
    console.log(`  👤 Admins: ${admins.length}`);
    console.log(`  🎓 Students: ${students.length}`);
    console.log(`  📋 Issues: ${CONFIG.ISSUES.toLocaleString()}`);
    console.log("");
    console.log("  🔑 Test Credentials:");
    console.log("     Student: student_0@namal.edu.pk / student123");
    console.log("     Dept Admin: admin_0@namal.edu.pk / admin123");
    console.log("     Management: management_0@namal.edu.pk / admin123");
    console.log("     Super Admin: superadmin@namal.edu.pk / admin123");

  } catch (error) {
    console.error("\n❌ Seeding failed:", error.message);
    console.error(error);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed.");
    process.exit(0);
  }
}

runSeed();
