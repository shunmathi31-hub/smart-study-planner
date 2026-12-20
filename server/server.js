
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const studyRoutes = require("./routes/studyRoutes");
app.use("/api/study", studyRoutes);

app.get("/", (req, res) => {
  res.send("Smart Study Planner Backend is Running!");
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
  }
}

mongoose.connection.on("disconnected", () => {
  console.log("MongoDB Disconnected!");
});

mongoose.connection.on("error", (error) => {
  console.log("MongoDB Connection Error:", error.message);
});

startServer();
