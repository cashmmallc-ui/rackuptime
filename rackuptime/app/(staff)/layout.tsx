import { AppShell } from "@/components/AppShell";
import { getSelectedGymId, listGyms } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gyms = listGyms();
  const gymId = await getSelectedGymId();
  return (
    <AppShell gyms={gyms} gymId={gymId}>
      {children}
    </AppShell>
  );
}
