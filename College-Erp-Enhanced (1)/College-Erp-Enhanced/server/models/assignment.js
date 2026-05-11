import mongoose from "mongoose";
const assignmentSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String },
  subject:     { type: String, required: true },
  department:  { type: String, required: true },
  year:        { type: Number, required: true },
  section:     { type: String, required: true },
  dueDate:     { type: Date, required: true },
  totalMarks:  { type: Number, default: 10 },
  uploadedBy:  { type: mongoose.Schema.Types.ObjectId, ref: "faculty" },
  submissions: [{
    student:      { type: mongoose.Schema.Types.ObjectId, ref: "student" },
    studentName:  { type: String },
    fileUrl:      { type: String },
    submittedAt:  { type: Date, default: Date.now },
    marks:        { type: Number },
    feedback:     { type: String },
  }],
}, { timestamps: true });
export default mongoose.model("assignment", assignmentSchema);
