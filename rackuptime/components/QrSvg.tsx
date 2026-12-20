export function QrSvg({ svg, label }: { svg: string; label: string }) {
  return (
    <div
      className="qr-box"
      role="img"
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
