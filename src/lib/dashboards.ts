/**
 * Live interactive demo dashboards (static HTML pages in /public).
 * All brands are fictional and all data is sample data.
 *
 * `href` is the public URL the buttons use (the static file itself; the short
 * link /dashboards/<slug> also works via netlify.toml), `file` is the static
 * file under /public, `thumb` the gallery preview.
 */
export interface LiveDashboard {
  slug: string;
  title: string;
  field: string;
  blurb: string;
  href: string;
  file: string;
  thumb: string;
  is3d: boolean;
}

const live = (
  slug: string,
  title: string,
  field: string,
  blurb: string,
  is3d = true,
): LiveDashboard => ({
  slug,
  title,
  field,
  blurb,
  href: `/demos/live/${slug}.html`,
  file: `/demos/live/${slug}.html`,
  thumb: `/demos/thumbs/${slug}.jpg`,
  is3d,
});

export const LIVE_DASHBOARDS: LiveDashboard[] = [
  {
    slug: "shopify",
    title: "Shopify Store Performance",
    field: "E-commerce",
    blurb: "Sales, margin and repeat customers for an online store, with a live globe of orders.",
    href: "/shopify-dashboard",
    file: "/shopify-dashboard.html",
    thumb: "/demos/thumbs/shopify.jpg",
    is3d: false,
  },
  {
    slug: "medical",
    title: "Multi-Clinic Performance",
    field: "Healthcare",
    blurb: "Clinic utilisation, revenue and patient flow across sites, with a live patient monitor.",
    href: "/medical-dashboard",
    file: "/medical-dashboard.html",
    thumb: "/demos/thumbs/medical.jpg",
    is3d: false,
  },
  {
    slug: "saas",
    title: "SaaS Revenue & Retention",
    field: "SaaS",
    blurb: "MRR, net revenue retention, cohorts and churn for a subscription business.",
    href: "/saas-dashboard",
    file: "/saas-dashboard.html",
    thumb: "/demos/thumbs/saas.jpg",
    is3d: false,
  },
  live("ai-analytics", "Ask Your Data", "AI analytics", "Type a question in plain English and watch thousands of particles reshape into the answer."),
  live("finance", "Aurum Labs Finance Vault", "Finance", "Cash shown as gold bars in a vault, with runway and spending by plan."),
  live("sales", "Velocity Pipeline Grand Prix", "Sales", "Deals race as cars around a track, with a forecast of which ones finish this quarter."),
  live("marketing", "Brightline Launch Control", "Marketing", "Campaigns fly as rockets: altitude is return on ad spend, plus a budget optimiser."),
  live("hospital", "St Aurelia Hospital Operations", "Healthcare", "A live 3D ward with bed status and early-warning scores for every patient."),
  live("ecommerce", "Verdure Store Analytics", "E-commerce", "A 3D flagship store built from sales data: busy aisles glow, slow shelves fade."),
  live("social-media", "Kōra City Social Analytics", "Social media", "A neon city where every post is a skyscraper, sized by its reach."),
  live("logistics", "Control Tower", "Logistics", "Shipments on a 3D globe, with disruption scenarios and their knock-on delays."),
  live("locations", "Pulse Site Finder", "Location analytics", "A 3D hexagon map of a city that scores the best spot for a new gym."),
  live("ngo", "Greenroots Impact Island", "NGO", "An island forest where every tree stands for 1,000 trees planted."),
  live("watch-configurator", "Meridian 01 Watch Configurator", "3D product store", "Build a watch in real time with a live price and an exploded view of the parts."),
  live("agency", "Kinetik Agency Site", "Agency website", "A 60,000-particle morphing website template for a creative studio."),
];
