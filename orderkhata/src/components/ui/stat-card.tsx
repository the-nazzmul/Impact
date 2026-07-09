import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  href,
  color = "teal",
  loading,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  href?: string;
  color?: "teal" | "amber" | "blue";
  loading?: boolean;
}) {
  const colors = {
    teal: "bg-teal-50 text-teal-700 border-teal-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
    blue: "bg-blue-50 text-blue-700 border-blue-100",
  };

  const iconColors = {
    teal: "text-teal-600",
    amber: "text-amber-600",
    blue: "text-blue-600",
  };

  const content = (
    <div
      className={cn(
        "card-hover rounded-2xl border p-5",
        colors[color],
      )}
    >
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium opacity-80">{label}</p>
        <Icon className={cn("h-5 w-5", iconColors[color])} />
      </div>
      {loading ? (
        <div className="mt-3 h-9 w-24 animate-pulse rounded-lg bg-white/60" />
      ) : (
        <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      )}
    </div>
  );

  if (href) {
    return <a href={href}>{content}</a>;
  }
  return content;
}
