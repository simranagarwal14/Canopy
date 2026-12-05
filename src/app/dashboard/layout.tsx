import { redirect } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { getAuthUser } from "@/lib/auth";
import { isDevAuthBypass } from "@/lib/devAuthFlag";
import { syncDbUser } from "@/lib/gardenService";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/");
  await syncDbUser(user);

  return (
    <div className="min-h-screen md:pl-64">
      <Sidebar userName={user.name} />
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        {isDevAuthBypass && (
          <p role="status" className="mb-4 rounded-xl border-2 border-inkline bg-sand px-3.5 py-2.5 text-sm font-medium">
            Dev bypass is on — you&apos;re viewing mock gardener and plant data until real .env.local keys are set.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
