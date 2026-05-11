import express from "express";
import auth, { requireRole } from "../middleware/auth.js";
import {
  adminLogin, updateAdmin, addAdmin, addFaculty, getFaculty,
  addSubject, getSubject, addStudent, getStudent, addDepartment,
  getAllStudent, getAllFaculty, getAllAdmin, getAllDepartment, getAllSubject,
  updatedPassword, getAdmin, deleteAdmin, deleteDepartment, deleteFaculty,
  deleteStudent, deleteSubject, createNotice, getNotice, getAnalytics
} from "../controller/adminController.js";

const router = express.Router();
router.post("/login", adminLogin);
router.post("/updatepassword",   auth, updatedPassword);
router.post("/updateprofile",    auth, updateAdmin);
router.post("/createnotice",     auth, createNotice);
router.post("/adddepartment",    auth, addDepartment);
router.post("/addfaculty",       auth, addFaculty);
router.post("/addsubject",       auth, addSubject);
router.post("/addstudent",       auth, addStudent);
router.post("/addadmin",         auth, addAdmin);
router.post("/getfaculty",       auth, getFaculty);
router.post("/getsubject",       auth, getSubject);
router.post("/getstudent",       auth, getStudent);
router.post("/getadmin",         auth, getAdmin);
router.post("/getnotice",        auth, getNotice);
router.post("/deleteadmin",      auth, deleteAdmin);
router.post("/deletefaculty",    auth, deleteFaculty);
router.post("/deletestudent",    auth, deleteStudent);
router.post("/deletesubject",    auth, deleteSubject);
router.post("/deletedepartment", auth, deleteDepartment);
router.get("/getallstudent",     auth, getAllStudent);
router.get("/getallfaculty",     auth, getAllFaculty);
router.get("/getalldepartment",  auth, getAllDepartment);
router.get("/getallsubject",     auth, getAllSubject);
router.get("/getalladmin",       auth, getAllAdmin);
router.get("/analytics",         auth, getAnalytics);
export default router;
