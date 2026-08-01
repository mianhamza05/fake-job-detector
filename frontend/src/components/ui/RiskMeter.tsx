"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface RiskMeterProps {
  percentage: number;
  level: "low" | "medium" | "high";
  size?: "sm" | "md" | "lg";
}

const levelConfig = {
  low: { color: "#22c55e", label: "Low Risk", glow: "0 0 20px rgba(34, 197, 94, 0.3)" },
  medium: { color: "#f59e0b", label: "Medium Risk", glow: "0 0 20px rgba(245, 158, 11, 0.3)" },
  high: { color: "#ef4444", label: "High Risk", glow: "0 0 20px rgba(239, 68, 68, 0.3)" }
};

export default function RiskMeter({ percentage, level, size = "md" }: RiskMeterProps) {
  const { color, label, glow } = levelConfig[level];
  const radius = size === "lg" ? 72 : size === "md" ? 56 : 40;
  const stroke = size === "lg" ? 8 : 6;
  const svgSize = (radius + stroke) * 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;
  const fontSize = size === "lg" ? "text-4xl" : size === "md" ? "text-2xl" : "text-xl";

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex items-center justify-center" style={{ width: svgSize, height: svgSize }}>
        <svg width={svgSize} height={svgSize} className="-rotate-90">
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={stroke}
          />
          <motion.circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            style={{ filter: `drop-shadow(${glow})` }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className={cn("font-bold text-white", fontSize)}>{Math.round(percentage)}%</span>
          <span className="text-xs text-slate-400 font-medium">risk</span>
        </div>
      </div>
      <span className="text-sm font-semibold" style={{ color }}>{label}</span>
    </div>
  );
}
