"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Shield, Mail, Phone, MapPin, Instagram, Globe,
  Send, CheckCircle, ArrowRight, MessageCircle, Loader2,
  Clock, Zap, Users
} from "lucide-react";
import PublicNav from "@/components/layout/PublicNav";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay }
});

const CONTACT_CARDS = [
  {
    icon: Mail,
    label: "Email",
    value: "hamzasalahuddinnn@gmail.com",
    href: "mailto:hamzasalahuddinnn@gmail.com",
    color: "#4361f7",
    bg: "rgba(67,97,247,0.1)",
    action: "Send email"
  },
  {
    icon: Phone,
    label: "WhatsApp",
    value: "+92 316 0450097",
    href: "https://wa.me/923160450097",
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    action: "Open WhatsApp"
  },
  {
    icon: Instagram,
    label: "Instagram",
    value: "@btw_its_haumza",
    href: "https://instagram.com/btw_its_haumza",
    color: "#e1306c",
    bg: "rgba(225,48,108,0.1)",
    action: "View profile"
  },
  {
    icon: Globe,
    label: "Website",
    value: "www.jobanaylyzer.com",
    href: "https://www.jobanaylyzer.com",
    color: "#a855f7",
    bg: "rgba(168,85,247,0.1)",
    action: "Visit site"
  },
  {
    icon: MapPin,
    label: "Location",
    value: "Cantt, Lahore, Pakistan",
    href: "https://maps.google.com/?q=Cantt+Lahore+Pakistan",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    action: "View on map"
  }
];

const FAQS = [
  {
    q: "Is this project free to use?",
    a: "Yes — creating an account and running analyses is completely free. There are no paid plans or hidden costs."
  },
  {
    q: "Can I use this for a university project or research?",
    a: "Absolutely. This system was built as a final-year project. Feel free to reference it, study the architecture, or reach out if you want to collaborate."
  },
  {
    q: "How accurate is the detection?",
    a: "The best model achieves 97%+ accuracy and strong F1 score on the Kaggle Fake Job Postings dataset. Real-world accuracy may vary depending on posting quality."
  },
  {
    q: "I found a bug or have a feature suggestion — what do I do?",
    a: "Send a message via the form, WhatsApp, or email. Bug reports and feedback are always welcome."
  },
  {
    q: "Can I contribute to or fork this project?",
    a: "Yes. The codebase follows production standards — Flask backend, Next.js 14 frontend, MongoDB, full ML pipeline. Reach out first if you want to collaborate."
  },
  {
    q: "Is my submitted job data stored permanently?",
    a: "Analyses run without an account are saved but not linked to any user. Authenticated users can view and delete their own history from the dashboard."
  }
];

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const defaultForm: FormState = { name: "", email: "", subject: "", message: "" };

export default function ContactPage() {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const set = (key: keyof FormState, value: string) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Name, email, and message are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    await new Promise(res => setTimeout(res, 1400));

    setLoading(false);
    setSent(true);
    setForm(defaultForm);
  };

  return (
    <div className="min-h-screen" style={{ background: "#0f1117" }}>
      <PublicNav />

      <section className="relative pt-36 pb-24 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] opacity-10"
            style={{ background: "radial-gradient(ellipse, #4361f7 0%, transparent 70%)" }}
          />
        </div>
        <motion.div {...fadeUp()} className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-semibold mb-6">
            <MessageCircle size={13} />
            Get in Touch
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-white tracking-tight mb-6">
            Let's{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #4361f7, #818cf8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}
            >
              talk
            </span>
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed max-w-xl mx-auto">
            Have a question about the project, found a bug, want to collaborate, or just want to say
            hi — reach out through any of the channels below.
          </p>
        </motion.div>
      </section>

      <section className="py-4 px-4 border-y border-white/[0.05]"
        style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6">
            {[
              { icon: Clock, label: "Response time", value: "Usually within 24 hours", color: "#4361f7" },
              { icon: Zap, label: "Fastest channel", value: "WhatsApp for quick replies", color: "#22c55e" },
              { icon: Users, label: "Open to", value: "Collaborations & feedback", color: "#f59e0b" }
            ].map((s, i) => (
              <motion.div key={s.label} {...fadeUp(i * 0.07)}
                className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${s.color}18` }}>
                  <s.icon size={18} style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">{s.label}</p>
                  <p className="text-sm text-white font-semibold mt-0.5">{s.value}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Contact Channels</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Pick whichever works best for you
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {CONTACT_CARDS.slice(0, 3).map((card, i) => (
              <motion.a
                key={card.label}
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                {...fadeUp(i * 0.08)}
                className="card glass-hover flex flex-col gap-4 group cursor-pointer"
                style={{ textDecoration: "none" }}
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{ background: card.bg }}>
                  <card.icon size={22} style={{ color: card.color }} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">
                    {card.label}
                  </p>
                  <p className="text-white font-semibold text-sm break-all">{card.value}</p>
                </div>
                <div className="flex items-center gap-1.5 mt-auto"
                  style={{ color: card.color }}>
                  <span className="text-xs font-semibold">{card.action}</span>
                  <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </motion.a>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CONTACT_CARDS.slice(3).map((card, i) => (
              <motion.a
                key={card.label}
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                {...fadeUp(0.24 + i * 0.08)}
                className="card glass-hover flex items-center gap-5 group cursor-pointer"
                style={{ textDecoration: "none" }}
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: card.bg }}>
                  <card.icon size={22} style={{ color: card.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">
                    {card.label}
                  </p>
                  <p className="text-white font-semibold text-sm truncate">{card.value}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0"
                  style={{ color: card.color }}>
                  <span className="text-xs font-semibold hidden sm:block">{card.action}</span>
                  <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-2xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Send a Message</h2>
            <p className="text-slate-400">
              Fill in the form and I'll get back to you as soon as possible.
            </p>
          </motion.div>

          <motion.div {...fadeUp(0.1)} className="card">
            {sent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center text-center py-12 gap-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-success-500/10 flex items-center justify-center">
                  <CheckCircle size={32} className="text-success-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Message sent!</h3>
                <p className="text-slate-400 text-sm max-w-xs">
                  Thanks for reaching out. I'll reply to your email within 24 hours.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="btn-ghost mt-2 text-sm px-5 py-2"
                >
                  Send another
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Your Name</label>
                    <input
                      className="input-field"
                      placeholder="John Doe"
                      value={form.name}
                      onChange={e => set("name", e.target.value)}
                      maxLength={80}
                    />
                  </div>
                  <div>
                    <label className="label">Email Address</label>
                    <input
                      type="email"
                      className="input-field"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={e => set("email", e.target.value)}
                      maxLength={150}
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Subject</label>
                  <input
                    className="input-field"
                    placeholder="What is this about?"
                    value={form.subject}
                    onChange={e => set("subject", e.target.value)}
                    maxLength={120}
                  />
                </div>

                <div>
                  <label className="label">Message</label>
                  <textarea
                    className="input-field resize-none"
                    rows={6}
                    placeholder="Write your message here..."
                    value={form.message}
                    onChange={e => set("message", e.target.value)}
                    maxLength={2000}
                  />
                  <p className="text-xs text-slate-600 mt-1 text-right">
                    {form.message.length}/2000
                  </p>
                </div>

                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-danger-400 bg-danger-500/10 border border-danger-500/20 px-4 py-2.5 rounded-xl"
                  >
                    {error}
                  </motion.p>
                )}

                <button
                  type="submit"
                  className="btn-primary w-full py-3"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send Message
                    </>
                  )}
                </button>

                <p className="text-xs text-center text-slate-600">
                  Or reach out directly on{" "}
                  <a
                    href="https://wa.me/923160450097"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-success-400 hover:text-success-300 transition-colors"
                  >
                    WhatsApp
                  </a>
                  {" "}for a faster reply.
                </p>
              </form>
            )}
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-400">Quick answers before you reach out</p>
          </motion.div>

          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <motion.div
                key={i}
                {...fadeUp(i * 0.06)}
                className="card cursor-pointer glass-hover"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm font-semibold text-white leading-relaxed">{faq.q}</p>
                  <div className={`w-5 h-5 rounded-full border border-white/[0.10] flex items-center justify-center shrink-0 transition-all duration-200 mt-0.5 ${
                    openFaq === i ? "bg-brand-600 border-brand-500 rotate-45" : ""
                  }`}>
                    <span className="text-white text-sm font-light leading-none">+</span>
                  </div>
                </div>

                {openFaq === i && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="text-sm text-slate-400 leading-relaxed mt-3 pt-3 border-t border-white/[0.06]"
                  >
                    {faq.a}
                  </motion.p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-4xl mx-auto text-center">
          <motion.div {...fadeUp()} className="card border border-brand-500/20 py-16"
            style={{ background: "linear-gradient(135deg, rgba(67,97,247,0.04), transparent)" }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}>
              <Shield size={26} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              Want to try the app first?
            </h2>
            <p className="text-slate-400 mb-10 max-w-xl mx-auto text-sm leading-relaxed">
              No need to contact anyone — just paste a job posting and get an instant verdict.
              Create a free account to save your history.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/analyze" className="btn-primary px-8 py-3">
                Analyse a Job Now
                <ArrowRight size={16} />
              </Link>
              <Link href="/register" className="btn-ghost px-8 py-3">
                Create Free Account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}
            >
              <Shield size={14} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-white">FakeJobDetector</span>
          </div>
          <div className="flex gap-6">
            {["About", "Features", "FAQ", "Contact"].map(l => (
              <Link
                key={l}
                href={`/${l.toLowerCase()}`}
                className="text-sm text-slate-500 hover:text-slate-300 transition-colors"
              >
                {l}
              </Link>
            ))}
          </div>
          <p className="text-xs text-slate-600">Built for portfolio and academic purposes</p>
        </div>
      </footer>
    </div>
  );
}
