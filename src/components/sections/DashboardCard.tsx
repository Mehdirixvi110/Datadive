/* eslint-disable @next/next/no-img-element */
import { ArrowUpRight, Box } from "lucide-react";
import type { LiveDashboard } from "@/lib/dashboards";
import { cn } from "@/lib/utils/cn";

/**
 * One live demo dashboard: preview, field, title, blurb and a
 * "View dashboard" button that opens the interactive page in a new tab.
 */
export function DashboardCard({ d, index, compact = false }: { d: LiveDashboard; index?: number; compact?: boolean }) {
  return (
    <a
      href={d.href}
      target="_blank"
      rel="noopener"
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md transition",
        "hover:-translate-y-1 hover:border-brand-200/40 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-200",
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#0b1220]">
        <img
          src={d.thumb}
          alt={`${d.title} dashboard preview`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
          {d.field}
        </span>
        {d.is3d ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
            <Box aria-hidden="true" className="h-3 w-3" /> 3D
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {typeof index === "number" ? (
          <span className="font-mono text-[11px] text-muted">{String(index + 1).padStart(2, "0")}</span>
        ) : null}
        <h3 className="mt-1 font-display text-h4 font-semibold text-text">{d.title}</h3>
        {compact ? null : <p className="mt-2 flex-1 text-small text-muted">{d.blurb}</p>}
        <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-500 px-4 py-2 text-small font-semibold text-white transition group-hover:bg-brand-400">
          View dashboard
          <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  );
}
