

const express = require("express");
const router = express.Router();
const StudySession = require("../models/StudySession");

router.get("/", async (req, res) => {
  try {
    const sessions = await StudySession.find();
    res.json(sessions);
  } catch (error) {
    console.error("GET Error:", error);
    res.status(500).json({ message: error.message });
  }
});

router.post("/", async (req, res) => {
  console.log("ADD SESSION REQUEST RECEIVED");

  try {
    const session = new StudySession(req.body);
    const savedSession = await session.save();
    res.status(201).json(savedSession);
  } catch (error) {
    console.error("POST Error:", error);
    res.status(400).json({ message: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updatedSession = await StudySession.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedSession) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json(updatedSession);
  } catch (error) {
    console.error("PUT Error:", error);
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deletedSession = await StudySession.findByIdAndDelete(
      req.params.id
    );

    if (!deletedSession) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json({ message: "Study session deleted" });
  } catch (error) {
    console.error("DELETE Error:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
