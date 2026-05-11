import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { ADMIN_LINKS } from "./AdminDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function ManageStudents() {
  const { authData } = useSelector(s => s.admin);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("list");
  const [form, setForm] = useState({ name:"",email:"",dob:"",department:"",section:"",year:"1",gender:"",batch:"",fatherName:"",motherName:"",contactNumber:"" });

  const fetchStudents = () => {
    API.get("/admin/getallstudent").then(r => setStudents(r.data || [])).finally(() => setLoading(false));
  };
  useEffect(fetchStudents, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await API.post("/admin/addstudent", form);
      toast.success("Student added successfully!");
      setTab("list");
      fetchStudents();
      setForm({ name:"",email:"",dob:"",department:"",section:"",year:"1",gender:"",batch:"",fatherName:"",motherName:"",contactNumber:"" });
    } catch(err) {
      toast.error(err.response?.data?.emailError || "Failed to add student");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this student?")) return;
    await API.post("/admin/deletestudent", [id]);
    toast.success("Deleted");
    fetchStudents();
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.username?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

  const F = ({label, name, type="text", options}) => (
    <div>
      <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
      {options ? (
        <select className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})}>
          {options.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})} required={["name","email","dob","department","section"].includes(name)} />
      )}
    </div>
  );

  return (
    <DashboardLayout role="admin" links={ADMIN_LINKS} user={authData?.result}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">Manage Students</h1>
            <div className="flex gap-2">
              <button onClick={()=>setTab("list")} className={tab==="list"?"btn-primary":"btn-ghost"}>📋 List</button>
              <button onClick={()=>setTab("add")}  className={tab==="add" ?"btn-primary":"btn-ghost"}>➕ Add Student</button>
            </div>
          </div>

          {tab === "list" && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">
              <input className="input-field max-w-sm" placeholder="🔍 Search by name, username or email…" value={search} onChange={e=>setSearch(e.target.value)} />
              <div className="glass-card overflow-x-auto p-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10">
                      {["Name","Username","Department","Year","Section","Batch","Actions"].map(h=>(
                        <th key={h} className="text-left px-4 py-3 text-xs text-slate-400 font-semibold uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((s,i)=>(
                      <tr key={s._id} className={`border-b border-white/5 hover:bg-white/5 transition-colors ${i%2===0?"":"bg-white/2"}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-xs font-bold text-white">{s.name[0]}</div>
                            <span className="text-white font-medium">{s.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-400 text-xs">{s.username}</td>
                        <td className="px-4 py-3"><span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">{s.department}</span></td>
                        <td className="px-4 py-3 text-slate-300">Yr {s.year}</td>
                        <td className="px-4 py-3 text-slate-300">{s.section}</td>
                        <td className="px-4 py-3 text-slate-400 text-xs">{s.batch}</td>
                        <td className="px-4 py-3">
                          <button onClick={()=>handleDelete(s._id)} className="text-rose-400 hover:text-rose-300 text-xs hover:bg-rose-500/10 px-2 py-1 rounded-lg transition-colors">Delete</button>
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr><td colSpan={7} className="text-center py-12 text-slate-500">No students found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500">{filtered.length} students</p>
            </motion.div>
          )}

          {tab === "add" && (
            <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card max-w-2xl">
              <h2 className="font-semibold text-white mb-5">Add New Student</h2>
              <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <F label="Full Name"      name="name" />
                <F label="Email"          name="email" type="email" />
                <F label="Date of Birth"  name="dob"   type="date" />
                <F label="Department"     name="department" />
                <F label="Section"        name="section" options={["A","B","C","D"]} />
                <F label="Year"           name="year"   options={["1","2","3","4"]} />
                <F label="Gender"         name="gender" options={["Male","Female","Other"]} />
                <F label="Batch (e.g. 2023-2027)" name="batch" />
                <F label="Father's Name"  name="fatherName" />
                <F label="Mother's Name"  name="motherName" />
                <F label="Contact Number" name="contactNumber" type="tel" />
                <div className="md:col-span-2 flex justify-end gap-3 pt-2">
                  <button type="button" onClick={()=>setTab("list")} className="btn-ghost">Cancel</button>
                  <button type="submit" className="btn-primary">Add Student</button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
