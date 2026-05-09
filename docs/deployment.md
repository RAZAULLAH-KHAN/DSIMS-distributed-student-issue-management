# Deployment Guide — DSIMS

## 1. Environment Configuration

### Development Environment (.env)
```env
MONGO_URI=mongodb+srv://dsims_user:<password>@cluster0.r7tfvom.mongodb.net/dsims_dev
JWT_SECRET=dev_secret_key_change_in_prod
PORT=5000
NODE_ENV=development
```

### Production Environment (.env.production)
```env
MONGO_URI=mongodb+srv://dsims_prod:<password>@cluster0.r7tfvom.mongodb.net/dsims_prod
JWT_SECRET=<strong-random-256bit-secret>
PORT=5000
NODE_ENV=production
```

### Environment Separation Strategy
| Aspect | Development | Production |
|--------|------------|------------|
| Database | dsims_dev | dsims_prod |
| JWT Secret | Simple dev key | 256-bit random |
| Logging | Verbose/debug | Error only |
| Atlas Tier | M0 (Free) | M10+ (Production) |
| IP Access | 0.0.0.0/0 | Specific IPs only |

---

## 2. Prerequisites

- Node.js 16+ installed
- MongoDB Atlas account (cluster configured)
- Git installed
- Azure App Service (for deployment)

---

## 3. Local Development Setup

```bash
# 1. Clone repository
git clone https://github.com/MuhammadYasir85a/DSIMS-distributed-student-issue-management.git

# 2. Navigate to backend
cd DSIMS-distributed-student-issue-management/backend

# 3. Install dependencies
npm install

# 4. Create .env file
# Copy the development environment config above

# 5. Start development server
npm run dev

# Server runs on http://localhost:5000
```

---

## 4. Database Setup

### 4.1 MongoDB Atlas Configuration

1. Create cluster on MongoDB Atlas (M0 free tier for development)
2. Create database user with readWrite permissions
3. Whitelist IP addresses (Network Access)
4. Get connection string and update `.env`

### 4.2 Seed Data

```bash
# Seed large dataset (10K students, 30K issues)
node scripts/seedLargeDataset.js

# Create performance indexes
node scripts/createIndexes.js

# Run performance benchmarks
node scripts/performanceTest.js
```

### 4.3 Test Credentials (After Seeding)

| Role | Email | Password |
|------|-------|----------|
| Student | student_0@namal.edu.pk | student123 |
| Department Admin | admin_0@namal.edu.pk | admin123 |
| Management | management_0@namal.edu.pk | admin123 |
| Super Admin | superadmin@namal.edu.pk | admin123 |

---

## 5. API Endpoints Reference

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /auth/register | Register student | Public |
| GET | /auth/verify/:token | Verify email | Public |
| POST | /auth/login | Login (student/admin) | Public |

### Issues
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /issues | Create new issue | Student |
| GET | /issues/my-issues | Student's own issues | Student |
| GET | /issues/department | Department issues | Dept Admin |
| GET | /issues/all | All issues (filtered) | Management |
| GET | /issues/:id | Single issue detail | Authenticated |
| PATCH | /issues/:id/status | Update status | Dept Admin |
| PATCH | /issues/:id/assign | Assign to admin | Dept Admin |

### Reports & Analytics
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /reports/issues-per-department | Issues by department | Management |
| GET | /reports/issues-per-campus | Issues by campus | Management |
| GET | /reports/issues-by-status | Status distribution | Management |
| GET | /reports/monthly-trend | Monthly trends | Management |
| GET | /reports/resolution-time | Resolution stats | Management |
| GET | /reports/priority-distribution | Priority breakdown | Management |
| GET | /reports/category-analysis | Category analysis | Management |

### Reference Data
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /campuses | List all campuses | Public |
| GET | /departments?campus_id=X | Departments by campus | Public |

---

## 6. Azure Deployment

### 6.1 Azure App Service Setup

```bash
# Install Azure CLI
# az login

# Create Resource Group
az group create --name dsims-rg --location eastus

# Create App Service Plan
az appservice plan create --name dsims-plan --resource-group dsims-rg --sku B1 --is-linux

# Create Web App
az webapp create --resource-group dsims-rg --plan dsims-plan --name dsims-api --runtime "NODE|18-lts"

# Configure Environment Variables
az webapp config appsettings set --resource-group dsims-rg --name dsims-api --settings \
  MONGO_URI="mongodb+srv://..." \
  JWT_SECRET="production-secret" \
  NODE_ENV="production" \
  PORT="8080"

# Deploy from GitHub
az webapp deployment source config --name dsims-api --resource-group dsims-rg \
  --repo-url https://github.com/MuhammadYasir85a/DSIMS-distributed-student-issue-management.git \
  --branch main --manual-integration
```

### 6.2 Azure Backup Configuration

- Configure automated daily backups via Azure Resource Groups
- Set backup retention to 30 days
- Store backups in Azure Blob Storage

---

## 7. Monitoring & Maintenance

### Health Check
```
GET / → "DSIMS Backend Running..."
```

### Performance Monitoring
- All API responses include `response_time_ms`
- Run `scripts/performanceTest.js` to benchmark query performance
- Monitor MongoDB Atlas metrics dashboard

### Maintenance Checklist
- [ ] Review and rotate JWT secrets quarterly
- [ ] Monitor database size and index usage
- [ ] Check Atlas alerts for performance issues
- [ ] Review and update npm dependencies
- [ ] Test backup restoration periodically

---

## 8. Security Checklist

- [x] JWT authentication on all protected routes
- [x] bcrypt password hashing (10 salt rounds)
- [x] Role-Based Access Control (RBAC)
- [x] Input validation via Mongoose schemas
- [x] Environment variables for secrets
- [ ] Rate limiting (recommended for production)
- [ ] CORS configuration (configure for production)
- [ ] HTTPS enforcement (via Azure/nginx)
