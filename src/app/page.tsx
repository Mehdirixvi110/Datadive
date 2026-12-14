import type { Metadata } from "next";
import { WorldLoader } from "@/components/immersive/WorldLoader";
import {
  SurfaceChapter,
  DiveChapter,
  GalleryChapter,
  LiveDashboardsChapter,
  ConstellationChapter,
  PathChapter,
  ImpactChapter,
  LightChapter,
} from "@/components/immersive/Chapters";
import {
  getSettings,
  getHero,
  getAbout,
  getServices,
  getIndustries,
  getProjects,
  getStats,
  getClients,
  getTeam,
  getCta,
} from "@/lib/airtable/read";
import { buildOpenGraph, ogImageUrl, resolveSiteUrl } from "@/lib/seo";

/**
 * Home (`/`) — an immersive, scroll-driven 3D journey.
 *
 * A fixed Three.js world (DataWorld) renders behind seven HTML chapters:
 * Surface → Dive → Gallery → Constellation → Path → Impact → Light.
 * All copy, projects, clients and team still come from the Airtable DAL
 * (seed fallback), so the admin dashboard keeps editing the live site.
 */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const base = resolveSiteUrl();
  const title = "Datadive — Power BI dashboards, data pipelines & AI analytics";
  const description =
    "Datadive turns messy data into decisions your team trusts: Power BI dashboards, data pipelines and predictive models. Book a free 30-minute data audit.";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: buildOpenGraph({ title, description, url: new URL("/", base).toString(), image: ogImageUrl(settings) }),
    twitter: { card: "summary_large_image", title, description, images: [ogImageUrl(settings)] },
  };
}

function monoLogo(url: string | undefined): string | null {
  const m = (url ?? "").match(/^\/clients\/([^/]+\.png)$/);
  return m ? `/clients/mono/${m[1]}` : null;
}

export default async function HomePage() {
  const [hero, about, services, industries, projects, stats, clients, team, cta, settings] = await Promise.all([
    getHero(),
    getAbout(),
    getServices(),
    getIndustries(),
    getProjects(),
    getStats(),
    getClients(),
    getTeam(),
    getCta(),
    getSettings(),
  ]);

  const panels = projects
    .filter((p) => p.cover)
    .map((p) => ({ url: p.cover!.url, title: p.name }));
  const galleryProjects = projects.filter((p) => p.cover);
  const logos = clients.map((c) => monoLogo(c.logo?.url)).filter((x): x is string => Boolean(x));

  return (
    <>
      <WorldLoader panels={panels} logos={logos} />
      <SurfaceChapter hero={hero} clients={clients} />
      <DiveChapter about={about} services={services} industries={industries} />
      <GalleryChapter projects={galleryProjects} />
      <LiveDashboardsChapter />
      <ConstellationChapter clients={clients} />
      <PathChapter />
      <ImpactChapter stats={stats} team={team} />
      <LightChapter cta={cta} settings={settings} />
    </>
  );
}
