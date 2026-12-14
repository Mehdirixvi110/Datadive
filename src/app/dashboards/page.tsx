import type { Metadata } from "next";
import Link from "next/link";
import { Section, SectionHeading, buttonVariants } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { DashboardCard } from "@/components/sections/DashboardCard";
import { LIVE_DASHBOARDS } from "@/lib/dashboards";
import { getSettings } from "@/lib/airtable/read";
import { buildOpenGraph, ogImageUrl, resolveSiteUrl } from "@/lib/seo";

/**
 * /dashboards: every live, clickable demo dashboard in one place.
 * Each card opens the full interactive dashboard in a new tab.
 */
export const revalidate = 3600;

const TITLE = "Live dashboards";
const DESCRIPTION = `${LIVE_DASHBOARDS.length} interactive dashboards built by Datadive: finance, sales, marketing, healthcare, e-commerce, logistics and more. Click any one and explore it live.`;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const base = resolveSiteUrl();
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/dashboards" },
    openGraph: buildOpenGraph({
      title: `${TITLE} | Datadive`,
      description: DESCRIPTION,
      url: new URL("/dashboards", base).toString(),
      image: ogImageUrl(settings),
    }),
    twitter: {
      card: "summary_large_image",
      title: `${TITLE} | Datadive`,
      description: DESCRIPTION,
      images: [ogImageUrl(settings)],
    },
  };
}

export default function DashboardsPage() {
  return (
    <Section>
      <SectionHeading
        eyebrow={`${LIVE_DASHBOARDS.length} live dashboards`}
        title="Click in. Explore. No sign-up."
        subtitle="Interactive dashboards across industries, many of them in 3D. Filter, hover and play with the data the way your team would. All brands and figures are sample data."
      />

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {LIVE_DASHBOARDS.map((d, i) => (
          <Reveal key={d.slug} delay={(i % 3) * 80}>
            <DashboardCard d={d} index={i} />
          </Reveal>
        ))}
      </div>

      <div className="mt-16 flex flex-col items-center gap-4 text-center">
        <p className="max-w-xl text-body text-muted">
          Want one like this built on your own data? Start with a free 30-minute data audit.
        </p>
        <Link href="/#contact" className={buttonVariants({ size: "lg" })}>
          Book a free data audit
        </Link>
      </div>
    </Section>
  );
}
