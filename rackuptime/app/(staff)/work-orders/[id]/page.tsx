import { notFound } from "next/navigation";
import { WorkOrderDetailClient } from "@/components/WorkOrderDetailClient";
import { getWorkOrder, listWorkOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function WorkOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getWorkOrder(id);
  if (!order) notFound();
  return (
    <WorkOrderDetailClient
      order={order}
      history={listWorkOrders({ machineId: order.machineId })}
    />
  );
}
