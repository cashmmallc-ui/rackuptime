import { notFound } from "next/navigation";
import { ReportExperience } from "@/components/ReportExperience";
import { getMachine } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ machineId: string }>;
}) {
  const { machineId } = await params;
  const machine = getMachine(machineId);
  if (!machine) notFound();
  return <ReportExperience machine={machine} />;
}
