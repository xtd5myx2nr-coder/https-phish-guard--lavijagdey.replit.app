import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { FACULTY_LINKS } from "./FacultyDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function MarkAttendance() {
  const { authData } = useSelector(s => s.faculty);
  const user = authData?.result;
  const [filter, setFilter] = useState({ department: user?.department || "", year:"1", section:"A", subjectName:"" });
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("filter");

  const fetchStudents = async () => {
    if (!filter.subjectName) { toast.error("Enter subject name"); return; }
    setLoading(true);
    try {
      const { data } = await API.post("/faculty/getstudent", filter);
      setStudents(data.result || []);
      setSelected(data.result?.map(s => s._id) || []);
      setStep("mark");
    } catch(e) { toast.error(e.response?.data?.noStudentError || "No students found"); }
    finally { setLoading(false); }
  };

  const toggleSelect = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await API.post("/faculty/markattendance", { ...filter, selectedStudents: selected });
      toast.success(`Attendance marked for ${selected.length}/${students.length} students`);
      setStep("filter"); setStudents([]); setSelected([]);
    } catch(e) { toast.error("Failed to mark attendance"); }
    finally { setLoading(false); }
  };

  return (
    <DashboardLayout role="faculty" links={FACULTY_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5 max-w-2xl">
          <h1 className="text-2xl font-bold text-white">Mark Attendance</h1>

          {/* Step 1: Filter */}
          <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card">
            <h2 className="font-semibold text-white mb-4">Class Details</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label:"Department", name:"department" },
                { label:"Subject Name", name:"subjectName" },
              ].map(({label,name}) => (
                <div key={name}>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
                  <input className="input-field" value={filter[name]} onChange={e=>setFilter({...filter,[name]:e.target.value})} />
                </div>
              ))}
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Year</label>
                <select className="input-field" value={filter.year} onChange={e=>setFilter({...filter,year:e.target.value})}>
                  {["1","2","3","4"].map(y=><option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Section</label>
                <select className="input-field" value={filter.section} onChange={e=>setFilter({...filter,section:e.target.value})}>
                  {["A","B","C","D"].map(s=><option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <button onClick={fetchStudents} disabled={loading} className="btn-primary mt-4 w-full">
              {loading ? "Loading…" : "Fetch Students →"}
            </button>
          </motion.div>

          {/* Step 2: Select students */}
          <AnimatePresence>
            {step === "mark" && (
              <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="glass-card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-semibold text-white">Select Present Students</h2>
                    <p className="text-xs text-slate-400 mt-0.5">{selected.length}/{students.length} marked present</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={()=>setSelected(students.map(s=>s._id))} className="text-xs btn-ghost py-1.5 px-3">Select All</button>
                    <button onClick={()=>setSelected([])} className="text-xs btn-ghost py-1.5 px-3">Clear All</button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
                  {students.map(s => {
                    const isPresent = selected.includes(s._id);
                    return (
                      <motion.button key={s._id} onClick={()=>toggleSelect(s._id)} whileTap={{scale:0.97}}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                          isPresent
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                            : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20"
                        }`}>
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isPresent?"bg-emerald-500 text-white":"bg-slate-700 text-slate-300"}`}>
                          {isPresent ? "✓" : s.name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-tight">{s.name}</p>
                          <p className="text-xs opacity-60 font-mono">{s.username}</p>
                        </div>
                        <span className={`ml-auto text-xs font-semibold ${isPresent?"text-emerald-400":"text-slate-500"}`}>
                          {isPresent ? "P" : "A"}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 flex gap-3">
                  <button onClick={()=>setStep("filter")} className="btn-ghost flex-1">← Back</button>
                  <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1">
                    {loading ? "Submitting…" : "Submit Attendance ✓"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
