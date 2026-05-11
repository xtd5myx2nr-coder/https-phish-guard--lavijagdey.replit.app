/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║          COLLEGE ERP v2.0 — DATABASE SEED SCRIPT            ║
 * ║  Order: Departments → Subjects → Admin → Faculty → Students ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * Usage:
 *   node seed.js              — seed all (skips duplicates)
 *   node seed.js --drop       — drop data then seed fresh
 *   node seed.js --only admin — seed only admins
 *
 * --only values: departments | subjects | admin | faculty | students
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config();

// ── ANSI colours ──────────────────────────────────────────────────────
const C = {
  reset:"\x1b[0m", bold:"\x1b[1m", dim:"\x1b[2m",
  cyan:"\x1b[36m", green:"\x1b[32m", yellow:"\x1b[33m",
  red:"\x1b[31m",  magenta:"\x1b[35m", blue:"\x1b[34m",
  white:"\x1b[97m", bgBlue:"\x1b[44m"
};
const log = {
  title:   (m) => console.log(`\n${C.bgBlue}${C.bold}${C.white}  ${m}  ${C.reset}`),
  section: (m) => console.log(`\n${C.bold}${C.cyan}▶  ${m}${C.reset}`),
  success: (m) => console.log(`  ${C.green}✔  ${m}${C.reset}`),
  info:    (m) => console.log(`  ${C.blue}ℹ  ${m}${C.reset}`),
  warn:    (m) => console.log(`  ${C.yellow}⚠  ${m}${C.reset}`),
  error:   (m) => console.log(`  ${C.red}✖  ${m}${C.reset}`),
  divider: ()  => console.log(`  ${C.dim}${"─".repeat(52)}${C.reset}`),
  summary: (l, n) => console.log(`  ${C.magenta}◈${C.reset}  ${C.bold}${l}${C.reset}: ${C.green}${n} inserted${C.reset}`),
};

// ── Inline schemas (mirrors models/) ─────────────────────────────────
import Admin      from "./models/admin.js";
import Department from "./models/department.js";
import Faculty    from "./models/faculty.js";
import Student    from "./models/student.js";
import Subject    from "./models/subject.js";

// ── Seed data ─────────────────────────────────────────────────────────
const DEPARTMENTS = [
  { department:"Computer Science",        departmentCode:"CS"  },
  { department:"Electronics Engineering", departmentCode:"EC"  },
  { department:"Mechanical Engineering",  departmentCode:"ME"  },
  { department:"Civil Engineering",       departmentCode:"CE"  },
  { department:"Information Technology",  departmentCode:"IT"  },
  { department:"Business Administration", departmentCode:"MBA" },
];

const SUBJECTS = [
  { subjectName:"Data Structures & Algorithms", subjectCode:"CS101", department:"CS",  totalLectures:45, year:"1" },
  { subjectName:"Operating Systems",            subjectCode:"CS201", department:"CS",  totalLectures:40, year:"2" },
  { subjectName:"Database Management Systems",  subjectCode:"CS301", department:"CS",  totalLectures:42, year:"3" },
  { subjectName:"Machine Learning",             subjectCode:"CS401", department:"CS",  totalLectures:50, year:"4" },
  { subjectName:"Computer Networks",            subjectCode:"CS202", department:"CS",  totalLectures:38, year:"2" },
  { subjectName:"Digital Electronics",          subjectCode:"EC101", department:"EC",  totalLectures:40, year:"1" },
  { subjectName:"Signals & Systems",            subjectCode:"EC201", department:"EC",  totalLectures:44, year:"2" },
  { subjectName:"VLSI Design",                  subjectCode:"EC301", department:"EC",  totalLectures:36, year:"3" },
  { subjectName:"Engineering Mechanics",        subjectCode:"ME101", department:"ME",  totalLectures:42, year:"1" },
  { subjectName:"Thermodynamics",               subjectCode:"ME201", department:"ME",  totalLectures:45, year:"2" },
  { subjectName:"Manufacturing Processes",      subjectCode:"ME301", department:"ME",  totalLectures:40, year:"3" },
  { subjectName:"Web Technologies",             subjectCode:"IT101", department:"IT",  totalLectures:40, year:"1" },
  { subjectName:"Cloud Computing",              subjectCode:"IT301", department:"IT",  totalLectures:38, year:"3" },
  { subjectName:"Financial Management",         subjectCode:"MBA101",department:"MBA", totalLectures:36, year:"1" },
  { subjectName:"Marketing Management",         subjectCode:"MBA201",department:"MBA", totalLectures:36, year:"2" },
];

const ADMINS_RAW = [
  { name:"Dr. Rajesh Kumar",    email:"admin@college.edu",        username:"rajesh.admin",  department:"CS",  dob:"1975-03-15", joiningYear:"2005", contactNumber:9876543210 },
  { name:"Prof. Sunita Sharma", email:"sunita.admin@college.edu", username:"sunita.admin",  department:"EC",  dob:"1980-07-22", joiningYear:"2010", contactNumber:9876543211 },
  { name:"Mr. Anil Verma",      email:"anil.admin@college.edu",   username:"anil.admin",    department:"ME",  dob:"1978-11-08", joiningYear:"2008", contactNumber:9876543212 },
];

const FACULTY_RAW = [
  { name:"Dr. Priya Patel",   email:"priya.faculty@college.edu",  username:"priya.patel",  gender:"Female", designation:"Associate Professor", department:"CS",  dob:"1982-04-10", joiningYear:2012 },
  { name:"Prof. Mohan Singh", email:"mohan.faculty@college.edu",  username:"mohan.singh",  gender:"Male",   designation:"Professor",           department:"CS",  dob:"1970-09-25", joiningYear:2000 },
  { name:"Dr. Kavita Reddy",  email:"kavita.faculty@college.edu", username:"kavita.reddy", gender:"Female", designation:"Assistant Professor", department:"EC",  dob:"1988-12-03", joiningYear:2016 },
  { name:"Mr. Ramesh Joshi",  email:"ramesh.faculty@college.edu", username:"ramesh.joshi", gender:"Male",   designation:"Lecturer",            department:"ME",  dob:"1990-06-18", joiningYear:2018 },
  { name:"Dr. Anita Desai",   email:"anita.faculty@college.edu",  username:"anita.desai",  gender:"Female", designation:"Associate Professor", department:"IT",  dob:"1984-02-14", joiningYear:2014 },
  { name:"Prof. Vikram Nair", email:"vikram.faculty@college.edu", username:"vikram.nair",  gender:"Male",   designation:"Professor",           department:"MBA", dob:"1968-08-30", joiningYear:1998 },
];

const STUDENTS_RAW = [
  { name:"Aarav Mehta",     email:"aarav.s@college.edu",  gender:"Male",   department:"CS",  section:"A", batch:"2024-2028", year:1, dob:"2006-01-15", fatherName:"Suresh Mehta",    motherName:"Geeta Mehta",    contactNumber:9900000001 },
  { name:"Sneha Kapoor",    email:"sneha.s@college.edu",  gender:"Female", department:"CS",  section:"A", batch:"2024-2028", year:1, dob:"2006-03-22", fatherName:"Rahul Kapoor",    motherName:"Nisha Kapoor",   contactNumber:9900000002 },
  { name:"Rohit Sharma",    email:"rohit.s@college.edu",  gender:"Male",   department:"CS",  section:"B", batch:"2024-2028", year:1, dob:"2005-11-08", fatherName:"Vijay Sharma",    motherName:"Sunita Sharma",  contactNumber:9900000003 },
  { name:"Priya Gupta",     email:"priya.s@college.edu",  gender:"Female", department:"CS",  section:"A", batch:"2023-2027", year:2, dob:"2005-07-19", fatherName:"Anil Gupta",      motherName:"Rekha Gupta",    contactNumber:9900000004 },
  { name:"Arjun Malhotra",  email:"arjun.s@college.edu",  gender:"Male",   department:"CS",  section:"B", batch:"2023-2027", year:2, dob:"2005-04-12", fatherName:"Deepak Malhotra", motherName:"Pooja Malhotra", contactNumber:9900000005 },
  { name:"Divya Nair",      email:"divya.s@college.edu",  gender:"Female", department:"EC",  section:"A", batch:"2024-2028", year:1, dob:"2006-09-05", fatherName:"Rajan Nair",      motherName:"Latha Nair",     contactNumber:9900000006 },
  { name:"Karan Joshi",     email:"karan.s@college.edu",  gender:"Male",   department:"EC",  section:"A", batch:"2024-2028", year:1, dob:"2006-02-28", fatherName:"Pramod Joshi",    motherName:"Meena Joshi",    contactNumber:9900000007 },
  { name:"Suresh Patil",    email:"suresh.s@college.edu", gender:"Male",   department:"ME",  section:"A", batch:"2023-2027", year:2, dob:"2005-06-14", fatherName:"Bapu Patil",      motherName:"Sai Patil",      contactNumber:9900000008 },
  { name:"Neha Agarwal",    email:"neha.s@college.edu",   gender:"Female", department:"IT",  section:"B", batch:"2022-2026", year:3, dob:"2004-12-01", fatherName:"Sunil Agarwal",   motherName:"Kiran Agarwal",  contactNumber:9900000009 },
  { name:"Amit Tiwari",     email:"amit.s@college.edu",   gender:"Male",   department:"IT",  section:"A", batch:"2022-2026", year:3, dob:"2004-08-23", fatherName:"Rajiv Tiwari",    motherName:"Asha Tiwari",    contactNumber:9900000010 },
  { name:"Pooja Bhatia",    email:"pooja.s@college.edu",  gender:"Female", department:"MBA", section:"A", batch:"2024-2026", year:1, dob:"2002-05-17", fatherName:"Arun Bhatia",     motherName:"Sunita Bhatia",  contactNumber:9900000011 },
  { name:"Rahul Singhania", email:"rahul.s@college.edu",  gender:"Male",   department:"MBA", section:"B", batch:"2024-2026", year:1, dob:"2001-10-09", fatherName:"Mohan Singhania", motherName:"Rita Singhania", contactNumber:9900000012 },
];

// ── Helpers ───────────────────────────────────────────────────────────
const hash = (s) => bcrypt.hash(s, 10);
const timer = () => { const t = Date.now(); return () => `${Date.now()-t}ms`; };

// ── Seeders ───────────────────────────────────────────────────────────
async function seedDepartments() {
  log.section("Departments");
  const t = timer(); let n = 0;
  for (const d of DEPARTMENTS) {
    if (await Department.findOne({ departmentCode: d.departmentCode })) { log.warn(`Skip: ${d.departmentCode}`); continue; }
    await Department.create(d); log.success(d.department); n++;
  }
  log.info(`Done ${t()} — ${n} new`); return n;
}

async function seedSubjects() {
  log.section("Subjects");
  const t = timer(); let n = 0;
  for (const s of SUBJECTS) {
    if (await Subject.findOne({ subjectCode: s.subjectCode })) { log.warn(`Skip: ${s.subjectCode}`); continue; }
    await Subject.create(s); log.success(`${s.subjectName} [${s.subjectCode}]`); n++;
  }
  log.info(`Done ${t()} — ${n} new`); return n;
}

async function seedAdmins() {
  log.section("Admins");
  const t = timer(); let n = 0;
  const pw = await hash("Admin@123");
  // Always ensure the super-admin dummy exists
  if (!(await Admin.findOne({ username:"ADMDUMMY" }))) {
    await Admin.create({ name:"Super Admin", email:"admin@erp.com", password: await hash("admin123"), username:"ADMDUMMY", passwordUpdated:true });
    log.success("Super Admin  →  username: ADMDUMMY  password: admin123"); n++;
  }
  for (const r of ADMINS_RAW) {
    if (await Admin.findOne({ email: r.email })) { log.warn(`Skip: ${r.email}`); continue; }
    const dept = await Department.findOne({ departmentCode: r.department });
    const count = await Admin.countDocuments({ department: r.department });
    const username = `ADM${new Date().getFullYear()}${dept?.departmentCode || "XX"}${String(count).padStart(3,"0")}`;
    await Admin.create({ ...r, password: pw, username, passwordUpdated: false });
    log.success(`${r.name} → ${username}`); n++;
  }
  log.info(`Default password: ${C.yellow}Admin@123${C.reset} (except ADMDUMMY: admin123)`);
  log.info(`Done ${t()} — ${n} new`); return n;
}

async function seedFaculty() {
  log.section("Faculty");
  const t = timer(); let n = 0;
  for (const r of FACULTY_RAW) {
    if (await Faculty.findOne({ email: r.email })) { log.warn(`Skip: ${r.email}`); continue; }
    const dept = await Department.findOne({ departmentCode: r.department });
    const count = await Faculty.countDocuments({ department: dept?.department });
    const username = `FAC${new Date().getFullYear()}${dept?.departmentCode || "XX"}${String(count).padStart(3,"0")}`;
    const dobPw = r.dob.split("-").reverse().join("-");
    await Faculty.create({ ...r, department: dept?.department || r.department, password: await hash(dobPw), username, passwordUpdated: false });
    log.success(`${r.name} → ${username}`); n++;
  }
  log.info(`Default password: ${C.yellow}DOB as DD-MM-YYYY${C.reset}`);
  log.info(`Done ${t()} — ${n} new`); return n;
}

async function seedStudents() {
  log.section("Students");
  const t = timer(); let n = 0;
  const allSubjects = await Subject.find({});
  const subMap = {};
  allSubjects.forEach(s => { const k=`${s.department}_${s.year}`; if(!subMap[k]) subMap[k]=[]; subMap[k].push(s._id); });

  for (const r of STUDENTS_RAW) {
    if (await Student.findOne({ email: r.email })) { log.warn(`Skip: ${r.email}`); continue; }
    const dept = await Department.findOne({ departmentCode: r.department });
    const count = await Student.countDocuments({ department: dept?.department });
    const username = `STU${new Date().getFullYear()}${dept?.departmentCode || "XX"}${String(count).padStart(3,"0")}`;
    const dobPw = r.dob.split("-").reverse().join("-");
    const subjects = subMap[`${dept?.department || r.department}_${r.year}`] || [];
    await Student.create({ ...r, department: dept?.department || r.department, password: await hash(dobPw), username, passwordUpdated: false, subjects });
    log.success(`${r.name} → ${username}`); n++;
  }
  log.info(`Default password: ${C.yellow}DOB as DD-MM-YYYY${C.reset}`);
  log.info(`Done ${t()} — ${n} new`); return n;
}

async function dropAll() {
  log.section("Dropping collections");
  for (const [name, Model] of [["departments",Department],["subjects",Subject],["admins",Admin],["faculty",Faculty],["students",Student]]) {
    await Model.deleteMany({}); log.warn(`Cleared: ${name}`);
  }
}

// ── Main ──────────────────────────────────────────────────────────────
async function main() {
  const MONGO_URI = process.env.CONNECTION_URL || "mongodb://localhost:27017/college-erp-v2";
  const args      = process.argv.slice(2);
  const dropFlag  = args.includes("--drop");
  const onlyIdx   = args.indexOf("--only");
  const onlyVal   = onlyIdx !== -1 ? args[onlyIdx + 1] : null;

  log.title("COLLEGE ERP v2.0 — SEEDER");
  log.info(`URI    : ${C.dim}${MONGO_URI}${C.reset}`);
  log.info(`Drop   : ${dropFlag ? `${C.red}YES${C.reset}` : `${C.green}NO${C.reset}`}`);
  log.info(`Filter : ${onlyVal ? `${C.yellow}${onlyVal}${C.reset}` : "all"}`);
  log.divider();

  try { await mongoose.connect(MONGO_URI); log.success("Connected to MongoDB"); }
  catch(e) { log.error(`Connection failed: ${e.message}`); process.exit(1); }

  if (dropFlag) await dropAll();

  const run = async (key, fn) => {
    if (!onlyVal || onlyVal === key) return fn();
    log.info(`Skipping ${key}`); return 0;
  };

  const counts = {
    departments: await run("departments", seedDepartments),
    subjects:    await run("subjects",    seedSubjects),
    admins:      await run("admin",       seedAdmins),
    faculty:     await run("faculty",     seedFaculty),
    students:    await run("students",    seedStudents),
  };

  log.title("SEED COMPLETE");
  Object.entries(counts).forEach(([k,v]) => log.summary(k.charAt(0).toUpperCase()+k.slice(1), v || 0));
  log.divider();
  log.info(`${C.bold}Default Credentials${C.reset}`);
  console.log(`  ${C.cyan}Admin (super) :${C.reset} ADMDUMMY / ${C.yellow}admin123${C.reset}`);
  console.log(`  ${C.cyan}Faculty/Student:${C.reset} username shown above / ${C.yellow}DOB as DD-MM-YYYY${C.reset}`);
  log.divider();

  await mongoose.disconnect();
  log.success("Done! 🎓");
}

main().catch(e => { log.error(e.message); process.exit(1); });
