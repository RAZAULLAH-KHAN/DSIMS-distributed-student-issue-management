require("dotenv").config();
const mongoose = require("mongoose");

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log("Collections in DB:");
  collections.forEach(c => console.log("  " + c.name));
  
  // Try raw lookup
  const db = mongoose.connection.db;
  const campusCount = await db.collection("campuses").countDocuments();
  console.log("\ncampuses count:", campusCount);
  
  const campusesRaw = await db.collection("campuses").find().limit(2).toArray();
  console.log("campuses sample:", JSON.stringify(campusesRaw[0], null, 2));
  
  // Try direct raw aggregation
  const result = await db.collection("issues").aggregate([
    { $group: { _id: "$campus_id", count: { $sum: 1 } } },
    { $lookup: { from: "campuses", localField: "_id", foreignField: "_id", as: "campus" } },
    { $project: { _id: 1, count: 1, campus_count: { $size: "$campus" }, first_campus: { $arrayElemAt: ["$campus", 0] } } }
  ]).toArray();
  
  console.log("\nRaw aggregation:");
  result.forEach(r => console.log(`  ${r._id} => issues:${r.count}, campuses_found:${r.campus_count}, campus:${r.first_campus ? r.first_campus.name : 'NONE'}`));
  
  await mongoose.connection.close();
}

check().catch(console.error);
