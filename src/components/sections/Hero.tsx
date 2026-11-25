import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Container, buttonVariants } from "@/components/ui";
import { HeroScene } from "@/components/motion/HeroScene";
import type { Client, Hero as HeroModel } from "@/lib/types";
import { LogoMarquee } from "./LogoMarquee";

/**
 * Hero — full-viewport Three.js "data ocean" behind a conversion-focused
 * headline. Text and CTAs are server-rendered DOM (instant, accessible, SEO);
 * the 3D scene is decorative and loads after first paint.
 */
const PROOF = [
  "Power BI & Python experts",
  "42+ countries reached",
  "Free 30-min data audit",
];

export function Hero({ hero, clients = [] }: { hero: HeroModel; clients?: Client[] }) {
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden border-b border-border bg-bg"
    >
      {/* Background: gradient base → 3D scene → readability overlays */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_70%_20%,rgba(30,111,235,0.25),transparent_60%),radial-gradient(ellipse_at_10%_90%,rgba(34,211,238,0.12),transparent_55%)]"
      />
      <HeroScene className="-z-10" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-bg via-bg/70 to-transparent md:via-bg/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-bg to-transparent"
      />

      <Container className="flex flex-1 items-center pb-8 pt-16 md:pt-20">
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

          <h1 className="font-display text-display-1 font-bold text-text">
            <span className="bg-gradient-to-br from-white via-white to-brand-200 bg-clip-text text-transparent">
              {hero.headline}
            </span>
          </h1>

          {hero.subheadline ? (
            <p className="max-w-xl text-body text-muted md:text-h4 md:leading-relaxed">
              {hero.subheadline}
            </p>
          ) : null}

          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            {hero.primaryCtaLabel ? (
              <Link
                href={hero.primaryCtaHref || "#contact"}
                className={buttonVariants({
                  variant: "primary",
                  size: "lg",
                  className:
                    "group shadow-[0_0_40px_-8px_rgba(30,111,235,0.8)] hover:shadow-[0_0_50px_-6px_rgba(30,111,235,1)]",
                })}
              >
                {hero.primaryCtaLabel}
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                />
              </Link>
            ) : null}
            {hero.secondaryCtaLabel ? (
              <Link
                href={hero.secondaryCtaHref || "#work"}
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "bg-bg/40 backdrop-blur",
                })}
              >
                {hero.secondaryCtaLabel}
              </Link>
            ) : null}
          </div>

          <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-2 text-small text-muted">
            {PROOF.map((p) => (
              <li key={p} className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-accent-green" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {clients.length > 0 ? (
        <div className="relative pb-6">
          <Container>
            <p className="mb-4 text-center font-mono text-small uppercase tracking-widest text-muted/80 md:text-left">
              Trusted on projects for
            </p>
          </Container>
          <LogoMarquee clients={clients} />
        </div>
      ) : null}
    </section>
  );
}
