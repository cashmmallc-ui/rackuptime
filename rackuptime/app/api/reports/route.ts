import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { ISSUE_CATEGORIES } from "@/lib/constants";
import { getDb, getUploadDir } from "@/lib/db";
import { createId } from "@/lib/ids";
import { createPublicReport, getMachine } from "@/lib/queries";
import type { Severity } from "@/lib/types";

export const runtime = "nodejs";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(request: Request) {
  getDb();
  const form = await request.formData();
  const machineId = String(form.get("machineId") ?? "");
  const category = String(form.get("category") ?? "");
  const severity = String(form.get("severity") ?? "") as Severity;
  const description = String(form.get("description") ?? "");
  const reporterName = String(form.get("reporterName") ?? "");
  const reporterRole = String(form.get("reporterRole") ?? "");
  const photo = form.get("photo");

  const machine = getMachine(machineId);
  if (!machine) {
    return NextResponse.json({ error: "Machine not found" }, { status: 404 });
  }
  if (!ISSUE_CATEGORIES.includes(category as (typeof ISSUE_CATEGORIES)[number])) {
    return NextResponse.json({ error: "Choose an issue category" }, { status: 400 });
  }
  if (!["minor", "needs_repair", "unsafe"].includes(severity)) {
    return NextResponse.json({ error: "Choose a severity" }, { status: 400 });
  }

  let photoPath: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    if (!ALLOWED_TYPES.has(photo.type)) {
      return NextResponse.json(
        { error: "Photo must be a JPEG, PNG, WEBP, or GIF" },
        { status: 400 },
      );
    }
    if (photo.size > MAX_BYTES) {
      return NextResponse.json({ error: "Photo must be under 8 MB" }, { status: 400 });
    }
    const ext =
      photo.type === "image/png"
        ? "png"
        : photo.type === "image/webp"
          ? "webp"
          : photo.type === "image/gif"
            ? "gif"
            : "jpg";
    const filename = `${createId("img")}.${ext}`;
    const uploadDir = getUploadDir();
    fs.mkdirSync(uploadDir, { recursive: true });
    const buffer = Buffer.from(await photo.arrayBuffer());
    fs.writeFileSync(path.join(uploadDir, filename), buffer);
    photoPath = filename;
  }

  const workOrder = createPublicReport({
    machineId,
    category,
    severity,
    description,
    photoPath,
    reporterName,
    reporterRole,
  });

  return NextResponse.json({ workOrder, machine: getMachine(machineId) });
}
