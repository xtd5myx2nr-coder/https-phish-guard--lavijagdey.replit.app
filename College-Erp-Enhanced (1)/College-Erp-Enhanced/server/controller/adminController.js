import Admin from "../models/admin.js";
import Department from "../models/department.js";
import Faculty from "../models/faculty.js";
import Student from "../models/student.js";
import Subject from "../models/subject.js";
import Notice from "../models/notice.js";
import Attendance from "../models/attendance.js";
import Marks from "../models/marks.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "sEcReT_erp_2024";

const signToken = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: "24h" });

export const adminLogin = async (req, res) => {
  const { username, password } = req.body;
  try {
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(404).json({ usernameError: "Admin doesn't exist." });
    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) return res.status(404).json({ passwordError: "Invalid Credentials" });
    const token = signToken({ email: admin.email, id: admin._id, role: "admin" });
    res.status(200).json({ result: admin, token });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const updatedPassword = async (req, res) => {
  try {
    const { newPassword, confirmPassword, email } = req.body;
    if (newPassword !== confirmPassword)
      return res.status(400).json({ mismatchError: "Passwords do not match" });
    const admin = await Admin.findOne({ email });
    admin.password = await bcrypt.hash(newPassword, 10);
    admin.passwordUpdated = true;
    await admin.save();
    res.status(200).json({ success: true, message: "Password updated", response: admin });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const updateAdmin = async (req, res) => {
  try {
    const { name, dob, department, contactNumber, avatar, email } = req.body;
    const admin = await Admin.findOneAndUpdate(
      { email },
      { $set: { name, dob, department, contactNumber, avatar } },
      { new: true }
    );
    res.status(200).json(admin);
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const addAdmin = async (req, res) => {
  try {
    const { name, dob, department, contactNumber, avatar, email, joiningYear } = req.body;
    if (await Admin.findOne({ email }))
      return res.status(400).json({ emailError: "Email already exists" });
    const dept = await Department.findOne({ department });
    const count = await Admin.countDocuments({ department });
    const username = `ADM${new Date().getFullYear()}${dept.departmentCode}${String(count).padStart(3,"0")}`;
    const password = await bcrypt.hash(dob.split("-").reverse().join("-"), 10);
    const admin = await Admin.create({ name, email, password, joiningYear, username, department, avatar, contactNumber, dob });
    res.status(200).json({ success: true, message: "Admin registered", response: admin });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const addDummyAdmin = async () => {
  const exists = await Admin.findOne({ username: "ADMDUMMY" });
  if (!exists) {
    await Admin.create({
      name: "Super Admin", email: "admin@erp.com",
      password: await bcrypt.hash("admin123", 10),
      username: "ADMDUMMY", passwordUpdated: true
    });
    console.log("✔ Dummy admin created  →  username: ADMDUMMY  password: admin123");
  }
};

export const createNotice = async (req, res) => {
  try {
    const { from, content, topic, date, noticeFor } = req.body;
    if (await Notice.findOne({ topic, content, date }))
      return res.status(400).json({ noticeError: "Notice already exists" });
    const notice = await Notice.create({ from, content, topic, noticeFor, date });
    if (req.io) req.io.emit("newNotification", { title: topic, message: content, type: "info" });
    res.status(200).json({ success: true, response: notice });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const addDepartment = async (req, res) => {
  try {
    const { department, departmentCode } = req.body;
    if (await Department.findOne({ department }))
      return res.status(400).json({ departmentError: "Department already exists" });
    const code = departmentCode || String(await Department.countDocuments() + 1).padStart(2,"0");
    const dept = await Department.create({ department, departmentCode: code });
    res.status(200).json({ success: true, response: dept });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const addFaculty = async (req, res) => {
  try {
    const { name, dob, department, contactNumber, avatar, email, joiningYear, gender, designation } = req.body;
    if (await Faculty.findOne({ email }))
      return res.status(400).json({ emailError: "Email already exists" });
    const dept = await Department.findOne({ department });
    const count = await Faculty.countDocuments({ department });
    const username = `FAC${new Date().getFullYear()}${dept.departmentCode}${String(count).padStart(3,"0")}`;
    const password = await bcrypt.hash(dob.split("-").reverse().join("-"), 10);
    const faculty = await Faculty.create({ name, email, password, joiningYear, username, department, avatar, contactNumber, dob, gender, designation });
    res.status(200).json({ success: true, response: faculty });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getFaculty = async (req, res) => {
  try {
    const { department } = req.body;
    const faculties = await Faculty.find({ department });
    if (!faculties.length) return res.status(404).json({ noFacultyError: "No Faculty Found" });
    res.status(200).json({ result: faculties });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getNotice = async (req, res) => {
  try {
    const notices = await Notice.find({}).sort({ createdAt: -1 });
    res.status(200).json({ result: notices });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const addSubject = async (req, res) => {
  try {
    const { totalLectures, department, subjectCode, subjectName, year } = req.body;
    if (await Subject.findOne({ subjectCode }))
      return res.status(400).json({ subjectError: "Subject already added" });
    const subject = await Subject.create({ totalLectures, department, subjectCode, subjectName, year });
    const students = await Student.find({ department, year });
    for (const s of students) { s.subjects.push(subject._id); await s.save(); }
    res.status(200).json({ success: true, response: subject });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getSubject = async (req, res) => {
  try {
    const { department, year } = req.body;
    const subjects = await Subject.find({ department, year });
    if (!subjects.length) return res.status(404).json({ noSubjectError: "No Subject Found" });
    res.status(200).json({ result: subjects });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getAdmin = async (req, res) => {
  try {
    const { department } = req.body;
    const admins = await Admin.find(department ? { department } : {});
    res.status(200).json({ result: admins });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const addStudent = async (req, res) => {
  try {
    const { name, dob, department, contactNumber, avatar, email, section, gender, batch, fatherName, motherName, fatherContactNumber, year } = req.body;
    if (await Student.findOne({ email }))
      return res.status(400).json({ emailError: "Email already exists" });
    const dept = await Department.findOne({ department });
    const count = await Student.countDocuments({ department });
    const username = `STU${new Date().getFullYear()}${dept.departmentCode}${String(count).padStart(3,"0")}`;
    const password = await bcrypt.hash(dob.split("-").reverse().join("-"), 10);
    const student = await Student.create({ name, dob, password, username, department, contactNumber, avatar, email, section, gender, batch, fatherName, motherName, fatherContactNumber, year });
    const subjects = await Subject.find({ department, year });
    for (const sub of subjects) { student.subjects.push(sub._id); }
    await student.save();
    res.status(200).json({ success: true, response: student });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getStudent = async (req, res) => {
  try {
    const { department, year } = req.body;
    const students = await Student.find({ department, year });
    if (!students.length) return res.status(404).json({ noStudentError: "No Student Found" });
    res.status(200).json({ result: students });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};

export const getAllStudent  = async (_,res) => { try { res.json(await Student.find());  } catch(e){ res.status(500).json({backendError:e.message}); } };
export const getAllFaculty  = async (_,res) => { try { res.json(await Faculty.find());  } catch(e){ res.status(500).json({backendError:e.message}); } };
export const getAllAdmin    = async (_,res) => { try { res.json(await Admin.find());    } catch(e){ res.status(500).json({backendError:e.message}); } };
export const getAllDepartment = async (_,res) => { try { res.json(await Department.find()); } catch(e){ res.status(500).json({backendError:e.message}); } };
export const getAllSubject  = async (_,res) => { try { res.json(await Subject.find());  } catch(e){ res.status(500).json({backendError:e.message}); } };

export const deleteAdmin      = async (req,res) => { try { for(const id of req.body) await Admin.findByIdAndDelete(id);      res.json({message:"Deleted"}); } catch(e){res.status(500).json({backendError:e.message});} };
export const deleteFaculty    = async (req,res) => { try { for(const id of req.body) await Faculty.findByIdAndDelete(id);    res.json({message:"Deleted"}); } catch(e){res.status(500).json({backendError:e.message});} };
export const deleteStudent    = async (req,res) => { try { for(const id of req.body) await Student.findByIdAndDelete(id);    res.json({message:"Deleted"}); } catch(e){res.status(500).json({backendError:e.message});} };
export const deleteSubject    = async (req,res) => { try { for(const id of req.body) await Subject.findByIdAndDelete(id);    res.json({message:"Deleted"}); } catch(e){res.status(500).json({backendError:e.message});} };
export const deleteDepartment = async (req,res) => { try { await Department.findOneAndDelete({department:req.body.department}); res.json({message:"Deleted"}); } catch(e){res.status(500).json({backendError:e.message});} };

// ── Analytics ────────────────────────────────────────────────
export const getAnalytics = async (_req, res) => {
  try {
    const [students, faculty, departments, subjects, notices, attendances, marks] = await Promise.all([
      Student.countDocuments(),
      Faculty.countDocuments(),
      Department.countDocuments(),
      Subject.countDocuments(),
      Notice.countDocuments(),
      Attendance.find(),
      Marks.find()
    ]);

    // avg attendance
    let avgAttendance = 0;
    if (attendances.length) {
      const total = attendances.reduce((s,a) => s + (a.totalLecturesByFaculty > 0 ? (a.lectureAttended/a.totalLecturesByFaculty)*100 : 0), 0);
      avgAttendance = (total / attendances.length).toFixed(1);
    }

    // dept-wise student count
    const deptData = await Student.aggregate([
      { $group: { _id: "$department", count: { $sum: 1 } } }
    ]);

    // monthly student joins (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyJoins = await Student.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { $month: "$createdAt" }, count: { $sum: 1 } } },
      { $sort: { "_id": 1 } }
    ]);

    res.json({
      totals: { students, faculty, departments, subjects, notices },
      avgAttendance: parseFloat(avgAttendance),
      deptDistribution: deptData,
      monthlyJoins,
    });
  } catch (e) { res.status(500).json({ backendError: e.message }); }
};
