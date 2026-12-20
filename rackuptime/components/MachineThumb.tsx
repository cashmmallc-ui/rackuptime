import { machinePhotoUrl } from "@/lib/machine-photo";

export function MachinePhotoPlaceholder({ size = 44 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="machine-thumb machine-thumb-empty"
      style={{ width: size, height: size }}
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="10" r="1.6" />
        <path d="M21 16l-5-5-8 8" />
      </svg>
    </span>
  );
}

export function MachineThumb({
  photoPath,
  name,
  size = 44,
}: {
  photoPath: string | null;
  name: string;
  size?: number;
}) {
  const url = machinePhotoUrl(photoPath);
  if (!url) return <MachinePhotoPlaceholder size={size} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="machine-thumb"
      src={url}
      alt={name + " photo"}
      width={size}
      height={size}
      loading="lazy"
      style={{ width: size, height: size }}
    />
  );
}
