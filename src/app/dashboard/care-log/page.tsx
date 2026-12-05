import { ErrorPanel, PageHeader } from "@/components/PageHeader";
import { loadGardenPage } from "@/lib/serverGuards";
import { CareLogClient } from "./CareLogClient";

export const dynamic = "force-dynamic";

export default async function CareLogPage() {
  const data = await loadGardenPage();
  if (!data.ok) return <ErrorPanel message={data.error} />;

  return (
    <div className="min-h-screen bg-[#FFF8EE] text-[#26352C] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-3xl border-2 border-[#8FBC96] bg-white/90 px-6 py-5 shadow-sm">
          <PageHeader
            title="Plant Care Log"
            subtitle="One row per plant. Tick a task when you do it — it stays ticked until it's due again, and your plant's mood updates right away."
          />
        </div>
        <CareLogClient initialPlants={data.overview.plants} />
      </div>
    </div>
  );
}