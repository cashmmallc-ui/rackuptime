/** Public URL for a machine reference photo (bundled "/..." paths are used as-is). Safe for client components. */
export function machinePhotoUrl(photoPath: string | null | undefined): string | null {
  if (!photoPath) return null;
  return photoPath.startsWith("/") ? photoPath : "/api/uploads/" + encodeURIComponent(photoPath);
}
