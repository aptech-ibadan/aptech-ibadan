// app/api/applications/[id]/route.js — admin only
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { APPLICATION_STATUSES } from "@/data/applyOptions";
import Application from "@/model/Application";

const guard = (req, id) => {
  if (!verifyToken(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }
  return null;
};

// ── PATCH — update status / admin note ────────────────────────
export async function PATCH(req, { params }) {
  const denied = guard(req, params.id);
  if (denied) return denied;

  const body = await req.json().catch(() => ({}));
  const updates = {};
  if (body.status !== undefined) {
    if (!APPLICATION_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    updates.status = body.status;
  }
  if (typeof body.adminNote === "string") updates.adminNote = body.adminNote.slice(0, 2000);
  if (!Object.keys(updates).length) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  try {
    await dbConnect();
    const updated = await Application.findByIdAndUpdate(params.id, updates, { new: true }).lean();
    if (!updated) return NextResponse.json({ error: "Application not found" }, { status: 404 });
    return NextResponse.json(JSON.parse(JSON.stringify(updated)));
  } catch {
    return NextResponse.json({ error: "Unable to update application" }, { status: 500 });
  }
}

// ── DELETE ────────────────────────────────────────────────────
export async function DELETE(req, { params }) {
  const denied = guard(req, params.id);
  if (denied) return denied;

  try {
    await dbConnect();
    const deleted = await Application.findByIdAndDelete(params.id);
    if (!deleted) return NextResponse.json({ error: "Application not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete application" }, { status: 500 });
  }
}
