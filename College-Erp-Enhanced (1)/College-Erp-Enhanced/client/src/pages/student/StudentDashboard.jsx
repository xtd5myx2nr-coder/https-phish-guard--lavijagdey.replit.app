import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { RadialBarChart, RadialBar, PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/shared/StatCard";
import PageTransition from "../../components/shared/PageTransition";
import API from "../../utils/api";

export const STUDENT_LINKS = [
  { path:"/student/dashboard",   icon:"📊", label:"Dashboard" },
  { path:"/student/attendance",  icon:"✅", label:"Attendance" },
  { path:"/student/results",     icon:"📝", label:"Results" },
  { path:"/student/assignments", icon:"📌", label:"Assignments" },
  { path:"/student/materials",   icon:"📦", label:"Materials" },
  { path:"/student/timetable",   icon:"📅", label:"Timetable" },
  { path:"/student/notices",     icon:"📢", label:"Notices" },
  { path:"/student/bookmarks",   icon:"🔖", label:"Bookmarks" },
  { path:"/student/chat",        icon:"💬", label:"Chat" },
  { path:"/student/profile",     icon:"👤", label:"My Profile" },
];

export default function StudentDashboard() {
  const { authData } = useSelector(s => s.student);
  const user = authData?.result;
  const [dash, setDash] = useState(null);

  useEffect(() => {
    API.get("/student/dashboard").then(r => setDash(r.data)).catch(() => setDash({}));
  }, []);

  const attColor = (pct) => pct >= 75 ? "#22d3ee" : pct >= 60 ? "#f59e0b" : "#f43f5e";

  return (
    <DashboardLayout role="student" links={STUDENT_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Hey, {user?.name?.split(" ")[0]}! 👋</h1>
            <p className="text-slate-400 mt-1">
              {user?.department} · Year {user?.year} · Section {user?.section} ·
              <span className="font-mono ml-1 text-emerald-400">{user?.username}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon="✅" label="Avg Attendance"   value={dash?.avgAttendance ? `${dash.avgAttendance}%` : "—"} color="green"  delay={0}   />
            <StatCard icon="📋" label="Tests"            value={dash?.tests}                                           color="blue"   delay={0.1} />
            <StatCard icon="📌" label="Assignments"      value={dash?.assignments}                                     color="amber"  delay={0.2} />
            <StatCard icon="🔖" label="Bookmarks"        value={dash?.bookmarks}                                       color="purple" delay={0.3} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Attendance gauge */}
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}} className="glass-card">
              <h3 className="font-semibold text-white mb-2">Attendance Overview</h3>
              <div className="flex items-center justify-center">
                <div className="relative">
                  <ResponsiveContainer width={200} height={200}>
                    <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%"
                      data={[{ name:"Attendance", value: dash?.avgAttendance || 0, fill: attColor(dash?.avgAttendance || 0) }]}
                      startAngle={180} endAngle={-180}>
                      <RadialBar dataKey="value" cornerRadius={8} background={{ fill:"#1e293b" }} />
                    </RadialBarChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-white">{dash?.avgAttendance || 0}%</span>
                    <span className="text-xs text-slate-400 mt-1">Overall</span>
                  </div>
                </div>
                <div className="ml-4 space-y-2">
                  {[
                    { label:"≥75%",  color:"bg-cyan-400",  status:"Safe" },
                    { label:"60–75%",color:"bg-amber-400", status:"Warning" },
                    { label:"<60%",  color:"bg-rose-400",  status:"Critical" },
                  ].map(l => (
                    <div key={l.label} className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${l.color}`} />
                      <span className="text-xs text-slate-300">{l.label} — {l.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Recent notices */}
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.3}} className="glass-card">
              <h3 className="font-semibold text-white mb-4">Recent Notices</h3>
              <div className="space-y-3">
                {dash?.notices?.length ? dash.notices.map((n, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                    <p className="text-sm font-medium text-white">{n.topic}</p>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{n.content}</p>
                    <p className="text-xs text-slate-500 mt-1">{n.date}</p>
                  </div>
                )) : (
                  <p className="text-slate-500 text-sm text-center py-6">No recent notices</p>
                )}
              </div>
            </motion.div>
          </div>

          {/* Quick actions */}
          <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.4}} className="glass-card">
            <h3 className="font-semibold text-white mb-4">Quick Access</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {STUDENT_LINKS.slice(1,7).map(l => (
                <a key={l.path} href={l.path}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all text-center group">
                  <span className="text-xl group-hover:scale-110 transition-transform">{l.icon}</span>
                  <span className="text-xs text-slate-400 group-hover:text-white transition-colors">{l.label}</span>
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
