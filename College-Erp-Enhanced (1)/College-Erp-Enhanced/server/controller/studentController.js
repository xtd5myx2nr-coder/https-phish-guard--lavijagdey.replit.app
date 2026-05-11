import Student from "../models/student.js";
import Test from "../models/test.js";
import Subject from "../models/subject.js";
import Marks from "../models/marks.js";
import Attendance from "../models/attendance.js";
import Assignment from "../models/assignment.js";
import Notice from "../models/notice.js";
import Bookmark from "../models/bookmark.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "sEcReT_erp_2024";

export const studentLogin = async (req, res) => {
  const { username, password } = req.body;
  try {
    const student = await Student.findOne({ username });
    if (!student) return res.status(404).json({ usernameError: "Student doesn't exist." });
    const ok = await bcrypt.compare(password, student.password);
    if (!ok) return res.status(404).json({ passwordError: "Invalid Credentials" });
    const token = jwt.sign({ email: student.email, id: student._id, role: "student" }, JWT_SECRET, { expiresIn: "24h" });
    res.json({ result: student, token });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const updatedPassword = async (req, res) => {
  try {
    const { newPassword, confirmPassword, email } = req.body;
    if (newPassword !== confirmPassword)
      return res.status(400).json({ mismatchError: "Passwords do not match" });
    const student = await Student.findOne({ email });
    student.password = await bcrypt.hash(newPassword, 10);
    student.passwordUpdated = true;
    await student.save();
    res.json({ success: true, response: student });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const updateStudent = async (req, res) => {
  try {
    const { email, ...updates } = req.body;
    const student = await Student.findOneAndUpdate({ email }, { $set: updates }, { new: true });
    res.json(student);
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const testResult = async (req, res) => {
  try {
    const { department, year, section } = req.body;
    const student = await Student.findOne({ department, year, section });
    const tests = await Test.find({ department, year, section });
    const result = [];
    for (const test of tests) {
      const subject = await Subject.findOne({ subjectCode: test.subjectCode });
      const marks = await Marks.findOne({ student: student._id, exam: test._id });
      if (marks) result.push({
        marks: marks.marks, totalMarks: test.totalMarks,
        subjectName: subject?.subjectName, subjectCode: test.subjectCode, test: test.test
      });
    }
    res.json({ result });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const attendance = async (req, res) => {
  try {
    const { department, year, section } = req.body;
    const student = await Student.findOne({ department, year, section });
    const records = await Attendance.find({ student: student._id }).populate("subject");
    res.json({
      result: records.map(a => ({
        percentage: a.totalLecturesByFaculty > 0
          ? ((a.lectureAttended / a.totalLecturesByFaculty) * 100).toFixed(1) : "0.0",
        subjectCode: a.subject?.subjectCode,
        subjectName: a.subject?.subjectName,
        attended: a.lectureAttended,
        total: a.totalLecturesByFaculty
      }))
    });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getStudentAssignments = async (req, res) => {
  try {
    const { department, year, section } = req.body;
    const assignments = await Assignment.find({ department, year, section }).sort({ dueDate: 1 });
    res.json({ result: assignments });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const submitAssignment = async (req, res) => {
  try {
    const { assignmentId, studentId, studentName, fileUrl } = req.body;
    const assignment = await Assignment.findById(assignmentId);
    const alreadySubmitted = assignment.submissions.some(s => s.student.toString() === studentId);
    if (alreadySubmitted)
      return res.status(400).json({ error: "Already submitted" });
    assignment.submissions.push({ student: studentId, studentName, fileUrl, submittedAt: new Date() });
    await assignment.save();
    res.json({ success: true });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const addBookmark = async (req, res) => {
  try {
    const { student, itemType, itemId, itemData } = req.body;
    const exists = await Bookmark.findOne({ student, itemType, itemId });
    if (exists) return res.status(400).json({ error: "Already bookmarked" });
    const bookmark = await Bookmark.create({ student, itemType, itemId, itemData });
    res.json({ success: true, response: bookmark });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getBookmarks = async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ student: req.params.studentId }).sort({ createdAt: -1 });
    res.json({ result: bookmarks });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const removeBookmark = async (req, res) => {
  try {
    await Bookmark.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getStudentDashboard = async (req, res) => {
  try {
    const student = await Student.findById(req.userId);
    if (!student) return res.status(404).json({ message: "Student not found" });
    const { department, year, section } = student;
    const [tests, assignments, attendance, notices, bookmarks] = await Promise.all([
      Test.countDocuments({ department, year, section }),
      Assignment.countDocuments({ department, year, section }),
      Attendance.find({ student: student._id }),
      Notice.find({}).sort({ createdAt: -1 }).limit(5),
      Bookmark.countDocuments({ student: student._id })
    ]);
    const avgAtt = attendance.length
      ? (attendance.reduce((s,a) => s + (a.totalLecturesByFaculty > 0 ? a.lectureAttended/a.totalLecturesByFaculty*100 : 0), 0) / attendance.length).toFixed(1)
      : 0;
    res.json({ student, tests, assignments, avgAttendance: parseFloat(avgAtt), notices, bookmarks });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};
