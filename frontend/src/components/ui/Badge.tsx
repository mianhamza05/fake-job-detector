"use client";
import { cn, getRiskBg, getLabelColor } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "risk" | "label";
  risk?: "low" | "medium" | "high";
  label?: "real" | "fake";
  className?: string;
}

export default function Badge({ children, variant = "default", risk, label, className }: BadgeProps) {
  let colorClass = "bg-slate-500/10 border-slate-500/20 text-slate-400";

  if (variant === "risk" && risk) colorClass = getRiskBg(risk);
  if (variant === "label" && label) colorClass = getLabelColor(label);

  return (
    <span className={cn("badge", colorClass, className)}>
      {children}
    </span>
  );
}
