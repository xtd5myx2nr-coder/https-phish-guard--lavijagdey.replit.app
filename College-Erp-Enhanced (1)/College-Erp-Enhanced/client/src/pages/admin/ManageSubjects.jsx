import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { ADMIN_LINKS } from "./AdminDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function ManageSubjects() {
  const { authData } = useSelector(s => s.admin);
  const [subjects, setSubjects] = useState([]);
  const [tab, setTab] = useState("list");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ subjectName:"", subjectCode:"", department:"", year:"1", totalLectures:"40" });

  const fetchSubjects = () => API.get("/admin/getallsubject").then(r => setSubjects(r.data || []));
  useEffect(() => { fetchSubjects(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await API.post("/admin/addsubject", form);
      toast.success("Subject added!"); setTab("list"); fetchSubjects();
    } catch(err) { toast.error(err.response?.data?.subjectError || "Failed"); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this subject?")) return;
    await API.post("/admin/deletesubject", [id]);
    toast.success("Deleted"); fetchSubjects();
  };

  const filtered = subjects.filter(s =>
    s.subjectName?.toLowerCase().includes(search.toLowerCase()) ||
    s.subjectCode?.toLowerCase().includes(search.toLowerCase()) ||
    s.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout role="admin" links={ADMIN_LINKS} user={authData?.result}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">Subjects</h1>
            <div className="flex gap-2">
              <button onClick={()=>setTab("list")} className={tab==="list"?"btn-primary":"btn-ghost"}>📋 List</button>
              <button onClick={()=>setTab("add")}  className={tab==="add" ?"btn-primary":"btn-ghost"}>➕ Add Subject</button>
            </div>
          </div>

          {tab === "list" && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">
              <input className="input-field max-w-sm" placeholder="🔍 Search subjects…" value={search} onChange={e=>setSearch(e.target.value)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((s,i) => (
                  <motion.div key={s._id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.04}}
                    className="glass-card group relative hover:-translate-y-1 transition-transform">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-primary-600/20 flex items-center justify-center text-primary-400 font-bold text-sm">
                        {s.subjectCode?.slice(0,2)}
                      </div>
                      <span className="badge bg-amber-500/15 text-amber-400 border border-amber-500/20">Year {s.year}</span>
                    </div>
                    <h3 className="font-semibold text-white text-sm mb-1">{s.subjectName}</h3>
                    <p className="text-xs text-slate-400 font-mono">{s.subjectCode}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">{s.department}</span>
                      <span className="text-xs text-slate-500">{s.totalLectures} lectures</span>
                    </div>
                    <button onClick={()=>handleDelete(s._id)}
                      className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-rose-400 text-xs bg-rose-500/10 px-2 py-1 rounded-lg">
                      ✕
                    </button>
                  </motion.div>
                ))}
                {!filtered.length && <div className="sm:col-span-2 lg:col-span-3 glass-card text-center py-16 text-slate-500">No subjects found</div>}
              </div>
            </motion.div>
          )}

          {tab === "add" && (
            <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card max-w-md">
              <h2 className="font-semibold text-white mb-5">Add New Subject</h2>
              <form onSubmit={handleAdd} className="space-y-4">
                {[
                  { label:"Subject Name", name:"subjectName" },
                  { label:"Subject Code", name:"subjectCode" },
                  { label:"Department",   name:"department" },
                ].map(({label,name}) => (
                  <div key={name}>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
                    <input className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})} required />
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Year</label>
                    <select className="input-field" value={form.year} onChange={e=>setForm({...form,year:e.target.value})}>
                      {["1","2","3","4"].map(y=><option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Total Lectures</label>
                    <input type="number" className="input-field" value={form.totalLectures} onChange={e=>setForm({...form,totalLectures:e.target.value})} required />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={()=>setTab("list")} className="btn-ghost">Cancel</button>
                  <button type="submit" className="btn-primary">Add Subject</button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
