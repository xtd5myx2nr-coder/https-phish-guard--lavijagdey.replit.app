import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { STUDENT_LINKS } from "./StudentDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";

export default function Attendance() {
  const { authData } = useSelector(s => s.student);
  const user = authData?.result;
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    API.post("/student/attendance", { department: user.department, year: user.year, section: user.section })
      .then(r => setAttendance(r.data.result || []))
      .catch(() => setAttendance([]))
      .finally(() => setLoading(false));
  }, [user]);

  const overall = attendance.length
    ? (attendance.reduce((s,a)=>s+parseFloat(a.percentage),0) / attendance.length).toFixed(1) : 0;

  const statusColor = (pct) => {
    const p = parseFloat(pct);
    if (p >= 75) return { bg:"bg-emerald-500/10", border:"border-emerald-500/20", text:"text-emerald-400", badge:"bg-emerald-500/15 text-emerald-400 border-emerald-500/20", label:"Safe" };
    if (p >= 60) return { bg:"bg-amber-500/10",  border:"border-amber-500/20",  text:"text-amber-400",  badge:"bg-amber-500/15 text-amber-400 border-amber-500/20",  label:"Warning" };
    return { bg:"bg-rose-500/10", border:"border-rose-500/20", text:"text-rose-400", badge:"bg-rose-500/15 text-rose-400 border-rose-500/20", label:"Critical" };
  };

  return (
    <DashboardLayout role="student" links={STUDENT_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-white">My Attendance</h1>

          {/* Overall gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="glass-card flex flex-col items-center">
              <h3 className="font-semibold text-white mb-2 self-start">Overall Attendance</h3>
              <div className="relative mt-2">
                <ResponsiveContainer width={180} height={180}>
                  <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%"
                    data={[{ value: parseFloat(overall), fill: parseFloat(overall)>=75?"#22d3ee":parseFloat(overall)>=60?"#f59e0b":"#f43f5e" }]}
                    startAngle={180} endAngle={-180}>
                    <RadialBar dataKey="value" cornerRadius={8} background={{ fill:"#1e293b" }} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-white">{overall}%</span>
                  <span className="text-xs text-slate-400">Overall</span>
                </div>
              </div>
              <div className="mt-3 space-y-1 w-full">
                {[{pct:75,label:"Minimum Required",color:"text-emerald-400"},{pct:parseFloat(overall),label:"Your Attendance",color:"text-blue-400"}].map(l=>(
                  <div key={l.label} className="flex justify-between text-xs">
                    <span className="text-slate-400">{l.label}</span>
                    <span className={l.color+" font-semibold"}>{l.pct}%</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Bar chart */}
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.1}} className="lg:col-span-2 glass-card">
              <h3 className="font-semibold text-white mb-4">Subject-wise Attendance</h3>
              {attendance.length ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={attendance.map(a=>({name:a.subjectCode,pct:parseFloat(a.percentage)}))} barSize={28}>
                    <XAxis dataKey="name" stroke="#475569" tick={{fill:"#94a3b8",fontSize:11}} />
                    <YAxis domain={[0,100]} stroke="#475569" tick={{fill:"#94a3b8",fontSize:11}} />
                    <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
                    <Bar dataKey="pct" radius={[4,4,0,0]}
                      fill="#3b82f6"
                      label={{ position:"top", fontSize:10, fill:"#94a3b8" }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No attendance data</div>}
            </motion.div>
          </div>

          {/* Subject list */}
          <div className="grid gap-3">
            {attendance.map((a,i) => {
              const c = statusColor(a.percentage);
              return (
                <motion.div key={i} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:i*0.05}}
                  className={`flex items-center gap-4 p-4 rounded-2xl border ${c.bg} ${c.border}`}>
                  <div className="flex-1">
                    <p className="font-semibold text-white">{a.subjectName}</p>
                    <p className="text-xs text-slate-400 font-mono">{a.subjectCode}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-400">Attended</p>
                    <p className="font-semibold text-white">{a.attended}/{a.total}</p>
                  </div>
                  <div className={`text-2xl font-bold ${c.text} w-16 text-right`}>{a.percentage}%</div>
                  <span className={`badge border ${c.badge}`}>{c.label}</span>
                </motion.div>
              );
            })}
            {!attendance.length && !loading && (
              <div className="glass-card text-center py-16 text-slate-500">No attendance records found</div>
            )}
          </div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
