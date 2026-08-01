"use client";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import {
  Search, Upload, FileText, X, ChevronDown, ChevronUp, Loader2
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { predictionsApi } from "@/lib/api";
import toast from "react-hot-toast";
import type { JobFormData } from "@/types";

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Temporary", "Other"];
const INDUSTRIES = [
  "Technology", "Finance", "Healthcare", "Education", "Marketing",
  "Engineering", "Sales", "Design", "Human Resources", "Customer Service",
  "Logistics", "Legal", "Consulting", "Manufacturing", "Real Estate", "Other"
];

const defaultForm: JobFormData = {
  job_title: "", company_name: "", company_profile: "", job_description: "",
  requirements: "", benefits: "", employment_type: "", industry: "",
  function: "", salary_range: "", location: "", company_website: "",
  company_email: "", telecommuting: false
};

export default function AnalyzePage() {
  const router = useRouter();
  const [form, setForm] = useState<JobFormData>(defaultForm);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"form" | "file">("form");
  const [file, setFile] = useState<File | null>(null);

  const set = (key: keyof JobFormData, value: string | boolean) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"]
    },
    maxFiles: 1,
    maxSize: 16 * 1024 * 1024
  });

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.job_title && !form.job_description) {
      toast.error("Job title or description is required");
      return;
    }
    setLoading(true);
    try {
      const res = await predictionsApi.analyze(form as unknown as Record<string, unknown>);
      const id = res.data.data.id;
      toast.success("Analysis complete");
      router.push(`/result/${id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { toast.error("Please select a file"); return; }
    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await predictionsApi.analyzeFile(fd);
      const id = res.data.data.id;
      toast.success("File analyzed successfully");
      router.push(`/result/${id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "File analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Analyze Job Posting</h1>
          <p className="text-slate-400 text-sm mt-1">
            Enter job details or upload a file to detect fraud
          </p>
        </div>

        <div className="flex gap-2 p-1 rounded-xl border border-white/[0.06] w-fit"
          style={{ background: "rgba(255,255,255,0.03)" }}>
          {(["form", "file"] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === tab
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}>
              {tab === "form" ? <Search size={15} /> : <Upload size={15} />}
              {tab === "form" ? "Enter Details" : "Upload File"}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "form" ? (
            <motion.form
              key="form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleFormSubmit}
              className="space-y-6"
            >
              <div className="card space-y-5">
                <h2 className="text-base font-semibold text-white">Core Information</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Job Title</label>
                    <input className="input-field" placeholder="e.g. Software Engineer"
                      value={form.job_title} onChange={e => set("job_title", e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Company Name</label>
                    <input className="input-field" placeholder="e.g. Acme Corp"
                      value={form.company_name} onChange={e => set("company_name", e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="label">Job Description <span className="text-danger-400">*</span></label>
                  <textarea className="input-field resize-none" rows={6}
                    placeholder="Paste the full job description here..."
                    value={form.job_description}
                    onChange={e => set("job_description", e.target.value)} />
                </div>

                <div>
                  <label className="label">Requirements</label>
                  <textarea className="input-field resize-none" rows={4}
                    placeholder="Required qualifications, skills, experience..."
                    value={form.requirements}
                    onChange={e => set("requirements", e.target.value)} />
                </div>
              </div>

              <div className="card space-y-5">
                <button type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-sm font-semibold text-white w-full text-left">
                  Advanced Details
                  {showAdvanced ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                  <span className="text-xs font-normal text-slate-500 ml-1">(optional — improves accuracy)</span>
                </button>

                <AnimatePresence>
                  {showAdvanced && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4 overflow-hidden"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="label">Employment Type</label>
                          <select className="input-field"
                            value={form.employment_type}
                            onChange={e => set("employment_type", e.target.value)}>
                            <option value="">Select type</option>
                            {EMPLOYMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="label">Industry</label>
                          <select className="input-field"
                            value={form.industry}
                            onChange={e => set("industry", e.target.value)}>
                            <option value="">Select industry</option>
                            {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="label">Salary Range</label>
                          <input className="input-field" placeholder="e.g. $60,000 – $80,000"
                            value={form.salary_range}
                            onChange={e => set("salary_range", e.target.value)} />
                        </div>
                        <div>
                          <label className="label">Location</label>
                          <input className="input-field" placeholder="e.g. New York, NY"
                            value={form.location}
                            onChange={e => set("location", e.target.value)} />
                        </div>
                        <div>
                          <label className="label">Company Website</label>
                          <input className="input-field" placeholder="https://example.com"
                            value={form.company_website}
                            onChange={e => set("company_website", e.target.value)} />
                        </div>
                        <div>
                          <label className="label">Company Email</label>
                          <input className="input-field" placeholder="hr@company.com"
                            value={form.company_email}
                            onChange={e => set("company_email", e.target.value)} />
                        </div>
                      </div>

                      <div>
                        <label className="label">Company Profile</label>
                        <textarea className="input-field resize-none" rows={3}
                          placeholder="Brief company overview..."
                          value={form.company_profile}
                          onChange={e => set("company_profile", e.target.value)} />
                      </div>

                      <div>
                        <label className="label">Benefits</label>
                        <textarea className="input-field resize-none" rows={3}
                          placeholder="Health insurance, PTO, remote work..."
                          value={form.benefits}
                          onChange={e => set("benefits", e.target.value)} />
                      </div>

                      <label className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-10 h-5 rounded-full transition-colors relative ${form.telecommuting ? "bg-brand-600" : "bg-white/10"}`}
                          onClick={() => set("telecommuting", !form.telecommuting)}>
                          <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.telecommuting ? "translate-x-5" : "translate-x-0.5"}`} />
                        </div>
                        <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                          Remote / Telecommuting position
                        </span>
                      </label>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex justify-end">
                <button type="submit" className="btn-primary px-8" disabled={loading}>
                  {loading ? (
                    <><Loader2 size={16} className="animate-spin" /> Analyzing...</>
                  ) : (
                    <><Search size={16} /> Run Analysis</>
                  )}
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="file"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onSubmit={handleFileSubmit}
              className="space-y-6"
            >
              <div className="card space-y-5">
                <h2 className="text-base font-semibold text-white">Upload Job Document</h2>
                <p className="text-sm text-slate-400">
                  Upload a PDF, DOCX, or TXT file containing the job posting. We'll extract and analyze the content automatically.
                </p>

                <div
                  {...getRootProps()}
                  className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
                    isDragActive
                      ? "border-brand-500 bg-brand-500/05"
                      : file
                        ? "border-success-500/50 bg-success-500/05"
                        : "border-white/[0.10] hover:border-white/20 hover:bg-white/[0.02]"
                  }`}>
                  <input {...getInputProps()} />

                  {file ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-success-500/10 flex items-center justify-center">
                        <FileText size={28} className="text-success-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">{file.name}</p>
                        <p className="text-sm text-slate-400 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                      <button type="button"
                        onClick={e => { e.stopPropagation(); setFile(null); }}
                        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-danger-400 transition-colors">
                        <X size={12} /> Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-white/[0.04] flex items-center justify-center">
                        <Upload size={28} className="text-slate-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">
                          {isDragActive ? "Drop the file here" : "Drag & drop or click to browse"}
                        </p>
                        <p className="text-sm text-slate-500 mt-1">PDF, DOCX, TXT — max 16 MB</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <button type="submit" className="btn-primary px-8" disabled={loading || !file}>
                  {loading ? (
                    <><Loader2 size={16} className="animate-spin" /> Analyzing...</>
                  ) : (
                    <><Search size={16} /> Analyze File</>
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
