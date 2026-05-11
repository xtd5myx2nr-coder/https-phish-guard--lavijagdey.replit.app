import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { FACULTY_LINKS } from "./FacultyDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function Assignments() {
  const { authData } = useSelector(s => s.faculty);
  const user = authData?.result;
  const [assignments, setAssignments] = useState([]);
  const [tab, setTab] = useState("list");
  const [form, setForm] = useState({ title:"", description:"", subject:"", department: user?.department || "", year:"1", section:"A", dueDate:"", totalMarks:"10" });

  const fetchAssignments = () => API.post("/faculty/getassignments", { uploadedBy: user?._id }).then(r => setAssignments(r.data.result || []));
  useEffect(() => { fetchAssignments(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post("/faculty/createassignment", form);
      toast.success("Assignment created!"); setTab("list"); fetchAssignments();
    } catch(e) { toast.error("Failed"); }
  };

  const isOverdue = (date) => new Date(date) < new Date();

  return (
    <DashboardLayout role="faculty" links={FACULTY_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">Assignments</h1>
            <div className="flex gap-2">
              <button onClick={()=>setTab("list")}   className={tab==="list"?"btn-primary":"btn-ghost"}>📋 My Assignments</button>
              <button onClick={()=>setTab("create")} className={tab==="create"?"btn-primary":"btn-ghost"}>➕ New Assignment</button>
            </div>
          </div>

          {tab === "list" && (
            <div className="grid gap-4">
              {assignments.map((a,i) => (
                <motion.div key={a._id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                  className="glass-card hover:-translate-y-0.5 transition-transform">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-xl">📌</span>
                        <h3 className="font-semibold text-white">{a.title}</h3>
                        <span className={`badge border ${isOverdue(a.dueDate)?"bg-rose-500/15 text-rose-400 border-rose-500/20":"bg-emerald-500/15 text-emerald-400 border-emerald-500/20"}`}>
                          {isOverdue(a.dueDate) ? "Overdue" : "Active"}
                        </span>
                      </div>
                      <p className="text-slate-300 text-sm mb-3">{a.description}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">{a.subject}</span>
                        <span className="badge bg-slate-500/15 text-slate-300 border-slate-500/20">{a.department} · Yr{a.year} {a.section}</span>
                        <span className="badge bg-amber-500/15 text-amber-400 border border-amber-500/20">{a.totalMarks} marks</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-slate-400">Due</p>
                      <p className="text-sm font-medium text-white">{new Date(a.dueDate).toLocaleDateString("en-IN")}</p>
                      <p className="text-xs text-slate-500 mt-2">{a.submissions?.length || 0} submissions</p>
                    </div>
                  </div>
                </motion.div>
              ))}
              {!assignments.length && <div className="glass-card text-center py-16 text-slate-500">No assignments yet</div>}
            </div>
          )}

          {tab === "create" && (
            <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card max-w-xl">
              <h2 className="font-semibold text-white mb-5">Create Assignment</h2>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Title</label>
                  <input className="input-field" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Description</label>
                  <textarea rows={3} className="input-field resize-none" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    {label:"Subject",    name:"subject"},
                    {label:"Total Marks",name:"totalMarks",type:"number"},
                  ].map(({label,name,type="text"}) => (
                    <div key={name}>
                      <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
                      <input type={type} className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})} required />
                    </div>
                  ))}
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Year</label>
                    <select className="input-field" value={form.year} onChange={e=>setForm({...form,year:e.target.value})}>
                      {["1","2","3","4"].map(y=><option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Section</label>
                    <select className="input-field" value={form.section} onChange={e=>setForm({...form,section:e.target.value})}>
                      {["A","B","C","D"].map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Due Date</label>
                  <input type="datetime-local" className="input-field" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} required />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={()=>setTab("list")} className="btn-ghost">Cancel</button>
                  <button type="submit" className="btn-primary">Create Assignment</button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
