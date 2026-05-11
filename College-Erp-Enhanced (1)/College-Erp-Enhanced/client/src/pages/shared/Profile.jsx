import { useState } from "react";
import { motion } from "framer-motion";
import { useSelector, useDispatch } from "react-redux";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { ADMIN_LINKS } from "../admin/AdminDashboard";
import { FACULTY_LINKS } from "../faculty/FacultyDashboard";
import { STUDENT_LINKS } from "../student/StudentDashboard";
import { UPDATE_ADMIN, UPDATE_FACULTY, UPDATE_STUDENT } from "../../redux/actionTypes";
import API from "../../utils/api";
import toast from "react-hot-toast";

const LINK_MAP = { admin: ADMIN_LINKS, faculty: FACULTY_LINKS, student: STUDENT_LINKS };
const ACTION_MAP = { admin: UPDATE_ADMIN, faculty: UPDATE_FACULTY, student: UPDATE_STUDENT };
const ENDPOINT_MAP = { admin:"/admin/updateprofile", faculty:"/faculty/updateprofile", student:"/student/updateprofile" };

export default function Profile({ role }) {
  const { authData } = useSelector(s => s[role]);
  const user = authData?.result;
  const dispatch = useDispatch();
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ name: user?.name || "", contactNumber: user?.contactNumber || "", dob: user?.dob || "", avatar: user?.avatar || "" });
  const [pwForm, setPwForm] = useState({ newPassword:"", confirmPassword:"" });
  const [tab, setTab] = useState("info");
  const [saving, setSaving] = useState(false);

  const gradients = { admin:"from-violet-500 to-purple-600", faculty:"from-blue-500 to-cyan-600", student:"from-emerald-500 to-teal-600" };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await API.post(ENDPOINT_MAP[role], { ...form, email: user?.email });
      dispatch({ type: ACTION_MAP[role], payload: data });
      toast.success("Profile updated!"); setEdit(false);
    } catch(e) { toast.error("Update failed"); }
    finally { setSaving(false); }
  };

  const handlePwChange = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/${role}/updatepassword`, { ...pwForm, email: user?.email });
      toast.success("Password updated!"); setPwForm({ newPassword:"", confirmPassword:"" });
    } catch(e) { toast.error(e.response?.data?.mismatchError || "Failed"); }
  };

  const infoRows = [
    { label:"Email",       value: user?.email },
    { label:"Username",    value: user?.username },
    { label:"Department",  value: user?.department },
    { label:"DOB",         value: user?.dob },
    { label:"Contact",     value: user?.contactNumber },
    ...(role==="faculty"  ? [{ label:"Designation", value: user?.designation }, { label:"Joined", value: user?.joiningYear }] : []),
    ...(role==="student"  ? [{ label:"Year", value: user?.year }, { label:"Section", value: user?.section }, { label:"Batch", value: user?.batch }] : []),
  ].filter(r => r.value);

  return (
    <DashboardLayout role={role} links={LINK_MAP[role]} user={user}>
      <PageTransition>
        <div className="space-y-5 max-w-2xl">
          <h1 className="text-2xl font-bold text-white">My Profile</h1>

          {/* Avatar + name */}
          <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass-card">
            <div className="flex items-center gap-5 flex-wrap">
              <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${gradients[role]} flex items-center justify-center text-3xl font-bold text-white shadow-lg overflow-hidden`}>
                {user?.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : user?.name?.[0]}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white">{user?.name}</h2>
                <p className="text-slate-400 text-sm mt-0.5">{user?.email}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`badge bg-gradient-to-r ${gradients[role]} text-white`}>{role.charAt(0).toUpperCase()+role.slice(1)}</span>
                  {user?.department && <span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">{user.department}</span>}
                </div>
              </div>
              <button onClick={()=>setEdit(!edit)} className={edit?"btn-ghost":"btn-primary"}>
                {edit ? "Cancel" : "✏️ Edit"}
              </button>
            </div>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-2">
            {["info","edit","security"].map(t => (
              <button key={t} onClick={()=>setTab(t)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab===t?"bg-primary-600 text-white":"btn-ghost text-slate-400"}`}>
                {t==="info"?"📋 Info":t==="edit"?"✏️ Edit":"🔒 Security"}
              </button>
            ))}
          </div>

          {/* Info tab */}
          {tab === "info" && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="glass-card">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {infoRows.map(r => (
                  <div key={r.label} className="flex flex-col gap-1">
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">{r.label}</span>
                    <span className="text-white font-medium">{r.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Edit tab */}
          {tab === "edit" && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="glass-card">
              <h3 className="font-semibold text-white mb-4">Update Profile</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label:"Full Name",     name:"name" },
                  { label:"Date of Birth", name:"dob", type:"date" },
                  { label:"Contact",       name:"contactNumber", type:"tel" },
                  { label:"Avatar URL",    name:"avatar" },
                ].map(({label,name,type="text"}) => (
                  <div key={name}>
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">{label}</label>
                    <input type={type} className="input-field" value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})} />
                  </div>
                ))}
              </div>
              <div className="flex justify-end mt-4">
                <button onClick={handleSave} disabled={saving} className="btn-primary">
                  {saving ? "Saving…" : "Save Changes ✓"}
                </button>
              </div>
            </motion.div>
          )}

          {/* Security tab */}
          {tab === "security" && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="glass-card">
              <h3 className="font-semibold text-white mb-4">Change Password</h3>
              <form onSubmit={handlePwChange} className="space-y-4 max-w-sm">
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">New Password</label>
                  <input type="password" className="input-field" value={pwForm.newPassword}
                    onChange={e=>setPwForm({...pwForm,newPassword:e.target.value})} required />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Confirm Password</label>
                  <input type="password" className="input-field" value={pwForm.confirmPassword}
                    onChange={e=>setPwForm({...pwForm,confirmPassword:e.target.value})} required />
                </div>
                <button type="submit" className="btn-primary">Update Password 🔒</button>
              </form>
            </motion.div>
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
