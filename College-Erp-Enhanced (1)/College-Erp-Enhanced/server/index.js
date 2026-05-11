import express from "express";
import http from "http";
import { Server } from "socket.io";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import adminRoutes    from "./routes/adminRoutes.js";
import studentRoutes  from "./routes/studentRoutes.js";
import facultyRoutes  from "./routes/facultyRoutes.js";
import chatRoutes     from "./routes/chatRoutes.js";
import notifRoutes    from "./routes/notifRoutes.js";
import materialRoutes from "./routes/materialRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import timetableRoutes  from "./routes/timetableRoutes.js";
import bookmarkRoutes   from "./routes/bookmarkRoutes.js";
import analyticsRoutes  from "./routes/analyticsRoutes.js";

import { addDummyAdmin } from "./controller/adminController.js";
import ChatMessage from "./models/chatMessage.js";

dotenv.config();

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: "*", methods: ["GET","POST"] }
});

app.use(bodyParser.json({ limit: "30mb" }));
app.use(bodyParser.urlencoded({ limit: "30mb", extended: true }));
app.use(cors());

// attach io to every request so controllers can emit
app.use((req, _res, next) => { req.io = io; next(); });

// ── Routes ────────────────────────────────────────────────────
app.use("/api/admin",      adminRoutes);
app.use("/api/faculty",    facultyRoutes);
app.use("/api/student",    studentRoutes);
app.use("/api/chat",       chatRoutes);
app.use("/api/notification", notifRoutes);
app.use("/api/material",   materialRoutes);
app.use("/api/assignment", assignmentRoutes);
app.use("/api/timetable",  timetableRoutes);
app.use("/api/bookmark",   bookmarkRoutes);
app.use("/api/analytics",  analyticsRoutes);

app.get("/", (_req, res) => res.send("College ERP API v2.0"));

// ── Socket.io ─────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("joinRoom", (room) => socket.join(room));

  socket.on("sendMessage", async (data) => {
    try {
      const msg = await ChatMessage.create(data);
      io.to(data.room).emit("receiveMessage", msg);
    } catch (e) { console.error(e); }
  });

  socket.on("notification", (data) => {
    io.emit("newNotification", data);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

// ── DB + start ────────────────────────────────────────────────
const MONGO_URI = process.env.CONNECTION_URL || "mongodb://localhost:27017/college-erp-v2";
const PORT      = process.env.PORT || 5001;

mongoose.connect(MONGO_URI)
  .then(async () => {
    await addDummyAdmin();
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((e) => console.error("MongoDB error:", e.message));
