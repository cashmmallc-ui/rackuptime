import { notFound } from "next/navigation";
import { MachineDetailClient } from "@/components/MachineDetailClient";
import { getRequestOrigin, reportUrl } from "@/lib/origin";
import { getMachine, listWorkOrders, listZones } from "@/lib/queries";
import { qrSvg } from "@/lib/qr";

export const dynamic = "force-dynamic";

export default async function MachineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const machine = getMachine(id);
  if (!machine) notFound();
  const origin = await getRequestOrigin();
  const url = reportUrl(origin, machine.id);
  return (
    <MachineDetailClient
      machine={machine}
      zones={listZones(machine.gymId)}
      history={listWorkOrders({ machineId: machine.id })}
      qrSvg={await qrSvg(url)}
      reportUrl={url}
    />
  );
}
