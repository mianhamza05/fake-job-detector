"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Save, Loader2, Key } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { usersApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "" });
  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "" });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || ""
      });
    }
  }, [user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await usersApi.updateProfile(form);
      setUser(res.data.data);
      toast.success("Profile updated");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwForm.current_password || !pwForm.new_password) {
      toast.error("Both password fields are required");
      return;
    }
    setChangingPw(true);
    try {
      await usersApi.changePassword(pwForm);
      setPwForm({ current_password: "", new_password: "" });
      toast.success("Password changed successfully");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Password change failed");
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-8 max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Profile</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your account information</p>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/[0.06]">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white"
              style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}>
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-semibold text-white">{user?.username}</p>
              <p className="text-sm text-slate-400">{user?.email}</p>
              <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
                {user?.role?.toUpperCase()}
              </span>
            </div>
            <div className="ml-auto text-right">
              <p className="text-2xl font-bold text-white">{user?.prediction_count}</p>
              <p className="text-xs text-slate-400">analyses run</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <User size={15} className="text-slate-400" /> Personal Information
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">First Name</label>
                <input className="input-field" placeholder="First name"
                  value={form.first_name}
                  onChange={e => setForm(p => ({ ...p, first_name: e.target.value }))} />
              </div>
              <div>
                <label className="label">Last Name</label>
                <input className="input-field" placeholder="Last name"
                  value={form.last_name}
                  onChange={e => setForm(p => ({ ...p, last_name: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="email" className="input-field pl-10" placeholder="email@example.com"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Save Changes</>}
              </button>
            </div>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-5">
            <Key size={15} className="text-slate-400" /> Change Password
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input type="password" className="input-field" placeholder="Your current password"
                value={pwForm.current_password}
                onChange={e => setPwForm(p => ({ ...p, current_password: e.target.value }))} />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" className="input-field" placeholder="New password (8+ chars, upper, lower, number)"
                value={pwForm.new_password}
                onChange={e => setPwForm(p => ({ ...p, new_password: e.target.value }))} />
            </div>
            <div className="flex justify-end">
              <button type="submit" className="btn-primary" disabled={changingPw}>
                {changingPw ? <><Loader2 size={15} className="animate-spin" /> Updating...</> : <><Key size={15} /> Update Password</>}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
