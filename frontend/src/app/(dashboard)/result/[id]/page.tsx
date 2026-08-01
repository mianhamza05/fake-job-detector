"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle, CheckCircle, Shield, Clock, Cpu,
  ChevronLeft, Tag, AlertCircle, Info, ShieldCheck
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import RiskMeter from "@/components/ui/RiskMeter";
import ConfidenceBar from "@/components/ui/ConfidenceBar";
import Badge from "@/components/ui/Badge";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { predictionsApi } from "@/lib/api";
import { formatDate, highlightKeywords } from "@/lib/utils";
import type { Prediction } from "@/types";

const severityIcon = { low: Info, medium: AlertCircle, high: AlertTriangle };
const severityColor = {
  low: "text-success-400 bg-success-500/10",
  medium: "text-warning-500 bg-warning-500/10",
  high: "text-danger-500 bg-danger-500/10"
};

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    predictionsApi.getById(id)
      .then(res => setPrediction(res.data.data))
      .catch(() => setError("Could not load this prediction"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <LoadingSpinner size="lg" label="Loading result..." />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !prediction) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <AlertTriangle size={40} className="text-danger-500" />
          <p className="text-white font-semibold">{error || "Prediction not found"}</p>
          <button onClick={() => router.back()} className="btn-ghost">Go back</button>
        </div>
      </DashboardLayout>
    );
  }

  const isFake = prediction.prediction_label === "fake";
  const highlightedDesc = prediction.job_description
    ? highlightKeywords(prediction.job_description, prediction.suspicious_keywords)
    : "";

  return (
    <DashboardLayout>
      <div className="p-8 max-w-5xl mx-auto space-y-8">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="btn-ghost p-2">
            <ChevronLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">Analysis Result</h1>
            <p className="text-slate-400 text-sm mt-0.5">{formatDate(prediction.created_at)}</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={`card border ${isFake ? "border-danger-500/30" : "border-success-500/30"}`}
          style={{
            background: isFake
              ? "linear-gradient(135deg, rgba(239,68,68,0.05), rgba(15,17,23,0))"
              : "linear-gradient(135deg, rgba(34,197,94,0.05), rgba(15,17,23,0))"
          }}
        >
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <RiskMeter
              percentage={prediction.risk_percentage}
              level={prediction.risk_level}
              size="lg"
            />

            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center gap-3 justify-center md:justify-start mb-3">
                {isFake
                  ? <AlertTriangle size={28} className="text-danger-500" />
                  : <CheckCircle size={28} className="text-success-500" />}
                <h2 className="text-3xl font-bold" style={{ color: isFake ? "#ef4444" : "#22c55e" }}>
                  {isFake ? "Fake Job Detected" : "Job Appears Legitimate"}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-5">
                <Badge variant="label" label={prediction.prediction_label}>
                  {isFake ? "FRAUDULENT" : "LEGITIMATE"}
                </Badge>
                <Badge variant="risk" risk={prediction.risk_level}>
                  {prediction.risk_level.toUpperCase()} RISK
                </Badge>
                {prediction.industry && (
                  <Badge>{prediction.industry}</Badge>
                )}
              </div>

              <div className="max-w-sm mx-auto md:mx-0">
                <p className="text-xs text-slate-400 mb-3 font-medium">Probability Breakdown</p>
                <ConfidenceBar
                  fakeProb={prediction.fake_probability ?? (isFake ? prediction.confidence_score : 1 - prediction.confidence_score)}
                  realProb={prediction.real_probability ?? (isFake ? 1 - prediction.confidence_score : prediction.confidence_score)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-4 text-right shrink-0">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide">Model</p>
                <div className="flex items-center gap-1.5 justify-end mt-1">
                  <Cpu size={13} className="text-brand-400" />
                  <p className="text-sm font-medium text-white">{prediction.model_used}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide">Process Time</p>
                <div className="flex items-center gap-1.5 justify-end mt-1">
                  <Clock size={13} className="text-slate-400" />
                  <p className="text-sm text-white">{prediction.processing_time_ms}ms</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wide">Confidence</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {(prediction.confidence_score * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {prediction.risk_indicators.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card space-y-4"
          >
            <h2 className="text-base font-semibold text-white">Risk Indicators</h2>
            <div className="space-y-3">
              {prediction.risk_indicators.map((ri, i) => {
                const Icon = severityIcon[ri.severity] || Info;
                return (
                  <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border border-white/[0.04] ${severityColor[ri.severity]}`}
                    style={{ background: "rgba(255,255,255,0.02)" }}>
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${severityColor[ri.severity]}`}>
                      <Icon size={14} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider opacity-70">
                        {ri.category.replace(/_/g, " ")}
                      </p>
                      <p className="text-sm text-slate-200 mt-0.5">{ri.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {prediction.suspicious_keywords.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="card space-y-4"
          >
            <h2 className="text-base font-semibold text-white">Suspicious Keywords Detected</h2>
            <div className="flex flex-wrap gap-2">
              {prediction.suspicious_keywords.map((kw, i) => (
                <span key={i} className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-danger-500/10 text-danger-400 border border-danger-500/20">
                  <Tag size={11} />
                  {kw}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {highlightedDesc && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card space-y-4"
          >
            <h2 className="text-base font-semibold text-white">Job Description</h2>
            {prediction.suspicious_keywords.length > 0 && (
              <p className="text-xs text-slate-400">
                Suspicious keywords are <mark className="rounded px-0.5">highlighted</mark>
              </p>
            )}
            <div
              className="text-sm text-slate-300 leading-relaxed max-h-64 overflow-y-auto pr-2"
              dangerouslySetInnerHTML={{ __html: highlightedDesc }}
            />
          </motion.div>
        )}

        {prediction.safety_tips && prediction.safety_tips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="card space-y-4"
            style={{ borderColor: "rgba(34,197,94,0.15)" }}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-success-400" />
              <h2 className="text-base font-semibold text-white">Safety Recommendations</h2>
            </div>
            <ul className="space-y-2">
              {prediction.safety_tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-success-500/10 text-success-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        <div className="flex gap-3 justify-end">
          <button onClick={() => router.push("/analyze")} className="btn-ghost">
            Analyze Another
          </button>
          <button onClick={() => router.push("/history")} className="btn-primary">
            View History
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
