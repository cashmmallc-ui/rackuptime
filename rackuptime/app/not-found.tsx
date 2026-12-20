import Link from "next/link";

export default function NotFound() {
  return (
    <div className="report-shell" style={{ paddingTop: 40 }}>
      <div className="report-card panel" style={{ padding: 24 }}>
        <h1 className="display" style={{ fontSize: 40, marginTop: 0 }}>
          Page not found
        </h1>
        <p>That machine or ticket is not in this RackUptime workspace.</p>
        <Link href="/" className="btn btn-primary">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
