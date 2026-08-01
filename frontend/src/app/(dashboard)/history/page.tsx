"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { History, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { predictionsApi } from "@/lib/api";
import { formatDate, truncate } from "@/lib/utils";
import type { PredictionSummary } from "@/types";

export default function HistoryPage() {
  const router = useRouter();
  const [predictions, setPredictions] = useState<PredictionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [labelFilter, setLabelFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");
  const perPage = 15;

  const fetchHistory = async (p = 1) => {
    setLoading(true);
    try {
      const res = await predictionsApi.history({
        page: p,
        per_page: perPage,
        ...(labelFilter && { label: labelFilter }),
        ...(riskFilter && { risk: riskFilter })
      });
      setPredictions(res.data.data);
      setTotal(res.data.pagination.total);
      setTotalPages(res.data.pagination.pages);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(1); setPage(1); }, [labelFilter, riskFilter]);
  useEffect(() => { fetchHistory(page); }, [page]);

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Prediction History</h1>
            <p className="text-slate-400 text-sm mt-1">{total} total analyses</p>
          </div>
          <button onClick={() => router.push("/analyze")} className="btn-primary">
            <Search size={15} />
            New Analysis
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-500" />
            <span className="text-xs text-slate-500 font-medium">Filter:</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {[["", "All"], ["fake", "Fake Only"], ["real", "Real Only"]].map(([val, label]) => (
              <button key={val} onClick={() => setLabelFilter(val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  labelFilter === val
                    ? "bg-brand-600 text-white"
                    : "bg-white/[0.04] text-slate-400 hover:text-white border border-white/[0.06]"
                }`}>
                {label}
              </button>
            ))}
          </div>
          <div className="h-5 w-px bg-white/[0.06]" />
          <div className="flex gap-2 flex-wrap">
            {[["", "All Risk"], ["high", "High"], ["medium", "Medium"], ["low", "Low"]].map(([val, label]) => (
              <button key={val} onClick={() => setRiskFilter(val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  riskFilter === val
                    ? "bg-brand-600 text-white"
                    : "bg-white/[0.04] text-slate-400 hover:text-white border border-white/[0.06]"
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <LoadingSpinner size="md" label="Loading history..." />
            </div>
          ) : predictions.length === 0 ? (
            <EmptyState
              icon={History}
              title="No predictions found"
              description="Your analysis history will appear here. Start by analyzing a job posting."
              action={
                <button onClick={() => router.push("/analyze")} className="btn-primary">
                  <Search size={15} /> Analyze a Job
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 border-b border-white/[0.06]">
                    <th className="pb-3 font-medium pr-4">Job</th>
                    <th className="pb-3 font-medium pr-4">Company</th>
                    <th className="pb-3 font-medium pr-4">Verdict</th>
                    <th className="pb-3 font-medium pr-4">Risk Level</th>
                    <th className="pb-3 font-medium pr-4">Risk %</th>
                    <th className="pb-3 font-medium pr-4">Confidence</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {predictions.map((p, i) => (
                    <motion.tr
                      key={p.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      onClick={() => router.push(`/result/${p.id}`)}
                      className="hover:bg-white/[0.02] cursor-pointer transition-colors"
                    >
                      <td className="py-3 pr-4 font-medium text-white">
                        {truncate(p.job_title || "Untitled", 30)}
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
                        <Badge variant="risk" risk={p.risk_level}>{p.risk_level}</Badge>
                      </td>
                      <td className="py-3 pr-4 text-slate-300 font-mono text-xs">
                        {p.risk_percentage.toFixed(1)}%
                      </td>
                      <td className="py-3 pr-4 text-slate-300 font-mono text-xs">
                        {(p.confidence_score * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 text-slate-500 text-xs whitespace-nowrap">
                        {formatDate(p.created_at)}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Page {page} of {totalPages} — {total} total
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-ghost px-3 py-2 disabled:opacity-40">
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-ghost px-3 py-2 disabled:opacity-40">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
