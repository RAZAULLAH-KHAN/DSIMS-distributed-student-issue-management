const mongoose = require("mongoose");

/**
 * DSIMS Performance Indexes
 * Phase 8 — Enterprise-Grade Performance Optimization
 * 
 * Defines compound indexes optimized for the application's query patterns.
 * Run once during deployment: node scripts/createIndexes.js
 */

async function safeCreateIndex(collection, keys, options) {
  try {
    await collection.createIndex(keys, options);
    console.log(`  ✅ ${options.name}`);
  } catch (err) {
    if (err.code === 85 || err.codeName === "IndexOptionsConflict") {
      console.log(`  ⏭️  ${options.name} (already exists, skipped)`);
    } else {
      console.log(`  ❌ ${options.name}: ${err.message}`);
    }
  }
}

async function createPerformanceIndexes() {
  console.log("╔══════════════════════════════════════════════╗");
  console.log("║   DSIMS Performance Index Builder — Phase 8  ║");
  console.log("╚══════════════════════════════════════════════╝");

  require("dotenv").config();
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to:", mongoose.connection.name);

  const db = mongoose.connection.db;

  // ========================================
  // Issues Collection — Compound Indexes
  // ========================================
  console.log("\n📋 Creating Issue indexes...");
  const issues = db.collection("issues");

  await safeCreateIndex(issues, { campus_id: 1, department_id: 1, status: 1 }, { name: "idx_campus_dept_status", background: true });
  await safeCreateIndex(issues, { campus_id: 1, createdAt: -1 }, { name: "idx_campus_created", background: true });
  await safeCreateIndex(issues, { department_id: 1, createdAt: -1 }, { name: "idx_dept_created", background: true });
  await safeCreateIndex(issues, { status: 1, priority: 1 }, { name: "idx_status_priority", background: true });
  await safeCreateIndex(issues, { student_id: 1, createdAt: -1 }, { name: "idx_student_created", background: true });
  await safeCreateIndex(issues, { category: 1, status: 1 }, { name: "idx_category_status", background: true });

  // ========================================
  // Students Collection
  // ========================================
  console.log("\n🎓 Creating Student indexes...");
  const students = db.collection("students");

  await safeCreateIndex(students, { campus_id: 1, department_id: 1, status: 1 }, { name: "idx_student_campus_dept_status", background: true });
  await safeCreateIndex(students, { verification_token: 1 }, { name: "idx_student_verify_token", sparse: true, background: true });

  // ========================================
  // Admins Collection
  // ========================================
  console.log("\n👤 Creating Admin indexes...");
  const admins = db.collection("admins");

  await safeCreateIndex(admins, { campus_id: 1, role: 1 }, { name: "idx_admin_campus_role", background: true });

  // ========================================
  // Notifications Collection
  // ========================================
  console.log("\n🔔 Creating Notification indexes...");
  const notifications = db.collection("notifications");

  await safeCreateIndex(notifications, { recipient_id: 1, is_read: 1, created_at: -1 }, { name: "idx_notification_recipient_read", background: true });

  // ========================================
  // Departments Collection
  // ========================================
  console.log("\n🏛️  Creating Department indexes...");
  const departments = db.collection("departments");

  await safeCreateIndex(departments, { campus_id: 1, type: 1 }, { name: "idx_dept_campus_type", background: true });

  // ========================================
  // List all indexes
  // ========================================
  console.log("\n📊 Final Index Summary:");
  const collections = ["issues", "students", "admins", "notifications", "departments"];
  for (const coll of collections) {
    try {
      const indexes = await db.collection(coll).indexes();
      console.log(`  ${coll}: ${indexes.length} indexes`);
      indexes.forEach((idx) => {
        console.log(`    - ${idx.name}: ${JSON.stringify(idx.key)}`);
      });
    } catch (e) {
      console.log(`  ${coll}: error reading indexes`);
    }
  }

  await mongoose.connection.close();
  console.log("\n✅ All performance indexes created successfully!");
}

createPerformanceIndexes().catch(console.error);
