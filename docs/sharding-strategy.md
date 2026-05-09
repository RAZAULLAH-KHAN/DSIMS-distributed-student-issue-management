# Sharding Strategy Design — DSIMS

## 1. Overview

The Distributed Student Issue Management System (DSIMS) is designed to support horizontal scaling through MongoDB sharding. This document outlines the sharding strategy, shard key selection rationale, and cluster architecture for enterprise-scale deployment.

> **Note:** MongoDB Atlas M0/M2/M5 free-tier clusters do not support sharding. This document serves as a production-ready design blueprint. The application code and indexes are already shard-compatible.

---

## 2. Shard Key Selection

### Chosen Shard Key:

```json
{ "campus_id": 1, "createdAt": 1 }
```

This is a **compound shard key** combining:
- `campus_id` — Provides **data locality** (issues from the same campus stay together)
- `createdAt` — Adds **temporal distribution** to prevent hotspot concentration

### Why This Shard Key?

| Criterion | Explanation |
|-----------|-------------|
| **High Cardinality** | campus_id × createdAt produces millions of unique combinations |
| **Even Distribution** | Issues are spread across campuses and time, avoiding hot shards |
| **Query Isolation** | Most queries filter by campus_id, enabling targeted shard routing |
| **Write Distribution** | New issues are timestamped differently, distributing writes across chunks |
| **Avoids Monotonic Keys** | Using ObjectId or createdAt alone would create a hotspot on the last shard |

### Alternative Keys Considered and Rejected:

| Key | Reason for Rejection |
|-----|---------------------|
| `_id` (ObjectId) | Monotonically increasing → all writes go to last shard (hotspot) |
| `department_id` alone | Low cardinality (50 departments) → uneven chunk distribution |
| `student_id` alone | Too fine-grained → scatter-gather for department queries |
| `status` | Only 6 possible values → extremely low cardinality |
| `campus_id` alone | Only 5 values → not enough for even distribution |

---

## 3. Shard Cluster Architecture

```
                    ┌─────────────────────┐
                    │   mongos Router(s)  │
                    │  (Query Routing)     │
                    └─────────┬───────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
    ┌─────────▼──────┐ ┌─────▼────────┐ ┌────▼──────────┐
    │   Shard 1      │ │   Shard 2    │ │   Shard 3     │
    │ (Main Campus + │ │ (City Campus │ │ (South/North/ │
    │  Overflow)     │ │  + Overflow) │ │  East Campus) │
    └─────────┬──────┘ └─────┬────────┘ └────┬──────────┘
              │               │               │
    ┌─────────▼──────┐ ┌─────▼────────┐ ┌────▼──────────┐
    │  Replica Set   │ │ Replica Set  │ │ Replica Set   │
    │ Primary + 2    │ │ Primary + 2  │ │ Primary + 2   │
    │ Secondaries    │ │ Secondaries  │ │ Secondaries   │
    └────────────────┘ └──────────────┘ └───────────────┘

    ┌─────────────────────────────────────────────────────┐
    │              Config Server Replica Set               │
    │         (Stores chunk metadata & routing)            │
    └─────────────────────────────────────────────────────┘
```

### Components:

1. **mongos Routers** (2+ for high availability)
   - Application connects to mongos (not directly to shards)
   - Routes queries to correct shard based on shard key
   - Can deploy multiple for load balancing

2. **Shard Servers** (3 shards)
   - Each shard holds a subset of the issues collection
   - Each shard is itself a replica set (3 members)
   - Total: 9 data-bearing nodes

3. **Config Servers** (3 members in replica set)
   - Stores metadata about which chunks live on which shard
   - Stores cluster configuration
   - Must be a replica set in production

---

## 4. Data Distribution Strategy

### Chunk Distribution:

With 5 campuses and 12 months of data:

| Shard | Campus Coverage | Estimated Data |
|-------|----------------|----------------|
| Shard 1 | Main Campus (all dates) | ~20% of issues |
| Shard 2 | City Campus (all dates) | ~20% of issues |
| Shard 3 | South, North, East Campuses | ~60% of issues |

As the system scales, MongoDB's balancer automatically:
- Splits large chunks when they exceed 128MB
- Migrates chunks between shards for even distribution
- Ensures no single shard becomes a bottleneck

### Chunk Splitting Example:

```
Initial: { campus_id: "main", createdAt: MinKey } → { campus_id: "main", createdAt: MaxKey }
                                    ↓ (auto-split)
Split 1: { campus_id: "main", createdAt: MinKey } → { campus_id: "main", createdAt: "2026-06-01" }
Split 2: { campus_id: "main", createdAt: "2026-06-01" } → { campus_id: "main", createdAt: MaxKey }
```

---

## 5. Query Routing Behavior

| Query Pattern | Routing Type | Performance |
|--------------|-------------|-------------|
| `{ campus_id: X }` | **Targeted** → specific shard(s) | ⚡ Fast |
| `{ campus_id: X, createdAt: Y }` | **Targeted** → single shard | ⚡⚡ Fastest |
| `{ department_id: X }` | **Scatter-gather** → all shards | 🐢 Slower |
| `{ status: X }` | **Scatter-gather** → all shards | 🐢 Slower |
| `{ student_id: X }` | **Scatter-gather** → all shards | 🐢 Slower |
| Aggregation by campus | **Targeted** per campus | ⚡ Fast |

> All DSIMS queries include `campus_id` in most operations (registration, issue creation, department views), making this shard key optimal for the access pattern.

---

## 6. Enabling Sharding (Production Commands)

```javascript
// 1. Enable sharding on the database
sh.enableSharding("dsims")

// 2. Create the shard key index (already exists in our schema)
db.issues.createIndex({ campus_id: 1, createdAt: 1 })

// 3. Shard the issues collection
sh.shardCollection("dsims.issues", { campus_id: 1, createdAt: 1 })

// 4. Verify shard distribution
db.issues.getShardDistribution()

// 5. Check balancer status
sh.getBalancerState()
sh.isBalancerRunning()
```

---

## 7. Zones (Tag-Aware Sharding)

For geographic compliance or data locality:

```javascript
// Tag shards by region
sh.addShardTag("shard1", "Punjab")
sh.addShardTag("shard2", "Federal")
sh.addShardTag("shard3", "Other")

// Define zone ranges
sh.addTagRange("dsims.issues",
  { campus_id: ObjectId("main_campus_id"), createdAt: MinKey },
  { campus_id: ObjectId("main_campus_id"), createdAt: MaxKey },
  "Punjab"
)
```

---

## 8. Monitoring & Maintenance

### Key Metrics to Monitor:
- Chunk distribution across shards (`sh.status()`)
- Balancer activity and migration speed
- Shard utilization (CPU, memory, disk)
- Query targeting ratio (targeted vs scatter-gather)

### Maintenance Tasks:
- Review chunk distribution monthly
- Monitor slow query log for scatter-gather queries
- Scale out by adding new shards as data grows
- Pre-split chunks for known data patterns

---

## 9. Current Implementation Status

| Aspect | Status |
|--------|--------|
| Shard key index defined in schema | ✅ Implemented |
| campus_id included in all issue queries | ✅ Implemented |
| Compound indexes supporting shard key | ✅ Implemented |
| Application code shard-compatible | ✅ Implemented |
| Real shard cluster deployment | ❌ Requires M10+ Atlas tier |
| Zone-based sharding configuration | 📋 Documented (ready to apply) |

---

## 10. Scalability Projections

| Data Volume | Recommended Shards | Estimated Performance |
|-------------|-------------------|----------------------|
| < 100K issues | 1 (replica set only) | < 50ms queries |
| 100K – 1M issues | 3 shards | < 100ms queries |
| 1M – 10M issues | 5 shards | < 150ms queries |
| 10M+ issues | 7+ shards | < 200ms queries |

The compound shard key `{ campus_id: 1, createdAt: 1 }` ensures linear horizontal scalability as new campuses and time-series data are added.
