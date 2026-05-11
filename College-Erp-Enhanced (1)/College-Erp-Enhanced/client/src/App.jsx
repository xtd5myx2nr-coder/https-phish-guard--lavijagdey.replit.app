import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { lazy, Suspense } from "react";
import Spinner from "./components/shared/Spinner";

// Auth
import Login       from "./pages/auth/Login";
import LoginForm   from "./pages/auth/LoginForm";
import { adminLogin, facultyLogin, studentLogin } from "./redux/actions/authActions";

// Admin
import AdminDashboard    from "./pages/admin/AdminDashboard";
import ManageStudents    from "./pages/admin/ManageStudents";
import ManageFaculty     from "./pages/admin/ManageFaculty";
import ManageDepartments from "./pages/admin/ManageDepartments";
import ManageSubjects    from "./pages/admin/ManageSubjects";
import ManageNotices     from "./pages/admin/ManageNotices";
import AdminProfile      from "./pages/admin/AdminProfile";

// Faculty
import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import MarkAttendance   from "./pages/faculty/MarkAttendance";
import UploadMarks      from "./pages/faculty/UploadMarks";
import CreateTest       from "./pages/faculty/CreateTest";
import StudyMaterials   from "./pages/faculty/StudyMaterials";
import Assignments      from "./pages/faculty/Assignments";
import FacultyProfile   from "./pages/faculty/FacultyProfile";

// Student
import StudentDashboard   from "./pages/student/StudentDashboard";
import Attendance         from "./pages/student/Attendance";
import Results            from "./pages/student/Results";
import StudentAssignments from "./pages/student/StudentAssignments";
import StudentMaterials   from "./pages/student/StudentMaterials";
import Notices            from "./pages/student/Notices";
import Bookmarks          from "./pages/student/Bookmarks";
import StudentProfile     from "./pages/student/StudentProfile";

// Shared
import ChatPage          from "./pages/shared/ChatPage";
import Profile           from "./pages/shared/Profile";
import Timetable         from "./pages/shared/Timetable";
import FirstTimePassword from "./pages/shared/FirstTimePassword";

const Loading = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-950">
    <div className="text-center">
      <Spinner size="lg" />
      <p className="text-slate-400 text-sm mt-4">Loading…</p>
    </div>
  </div>
);

// ── Protected Route Guards ─────────────────────────────────────────────
function AdminRoute({ children }) {
  const { authData } = useSelector(s => s.admin);
  return authData ? children : <Navigate to="/login/admin" replace />;
}
function FacultyRoute({ children }) {
  const { authData } = useSelector(s => s.faculty);
  return authData ? children : <Navigate to="/login/faculty" replace />;
}
function StudentRoute({ children }) {
  const { authData } = useSelector(s => s.student);
  return authData ? children : <Navigate to="/login/student" replace />;
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Landing */}
        <Route path="/"  element={<Login />} />

        {/* Auth */}
        <Route path="/login/admin"   element={<LoginForm role="admin"   action={adminLogin}   icon="🛡️" />} />
        <Route path="/login/faculty" element={<LoginForm role="faculty" action={facultyLogin} icon="👨‍🏫" />} />
        <Route path="/login/student" element={<LoginForm role="student" action={studentLogin} icon="🎓" />} />

        {/* First-time password */}
        <Route path="/admin/update-password"   element={<AdminRoute><FirstTimePassword role="admin" /></AdminRoute>} />
        <Route path="/faculty/update-password" element={<FacultyRoute><FirstTimePassword role="faculty" /></FacultyRoute>} />
        <Route path="/student/update-password" element={<StudentRoute><FirstTimePassword role="student" /></StudentRoute>} />

        {/* ── ADMIN ── */}
        <Route path="/admin/dashboard"   element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/students"    element={<AdminRoute><ManageStudents /></AdminRoute>} />
        <Route path="/admin/students/add" element={<AdminRoute><ManageStudents /></AdminRoute>} />
        <Route path="/admin/faculty"     element={<AdminRoute><ManageFaculty /></AdminRoute>} />
        <Route path="/admin/faculty/add" element={<AdminRoute><ManageFaculty /></AdminRoute>} />
        <Route path="/admin/departments" element={<AdminRoute><ManageDepartments /></AdminRoute>} />
        <Route path="/admin/subjects"    element={<AdminRoute><ManageSubjects /></AdminRoute>} />
        <Route path="/admin/subjects/add" element={<AdminRoute><ManageSubjects /></AdminRoute>} />
        <Route path="/admin/notices"     element={<AdminRoute><ManageNotices /></AdminRoute>} />
        <Route path="/admin/notices/create" element={<AdminRoute><ManageNotices /></AdminRoute>} />
        <Route path="/admin/timetable"   element={<AdminRoute><Timetable role="admin" /></AdminRoute>} />
        <Route path="/admin/profile"     element={<AdminRoute><AdminProfile /></AdminRoute>} />
        <Route path="/admin/chat"        element={<AdminRoute><ChatPage role="admin" /></AdminRoute>} />

        {/* ── FACULTY ── */}
        <Route path="/faculty/dashboard"   element={<FacultyRoute><FacultyDashboard /></FacultyRoute>} />
        <Route path="/faculty/attendance"  element={<FacultyRoute><MarkAttendance /></FacultyRoute>} />
        <Route path="/faculty/marks"       element={<FacultyRoute><UploadMarks /></FacultyRoute>} />
        <Route path="/faculty/tests"       element={<FacultyRoute><CreateTest /></FacultyRoute>} />
        <Route path="/faculty/materials"   element={<FacultyRoute><StudyMaterials /></FacultyRoute>} />
        <Route path="/faculty/assignments" element={<FacultyRoute><Assignments /></FacultyRoute>} />
        <Route path="/faculty/profile"     element={<FacultyRoute><FacultyProfile /></FacultyRoute>} />
        <Route path="/faculty/chat"        element={<FacultyRoute><ChatPage role="faculty" /></FacultyRoute>} />
        <Route path="/faculty/timetable"   element={<FacultyRoute><Timetable role="faculty" /></FacultyRoute>} />

        {/* ── STUDENT ── */}
        <Route path="/student/dashboard"   element={<StudentRoute><StudentDashboard /></StudentRoute>} />
        <Route path="/student/attendance"  element={<StudentRoute><Attendance /></StudentRoute>} />
        <Route path="/student/results"     element={<StudentRoute><Results /></StudentRoute>} />
        <Route path="/student/assignments" element={<StudentRoute><StudentAssignments /></StudentRoute>} />
        <Route path="/student/materials"   element={<StudentRoute><StudentMaterials /></StudentRoute>} />
        <Route path="/student/notices"     element={<StudentRoute><Notices /></StudentRoute>} />
        <Route path="/student/bookmarks"   element={<StudentRoute><Bookmarks /></StudentRoute>} />
        <Route path="/student/timetable"   element={<StudentRoute><Timetable role="student" /></StudentRoute>} />
        <Route path="/student/profile"     element={<StudentRoute><StudentProfile /></StudentRoute>} />
        <Route path="/student/chat"        element={<StudentRoute><ChatPage role="student" /></StudentRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
