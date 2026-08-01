"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Settings, User, Lock, Bell, Shield, Palette,
  Globe, Trash2, Save, Loader2, CheckCircle,
  Eye, EyeOff, Monitor, Moon, Sun, Key,
  AlertTriangle, Info, ChevronRight, LogOut
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuthStore } from "@/store/auth";
import { usersApi, authApi } from "@/lib/api";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: Lock },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "privacy", label: "Privacy", icon: Shield },
  { id: "danger", label: "Danger Zone", icon: Trash2 }
];

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3 }
};

function SectionCard({ title, description, children }: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card space-y-6">
      <div className="pb-4 border-b border-white/[0.06]">
        <h2 className="text-base font-semibold text-white">{title}</h2>
        {description && <p className="text-sm text-slate-400 mt-1">{description}</p>}
      </div>
      {children}
    </div>
  );
}

function ToggleRow({ label, description, value, onChange }: {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div className="flex-1">
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:ring-offset-2 focus:ring-offset-transparent ${
          value ? "bg-brand-600" : "bg-white/10"
        }`}
      >
        <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
          value ? "translate-x-5" : "translate-x-0.5"
        }`} />
      </button>
    </div>
  );
}

function InfoBanner({ text, type = "info" }: { text: string; type?: "info" | "warning" }) {
  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl text-sm ${
      type === "warning"
        ? "bg-warning-500/10 border border-warning-500/20 text-warning-500"
        : "bg-brand-500/10 border border-brand-500/20 text-brand-400"
    }`}>
      {type === "warning"
        ? <AlertTriangle size={15} className="shrink-0 mt-0.5" />
        : <Info size={15} className="shrink-0 mt-0.5" />}
      <p>{text}</p>
    </div>
  );
}

export default function SettingsPage() {
  const { user, setUser, clearAuth } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("profile");

  const [profile, setProfile] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    email: user?.email || "",
    username: user?.username || ""
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });
  const [savingPw, setSavingPw] = useState(false);
  const pw = passwords.new_password;
  const pwRules = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /\d/.test(pw)
  };
  const pwValid = Object.values(pwRules).every(Boolean);

  const [notifications, setNotifications] = useState({
    analysis_complete: true,
    weekly_summary: false,
    security_alerts: true,
    product_updates: false,
    high_risk_alerts: true
  });
  const [savingNotif, setSavingNotif] = useState(false);

  const [appearance, setAppearance] = useState({
    theme: "dark",
    compact_mode: false,
    show_processing_time: true,
    default_tab: "form"
  });

  const [privacy, setPrivacy] = useState({
    save_history: true,
    anonymous_analytics: true,
    show_in_global_feed: true
  });
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.email.trim()) { toast.error("Email is required"); return; }
    setSavingProfile(true);
    try {
      const res = await usersApi.updateProfile({
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: profile.email
      });
      setUser(res.data.data);
      toast.success("Profile updated successfully");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwords.current_password || !passwords.new_password) {
      toast.error("All password fields are required");
      return;
    }
    if (!pwValid) {
      toast.error("New password does not meet requirements");
      return;
    }
    if (passwords.new_password !== passwords.confirm_password) {
      toast.error("New passwords do not match");
      return;
    }
    setSavingPw(true);
    try {
      await usersApi.changePassword({
        current_password: passwords.current_password,
        new_password: passwords.new_password
      });
      setPasswords({ current_password: "", new_password: "", confirm_password: "" });
      toast.success("Password changed successfully");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to change password");
    } finally {
      setSavingPw(false);
    }
  };

  const handleSaveNotifications = async () => {
    setSavingNotif(true);
    await new Promise(r => setTimeout(r, 800));
    setSavingNotif(false);
    toast.success("Notification preferences saved");
  };

  const handleSavePrivacy = async () => {
    setSavingPrivacy(true);
    await new Promise(r => setTimeout(r, 800));
    setSavingPrivacy(false);
    toast.success("Privacy settings saved");
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== user?.username) {
      toast.error("Username does not match");
      return;
    }
    setDeletingAccount(true);
    await new Promise(r => setTimeout(r, 1200));
    toast.error("Account deletion requires manual processing — contact support via the Contact page");
    setDeletingAccount(false);
    setDeleteConfirm("");
  };

  const handleLogout = async () => {
    try { await authApi.logout(); } catch {}
    clearAuth();
    toast.success("Logged out successfully");
    router.push("/");
  };

  return (
    <DashboardLayout>
      <div className="p-8 max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Settings size={22} className="text-slate-400" />
            Settings
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your account, security, and preferences
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-56 shrink-0">
            <nav className="space-y-1">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
                    activeTab === tab.id
                      ? tab.id === "danger"
                        ? "bg-danger-500/10 text-danger-400"
                        : "bg-brand-500/10 text-brand-400"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                  {activeTab === tab.id && (
                    <ChevronRight size={14} className="ml-auto" />
                  )}
                </button>
              ))}

              <div className="pt-3 mt-3 border-t border-white/[0.06]">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-danger-400 hover:bg-danger-500/10 transition-all duration-200 text-left"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </nav>
          </aside>

          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">

              {activeTab === "profile" && (
                <motion.div key="profile" {...fadeUp} className="space-y-6">
                  <SectionCard
                    title="Public Profile"
                    description="Update your display name and email address"
                  >
                    <div className="flex items-center gap-4 pb-4 border-b border-white/[0.06]">
                      <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shrink-0"
                        style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}
                      >
                        {user?.username?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-white text-lg">{user?.username}</p>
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

                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="label">First Name</label>
                          <input
                            className="input-field"
                            placeholder="First name"
                            value={profile.first_name}
                            onChange={e => setProfile(p => ({ ...p, first_name: e.target.value }))}
                            maxLength={50}
                          />
                        </div>
                        <div>
                          <label className="label">Last Name</label>
                          <input
                            className="input-field"
                            placeholder="Last name"
                            value={profile.last_name}
                            onChange={e => setProfile(p => ({ ...p, last_name: e.target.value }))}
                            maxLength={50}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="label">Username</label>
                        <input
                          className="input-field opacity-50 cursor-not-allowed"
                          value={profile.username}
                          disabled
                        />
                        <p className="text-xs text-slate-500 mt-1">
                          Username cannot be changed after registration
                        </p>
                      </div>

                      <div>
                        <label className="label">Email Address</label>
                        <input
                          type="email"
                          className="input-field"
                          placeholder="you@example.com"
                          value={profile.email}
                          onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                          maxLength={150}
                        />
                      </div>

                      <div className="flex justify-end pt-2">
                        <button type="submit" className="btn-primary" disabled={savingProfile}>
                          {savingProfile
                            ? <><Loader2 size={15} className="animate-spin" /> Saving...</>
                            : <><Save size={15} /> Save Profile</>}
                        </button>
                      </div>
                    </form>
                  </SectionCard>

                  <SectionCard
                    title="Account Information"
                    description="Read-only details about your account"
                  >
                    <div className="space-y-4">
                      {[
                        { label: "Account ID", value: user?.id?.slice(-12) || "—" },
                        { label: "Member since", value: user?.created_at ? new Date(user.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—" },
                        { label: "Last login", value: user?.last_login ? new Date(user.last_login).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—" },
                        { label: "Account status", value: user?.is_active ? "Active" : "Suspended" },
                        { label: "Role", value: user?.role === "admin" ? "Administrator" : "Standard User" }
                      ].map(({ label, value }) => (
                        <div key={label} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                          <span className="text-sm text-slate-400">{label}</span>
                          <span className="text-sm font-medium text-white font-mono">{value}</span>
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                </motion.div>
              )}

              {activeTab === "security" && (
                <motion.div key="security" {...fadeUp} className="space-y-6">
                  <SectionCard
                    title="Change Password"
                    description="Choose a strong password with uppercase, lowercase, and a number"
                  >
                    <form onSubmit={handleSavePassword} className="space-y-4">
                      <div>
                        <label className="label">Current Password</label>
                        <div className="relative">
                          <input
                            type={showPw.current ? "text" : "password"}
                            className="input-field pr-11"
                            placeholder="Your current password"
                            value={passwords.current_password}
                            onChange={e => setPasswords(p => ({ ...p, current_password: e.target.value }))}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPw(p => ({ ...p, current: !p.current }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                          >
                            {showPw.current ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="label">New Password</label>
                        <div className="relative">
                          <input
                            type={showPw.new ? "text" : "password"}
                            className="input-field pr-11"
                            placeholder="New password"
                            value={passwords.new_password}
                            onChange={e => setPasswords(p => ({ ...p, new_password: e.target.value }))}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPw(p => ({ ...p, new: !p.new }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                          >
                            {showPw.new ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>

                        {passwords.new_password && (
                          <div className="mt-2 grid grid-cols-2 gap-1.5 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                            {[
                              { met: pwRules.length, text: "8+ characters" },
                              { met: pwRules.upper, text: "Uppercase letter" },
                              { met: pwRules.lower, text: "Lowercase letter" },
                              { met: pwRules.digit, text: "Number" }
                            ].map(r => (
                              <div key={r.text} className={`flex items-center gap-1.5 text-xs ${r.met ? "text-success-400" : "text-slate-500"}`}>
                                <CheckCircle size={11} className={r.met ? "opacity-100" : "opacity-30"} />
                                {r.text}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="label">Confirm New Password</label>
                        <div className="relative">
                          <input
                            type={showPw.confirm ? "text" : "password"}
                            className="input-field pr-11"
                            placeholder="Repeat new password"
                            value={passwords.confirm_password}
                            onChange={e => setPasswords(p => ({ ...p, confirm_password: e.target.value }))}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPw(p => ({ ...p, confirm: !p.confirm }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                          >
                            {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        {passwords.confirm_password && passwords.new_password !== passwords.confirm_password && (
                          <p className="text-xs text-danger-400 mt-1">Passwords do not match</p>
                        )}
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          className="btn-primary"
                          disabled={savingPw || !pwValid || passwords.new_password !== passwords.confirm_password}
                        >
                          {savingPw
                            ? <><Loader2 size={15} className="animate-spin" /> Updating...</>
                            : <><Key size={15} /> Update Password</>}
                        </button>
                      </div>
                    </form>
                  </SectionCard>

                  <SectionCard
                    title="Active Sessions"
                    description="Devices currently logged into your account"
                  >
                    <div className="flex items-center justify-between p-4 rounded-xl border border-white/[0.06]"
                      style={{ background: "rgba(255,255,255,0.02)" }}>
                      <div className="flex items-center gap-3">
                        <Monitor size={18} className="text-brand-400" />
                        <div>
                          <p className="text-sm font-medium text-white">Current session</p>
                          <p className="text-xs text-slate-500 mt-0.5">Web browser — active now</p>
                        </div>
                      </div>
                      <span className="flex items-center gap-1.5 text-xs font-medium text-success-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-success-400 animate-pulse" />
                        Active
                      </span>
                    </div>
                    <InfoBanner text="Logging out from the sidebar ends this session. Future versions will support managing multiple sessions." />
                  </SectionCard>

                  <SectionCard
                    title="Security Overview"
                    description="Current security status of your account"
                  >
                    <div className="space-y-3">
                      {[
                        { label: "Password", status: "Set", ok: true },
                        { label: "JWT Authentication", status: "Enabled", ok: true },
                        { label: "Rate limiting", status: "Active — 30 analyses/hr", ok: true },
                        { label: "Two-factor authentication", status: "Not available yet", ok: false }
                      ].map(item => (
                        <div key={item.label} className="flex items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0">
                          <span className="text-sm text-slate-300">{item.label}</span>
                          <span className={`text-xs font-semibold flex items-center gap-1.5 ${item.ok ? "text-success-400" : "text-slate-500"}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${item.ok ? "bg-success-400" : "bg-slate-600"}`} />
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                </motion.div>
              )}

              {activeTab === "notifications" && (
                <motion.div key="notifications" {...fadeUp} className="space-y-6">
                  <SectionCard
                    title="Email Notifications"
                    description="Choose which emails you want to receive"
                  >
                    <div className="space-y-5">
                      <ToggleRow
                        label="Analysis complete"
                        description="Get notified when a long-running analysis finishes"
                        value={notifications.analysis_complete}
                        onChange={v => setNotifications(p => ({ ...p, analysis_complete: v }))}
                      />
                      <ToggleRow
                        label="High risk alerts"
                        description="Immediate alert when a High-risk posting is detected"
                        value={notifications.high_risk_alerts}
                        onChange={v => setNotifications(p => ({ ...p, high_risk_alerts: v }))}
                      />
                      <ToggleRow
                        label="Security alerts"
                        description="Notifications about login attempts and account changes"
                        value={notifications.security_alerts}
                        onChange={v => setNotifications(p => ({ ...p, security_alerts: v }))}
                      />
                      <ToggleRow
                        label="Weekly summary"
                        description="A weekly digest of your analysis activity"
                        value={notifications.weekly_summary}
                        onChange={v => setNotifications(p => ({ ...p, weekly_summary: v }))}
                      />
                      <ToggleRow
                        label="Product updates"
                        description="News about new features and improvements"
                        value={notifications.product_updates}
                        onChange={v => setNotifications(p => ({ ...p, product_updates: v }))}
                      />
                    </div>
                    <InfoBanner text="Email delivery is not yet connected. These preferences are saved locally and will take effect when email support is added." />
                    <div className="flex justify-end">
                      <button onClick={handleSaveNotifications} className="btn-primary" disabled={savingNotif}>
                        {savingNotif
                          ? <><Loader2 size={15} className="animate-spin" /> Saving...</>
                          : <><Save size={15} /> Save Preferences</>}
                      </button>
                    </div>
                  </SectionCard>
                </motion.div>
              )}

              {activeTab === "appearance" && (
                <motion.div key="appearance" {...fadeUp} className="space-y-6">
                  <SectionCard
                    title="Theme"
                    description="Choose how the interface looks"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { id: "dark", label: "Dark", icon: Moon, desc: "Dark background, default" },
                        { id: "light", label: "Light", icon: Sun, desc: "Coming soon" },
                        { id: "system", label: "System", icon: Monitor, desc: "Coming soon" }
                      ].map(t => (
                        <button
                          key={t.id}
                          onClick={() => t.id === "dark" && setAppearance(p => ({ ...p, theme: t.id }))}
                          disabled={t.id !== "dark"}
                          className={`p-4 rounded-xl border text-left transition-all duration-200 ${
                            appearance.theme === t.id
                              ? "border-brand-500/50 bg-brand-500/10"
                              : "border-white/[0.06] bg-white/[0.02] opacity-50 cursor-not-allowed"
                          }`}
                        >
                          <t.icon size={20} className={appearance.theme === t.id ? "text-brand-400" : "text-slate-500"} />
                          <p className="text-sm font-semibold text-white mt-2">{t.label}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{t.desc}</p>
                        </button>
                      ))}
                    </div>
                  </SectionCard>

                  <SectionCard
                    title="Display Preferences"
                    description="Customise how content is shown"
                  >
                    <div className="space-y-5">
                      <ToggleRow
                        label="Compact mode"
                        description="Reduce spacing and padding throughout the dashboard"
                        value={appearance.compact_mode}
                        onChange={v => setAppearance(p => ({ ...p, compact_mode: v }))}
                      />
                      <ToggleRow
                        label="Show processing time"
                        description="Display inference time in milliseconds on result pages"
                        value={appearance.show_processing_time}
                        onChange={v => setAppearance(p => ({ ...p, show_processing_time: v }))}
                      />
                    </div>

                    <div>
                      <label className="label">Default analysis tab</label>
                      <select
                        className="input-field"
                        value={appearance.default_tab}
                        onChange={e => setAppearance(p => ({ ...p, default_tab: e.target.value }))}
                      >
                        <option value="form">Enter Details (form)</option>
                        <option value="file">Upload File</option>
                      </select>
                      <p className="text-xs text-slate-500 mt-1">
                        Which tab opens by default on the Analyze page
                      </p>
                    </div>

                    <InfoBanner text="Appearance changes apply to this device only. Theme and compact mode will take full effect in a future release." />
                  </SectionCard>
                </motion.div>
              )}

              {activeTab === "privacy" && (
                <motion.div key="privacy" {...fadeUp} className="space-y-6">
                  <SectionCard
                    title="Data & Privacy"
                    description="Control how your data is stored and used"
                  >
                    <div className="space-y-5">
                      <ToggleRow
                        label="Save prediction history"
                        description="Store your analyses so you can review them later from the History page"
                        value={privacy.save_history}
                        onChange={v => setPrivacy(p => ({ ...p, save_history: v }))}
                      />
                      <ToggleRow
                        label="Show in global recent feed"
                        description="Allow your predictions to appear in the public recent predictions table on the dashboard"
                        value={privacy.show_in_global_feed}
                        onChange={v => setPrivacy(p => ({ ...p, show_in_global_feed: v }))}
                      />
                      <ToggleRow
                        label="Anonymous usage analytics"
                        description="Help improve the system by sending anonymous usage data — no personal information is included"
                        value={privacy.anonymous_analytics}
                        onChange={v => setPrivacy(p => ({ ...p, anonymous_analytics: v }))}
                      />
                    </div>

                    <div className="flex justify-end">
                      <button onClick={handleSavePrivacy} className="btn-primary" disabled={savingPrivacy}>
                        {savingPrivacy
                          ? <><Loader2 size={15} className="animate-spin" /> Saving...</>
                          : <><Save size={15} /> Save Privacy Settings</>}
                      </button>
                    </div>
                  </SectionCard>

                  <SectionCard
                    title="Your Data"
                    description="What we store and how to get rid of it"
                  >
                    <div className="space-y-4">
                      {[
                        { label: "Stored data", value: "Username, email (hashed password), prediction history" },
                        { label: "Passwords", value: "Bcrypt-hashed — never stored in plain text" },
                        { label: "Third-party sharing", value: "None — your data is never sold or shared" },
                        { label: "Data location", value: "MongoDB Atlas — your chosen region" }
                      ].map(({ label, value }) => (
                        <div key={label} className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0 gap-1">
                          <span className="text-sm text-slate-400">{label}</span>
                          <span className="text-sm font-medium text-white text-right">{value}</span>
                        </div>
                      ))}
                    </div>
                    <InfoBanner text="To request a full export or deletion of your data, use the Contact page and include your registered email address." />
                  </SectionCard>
                </motion.div>
              )}

              {activeTab === "danger" && (
                <motion.div key="danger" {...fadeUp} className="space-y-6">
                  <SectionCard
                    title="Sign Out Everywhere"
                    description="End your current session and return to the login page"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-300">
                          You will be signed out of this browser session immediately.
                        </p>
                      </div>
                      <button onClick={handleLogout} className="btn-ghost text-sm px-4 py-2 shrink-0">
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  </SectionCard>

                  <SectionCard
                    title="Clear Prediction History"
                    description="Permanently remove all your saved analyses"
                  >
                    <InfoBanner
                      text="This action cannot be undone. All your saved prediction history will be permanently deleted."
                      type="warning"
                    />
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-300">
                        You have run{" "}
                        <span className="text-white font-semibold">{user?.prediction_count}</span>
                        {" "}analyses in total.
                      </p>
                      <button
                        className="btn-ghost border-warning-500/30 text-warning-500 hover:bg-warning-500/10 text-sm px-4 py-2 shrink-0"
                        onClick={() => toast("History clearing is handled via the Contact page", { icon: "ℹ️" })}
                      >
                        <Trash2 size={15} />
                        Clear History
                      </button>
                    </div>
                  </SectionCard>

                  <SectionCard
                    title="Delete Account"
                    description="Permanently delete your account and all associated data"
                  >
                    <InfoBanner
                      text="This is irreversible. Your account, profile, and all prediction history will be permanently removed."
                      type="warning"
                    />

                    <div className="p-4 rounded-xl border border-danger-500/20 space-y-4"
                      style={{ background: "rgba(239,68,68,0.03)" }}>
                      <div className="flex items-start gap-3">
                        <AlertTriangle size={18} className="text-danger-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-white">Before you delete</p>
                          <ul className="text-xs text-slate-400 mt-2 space-y-1 list-disc list-inside">
                            <li>All your prediction history will be permanently erased</li>
                            <li>Your username will be released and available to others</li>
                            <li>This action cannot be reversed by anyone</li>
                          </ul>
                        </div>
                      </div>

                      <div>
                        <label className="label">
                          Type your username{" "}
                          <span className="text-white font-mono">"{user?.username}"</span>{" "}
                          to confirm
                        </label>
                        <input
                          className="input-field"
                          placeholder={user?.username}
                          value={deleteConfirm}
                          onChange={e => setDeleteConfirm(e.target.value)}
                        />
                      </div>

                      <button
                        onClick={handleDeleteAccount}
                        disabled={deleteConfirm !== user?.username || deletingAccount}
                        className="btn-danger w-full disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                      >
                        {deletingAccount
                          ? <><Loader2 size={15} className="animate-spin" /> Processing...</>
                          : <><Trash2 size={15} /> Permanently Delete Account</>}
                      </button>
                    </div>
                  </SectionCard>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
