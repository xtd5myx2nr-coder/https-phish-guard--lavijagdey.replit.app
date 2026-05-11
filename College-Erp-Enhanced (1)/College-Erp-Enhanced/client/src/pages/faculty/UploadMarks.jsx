import { useState } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { FACULTY_LINKS } from "./FacultyDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function UploadMarks() {
  const { authData } = useSelector(s => s.faculty);
  const user = authData?.result;
  const [filter, setFilter] = useState({ department: user?.department || "", year:"1", section:"A", test:"" });
  const [students, setStudents] = useState([]);
  const [marksMap, setMarksMap] = useState({});
  const [step, setStep] = useState("filter");
  const [loading, setLoading] = useState(false);

  const fetchStudents = async () => {
    if (!filter.test) { toast.error("Enter test name"); return; }
    setLoading(true);
    try {
      const { data } = await API.post("/faculty/getstudent", filter);
      setStudents(data.result || []);
      const init = {};
      data.result?.forEach(s => { init[s._id] = ""; });
      setMarksMap(init);
      setStep("marks");
    } catch(e) { toast.error("No students found"); }
    finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    const marks = Object.entries(marksMap).map(([_id, value]) => ({ _id, value: Number(value) }));
    setLoading(true);
    try {
      await API.post("/faculty/uploadmarks", { ...filter, marks });
      toast.success("Marks uploaded successfully!");
      setStep("filter"); setStudents([]); setMarksMap({});
    } catch(e) { toast.error(e.response?.data?.examError || "Upload failed"); }
    finally { setLoading(false); }
  };

  return (
    <DashboardLayout role="faculty" links={FACULTY_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5 max-w-2xl">
          <h1 className="text-2xl font-bold text-white">Upload Marks</h1>

          <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card">
            <h2 className="font-semibold text-white mb-4">Test Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Department</label>
                <input className="input-field" value={filter.department} onChange={e=>setFilter({...filter,department:e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Test Name</label>
                <input className="input-field" placeholder="e.g. Mid-Sem 1" value={filter.test} onChange={e=>setFilter({...filter,test:e.target.value})} />
              </div>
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
            {step === "filter" && (
              <button onClick={fetchStudents} disabled={loading} className="btn-primary mt-4 w-full">
                {loading ? "Loading…" : "Fetch Students →"}
              </button>
            )}
          </motion.div>

          {step === "marks" && (
            <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="glass-card">
              <h2 className="font-semibold text-white mb-4">Enter Marks</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {students.map(s => (
                  <div key={s._id} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-primary-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                      {s.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{s.name}</p>
                      <p className="text-xs text-slate-400 font-mono">{s.username}</p>
                    </div>
                    <input type="number" min="0" max="100"
                      className="input-field w-24 text-center"
                      placeholder="Marks"
                      value={marksMap[s._id] || ""}
                      onChange={e => setMarksMap({...marksMap, [s._id]: e.target.value})}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 flex gap-3">
                <button onClick={()=>setStep("filter")} className="btn-ghost flex-1">← Back</button>
                <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1">
                  {loading ? "Uploading…" : "Upload Marks ✓"}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
