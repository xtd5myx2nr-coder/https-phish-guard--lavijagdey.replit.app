import mongoose from "mongoose";
const bookmarkSchema = new mongoose.Schema({
  student:  { type: mongoose.Schema.Types.ObjectId, ref: "student", required: true },
  itemType: { type: String, enum: ["notice","material"], required: true },
  itemId:   { type: mongoose.Schema.Types.ObjectId, required: true },
  itemData: { type: Object },
}, { timestamps: true });
export default mongoose.model("bookmark", bookmarkSchema);
