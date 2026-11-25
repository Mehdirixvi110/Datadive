import { Search, Database, LayoutDashboard, Rocket } from "lucide-react";
import { Section, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/motion";

/**
 * "How we work" — a four-step path from first call to a live dashboard.
 * Removes the main objection of first-time buyers: "what happens next?"
 */
const STEPS = [
  {
    icon: Search,
    color: "text-[#4285F4]",
    ring: "from-[#4285F4]/40",
    title: "Free data audit",
    time: "Day 1",
    body: "A 30-minute call. You show us your data and reports; we show you what's possible and give a clear fixed quote.",
  },
  {
    icon: Database,
    color: "text-[#FBBC05]",
    ring: "from-[#FBBC05]/40",
    title: "Clean & model",
    time: "Week 1",
    body: "We connect your sources, clean the mess and build a solid star-schema model, so every number ties out.",
  },
  {
    icon: LayoutDashboard,
    color: "text-[#34A853]",
    ring: "from-[#34A853]/40",
    title: "Design the dashboard",
    time: "Week 2",
    body: "Interactive Power BI dashboards with drill-downs, designed for how your team actually decides. You review as we build.",
  },
  {
    icon: Rocket,
    color: "text-[#EA4335]",
    ring: "from-[#EA4335]/40",
    title: "Launch & automate",
    time: "Week 3+",
    body: "Scheduled refreshes, training for your staff and optional ML forecasts. Reporting that runs itself.",
  },
];

export function Process() {
  return (
    <Section id="process">
      <SectionHeading
        eyebrow="How we work"
        title="From messy spreadsheets to live dashboards in weeks"
        subtitle="A simple, transparent process. You always know what's happening and what it costs."
      />
      <div role="list" className="relative mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-10 hidden h-px bg-gradient-to-r from-[#4285F4]/0 via-[#34A853]/50 to-[#EA4335]/0 lg:block"
        />
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          return (
            <Reveal key={s.title} delay={i * 90}>
              <div role="listitem" className="relative flex h-full flex-col gap-4 rounded-xl border border-border bg-card/70 p-6 backdrop-blur">
                <div className="flex items-center justify-between">
                  <span
                    className={`relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${s.ring} to-transparent ring-1 ring-white/10`}
                  >
                    <Icon aria-hidden="true" className={`h-6 w-6 ${s.color}`} />
                  </span>
                  <span className="font-mono text-small text-muted">
                    0{i + 1} · {s.time}
                  </span>
                </div>
                <h3 className="font-display text-h4 font-semibold text-text">{s.title}</h3>
                <p className="text-small text-muted">{s.body}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
