import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { ADMIN_LINKS } from "./AdminDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

const DEPT_ICONS = { CS:"💻", EC:"⚡", ME:"⚙️", CE:"🏗️", IT:"🖥️", MBA:"📊", EE:"🔌", CIVIL:"🏛️" };

export default function ManageDepartments() {
  const { authData } = useSelector(s => s.admin);
  const [depts, setDepts] = useState([]);
  const [form, setForm] = useState({ department:"", departmentCode:"" });

  const fetchDepts = () => API.get("/admin/getalldepartment").then(r => setDepts(r.data || []));
  useEffect(() => { fetchDepts(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await API.post("/admin/adddepartment", form);
      toast.success("Department added!"); fetchDepts();
      setForm({ department:"", departmentCode:"" });
    } catch(err) { toast.error(err.response?.data?.departmentError || "Failed"); }
  };

  const handleDelete = async (dept) => {
    if (!confirm(`Delete ${dept.department}?`)) return;
    await API.post("/admin/deletedepartment", { department: dept.department });
    toast.success("Deleted"); fetchDepts();
  };

  return (
    <DashboardLayout role="admin" links={ADMIN_LINKS} user={authData?.result}>
      <PageTransition>
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-white">Departments</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Add form */}
            <div className="glass-card h-fit">
              <h2 className="font-semibold text-white mb-4">Add Department</h2>
              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Department Name</label>
                  <input className="input-field" placeholder="e.g. Computer Science" value={form.department} onChange={e=>setForm({...form,department:e.target.value})} required />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Code</label>
                  <input className="input-field" placeholder="e.g. CS" value={form.departmentCode} onChange={e=>setForm({...form,departmentCode:e.target.value})} required />
                </div>
                <button type="submit" className="btn-primary w-full">Add Department</button>
              </form>
            </div>

            {/* List */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {depts.map((d,i) => (
                <motion.div key={d._id} initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} transition={{delay:i*0.05}}
                  className="glass-card hover:-translate-y-1 transition-transform group relative">
                  <div className="text-3xl mb-3">{DEPT_ICONS[d.departmentCode] || "🏫"}</div>
                  <h3 className="font-semibold text-white">{d.department}</h3>
                  <span className="font-mono text-xs text-slate-400 mt-1 block">{d.departmentCode}</span>
                  <button onClick={()=>handleDelete(d)}
                    className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-rose-400 hover:text-rose-300 text-xs bg-rose-500/10 px-2 py-1 rounded-lg">
                    Delete
                  </button>
                </motion.div>
              ))}
              {!depts.length && (
                <div className="sm:col-span-2 glass-card text-center py-16 text-slate-500">No departments yet</div>
              )}
            </div>
          </div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
