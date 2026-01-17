const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log("database connected successfully!!");
  } catch (error) {
    console.error("Database connection failed", error.message);
    process.exit(1); //Stop app if DB fails
  }
};

module.exports = connectDB;
