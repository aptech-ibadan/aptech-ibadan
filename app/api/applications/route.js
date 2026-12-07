// app/api/applications/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { validateApplication } from "@/lib/applications";
import { APPLICATION_STATUSES } from "@/data/applyOptions";
import Application from "@/model/Application";
import { blackFriday, getBlackFridayState } from "@/data/blackFriday";

export const dynamic = "force-dynamic";

// Also copy each application to the existing Google Sheet (the Apps Script the
// contact form uses), so admissions staff who work from the sheet still see it.
// Best effort: the database is the record, so a sheet failure never fails the request.
async function copyToSheet(app) {
  const url = process.env.GOOGLE_SCRIPT_URL || process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: app.fullName,
        email: app.email,
        phone: app.phone,
        course: app.course,
        centre: app.centre,
        message: `[APPLICATION]${app.offer ? ` [${app.offer}]` : ""} Course: ${app.course} | Centre: ${app.centre} | Schedule: ${app.schedule} | Education: ${app.educationLevel}${
          app.notes ? ` | Notes: ${app.notes}` : ""
        }`,
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (error) {
    console.error("Application sheet copy failed:", error.message);
  }
}

// ── POST /api/applications — public: submit an application ─────
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field. Pretend success.
  if (body?.company) return NextResponse.json({ ok: true });

  const { data, errors } = validateApplication(body);
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Please check the form.", errors }, { status: 400 });
  }

  try {
    await dbConnect();
    const offer =
      getBlackFridayState().phase === "live" ? blackFriday.offerTag : undefined;
    const doc = await Application.create({
      ...data,
      offer,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
    });
    await copyToSheet({ ...data, offer });
    return NextResponse.json({ ok: true, id: String(doc._id), offer }, { status: 201 });
  } catch (error) {
    console.error("Application save failed:", error);
    return NextResponse.json(
      { error: "We couldn't save your application. Please try again." },
      { status: 500 },
    );
  }
}

// ── GET /api/applications — admin: list applications ──────────
// Optional filters: ?status=new&course=...&q=search
export async function GET(req) {
  if (!verifyToken(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const filter = {};
  const status = searchParams.get("status");
  if (status && APPLICATION_STATUSES.includes(status)) filter.status = status;
  const course = searchParams.get("course");
  if (course) filter.course = course;
  const q = searchParams.get("q")?.trim();
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ fullName: rx }, { email: rx }, { phone: rx }];
  }

  try {
    await dbConnect();
    const apps = await Application.find(filter).sort({ createdAt: -1 }).limit(1000).lean();
    return NextResponse.json(JSON.parse(JSON.stringify(apps)));
  } catch (error) {
    return NextResponse.json({ error: "Unable to load applications" }, { status: 500 });
  }
}
