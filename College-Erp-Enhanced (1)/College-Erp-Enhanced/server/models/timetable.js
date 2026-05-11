import mongoose from "mongoose";
const timetableSchema = new mongoose.Schema({
  department: { type: String, required: true },
  year:       { type: Number, required: true },
  section:    { type: String, required: true },
  schedule: [{
    day:       { type: String, enum: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"] },
    slots: [{
      time:    { type: String },
      subject: { type: String },
      faculty: { type: String },
      room:    { type: String },
    }]
  }]
}, { timestamps: true });
export default mongoose.model("timetable", timetableSchema);
