import Link from "next/link";
import { PrintButton } from "@/components/PrintButton";
import { QrSvg } from "@/components/QrSvg";
import { APP_DOMAIN, APP_NAME } from "@/lib/constants";
import { getRequestOrigin, reportUrl } from "@/lib/origin";
import { getGym, getSelectedGymId, listMachines } from "@/lib/queries";
import { qrSvg } from "@/lib/qr";

export const dynamic = "force-dynamic";

export default async function StickersPage() {
  const gymId = await getSelectedGymId();
  const gym = getGym(gymId);
  const machines = listMachines(gymId);
  const origin = await getRequestOrigin();
  const stickers = await Promise.all(
    machines.map(async (machine) => ({
      machine,
      svg: await qrSvg(reportUrl(origin, machine.id)),
      url: reportUrl(origin, machine.id),
    })),
  );

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1 className="display" style={{ fontSize: 48, margin: 0 }}>
            QR sticker sheet
          </h1>
          <p style={{ margin: "6px 0 0", color: "var(--muted)" }}>
            Print these from the browser and place one on each machine. Codes open the live
            public report page for {gym?.name}.
          </p>
        </div>
        <PrintButton />
      </div>

      <header className="sticker-sheet-header">
        <div>
          <div className="display" style={{ fontSize: 28, lineHeight: 1 }}>
            {APP_NAME}
          </div>
          <div style={{ fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            {APP_DOMAIN}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <strong>{gym?.name}</strong>
          <div>Equipment QR stickers</div>
        </div>
      </header>

      <div className="sticker-grid">
        {stickers.map(({ machine, svg }) => (
          <article key={machine.id} className="sticker">
            <QrSvg svg={svg} label={`QR code for ${machine.name}`} />
            <div>
              <div style={{ fontWeight: 800 }}>{machine.gymName}</div>
              <div className="display" style={{ fontSize: 28, lineHeight: 1 }}>
                {machine.name}
              </div>
              <div>
                {machine.assetTag} · {machine.zoneName}
              </div>
              <div style={{ marginTop: 10 }}>
                <strong>Scan to report an issue</strong>
              </div>
              <div className="sticker-brand">Powered by {APP_NAME}</div>
              <Link
                className="no-print"
                href={`/report/${machine.id}`}
                style={{ fontSize: 13, display: "inline-block", marginTop: 6 }}
              >
                Preview member scan page
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
