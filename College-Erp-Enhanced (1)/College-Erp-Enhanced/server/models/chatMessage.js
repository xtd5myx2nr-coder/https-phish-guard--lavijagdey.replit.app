import mongoose from "mongoose";
const chatSchema = new mongoose.Schema({
  sender:     { type: mongoose.Schema.Types.ObjectId, required: true },
  senderName: { type: String, required: true },
  senderRole: { type: String, enum: ["student","faculty","admin"], required: true },
  receiver:   { type: mongoose.Schema.Types.ObjectId },
  receiverName: { type: String },
  room:       { type: String, required: true },
  message:    { type: String, required: true },
  isRead:     { type: Boolean, default: false },
}, { timestamps: true });
export default mongoose.model("chatMessage", chatSchema);
