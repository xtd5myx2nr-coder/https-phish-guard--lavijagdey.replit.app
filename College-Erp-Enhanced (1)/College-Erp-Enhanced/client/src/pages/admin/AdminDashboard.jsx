import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/shared/StatCard";
import PageTransition from "../../components/shared/PageTransition";
import API from "../../utils/api";

const ADMIN_LINKS = [
  { path:"/admin/dashboard",    icon:"📊", label:"Dashboard" },
  { path:"/admin/students",     icon:"🎓", label:"Students" },
  { path:"/admin/faculty",      icon:"👨‍🏫", label:"Faculty" },
  { path:"/admin/departments",  icon:"🏛️", label:"Departments" },
  { path:"/admin/subjects",     icon:"📚", label:"Subjects" },
  { path:"/admin/notices",      icon:"📢", label:"Notices" },
  { path:"/admin/timetable",    icon:"📅", label:"Timetable" },
  { path:"/admin/profile",      icon:"👤", label:"My Profile" },
];

const PIE_COLORS = ["#6366f1","#22d3ee","#a78bfa","#34d399","#f59e0b","#f43f5e"];

export default function AdminDashboard() {
  const { authData } = useSelector(s => s.admin);
  const user = authData?.result;
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/admin/analytics").then(r => setAnalytics(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const attData = [
    { month:"Aug", pct:82 },{ month:"Sep", pct:78 },{ month:"Oct", pct:85 },
    { month:"Nov", pct:76 },{ month:"Dec", pct:80 },{ month:"Jan", pct: analytics?.avgAttendance || 83 },
  ];

  return (
    <DashboardLayout role="admin" links={ADMIN_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-6">
          {/* Greeting */}
          <div>
            <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
            <p className="text-slate-400 mt-1">Here's what's happening in your institution today.</p>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon="🎓" label="Total Students"   value={analytics?.totals?.students}   color="blue"   delay={0} />
            <StatCard icon="👨‍🏫" label="Total Faculty"    value={analytics?.totals?.faculty}    color="purple" delay={0.1} />
            <StatCard icon="🏛️" label="Departments"      value={analytics?.totals?.departments} color="green"  delay={0.2} />
            <StatCard icon="📊" label="Avg Attendance"   value={analytics?.avgAttendance ? `${analytics.avgAttendance}%` : "—"} color="amber" delay={0.3} />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Attendance trend */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
              className="lg:col-span-2 glass-card">
              <h3 className="font-semibold text-white mb-4">Attendance Trend</h3>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={attData}>
                  <defs>
                    <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#475569" tick={{fill:"#94a3b8",fontSize:12}} />
                  <YAxis domain={[60,100]} stroke="#475569" tick={{fill:"#94a3b8",fontSize:12}} />
                  <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
                  <Area type="monotone" dataKey="pct" stroke="#3b82f6" fill="url(#attGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Dept distribution */}
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.3}} className="glass-card">
              <h3 className="font-semibold text-white mb-4">Students by Dept</h3>
              {analytics?.deptDistribution?.length ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={analytics.deptDistribution} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80} label={({_id,percent})=>`${_id} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                      {analytics.deptDistribution.map((_,i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-52 flex items-center justify-center text-slate-500 text-sm">No department data yet</div>
              )}
            </motion.div>
          </div>

          {/* Quick actions */}
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.35}} className="glass-card">
            <h3 className="font-semibold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label:"Add Student",    icon:"➕🎓", path:"/admin/students/add" },
                { label:"Add Faculty",    icon:"➕👨‍🏫", path:"/admin/faculty/add" },
                { label:"Create Notice",  icon:"📢", path:"/admin/notices/create" },
                { label:"Add Subject",    icon:"📚", path:"/admin/subjects/add" },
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

export { ADMIN_LINKS };
