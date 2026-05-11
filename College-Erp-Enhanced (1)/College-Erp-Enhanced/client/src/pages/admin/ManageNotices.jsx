import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { ADMIN_LINKS } from "./AdminDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function ManageNotices() {
  const { authData } = useSelector(s => s.admin);
  const user = authData?.result;
  const [notices, setNotices] = useState([]);
  const [tab, setTab] = useState("list");
  const [form, setForm] = useState({ from:"", topic:"", content:"", date:"", noticeFor:"all" });

  const fetchNotices = () => API.post("/admin/getnotice", {}).then(r => setNotices(r.data.result || []));
  useEffect(() => { fetchNotices(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post("/admin/createnotice", { ...form, from: user?.name });
      toast.success("Notice published!"); setTab("list"); fetchNotices();
      setForm({ from:"", topic:"", content:"", date:"", noticeFor:"all" });
    } catch(err) { toast.error(err.response?.data?.noticeError || "Failed"); }
  };

  const roleColor = { all:"bg-slate-500/15 text-slate-300 border-slate-500/20", student:"bg-emerald-500/15 text-emerald-400 border-emerald-500/20", faculty:"bg-blue-500/15 text-blue-400 border-blue-500/20" };

  return (
    <DashboardLayout role="admin" links={ADMIN_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">Notices & Announcements</h1>
            <div className="flex gap-2">
              <button onClick={()=>setTab("list")}   className={tab==="list"?"btn-primary":"btn-ghost"}>📋 All Notices</button>
              <button onClick={()=>setTab("create")} className={tab==="create"?"btn-primary":"btn-ghost"}>📢 Create Notice</button>
            </div>
          </div>

          {tab === "list" && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="grid gap-4">
              {notices.length === 0
                ? <div className="glass-card text-center py-16 text-slate-500">No notices yet. Create one!</div>
                : notices.map((n,i) => (
                  <motion.div key={n._id||i} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                    className="glass-card hover:-translate-y-0.5 transition-transform">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-lg">📢</span>
                          <h3 className="font-semibold text-white">{n.topic}</h3>
                          <span className={`badge border ${roleColor[n.noticeFor] || roleColor.all}`}>For: {n.noticeFor || "all"}</span>
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed">{n.content}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-slate-500">{n.date}</p>
                        <p className="text-xs text-slate-400 mt-1">By: {n.from}</p>
                      </div>
                    </div>
                  </motion.div>
                ))
              }
            </motion.div>
          )}

          {tab === "create" && (
            <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card max-w-xl">
              <h2 className="font-semibold text-white mb-5">📢 Create New Notice</h2>
              <form onSubmit={handleCreate} className="space-y-4">
                {[
                  { label:"Topic/Title", name:"topic" },
                  { label:"Date",        name:"date", type:"date" },
                ].map(({label,name,type="text"}) => (
                  <div key={name}>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
                    <input type={type} className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})} required />
                  </div>
                ))}
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Notice For</label>
                  <select className="input-field" value={form.noticeFor} onChange={e=>setForm({...form,noticeFor:e.target.value})}>
                    {["all","student","faculty"].map(o=><option key={o} value={o}>{o.charAt(0).toUpperCase()+o.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Content</label>
                  <textarea rows={5} className="input-field resize-none" value={form.content} onChange={e=>setForm({...form,content:e.target.value})} required />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={()=>setTab("list")} className="btn-ghost">Cancel</button>
                  <button type="submit" className="btn-primary">Publish Notice 📢</button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
