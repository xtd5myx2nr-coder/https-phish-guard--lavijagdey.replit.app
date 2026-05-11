import express from "express";
import auth from "../middleware/auth.js";
import {
  facultyLogin, updatedPassword, updateFaculty, createTest, getTest,
  getStudent, uploadMarks, markAttendance, uploadMaterial, getMaterials,
  createAssignment, getAssignments, gradeSubmission, getFacultyDashboard
} from "../controller/facultyController.js";
const router = express.Router();
router.post("/login",            facultyLogin);
router.post("/updatepassword",   auth, updatedPassword);
router.post("/updateprofile",    auth, updateFaculty);
router.post("/createtest",       auth, createTest);
router.post("/gettest",          auth, getTest);
router.post("/getstudent",       auth, getStudent);
router.post("/uploadmarks",      auth, uploadMarks);
router.post("/markattendance",   auth, markAttendance);
router.post("/uploadmaterial",   auth, uploadMaterial);
router.post("/getmaterials",     auth, getMaterials);
router.post("/createassignment", auth, createAssignment);
router.post("/getassignments",   auth, getAssignments);
router.post("/gradesubmission",  auth, gradeSubmission);
router.get("/dashboard",         auth, getFacultyDashboard);
export default router;
