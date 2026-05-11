import express from "express";
import auth from "../middleware/auth.js";
import Notification from "../models/notification.js";
const router = express.Router();
router.get("/",          auth, async (req, res) => {
  try {
    const notifs = await Notification.find({
      $or: [{ forRole: "all" }, { forRole: req.userRole }, { forUser: req.userId }]
    }).sort({ createdAt: -1 }).limit(20);
    res.json({ result: notifs });
  } catch(e) { res.status(500).json({ error: e.message }); }
});
router.post("/markread", auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { _id: { $in: req.body.ids } },
      { $addToSet: { isRead: req.userId } }
    );
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});
router.post("/create",   auth, async (req, res) => {
  try {
    const notif = await Notification.create({ ...req.body, createdBy: req.userId });
    if (req.io) req.io.emit("newNotification", notif);
    res.json({ success: true, response: notif });
  } catch(e) { res.status(500).json({ error: e.message }); }
});
export default router;
