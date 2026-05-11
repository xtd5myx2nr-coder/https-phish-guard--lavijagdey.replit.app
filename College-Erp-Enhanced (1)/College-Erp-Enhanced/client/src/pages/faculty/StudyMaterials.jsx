import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { FACULTY_LINKS } from "./FacultyDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function StudyMaterials() {
  const { authData } = useSelector(s => s.faculty);
  const user = authData?.result;
  const [materials, setMaterials] = useState([]);
  const [tab, setTab] = useState("list");
  const [form, setForm] = useState({ title:"", description:"", subject:"", fileUrl:"", fileType:"PDF", department: user?.department || "", year:"1" });

  const fetchMaterials = () => API.post("/faculty/getmaterials", { uploadedBy: user?._id }).then(r => setMaterials(r.data.result || []));
  useEffect(() => { fetchMaterials(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    try {
      await API.post("/faculty/uploadmaterial", { ...form, uploaderName: user?.name });
      toast.success("Material uploaded!"); setTab("list"); fetchMaterials();
    } catch(e) { toast.error("Upload failed"); }
  };

  const handleDelete = async (id) => {
    await API.delete(`/material/${id}`);
    toast.success("Deleted"); fetchMaterials();
  };

  const typeColor = { PDF:"bg-rose-500/15 text-rose-400", PPT:"bg-amber-500/15 text-amber-400", DOC:"bg-blue-500/15 text-blue-400", VIDEO:"bg-purple-500/15 text-purple-400" };

  return (
    <DashboardLayout role="faculty" links={FACULTY_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">Study Materials</h1>
            <div className="flex gap-2">
              <button onClick={()=>setTab("list")}   className={tab==="list"?"btn-primary":"btn-ghost"}>📦 My Materials</button>
              <button onClick={()=>setTab("upload")} className={tab==="upload"?"btn-primary":"btn-ghost"}>➕ Upload</button>
            </div>
          </div>

          {tab === "list" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {materials.map((m,i) => (
                <motion.div key={m._id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                  className="glass-card group hover:-translate-y-1 transition-transform">
                  <div className="flex items-start justify-between mb-3">
                    <span className={`badge ${typeColor[m.fileType] || typeColor.PDF}`}>{m.fileType}</span>
                    <button onClick={()=>handleDelete(m._id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-rose-400 text-xs">✕</button>
                  </div>
                  <h3 className="font-semibold text-white text-sm mb-1">{m.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mb-3">{m.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">{m.subject}</span>
                    {m.fileUrl && (
                      <a href={m.fileUrl} target="_blank" rel="noreferrer"
                        className="text-xs text-primary-400 hover:text-primary-300 transition-colors">Download →</a>
                    )}
                  </div>
                </motion.div>
              ))}
              {!materials.length && <div className="sm:col-span-3 glass-card text-center py-16 text-slate-500">No materials uploaded yet</div>}
            </div>
          )}

          {tab === "upload" && (
            <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card max-w-lg">
              <h2 className="font-semibold text-white mb-5">Upload Study Material</h2>
              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Title</label>
                  <input className="input-field" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Description</label>
                  <textarea rows={3} className="input-field resize-none" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Subject</label>
                    <input className="input-field" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} required />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">File Type</label>
                    <select className="input-field" value={form.fileType} onChange={e=>setForm({...form,fileType:e.target.value})}>
                      {["PDF","PPT","DOC","VIDEO","LINK"].map(t=><option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Year</label>
                    <select className="input-field" value={form.year} onChange={e=>setForm({...form,year:e.target.value})}>
                      {["1","2","3","4"].map(y=><option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">File URL / Link</label>
                  <input className="input-field" placeholder="https://…" value={form.fileUrl} onChange={e=>setForm({...form,fileUrl:e.target.value})} />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={()=>setTab("list")} className="btn-ghost">Cancel</button>
                  <button type="submit" className="btn-primary">Upload Material</button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
