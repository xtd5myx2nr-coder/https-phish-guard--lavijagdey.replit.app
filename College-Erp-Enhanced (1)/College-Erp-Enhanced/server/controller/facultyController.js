import Faculty from "../models/faculty.js";
import Test from "../models/test.js";
import Student from "../models/student.js";
import Subject from "../models/subject.js";
import Marks from "../models/marks.js";
import Attendance from "../models/attendance.js";
import Assignment from "../models/assignment.js";
import Material from "../models/material.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "sEcReT_erp_2024";

export const facultyLogin = async (req, res) => {
  const { username, password } = req.body;
  try {
    const faculty = await Faculty.findOne({ username });
    if (!faculty) return res.status(404).json({ usernameError: "Faculty doesn't exist." });
    const ok = await bcrypt.compare(password, faculty.password);
    if (!ok) return res.status(404).json({ passwordError: "Invalid Credentials" });
    const token = jwt.sign({ email: faculty.email, id: faculty._id, role: "faculty" }, JWT_SECRET, { expiresIn: "24h" });
    res.status(200).json({ result: faculty, token });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const updatedPassword = async (req, res) => {
  try {
    const { newPassword, confirmPassword, email } = req.body;
    if (newPassword !== confirmPassword)
      return res.status(400).json({ mismatchError: "Passwords do not match" });
    const faculty = await Faculty.findOne({ email });
    faculty.password = await bcrypt.hash(newPassword, 10);
    faculty.passwordUpdated = true;
    await faculty.save();
    res.status(200).json({ success: true, response: faculty });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const updateFaculty = async (req, res) => {
  try {
    const { email, ...updates } = req.body;
    const faculty = await Faculty.findOneAndUpdate({ email }, { $set: updates }, { new: true });
    res.status(200).json(faculty);
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const createTest = async (req, res) => {
  try {
    const { subjectCode, department, year, section, date, test, totalMarks } = req.body;
    if (await Test.findOne({ subjectCode, department, year, section, test }))
      return res.status(400).json({ testError: "Test already created" });
    const newTest = await Test.create({ totalMarks, section, test, date, department, subjectCode, year });
    res.status(200).json({ success: true, response: newTest });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getTest = async (req, res) => {
  try {
    const tests = await Test.find(req.body);
    res.json({ result: tests });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getStudent = async (req, res) => {
  try {
    const { department, year, section } = req.body;
    const students = await Student.find({ department, year, section });
    if (!students.length) return res.status(404).json({ noStudentError: "No Students Found" });
    res.json({ result: students });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const uploadMarks = async (req, res) => {
  try {
    const { department, year, section, test, marks } = req.body;
    const existingTest = await Test.findOne({ department, year, section, test });
    if (await Marks.findOne({ exam: existingTest._id }))
      return res.status(400).json({ examError: "Marks already uploaded" });
    for (const m of marks) {
      await Marks.create({ student: m._id, exam: existingTest._id, marks: m.value });
    }
    res.json({ message: "Marks uploaded successfully" });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const markAttendance = async (req, res) => {
  try {
    const { selectedStudents, subjectName, department, year, section } = req.body;
    const sub = await Subject.findOne({ subjectName });
    const allStudents = await Student.find({ department, year, section });

    for (const s of allStudents) {
      let rec = await Attendance.findOne({ student: s._id, subject: sub._id });
      if (!rec) rec = new Attendance({ student: s._id, subject: sub._id });
      rec.totalLecturesByFaculty += 1;
      await rec.save();
    }
    for (const sid of selectedStudents) {
      let rec = await Attendance.findOne({ student: sid, subject: sub._id });
      if (!rec) rec = new Attendance({ student: sid, subject: sub._id });
      rec.lectureAttended += 1;
      await rec.save();
    }
    if (req.io) req.io.emit("attendanceUpdated", { department, year, section });
    res.json({ message: "Attendance marked" });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const uploadMaterial = async (req, res) => {
  try {
    const material = await Material.create({ ...req.body, uploadedBy: req.userId });
    res.json({ success: true, response: material });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getMaterials = async (req, res) => {
  try {
    const materials = await Material.find(req.body).sort({ createdAt: -1 });
    res.json({ result: materials });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const createAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.create({ ...req.body, uploadedBy: req.userId });
    res.json({ success: true, response: assignment });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find(req.body).sort({ dueDate: 1 });
    res.json({ result: assignments });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const gradeSubmission = async (req, res) => {
  try {
    const { assignmentId, studentId, marks, feedback } = req.body;
    const assignment = await Assignment.findById(assignmentId);
    const sub = assignment.submissions.find(s => s.student.toString() === studentId);
    if (sub) { sub.marks = marks; sub.feedback = feedback; }
    await assignment.save();
    res.json({ success: true });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getFacultyDashboard = async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.userId);
    const dept = faculty.department;
    const [students, tests, assignments, attendance] = await Promise.all([
      Student.countDocuments({ department: dept }),
      Test.countDocuments({ department: dept }),
      Assignment.countDocuments({ uploadedBy: req.userId }),
      Attendance.find()
    ]);
    const avgAtt = attendance.length
      ? (attendance.reduce((s,a) => s + (a.totalLecturesByFaculty > 0 ? a.lectureAttended/a.totalLecturesByFaculty*100 : 0), 0) / attendance.length).toFixed(1)
      : 0;
    res.json({ students, tests, assignments, avgAttendance: parseFloat(avgAtt) });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};
