import { NextResponse } from "next/server";
import { submitContact, type ContactValues } from "@/app/actions/contact";

/**
 * POST /api/contact: JSON entry point to the same contact pipeline as the
 * homepage form (Zod validation, honeypot, rate limit, Airtable write).
 * Used by the static demo dashboards in /public, which cannot call a
 * server action. Same-origin only.
 */
export const dynamic = "force-dynamic";

const str = (v: unknown, max: number): string | undefined =>
  typeof v === "string" ? v.slice(0, max) : undefined;

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let sameSite = true;
  if (origin && host) {
    try {
      sameSite = new URL(origin).host === host.split(",")[0]!.trim();
    } catch {
      sameSite = false;
    }
  }
  if (!sameSite) {
    return NextResponse.json({ ok: false, code: "error", message: "Not allowed" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, code: "error", message: "Invalid request" }, { status: 400 });
  }

  const values: ContactValues = {
    name: str(body.name, 200) ?? "",
    email: str(body.email, 320) ?? "",
    company: str(body.company, 200),
    subject: str(body.subject, 200),
    phone: str(body.phone, 60),
    message: str(body.message, 6000) ?? "",
    website: str(body.website, 200),
  };

  const result = await submitContact(values);
  const status = result.ok ? 200 : result.code === "validation" ? 422 : result.code === "rate-limit" ? 429 : 500;
  return NextResponse.json(result, { status });
}
