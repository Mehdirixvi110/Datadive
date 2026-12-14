import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Database,
  LayoutDashboard,
  Mail,
  Rocket,
  Search,
} from "lucide-react";
import { Container, buttonVariants } from "@/components/ui";
import { CountUp, Reveal } from "@/components/motion";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { ContactForm } from "@/components/sections/ContactForm";
import { DashboardCard } from "@/components/sections/DashboardCard";
import { LIVE_DASHBOARDS } from "@/lib/dashboards";
import { buildWaMeUrl } from "@/lib/utils/whatsapp";
import { cn } from "@/lib/utils/cn";
import type {
  About,
  Client,
  Cta,
  Hero,
  Industry,
  Project,
  Service,
  Settings,
  Stat,
  TeamMember,
} from "@/lib/types";

/**
 * Homepage chapters — the HTML layer that floats over the 3D DataWorld.
 * Every block carries `data-chapter` so the world camera knows where the
 * visitor is. Panels are glassy and offset to one side so the 3D scene
 * always stays visible.
 */

const BRAND = ["#4285F4", "#EA4335", "#FBBC05", "#34A853"];
const glass =
  "rounded-2xl border border-white/10 bg-[#0b0f17]/60 shadow-2xl shadow-black/40 backdrop-blur-md";

function Eyebrow({ children, color = "text-depth" }: { children: React.ReactNode; color?: string }) {
  return (
    <span className={cn("font-mono text-small uppercase tracking-[0.2em]", color)}>{children}</span>
  );
}

/* ----------------------------------------------------------- 0 · Surface */
export function SurfaceChapter({ hero, clients }: { hero: Hero; clients: Client[] }) {
  return (
    <section id="top" data-chapter="0" className="relative z-10 flex min-h-[100svh] flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b0f17]/90 via-[#0b0f17]/40 to-transparent"
      />
      <Container className="relative flex flex-1 items-center pb-6 pt-14 md:pt-16">
        <div className="flex max-w-2xl flex-col gap-5">
          {hero.eyebrow ? (
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 font-mono text-small uppercase tracking-widest text-depth backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-green opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-green" />
              </span>
              {hero.eyebrow}
            </span>
          ) : null}
          <h1 className="font-display text-display-1 font-bold">
            <span className="bg-gradient-to-br from-white via-white to-brand-200 bg-clip-text text-transparent">
              {hero.headline}
            </span>
          </h1>
          {hero.subheadline ? (
            <p className="max-w-xl text-body text-muted md:text-h4 md:leading-relaxed">{hero.subheadline}</p>
          ) : null}
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Link
              href={hero.primaryCtaHref || "#contact"}
              className={buttonVariants({
                size: "lg",
                className:
                  "group shadow-[0_0_40px_-8px_rgba(30,111,235,0.8)] hover:shadow-[0_0_50px_-6px_rgba(30,111,235,1)]",
              })}
            >
              {hero.primaryCtaLabel || "Book a free data audit"}
              <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            {hero.secondaryCtaLabel ? (
              <Link
                href={hero.secondaryCtaHref || "#work"}
                className={buttonVariants({ variant: "outline", size: "lg", className: "bg-[#0b0f17]/40 backdrop-blur" })}
              >
                {hero.secondaryCtaLabel}
              </Link>
            ) : null}
          </div>
          <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-2 text-small text-muted">
            {["Power BI & Python experts", "42+ countries reached", "Free 30-min data audit"].map((p) => (
              <li key={p} className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-accent-green" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="relative pb-6">
        <a
          href="#about"
          className="mx-auto mb-6 flex w-fit flex-col items-center gap-1 font-mono text-small uppercase tracking-widest text-muted transition-colors hover:text-text"
        >
          Scroll to dive
          <ChevronDown aria-hidden="true" className="h-5 w-5 animate-bounce motion-reduce:animate-none" />
        </a>
        {clients.length > 0 ? (
          <>
            <Container>
              <p className="mb-4 text-center font-mono text-small uppercase tracking-widest text-muted/80 md:text-left">
                Trusted on projects for
              </p>
            </Container>
            <LogoMarquee clients={clients} />
          </>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ 1 · The dive */
export function DiveChapter({
  about,
  services,
  industries,
}: {
  about: About;
  services: Service[];
  industries: Industry[];
}) {
  const firstPara = about.body.split(/\n\s*\n/)[0] ?? about.body;
  return (
    <>
      <section id="about" data-chapter="1" className="relative z-10 flex min-h-[110vh] items-center scroll-mt-20">
        <Container>
          <Reveal className={cn(glass, "max-w-2xl p-8 md:p-10")}>
            <Eyebrow>{"// Below the surface"}</Eyebrow>
            <h2 className="mt-4 font-display text-display-2 font-bold text-text">{about.heading}</h2>
            <p className="mt-5 text-body text-muted md:text-h4 md:leading-relaxed">{firstPara}</p>
            {about.points.length > 0 ? (
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {about.points.map((p, i) => (
                  <li key={p} className="flex items-start gap-2 text-small text-text">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: BRAND[i % 4] }} />
                    {p}
                  </li>
                ))}
              </ul>
            ) : null}
          </Reveal>
        </Container>
      </section>

      <section id="services" data-chapter="1" className="relative z-10 min-h-[120vh] scroll-mt-20 py-24">
        <Container className="flex min-h-[100vh] flex-col justify-end">
          <Reveal className="mb-8 max-w-2xl">
            <Eyebrow>What we do</Eyebrow>
            <h2 className="mt-3 font-display text-display-2 font-bold text-text">Four ways we turn data into an edge</h2>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={i * 90} className={cn(glass, "group relative overflow-hidden p-6")}>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ background: BRAND[i % 4] }}
                />
                <span className="font-mono text-small" style={{ color: BRAND[i % 4] }}>
                  0{i + 1}
                </span>
                <h3 className="mt-3 font-display text-h4 font-semibold text-text">{s.name}</h3>
                <p className="mt-2 text-small text-muted">{s.description}</p>
              </Reveal>
            ))}
          </div>
          {industries.length > 0 ? (
            <Reveal className="mt-6 flex flex-wrap items-center gap-2">
              <span className="mr-2 font-mono text-small uppercase tracking-widest text-muted">Industries:</span>
              {industries.map((ind) => (
                <span key={ind.id} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-small text-text backdrop-blur">
                  {ind.name}
                </span>
              ))}
            </Reveal>
          ) : null}
        </Container>
      </section>

      <section data-chapter="1" className="relative z-10 flex min-h-[70vh] items-end pb-16">
        <Container>
          <Reveal className="max-w-2xl">
            <Eyebrow color="text-accent-amber">Proof, not promises</Eyebrow>
            <h2 className="mt-3 font-display text-display-2 font-bold text-text">
              Dive through dashboards we&apos;ve actually shipped
            </h2>
            <p className="mt-4 text-body text-muted md:text-h4">
              Real screens from client work. Keep scrolling: each one floats past with the challenge and the result.
            </p>
            <Link href="/dashboards" className={cn(buttonVariants({ size: "lg" }), "mt-6 gap-2")}>
              <LayoutDashboard aria-hidden="true" className="h-5 w-5" />
              View {LIVE_DASHBOARDS.length} live dashboards
            </Link>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

/* ------------------------------------------- 2b · Live dashboards to click */
const HOME_PICKS = ["ai-analytics", "hospital", "social-media", "finance", "sales", "shopify"];

export function LiveDashboardsChapter() {
  return (
    <section
      id="dashboards"
      data-chapter="2"
      aria-label="Live dashboards"
      className="relative z-10 scroll-mt-20 py-20"
    >
      <Container>
        <Reveal className={cn(glass, "p-6 md:p-10")}>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <Eyebrow color="text-accent-green">Try them yourself</Eyebrow>
              <h2 className="mt-3 font-display text-display-2 font-bold text-text">
                {LIVE_DASHBOARDS.length} live dashboards you can click right now
              </h2>
              <p className="mt-3 text-body text-muted">
                Finance, sales, marketing, healthcare, e-commerce, logistics and more, many in 3D. Open one and explore it.
              </p>
            </div>
            <Link href="/dashboards" className={cn(buttonVariants({ size: "lg" }), "shrink-0 gap-2")}>
              View all dashboards
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HOME_PICKS.map((slug) => LIVE_DASHBOARDS.find((d) => d.slug === slug))
              .filter((d): d is (typeof LIVE_DASHBOARDS)[number] => Boolean(d))
              .map((d) => (
              <DashboardCard key={d.slug} d={d} compact />
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------- 2 · The gallery */
export function GalleryChapter({ projects }: { projects: Project[] }) {
  return (
    <section id="work" aria-label="Case studies" className="relative z-10 scroll-mt-20">
      {projects.map((p, i) => (
        <div key={p.id} data-chapter="2" className="flex min-h-[90vh] items-center py-10">
          <Container>
            <Reveal className={cn(glass, "max-w-md p-6 md:p-7")}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-small" style={{ color: BRAND[i % 4] }}>
                  CASE {String(i + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                </span>
                <div className="flex gap-1.5">
                  {p.tags.slice(0, 2).map((t) => (
                    <span key={t} className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              {p.cover ? (
                <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-lg bg-white md:hidden">
                  <Image src={p.cover.url} alt={p.cover.alt} fill sizes="90vw" className="object-cover object-top" />
                </div>
              ) : null}
              <h3 className="mt-4 font-display text-h3 font-semibold text-text">{p.name}</h3>
              <p className="mt-2 text-body text-muted">{p.summary}</p>
              {p.metrics.length > 0 ? (
                <dl className="mt-5 grid grid-cols-2 gap-4">
                  {p.metrics.slice(0, 4).map((m, j) => (
                    <div key={j}>
                      <dt className="font-mono text-h4 font-semibold text-depth">{m.value}</dt>
                      <dd className="text-small text-muted">{m.label}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {p.hasDetail ? (
                <Link
                  href={`/work/${p.slug}`}
                  className="group mt-6 inline-flex items-center gap-1.5 text-small font-medium text-brand-200 hover:text-white"
                >
                  Read the full case study
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              ) : null}
            </Reveal>
          </Container>
        </div>
      ))}
    </section>
  );
}

/* ----------------------------------------------------- 3 · Constellation */
export function ConstellationChapter({ clients }: { clients: Client[] }) {
  if (clients.length === 0) return null;
  return (
    <section id="clients" data-chapter="3" className="relative z-10 min-h-[150vh] scroll-mt-20 py-24">
      <Container className="flex min-h-[130vh] flex-col justify-between gap-16">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Our constellation</Eyebrow>
          <h2 className="mt-3 font-display text-display-2 font-bold text-text">
            Trusted by teams who can&apos;t afford wrong numbers
          </h2>
          <p className="mt-4 text-body text-muted md:text-h4">
            From UN agencies to listed companies and fast-growing brands.
          </p>
        </Reveal>
        <Reveal className={cn(glass, "mx-auto w-full max-w-4xl p-6")}>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {clients.map((c) => (
              <li key={c.id} title={c.name} className="flex h-16 items-center justify-center rounded-lg bg-white p-2">
                {c.logo ? (
                  <Image src={c.logo.url} alt={c.logo.alt} width={120} height={60} className="max-h-10 w-auto object-contain" />
                ) : (
                  <span className="text-small font-medium text-slate-800">{c.name}</span>
                )}
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------- 4 · Path */
const STEPS = [
  { icon: Search, title: "Free data audit", time: "Day 1", body: "A 30-minute call. You show us your data and reports; we show you what's possible and give a clear fixed quote." },
  { icon: Database, title: "Clean & model", time: "Week 1", body: "We connect your sources, clean the mess and build a solid star-schema model, so every number ties out." },
  { icon: LayoutDashboard, title: "Design the dashboard", time: "Week 2", body: "Interactive Power BI dashboards with drill-downs, designed around how your team decides. You review as we build." },
  { icon: Rocket, title: "Launch & automate", time: "Week 3+", body: "Scheduled refreshes, staff training and optional ML forecasts. Reporting that runs itself." },
];

export function PathChapter() {
  return (
    <section id="process" aria-label="How we work" className="relative z-10 scroll-mt-20">
      <div data-chapter="4" className="flex min-h-[60vh] items-center">
        <Container>
          <Reveal className="max-w-2xl">
            <Eyebrow color="text-accent-green">How we work</Eyebrow>
            <h2 className="mt-3 font-display text-display-2 font-bold text-text">
              From messy spreadsheets to live dashboards in weeks
            </h2>
          </Reveal>
        </Container>
      </div>
      {STEPS.map((s, i) => {
        const Icon = s.icon;
        return (
          <div key={s.title} data-chapter="4" className="flex min-h-[65vh] items-center">
            <Container className={cn("flex", i % 2 ? "md:justify-end" : "md:justify-start")}>
              <Reveal className={cn(glass, "max-w-md p-6 md:p-7")}>
                <div className="flex items-center justify-between">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-white/10"
                    style={{ background: `${BRAND[i]}26` }}
                  >
                    <Icon aria-hidden="true" className="h-6 w-6" style={{ color: BRAND[i] }} />
                  </span>
                  <span className="font-mono text-small text-muted">
                    STEP 0{i + 1} · {s.time}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-h3 font-semibold text-text">{s.title}</h3>
                <p className="mt-2 text-body text-muted">{s.body}</p>
              </Reveal>
            </Container>
          </div>
        );
      })}
    </section>
  );
}

/* ------------------------------------------------------- 5 · Impact + team */
export function ImpactChapter({ stats, team }: { stats: Stat[]; team: TeamMember[] }) {
  return (
    <section id="team" data-chapter="5" className="relative z-10 scroll-mt-20 py-28">
      <Container className="flex flex-col gap-20">
        {stats.length > 0 ? (
          <Reveal className={cn(glass, "p-8")}>
            <dl className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-5">
              {stats.map((stat, i) => (
                <div key={stat.id} className="flex flex-col items-center gap-1 text-center">
                  <dt className="font-mono text-display-3 font-bold" style={{ color: i % 2 ? "#e2e8f0" : "#67e8f9" }}>
                    <CountUp value={stat.value} prefix={stat.prefix} suffix={stat.suffix} displayOverride={stat.displayOverride} />
                  </dt>
                  <dd className="text-small text-muted">{stat.name}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ) : null}

        {team.length > 0 ? (
          <div>
            <Reveal className="mx-auto max-w-2xl text-center">
              <Eyebrow>The people</Eyebrow>
              <h2 className="mt-3 font-display text-display-2 font-bold text-text">The divers behind your data</h2>
              <p className="mt-4 text-body text-muted">
                A small senior team. You work directly with the people building your dashboards: no account managers, no hand-offs.
              </p>
            </Reveal>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {team.map((m, i) => (
                <Reveal key={m.id} delay={i * 90} className={cn(glass, "flex flex-col items-center gap-4 p-7 text-center")}>
                  {m.photo ? (
                    <span className="rounded-full bg-[conic-gradient(from_180deg,#4285F4,#EA4335,#FBBC05,#34A853,#4285F4)] p-[3px]">
                      <Image
                        src={m.photo.url}
                        alt={m.photo.alt}
                        width={160}
                        height={160}
                        sizes="144px"
                        className="h-36 w-36 rounded-full border-4 border-[#0b0f17] bg-white object-cover object-top"
                      />
                    </span>
                  ) : null}
                  <div>
                    <h3 className="font-display text-h4 font-semibold text-text">{m.name}</h3>
                    <p className="mt-1 font-mono text-small text-depth">{m.role}</p>
                  </div>
                  {m.bio ? <p className="text-small text-muted">{m.bio}</p> : null}
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}
      </Container>
    </section>
  );
}

/* --------------------------------------------------- 6 · Light / contact */
export function LightChapter({ cta, settings }: { cta: Cta; settings: Settings }) {
  const wa = buildWaMeUrl(settings.whatsappNumber, settings.whatsappPrefillMessage);
  return (
    <section id="contact" data-chapter="6" className="relative z-10 scroll-mt-20 pb-28 pt-24">
      <Container>
        <div className="grid items-start gap-10 lg:grid-cols-5">
          <Reveal className="flex flex-col gap-5 lg:col-span-2">
            <Eyebrow color="text-accent-amber">Surface with answers</Eyebrow>
            <h2 className="font-display text-display-2 font-bold text-text">{cta.heading}</h2>
            {cta.subtext ? <p className="text-body text-muted md:text-h4 md:leading-relaxed">{cta.subtext}</p> : null}
            <ul className="mt-2 flex flex-col gap-2 text-small text-text">
              {["Reply within 24 hours", "Fixed quote before any work starts", "Your data stays confidential"].map((x) => (
                <li key={x} className="inline-flex items-center gap-2">
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-accent-green" />
                  {x}
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-col gap-2 text-small">
              {settings.contactEmail ? (
                <a href={`mailto:${settings.contactEmail}`} className="inline-flex items-center gap-2 text-brand-200 hover:text-white">
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  {settings.contactEmail}
                </a>
              ) : null}
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-accent-green hover:text-white">
                  Chat on WhatsApp
                </a>
              ) : null}
            </div>
          </Reveal>
          <Reveal className={cn(glass, "p-6 md:p-8 lg:col-span-3")}>
            <ContactForm />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
