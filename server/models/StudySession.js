

const mongoose = require("mongoose");

const studySessionSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model(
  "StudySession",
  studySessionSchema
);