"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, Shield, Cpu, BarChart3, RefreshCw, Loader2, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { adminApi } from "@/lib/api";
import { formatDate, truncate } from "@/lib/utils";
import StatCard from "@/components/ui/StatCard";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import toast from "react-hot-toast";
import type { ModelPerformance } from "@/types";

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [models, setModels] = useState<ModelPerformance[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const [tab, setTab] = useState<"overview" | "users" | "models">("overview");

  useEffect(() => {
    const init = async () => {
      try {
        const [a, m, u] = await Promise.all([
          adminApi.analytics(),
          adminApi.listModels(),
          adminApi.listUsers()
        ]);
        setStats(a.data.data);
        setModels(m.data.data);
        setUsers(u.data.data);
      } catch (e) {
        toast.error("Failed to load admin data");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleRetrain = async () => {
    if (!confirm("Retraining can take several minutes. Continue?")) return;
    setRetraining(true);
    try {
      await adminApi.retrain();
      toast.success("Model retrained successfully");
      const m = await adminApi.listModels();
      setModels(m.data.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Retraining failed");
    } finally {
      setRetraining(false);
    }
  };

  const handleDeleteUser = async (id: string, username: string) => {
    if (!confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    try {
      await adminApi.deleteUser(id);
      setUsers(u => u.filter(usr => usr.id !== id));
      toast.success("User deleted");
    } catch {
      toast.error("Could not delete user");
    }
  };

  const handleToggleActive = async (id: string) => {
    try {
      const res = await adminApi.toggleUserActive(id);
      setUsers(u => u.map(usr => usr.id === id ? { ...usr, is_active: res.data.data.is_active } : usr));
      toast.success("User status updated");
    } catch {
      toast.error("Could not update user");
    }
  };

  const handleActivateModel = async (id: string) => {
    try {
      await adminApi.activateModel(id);
      setModels(m => m.map(mod => ({ ...mod, is_active: mod.id === id })));
      toast.success("Model activated");
    } catch {
      toast.error("Could not activate model");
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <LoadingSpinner size="lg" label="Loading admin panel..." />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Shield size={22} className="text-brand-400" /> Admin Panel
            </h1>
            <p className="text-slate-400 text-sm mt-1">System management and analytics</p>
          </div>
          <button onClick={handleRetrain} className="btn-primary" disabled={retraining}>
            {retraining
              ? <><Loader2 size={15} className="animate-spin" /> Retraining...</>
              : <><RefreshCw size={15} /> Retrain Model</>}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Total Predictions" value={stats?.stats?.total_predictions ?? 0} icon={BarChart3} delay={0} />
          <StatCard label="Fake Detected" value={stats?.stats?.fake_jobs ?? 0} icon={Shield}
            iconColor="text-danger-500" iconBg="bg-danger-500/10" delay={0.05} />
          <StatCard label="Total Users" value={stats?.stats?.total_users ?? 0} icon={Users}
            iconColor="text-success-500" iconBg="bg-success-500/10" delay={0.1} />
          <StatCard label="Active Model Accuracy"
            value={`${stats?.active_model?.accuracy ? (stats.active_model.accuracy * 100).toFixed(1) : 0}%`}
            icon={Cpu} iconColor="text-warning-500" iconBg="bg-warning-500/10" delay={0.15} />
        </div>

        <div className="flex gap-2">
          {(["overview", "users", "models"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                tab === t ? "bg-brand-600 text-white" : "btn-ghost"
              }`}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {tab === "users" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-x-auto">
            <h2 className="text-base font-semibold text-white mb-5">All Users ({users.length})</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-white/[0.06]">
                  <th className="pb-3 font-medium pr-4">User</th>
                  <th className="pb-3 font-medium pr-4">Email</th>
                  <th className="pb-3 font-medium pr-4">Role</th>
                  <th className="pb-3 font-medium pr-4">Analyses</th>
                  <th className="pb-3 font-medium pr-4">Status</th>
                  <th className="pb-3 font-medium pr-4">Joined</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 font-medium text-white">{truncate(u.username, 20)}</td>
                    <td className="py-3 pr-4 text-slate-400 text-xs">{u.email}</td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        u.role === "admin" ? "bg-brand-500/10 text-brand-400" : "bg-slate-500/10 text-slate-400"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{u.prediction_count}</td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        u.is_active ? "bg-success-500/10 text-success-400" : "bg-danger-500/10 text-danger-400"}`}>
                        {u.is_active ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-500 text-xs">{formatDate(u.created_at)}</td>
                    <td className="py-3 flex gap-2">
                      {u.role !== "admin" && (
                        <>
                          <button onClick={() => handleToggleActive(u.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/05 transition-colors"
                            title={u.is_active ? "Suspend" : "Activate"}>
                            {u.is_active ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                          </button>
                          <button onClick={() => handleDeleteUser(u.id, u.username)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-danger-400 hover:bg-danger-500/10 transition-colors"
                            title="Delete user">
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}

        {tab === "models" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {models.length === 0 ? (
              <div className="card text-center py-12 text-slate-400">
                No model records found. Train a model first.
              </div>
            ) : models.map(m => (
              <div key={m.id} className={`card border ${m.is_active ? "border-brand-500/30" : "border-white/[0.06]"}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Cpu size={18} className={m.is_active ? "text-brand-400" : "text-slate-500"} />
                    <div>
                      <p className="font-semibold text-white">{m.model_name}</p>
                      <p className="text-xs text-slate-500">v{m.version} · {formatDate(m.created_at)}</p>
                    </div>
                    {m.is_active && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  {!m.is_active && (
                    <button onClick={() => handleActivateModel(m.id)} className="btn-ghost text-xs px-3 py-1.5">
                      Activate
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
                  {[
                    ["Accuracy", `${(m.accuracy * 100).toFixed(2)}%`],
                    ["Precision", `${(m.precision * 100).toFixed(2)}%`],
                    ["Recall", `${(m.recall * 100).toFixed(2)}%`],
                    ["F1 Score", `${(m.f1_score * 100).toFixed(2)}%`],
                    ["ROC-AUC", `${(m.roc_auc * 100).toFixed(2)}%`],
                    ["CV Mean", `${(m.cross_val_mean * 100).toFixed(2)}%`],
                    ["Train Time", `${m.training_time_seconds?.toFixed(1)}s`]
                  ].map(([label, val]) => (
                    <div key={label} className="text-center">
                      <p className="text-lg font-bold text-white">{val}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {tab === "overview" && stats && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
            <h2 className="text-base font-semibold text-white mb-4">Active Model Performance</h2>
            {stats.active_model ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {[
                  ["Accuracy", `${(stats.active_model.accuracy * 100).toFixed(2)}%`],
                  ["F1 Score", `${(stats.active_model.f1_score * 100).toFixed(2)}%`],
                  ["ROC-AUC", `${(stats.active_model.roc_auc * 100).toFixed(2)}%`],
                  ["Features", stats.active_model.feature_count?.toLocaleString()]
                ].map(([l, v]) => (
                  <div key={l}>
                    <p className="text-2xl font-bold text-white">{v}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{l}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">No active model. Use the retrain button above.</p>
            )}
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
