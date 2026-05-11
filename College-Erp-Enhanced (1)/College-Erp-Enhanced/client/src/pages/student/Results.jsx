import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { STUDENT_LINKS } from "./StudentDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";

export default function Results() {
  const { authData } = useSelector(s => s.student);
  const user = authData?.result;
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    API.post("/student/testresult", { department: user.department, year: user.year, section: user.section })
      .then(r => setResults(r.data.result || []))
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [user]);

  const grade = (marks, total) => {
    const pct = (marks/total)*100;
    if (pct>=90) return { g:"A+", color:"text-emerald-400", bg:"bg-emerald-500/15 border-emerald-500/20" };
    if (pct>=80) return { g:"A",  color:"text-emerald-400", bg:"bg-emerald-500/15 border-emerald-500/20" };
    if (pct>=70) return { g:"B+", color:"text-blue-400",    bg:"bg-blue-500/15 border-blue-500/20" };
    if (pct>=60) return { g:"B",  color:"text-blue-400",    bg:"bg-blue-500/15 border-blue-500/20" };
    if (pct>=50) return { g:"C",  color:"text-amber-400",   bg:"bg-amber-500/15 border-amber-500/20" };
    return { g:"F", color:"text-rose-400", bg:"bg-rose-500/15 border-rose-500/20" };
  };

  const avg = results.length
    ? (results.reduce((s,r)=>(s + (r.marks/r.totalMarks)*100), 0)/results.length).toFixed(1) : 0;

  return (
    <DashboardLayout role="student" links={STUDENT_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">My Results</h1>
            <div className="glass-card px-4 py-2 text-sm">
              Average: <span className="text-primary-400 font-semibold ml-1">{avg}%</span>
            </div>
          </div>

          {/* Chart */}
          {results.length > 0 && (
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="glass-card">
              <h3 className="font-semibold text-white mb-4">Performance Overview</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={results.map(r=>({ name:r.subjectCode||r.subjectName?.slice(0,8), score: Math.round((r.marks/r.totalMarks)*100) }))} barSize={28}>
                  <XAxis dataKey="name" stroke="#475569" tick={{fill:"#94a3b8",fontSize:11}} />
                  <YAxis domain={[0,100]} stroke="#475569" tick={{fill:"#94a3b8",fontSize:11}} />
                  <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:"8px",color:"#f1f5f9"}} />
                  <ReferenceLine y={50} stroke="#f43f5e" strokeDasharray="4 4" />
                  <ReferenceLine y={75} stroke="#22d3ee" strokeDasharray="4 4" />
                  <Bar dataKey="score" fill="#6366f1" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Results cards */}
          <div className="grid gap-3">
            {results.map((r,i) => {
              const g = grade(r.marks, r.totalMarks);
              const pct = ((r.marks/r.totalMarks)*100).toFixed(1);
              return (
                <motion.div key={i} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                  className="glass-card hover:-translate-y-0.5 transition-transform">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold border ${g.bg} ${g.color} shrink-0`}>
                      {g.g}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white">{r.subjectName}</p>
                      <p className="text-xs text-slate-400">{r.test} · {r.subjectCode}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-white">{r.marks}<span className="text-slate-400 text-sm font-normal">/{r.totalMarks}</span></p>
                      <p className={`text-sm font-semibold ${g.color}`}>{pct}%</p>
                    </div>
                    {/* Progress bar */}
                    <div className="w-24 hidden sm:block">
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${parseFloat(pct)>=75?"bg-emerald-500":parseFloat(pct)>=50?"bg-amber-500":"bg-rose-500"} transition-all`}
                          style={{width:`${pct}%`}} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            {!results.length && !loading && (
              <div className="glass-card text-center py-16 text-slate-500">No results published yet</div>
            )}
          </div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
