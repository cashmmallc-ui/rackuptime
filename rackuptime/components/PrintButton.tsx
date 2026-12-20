"use client";

export function PrintButton({ label = "Print sticker sheet" }: { label?: string }) {
  return (
    <button className="btn btn-primary no-print" onClick={() => window.print()}>
      {label}
    </button>
  );
}
