import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getDb, getUploadDir } from "@/lib/db";
import { createId } from "@/lib/ids";
import { getMachine, machinePhotoUrl, setMachinePhoto } from "@/lib/queries";

export const runtime = "nodejs";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 8 * 1024 * 1024;

function deleteUploadedFile(photoPath: string | null) {
  // Only delete files in the uploads dir; bundled "/machine-photos/..." files stay in public/.
  if (!photoPath || photoPath.startsWith("/")) return;
  if (!/^[a-zA-Z0-9._-]+$/.test(photoPath)) return;
  const full = path.join(getUploadDir(), photoPath);
  try {
    if (fs.existsSync(full)) fs.unlinkSync(full);
  } catch {
    // Ignore cleanup failures.
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  getDb();
  const { id } = await context.params;
  const machine = getMachine(id);
  if (!machine) {
    return NextResponse.json({ error: "Machine not found" }, { status: 404 });
  }

  const form = await request.formData();
  const photo = form.get("photo");
  if (!(photo instanceof File) || photo.size === 0) {
    return NextResponse.json({ error: "Choose a photo to upload" }, { status: 400 });
  }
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
  fs.writeFileSync(path.join(uploadDir, filename), Buffer.from(await photo.arrayBuffer()));

  const previous = machine.photoPath;
  const updated = setMachinePhoto(id, filename);
  if (previous !== filename) deleteUploadedFile(previous);

  return NextResponse.json({
    photoPath: filename,
    photoUrl: machinePhotoUrl(filename),
    machine: updated,
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  getDb();
  const { id } = await context.params;
  const machine = getMachine(id);
  if (!machine) {
    return NextResponse.json({ error: "Machine not found" }, { status: 404 });
  }
  const previous = machine.photoPath;
  const updated = setMachinePhoto(id, null);
  deleteUploadedFile(previous);
  return NextResponse.json({ photoPath: null, photoUrl: null, machine: updated });
}
