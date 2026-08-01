"use client";
import { motion } from "framer-motion";

interface ConfidenceBarProps {
  fakeProb: number;
  realProb: number;
}

export default function ConfidenceBar({ fakeProb, realProb }: ConfidenceBarProps) {
  const fakePercent = Math.round(fakeProb * 100);
  const realPercent = Math.round(realProb * 100);

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-medium">
          <span className="text-danger-400">Fake</span>
          <span className="text-white">{fakePercent}%</span>
        </div>
        <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #ef4444, #b91c1c)" }}
            initial={{ width: 0 }}
            animate={{ width: `${fakePercent}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-medium">
          <span className="text-success-400">Real</span>
          <span className="text-white">{realPercent}%</span>
        </div>
        <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #22c55e, #16a34a)" }}
            initial={{ width: 0 }}
            animate={{ width: `${realPercent}%` }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
          />
        </div>
      </div>
    </div>
  );
}
