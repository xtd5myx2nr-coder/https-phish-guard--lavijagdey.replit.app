import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/shared/StatCard";
import PageTransition from "../../components/shared/PageTransition";
import API from "../../utils/api";

export const FACULTY_LINKS = [
  { path:"/faculty/dashboard",    icon:"📊", label:"Dashboard" },
  { path:"/faculty/attendance",   icon:"✅", label:"Mark Attendance" },
  { path:"/faculty/marks",        icon:"📝", label:"Upload Marks" },
  { path:"/faculty/tests",        icon:"📋", label:"Create Test" },
  { path:"/faculty/materials",    icon:"📦", label:"Study Materials" },
  { path:"/faculty/assignments",  icon:"📌", label:"Assignments" },
  { path:"/faculty/chat",         icon:"💬", label:"Chat" },
  { path:"/faculty/profile",      icon:"👤", label:"My Profile" },
];

const perfData = [
  {sub:"DSA",avg:72},{sub:"OS",avg:68},{sub:"DBMS",avg:81},{sub:"ML",avg:65},{sub:"CN",avg:77}
];

export default function FacultyDashboard() {
  const { authData } = useSelector(s => s.faculty);
  const user = authData?.result;
  const [stats, setStats] = useState(null);

  useEffect(() => {
    API.get("/faculty/dashboard").then(r => setStats(r.data)).catch(() => setStats({ students:0, tests:0, assignments:0, avgAttendance:0 }));
  }, []);

  return (
    <DashboardLayout role="faculty" links={FACULTY_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Good {new Date().getHours() < 12?"Morning":"Afternoon"}, {user?.name?.split(" ")[0]} 👋</h1>
            <p className="text-slate-400 mt-1">Department: <span className="text-blue-400 font-medium">{user?.department}</span> · {user?.designation}</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon="🎓" label="My Students"      value={stats?.students}                                         color="blue"   delay={0}   />
            <StatCard icon="📋" label="Tests Created"    value={stats?.tests}                                            color="purple" delay={0.1} />
            <StatCard icon="📌" label="Assignments"      value={stats?.assignments}                                      color="amber"  delay={0.2} />
            <StatCard icon="✅" label="Avg Attendance"   value={stats?.avgAttendance ? `${stats.avgAttendance}%` : "—"} color="green"  delay={0.3} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Class performance */}
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}} className="glass-card">
              <h3 className="font-semibold text-white mb-4">Subject-wise Performance</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={perfData} barSize={24}>
                  <XAxis dataKey="sub" stroke="#475569" tick={{fill:"#94a3b8",fontSize:12}} />
                  <YAxis domain={[0,100]} stroke="#475569" tick={{fill:"#94a3b8",fontSize:12}} />
                  <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
                  <Bar dataKey="avg" fill="#3b82f6" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Today's schedule placeholder */}
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.3}} className="glass-card">
              <h3 className="font-semibold text-white mb-4">Today's Schedule</h3>
              <div className="space-y-3">
                {[
                  { time:"09:00", subj:"Data Structures", class:"CS-2A", room:"LH-3" },
                  { time:"11:00", subj:"Algorithms Lab",  class:"CS-2B", room:"CL-1" },
                  { time:"14:00", subj:"OS Lecture",      class:"CS-3A", room:"LH-5" },
                ].map((s,i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="text-xs font-mono text-blue-400 w-12 shrink-0">{s.time}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{s.subj}</p>
                      <p className="text-xs text-slate-400">{s.class} · Room {s.room}</p>
                    </div>
                    <span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">Upcoming</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Quick actions */}
          <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.4}} className="glass-card">
            <h3 className="font-semibold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label:"Mark Attendance", icon:"✅", path:"/faculty/attendance" },
                { label:"Upload Marks",    icon:"📝", path:"/faculty/marks" },
                { label:"Post Material",   icon:"📦", path:"/faculty/materials" },
                { label:"New Assignment",  icon:"📌", path:"/faculty/assignments" },
              ].map(a => (
                <a key={a.label} href={a.path}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all text-center group">
                  <span className="text-2xl group-hover:scale-110 transition-transform">{a.icon}</span>
                  <span className="text-xs font-medium text-slate-300">{a.label}</span>
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
