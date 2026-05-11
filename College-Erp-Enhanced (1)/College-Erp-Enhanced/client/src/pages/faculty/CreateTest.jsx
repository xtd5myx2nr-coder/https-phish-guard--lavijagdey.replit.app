import { useState } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { FACULTY_LINKS } from "./FacultyDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function CreateTest() {
  const { authData } = useSelector(s => s.faculty);
  const user = authData?.result;
  const [form, setForm] = useState({
    subjectCode:"", department: user?.department || "",
    year:"1", section:"A", date:"", test:"", totalMarks:"100"
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post("/faculty/createtest", form);
      toast.success("Test created successfully!");
      setForm({ subjectCode:"", department: user?.department || "", year:"1", section:"A", date:"", test:"", totalMarks:"100" });
    } catch(e) { toast.error(e.response?.data?.testError || "Failed to create test"); }
    finally { setLoading(false); }
  };

  const F = ({label, name, type="text", options}) => (
    <div>
      <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
      {options
        ? <select className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})}>{options.map(o=><option key={o} value={o}>{o}</option>)}</select>
        : <input type={type} className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})} required />
      }
    </div>
  );

  return (
    <DashboardLayout role="faculty" links={FACULTY_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5 max-w-lg">
          <h1 className="text-2xl font-bold text-white">Create Test / Exam</h1>
          <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <F label="Test / Exam Name"  name="test" />
              <F label="Subject Code"      name="subjectCode" />
              <F label="Department"        name="department" />
              <F label="Date"              name="date" type="date" />
              <F label="Year"              name="year"    options={["1","2","3","4"]} />
              <F label="Section"           name="section" options={["A","B","C","D"]} />
              <div className="md:col-span-2">
                <F label="Total Marks"     name="totalMarks" type="number" />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? "Creating…" : "Create Test ✓"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
