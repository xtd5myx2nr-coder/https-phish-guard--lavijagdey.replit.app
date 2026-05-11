import mongoose from "mongoose";
const notificationSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  message:   { type: String, required: true },
  type:      { type: String, enum: ["info","success","warning","error"], default: "info" },
  forRole:   { type: String, enum: ["all","student","faculty","admin"], default: "all" },
  forUser:   { type: mongoose.Schema.Types.ObjectId },
  isRead:    [{ type: mongoose.Schema.Types.ObjectId }],
  createdBy: { type: mongoose.Schema.Types.ObjectId },
}, { timestamps: true });
export default mongoose.model("notification", notificationSchema);
