// Datadive content sync — pushes the website refresh into the live Airtable base.
//
// What it does (safe + idempotent: re-running changes nothing new):
//   - Hero / About / CTA / Settings: new client-focused copy and images
//   - Projects: real dashboard screenshots as cover images (+ gallery images)
//   - Clients: hides the "(sample)" clients and adds the real client logos
//   - Reviews: hides the placeholder reviews (until you add real ones)
//   - Team: real names, roles, bios and photos
//   - Blog: replaces placeholder cover images
// Nothing is deleted except placeholder gallery rows that point at /seed/ images.
//
// Credentials are read from .env.local and never printed.
// Run:  node scripts/sync-content.mjs
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = JSON.parse(readFileSync(join(ROOT, "scripts", "content-sync-data.json"), "utf8"));

function loadEnv() {
  const env = { ...process.env };
  const file = join(ROOT, ".env.local");
  if (existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return env;
}

const env = loadEnv();
const KEY = env.AIRTABLE_API_KEY;
const BASE = env.AIRTABLE_BASE_ID;
if (!KEY || !BASE) {
  console.log("No Airtable credentials in .env.local - nothing to sync (the site will use built-in content).");
  process.exit(0);
}
const API = `https://api.airtable.com/v0/${BASE}`;
const H = { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(method, path, body) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(`${API}/${path}`, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 429) { await sleep(1500); continue; }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${method} ${path.split("?")[0]} -> ${res.status} ${JSON.stringify(json.error ?? json)}`);
    await sleep(220); // stay under 5 req/s
    return json;
  }
  throw new Error(`${method} ${path} rate-limited`);
}

async function list(table) {
  const out = [];
  let offset;
  do {
    const q = new URLSearchParams({ pageSize: "100" });
    if (offset) q.set("offset", offset);
    const j = await call("GET", `${encodeURIComponent(table)}?${q}`);
    out.push(...j.records);
    offset = j.offset;
  } while (offset);
  return out;
}

async function patch(table, records) {
  for (let i = 0; i < records.length; i += 10) {
    await call("PATCH", encodeURIComponent(table), { records: records.slice(i, i + 10), typecast: true });
  }
}
async function create(table, fieldsList) {
  const made = [];
  for (let i = 0; i < fieldsList.length; i += 10) {
    const j = await call("POST", encodeURIComponent(table), {
      records: fieldsList.slice(i, i + 10).map((fields) => ({ fields })),
      typecast: true,
    });
    made.push(...j.records);
  }
  return made;
}
async function remove(table, ids) {
  for (let i = 0; i < ids.length; i += 10) {
    const q = ids.slice(i, i + 10).map((id) => `records[]=${id}`).join("&");
    await call("DELETE", `${encodeURIComponent(table)}?${q}`);
  }
}

const log = (s) => console.log(`  - ${s}`);

async function singleton(table, fields) {
  const rows = await list(table);
  if (rows.length === 0) { await create(table, [fields]); log(`${table}: created`); return; }
  await patch(table, [{ id: rows[0].id, fields }]);
  log(`${table}: updated`);
}

async function main() {
  console.log("Syncing Datadive website content to Airtable...");
  const { hero, about, cta, settings, projects, clients, team, blog } = DATA;

  await singleton("Settings", { PrimaryCtaLabel: settings.primaryCtaLabel, PrimaryCtaHref: settings.primaryCtaHref });
  await singleton("Hero", {
    Eyebrow: hero.eyebrow, Headline: hero.headline, Subheadline: hero.subheadline,
    PrimaryCtaLabel: hero.primaryCtaLabel, PrimaryCtaHref: hero.primaryCtaHref,
    SecondaryCtaLabel: hero.secondaryCtaLabel, SecondaryCtaHref: hero.secondaryCtaHref,
    ImageUrl: "", ImageAlt: "",
  });
  await singleton("About", { ImageUrl: about.image?.url ?? "", ImageAlt: about.image?.alt ?? "" });
  await singleton("CtaBand", {
    Heading: cta.heading, Subtext: cta.subtext,
    PrimaryCtaLabel: cta.primaryCtaLabel, PrimaryCtaHref: cta.primaryCtaHref,
    SecondaryCtaLabel: cta.secondaryCtaLabel, SecondaryCtaHref: cta.secondaryCtaHref,
  });

  // Projects: covers + gallery
  const liveProjects = await list("Projects");
  const bySlug = new Map(liveProjects.map((r) => [r.fields.Slug, r]));
  const projectPatches = [];
  for (const p of projects) {
    const row = bySlug.get(p.slug);
    if (!row || !p.cover) continue;
    projectPatches.push({ id: row.id, fields: { CoverImageUrl: p.cover.url, CoverImageAlt: p.cover.alt } });
  }
  await patch("Projects", projectPatches);
  log(`Projects: ${projectPatches.length} cover images set`);

  const gallery = await list("ProjectImages");
  const placeholder = gallery.filter((g) => String(g.fields.ImageUrl ?? "").startsWith("/seed/"));
  if (placeholder.length) { await remove("ProjectImages", placeholder.map((g) => g.id)); log(`ProjectImages: removed ${placeholder.length} placeholder`); }
  const haveUrls = new Set(gallery.map((g) => g.fields.ImageUrl));
  const newGallery = [];
  for (const p of projects) {
    const row = bySlug.get(p.slug);
    if (!row) continue;
    for (const img of p.images ?? []) {
      if (haveUrls.has(img.url)) continue;
      newGallery.push({ Name: img.name, Project: [row.id], ImageUrl: img.url, Alt: img.alt, Order: img.order });
    }
  }
  if (newGallery.length) await create("ProjectImages", newGallery);
  log(`ProjectImages: ${newGallery.length} gallery images added`);

  // Clients
  const liveClients = await list("Clients");
  const hide = liveClients.filter((c) => /\(sample\)/i.test(c.fields.Name ?? "") && c.fields.Visible !== false);
  await patch("Clients", hide.map((c) => ({ id: c.id, fields: { Visible: false } })));
  const haveClients = new Set(liveClients.map((c) => c.fields.Name));
  const newClients = clients.filter((c) => !haveClients.has(c.name)).map((c) => ({
    Name: c.name, LogoUrl: c.logo?.url ?? "", LogoAlt: c.logo?.alt ?? "",
    SectorGroup: c.sectorGroup, WebsiteUrl: c.websiteUrl ?? "", Order: c.order, Visible: true,
  }));
  if (newClients.length) await create("Clients", newClients);
  const existingReal = liveClients.filter((c) => clients.some((s) => s.name === c.fields.Name));
  const logoFix = existingReal.map((c) => {
    const s = clients.find((x) => x.name === c.fields.Name);
    return { id: c.id, fields: { LogoUrl: s.logo?.url ?? "", LogoAlt: s.logo?.alt ?? "", Order: s.order, Visible: true } };
  });
  await patch("Clients", logoFix);
  log(`Clients: hid ${hide.length} samples, added ${newClients.length} real clients`);

  // Reviews: hide placeholders
  const reviews = await list("Reviews");
  const fake = reviews.filter((r) => /placeholder|sample/i.test(`${r.fields.Name ?? ""} ${r.fields.Company ?? ""}`) && r.fields.Published);
  await patch("Reviews", fake.map((r) => ({ id: r.id, fields: { Published: false } })));
  log(`Reviews: hid ${fake.length} placeholder reviews`);

  // Team: by order
  const liveTeam = (await list("TeamMembers")).sort((a, b) => (a.fields.Order ?? 0) - (b.fields.Order ?? 0));
  const teamPatches = [];
  const teamCreates = [];
  team.forEach((m, i) => {
    const fields = { Name: m.name, Role: m.role, Bio: m.bio, PhotoUrl: m.photo?.url ?? "", PhotoAlt: m.photo?.alt ?? "", Order: m.order, Visible: true };
    if (liveTeam[i]) teamPatches.push({ id: liveTeam[i].id, fields });
    else teamCreates.push(fields);
  });
  await patch("TeamMembers", teamPatches);
  if (teamCreates.length) await create("TeamMembers", teamCreates);
  log(`TeamMembers: ${teamPatches.length + teamCreates.length} updated`);

  // Blog covers
  const posts = await list("BlogPosts");
  const postPatches = [];
  for (const p of posts) {
    const s = blog.find((b) => b.slug === p.fields.Slug);
    if (s?.cover && String(p.fields.CoverImageUrl ?? "").startsWith("/seed/")) {
      postPatches.push({ id: p.id, fields: { CoverImageUrl: s.cover.url, CoverImageAlt: s.cover.alt } });
    }
  }
  await patch("BlogPosts", postPatches);
  log(`BlogPosts: ${postPatches.length} covers updated`);

  console.log("Done. Content is synced.");
}

main().catch((e) => {
  console.error("Sync failed:", e.message);
  process.exit(1);
});
