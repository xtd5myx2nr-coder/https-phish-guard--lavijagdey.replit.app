import express from "express";
import auth from "../middleware/auth.js";
import {
  studentLogin, updatedPassword, updateStudent, testResult, attendance,
  getStudentAssignments, submitAssignment, addBookmark, getBookmarks,
  removeBookmark, getStudentDashboard
} from "../controller/studentController.js";
const router = express.Router();
router.post("/login",            studentLogin);
router.post("/updatepassword",   auth, updatedPassword);
router.post("/updateprofile",    auth, updateStudent);
router.post("/testresult",       auth, testResult);
router.post("/attendance",       auth, attendance);
router.post("/getassignments",   auth, getStudentAssignments);
router.post("/submitassignment", auth, submitAssignment);
router.post("/bookmark",         auth, addBookmark);
router.get("/bookmarks/:studentId", auth, getBookmarks);
router.delete("/bookmark/:id",   auth, removeBookmark);
router.get("/dashboard",         auth, getStudentDashboard);
export default router;
