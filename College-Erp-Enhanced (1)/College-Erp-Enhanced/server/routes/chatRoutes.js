import express from "express";
import auth from "../middleware/auth.js";
import ChatMessage from "../models/chatMessage.js";
const router = express.Router();
router.get("/history/:room", auth, async (req, res) => {
  try {
    const msgs = await ChatMessage.find({ room: req.params.room }).sort({ createdAt: 1 }).limit(100);
    res.json({ result: msgs });
  } catch(e) { res.status(500).json({ error: e.message }); }
});
router.get("/rooms/:userId", auth, async (req, res) => {
  try {
    const msgs = await ChatMessage.find({
      $or: [{ sender: req.params.userId }, { receiver: req.params.userId }]
    }).distinct("room");
    res.json({ result: msgs });
  } catch(e) { res.status(500).json({ error: e.message }); }
});
export default router;
