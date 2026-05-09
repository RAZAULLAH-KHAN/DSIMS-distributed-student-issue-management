require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("DSIMS Backend Running...");
});

// Routes
const authRoutes = require("./routes/auth.routes");
const issueRoutes = require("./routes/issues.routes");
const campusRoutes = require("./routes/campus.routes");
const departmentRoutes = require("./routes/department.routes");

app.use("/auth", authRoutes);
app.use("/issues", issueRoutes);
app.use("/campuses", campusRoutes);
app.use("/departments", departmentRoutes);

const reportRoutes = require("./routes/reports.routes");
app.use("/reports", reportRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;
