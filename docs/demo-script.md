# DSIMS Presentation Demo Script

## 🎯 Demo Overview

This script guides you through demonstrating the complete DSIMS system for your presentation.
Duration: ~15-20 minutes

---

## Part 1: Project Introduction (2 min)

**Talk about:**
- Problem: No formal student issue reporting system at universities
- Solution: Distributed web application with MongoDB
- Tech Stack: Node.js, Express, MongoDB Atlas, JWT
- Key Features: Multi-campus, role-based access, analytics

**Show:** README.md on GitHub

---

## Part 2: Architecture Demo (3 min)

**Show files:**
- `docs/architecture.md` — System layers
- `docs/database-design.md` — Schema design decisions
- `docs/sharding-strategy.md` — Horizontal scaling plan

**Highlight:**
- Embedded vs Referenced document patterns
- Compound shard key: `{ campus_id: 1, createdAt: 1 }`
- Why campus-based partitioning avoids hotspots
- Replica set architecture (3 nodes on Atlas)

---

## Part 3: Live Backend Demo (8 min)

### Step 1: Start Server
```bash
cd backend
npm run dev
```
Expected: `🚀 Server running on port 5000` + `✅ MongoDB Connected`

### Step 2: Health Check
```
GET http://localhost:5000/
```
Expected: `DSIMS Backend Running...`

### Step 3: Get Campuses
```
GET http://localhost:5000/campuses
```
Show: Multi-campus data (5 campuses)

### Step 4: Get Departments
```
GET http://localhost:5000/departments?campus_id=<CAMPUS_ID>
```
Show: 10 departments per campus

### Step 5: Login as Student
```
POST http://localhost:5000/auth/login
Body: { "email": "student_0@namal.edu.pk", "password": "student123" }
```
Show: JWT token returned with role info

### Step 6: Create Issue (as Student)
```
POST http://localhost:5000/issues
Headers: Authorization: Bearer <STUDENT_TOKEN>
Body: {
  "title": "WiFi not working in hostel",
  "description": "Internet has been down for 2 days",
  "category": "infrastructure",
  "priority": "high",
  "department_id": "<DEPT_ID>"
}
```
Show: Issue created with audit log

### Step 7: View My Issues (as Student)
```
GET http://localhost:5000/issues/my-issues
Headers: Authorization: Bearer <STUDENT_TOKEN>
```
Show: Paginated list with response time

### Step 8: Login as Admin
```
POST http://localhost:5000/auth/login
Body: { "email": "admin_0@namal.edu.pk", "password": "admin123" }
```

### Step 9: View Department Issues (as Admin)
```
GET http://localhost:5000/issues/department?page=1&limit=5
Headers: Authorization: Bearer <ADMIN_TOKEN>
```
Show: Paginated issues with total count

### Step 10: Update Issue Status
```
PATCH http://localhost:5000/issues/<ISSUE_ID>/status
Headers: Authorization: Bearer <ADMIN_TOKEN>
Body: { "new_status": "in_progress" }
```
Show: Audit log entry created

---

## Part 4: Analytics Demo (3 min)

### Login as Management
```
POST http://localhost:5000/auth/login
Body: { "email": "management_0@namal.edu.pk", "password": "admin123" }
```

### Show Reports:
```
GET /reports/issues-per-department
GET /reports/issues-per-campus
GET /reports/issues-by-status
GET /reports/monthly-trend?months=12
GET /reports/resolution-time
GET /reports/priority-distribution
GET /reports/category-analysis
```

**Highlight:**
- MongoDB aggregation pipeline usage
- Response time measurements
- Cross-campus analytics

---

## Part 5: Performance Demo (2 min)

```bash
# Run performance benchmarks
node scripts/performanceTest.js
```

**Highlight:**
- Query response times with 30,000 issues
- Index performance impact
- Pagination efficiency
- Aggregation pipeline speed

---

## Part 6: Distributed Concepts Summary (2 min)

**Talk about:**
1. **Replication:** Atlas provides 3-node replica set automatically
2. **Sharding:** Designed with `{ campus_id: 1, createdAt: 1 }` compound key
3. **Indexing:** 15+ indexes on high-frequency fields
4. **Scalability:** Tested with 30,000 issues + 10,000 students

---

## Key Talking Points

- ✅ Enterprise-grade multi-campus architecture
- ✅ JWT authentication with 3 role types
- ✅ MongoDB aggregation pipelines for analytics
- ✅ 30K+ issues for load testing
- ✅ Compound indexes for query optimization
- ✅ Shard-ready design for horizontal scaling
- ✅ Audit trail on every issue update
- ✅ Notification system for status changes
