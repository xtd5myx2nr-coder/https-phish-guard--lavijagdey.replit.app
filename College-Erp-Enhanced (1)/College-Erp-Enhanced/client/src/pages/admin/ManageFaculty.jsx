import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { ADMIN_LINKS } from "./AdminDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function ManageFaculty() {
  const { authData } = useSelector(s => s.admin);
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("list");
  const [form, setForm] = useState({ name:"",email:"",dob:"",department:"",designation:"",gender:"",joiningYear:"",contactNumber:"" });

  const fetchFaculty = () => API.get("/admin/getallfaculty").then(r => setFaculty(r.data || []));
  useEffect(() => { fetchFaculty(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await API.post("/admin/addfaculty", form);
      toast.success("Faculty added!"); setTab("list"); fetchFaculty();
    } catch(err) { toast.error(err.response?.data?.emailError || "Failed"); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this faculty?")) return;
    await API.post("/admin/deletefaculty", [id]);
    toast.success("Deleted"); fetchFaculty();
  };

  const filtered = faculty.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.username?.toLowerCase().includes(search.toLowerCase())
  );

  const F = ({label, name, type="text", options}) => (
    <div>
      <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
      {options
        ? <select className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})}>{options.map(o=><option key={o} value={o}>{o}</option>)}</select>
        : <input type={type} className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})} required={["name","email","dob","department","designation","joiningYear"].includes(name)} />
      }
    </div>
  );

  return (
    <DashboardLayout role="admin" links={ADMIN_LINKS} user={authData?.result}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">Manage Faculty</h1>
            <div className="flex gap-2">
              <button onClick={()=>setTab("list")} className={tab==="list"?"btn-primary":"btn-ghost"}>📋 List</button>
              <button onClick={()=>setTab("add")}  className={tab==="add" ?"btn-primary":"btn-ghost"}>➕ Add Faculty</button>
            </div>
          </div>

          {tab === "list" && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">
              <input className="input-field max-w-sm" placeholder="🔍 Search faculty…" value={search} onChange={e=>setSearch(e.target.value)} />
              <div className="glass-card overflow-x-auto p-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10">
                      {["Name","Username","Designation","Department","Joined","Actions"].map(h=>(
                        <th key={h} className="text-left px-4 py-3 text-xs text-slate-400 font-semibold uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((f,i)=>(
                      <tr key={f._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-xs font-bold text-white">{f.name[0]}</div>
                            <span className="text-white font-medium">{f.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-400 text-xs">{f.username}</td>
                        <td className="px-4 py-3"><span className="badge bg-purple-500/15 text-purple-400 border border-purple-500/20">{f.designation}</span></td>
                        <td className="px-4 py-3"><span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">{f.department}</span></td>
                        <td className="px-4 py-3 text-slate-400">{f.joiningYear}</td>
                        <td className="px-4 py-3">
                          <button onClick={()=>handleDelete(f._id)} className="text-rose-400 hover:text-rose-300 text-xs hover:bg-rose-500/10 px-2 py-1 rounded-lg transition-colors">Delete</button>
                        </td>
                      </tr>
                    ))}
                    {!filtered.length && <tr><td colSpan={6} className="text-center py-12 text-slate-500">No faculty found</td></tr>}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500">{filtered.length} faculty members</p>
            </motion.div>
          )}

          {tab === "add" && (
            <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card max-w-2xl">
              <h2 className="font-semibold text-white mb-5">Add New Faculty</h2>
              <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <F label="Full Name"       name="name" />
                <F label="Email"           name="email" type="email" />
                <F label="Date of Birth"   name="dob"   type="date" />
                <F label="Department"      name="department" />
                <F label="Designation"     name="designation" options={["Professor","Associate Professor","Assistant Professor","Lecturer","Lab Instructor"]} />
                <F label="Gender"          name="gender" options={["Male","Female","Other"]} />
                <F label="Joining Year"    name="joiningYear" type="number" />
                <F label="Contact Number"  name="contactNumber" type="tel" />
                <div className="md:col-span-2 flex justify-end gap-3 pt-2">
                  <button type="button" onClick={()=>setTab("list")} className="btn-ghost">Cancel</button>
                  <button type="submit" className="btn-primary">Add Faculty</button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
