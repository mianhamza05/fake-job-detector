"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3, Shield, AlertTriangle, CheckCircle,
  Users, TrendingUp, Search, Clock
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatCard from "@/components/ui/StatCard";
import { WeeklyLineChart, RiskDoughnutChart, IndustryBarChart, FakeRealBarChart } from "@/components/dashboard/DashboardCharts";
import { dashboardApi } from "@/lib/api";
import { formatDate, truncate } from "@/lib/utils";
import Badge from "@/components/ui/Badge";
import Link from "next/link";
import type { DashboardStats, TrendDataPoint, PredictionSummary } from "@/types";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [weekly, setWeekly] = useState<TrendDataPoint[]>([]);
  const [monthly, setMonthly] = useState<TrendDataPoint[]>([]);
  const [industryData, setIndustryData] = useState<{ industry: string; count: number }[]>([]);
  const [riskData, setRiskData] = useState<{ low: number; medium: number; high: number } | null>(null);
  const [recent, setRecent] = useState<PredictionSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [s, w, m, ind, risk, rec] = await Promise.all([
          dashboardApi.stats(),
          dashboardApi.weeklyTrend(),
          dashboardApi.monthlyTrend(),
          dashboardApi.industryDistribution(),
          dashboardApi.riskDistribution(),
          dashboardApi.recent()
        ]);
        setStats(s.data.data);
        setWeekly(w.data.data);
        setMonthly(m.data.data);
        setIndustryData(ind.data.data);
        setRiskData(risk.data.data);
        setRecent(rec.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full min-h-[60vh]">
          <LoadingSpinner size="lg" label="Loading dashboard..." />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">System-wide analytics and prediction overview</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Total Analyses"
            value={stats?.total_predictions?.toLocaleString() ?? "0"}
            icon={BarChart3}
            iconColor="text-brand-400"
            iconBg="bg-brand-500/10"
            delay={0}
          />
          <StatCard
            label="Fake Jobs Detected"
            value={stats?.fake_jobs?.toLocaleString() ?? "0"}
            icon={AlertTriangle}
            iconColor="text-danger-500"
            iconBg="bg-danger-500/10"
            delay={0.05}
          />
          <StatCard
            label="Real Jobs Verified"
            value={stats?.real_jobs?.toLocaleString() ?? "0"}
            icon={CheckCircle}
            iconColor="text-success-500"
            iconBg="bg-success-500/10"
            delay={0.1}
          />
          <StatCard
            label="Model Accuracy"
            value={`${stats?.model_accuracy ?? 0}%`}
            icon={TrendingUp}
            iconColor="text-warning-500"
            iconBg="bg-warning-500/10"
            delay={0.15}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card xl:col-span-2"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-base font-semibold text-white">Weekly Activity</h2>
                <p className="text-xs text-slate-400 mt-0.5">Predictions over the last 7 days</p>
              </div>
            </div>
            <WeeklyLineChart data={weekly} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="card"
          >
            <h2 className="text-base font-semibold text-white mb-1">Risk Distribution</h2>
            <p className="text-xs text-slate-400 mb-6">Breakdown by risk level</p>
            {riskData && <RiskDoughnutChart data={riskData} />}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <h2 className="text-base font-semibold text-white mb-1">Monthly Trends</h2>
            <p className="text-xs text-slate-400 mb-6">Real vs fake over 6 months</p>
            <FakeRealBarChart data={monthly} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="card"
          >
            <h2 className="text-base font-semibold text-white mb-1">Top Industries</h2>
            <p className="text-xs text-slate-400 mb-6">Most analyzed sectors</p>
            {industryData.length > 0
              ? <IndustryBarChart data={industryData} />
              : <p className="text-sm text-slate-500 text-center py-12">No industry data yet</p>}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-white">Recent Analyses</h2>
              <p className="text-xs text-slate-400 mt-0.5">Latest predictions across all users</p>
            </div>
            <Link href="/history" className="btn-ghost text-xs px-3 py-1.5">View all</Link>
          </div>

          {recent.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No predictions yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 border-b border-white/[0.06]">
                    <th className="pb-3 font-medium pr-4">Job Title</th>
                    <th className="pb-3 font-medium pr-4">Company</th>
                    <th className="pb-3 font-medium pr-4">Verdict</th>
                    <th className="pb-3 font-medium pr-4">Risk</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {recent.map(p => (
                    <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 pr-4 font-medium text-white">
                        {truncate(p.job_title || "Untitled", 28)}
                      </td>
                      <td className="py-3 pr-4 text-slate-400">
                        {truncate(p.company_name || "Unknown", 22)}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant="label" label={p.prediction_label}>
                          {p.prediction_label === "fake" ? "Fake" : "Real"}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant="risk" risk={p.risk_level}>
                          {p.risk_level}
                        </Badge>
                      </td>
                      <td className="py-3 text-slate-500 text-xs">{formatDate(p.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        <div className="text-center py-4">
          <Link href="/analyze" className="btn-primary inline-flex gap-2">
            <Search size={16} />
            Analyze a Job Posting
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
