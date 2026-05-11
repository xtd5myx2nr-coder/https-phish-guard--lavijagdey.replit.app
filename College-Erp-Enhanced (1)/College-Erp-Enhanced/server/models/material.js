import mongoose from "mongoose";
const materialSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String },
  fileUrl:     { type: String },
  fileType:    { type: String },
  subject:     { type: String, required: true },
  department:  { type: String, required: true },
  year:        { type: Number, required: true },
  uploadedBy:  { type: mongoose.Schema.Types.ObjectId, ref: "faculty" },
  uploaderName:{ type: String },
}, { timestamps: true });
export default mongoose.model("material", materialSchema);
