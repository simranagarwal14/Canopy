import { PageHeader } from "@/components/PageHeader";
import { getAuthUser } from "@/lib/auth";
import { getGardenOverview } from "@/lib/gardenService";
import { getSupportedPlantNames } from "@/lib/plantData";
import { RootlyChat } from "./RootlyChat";

export const dynamic = "force-dynamic";

export default async function RootlyPage() {
  const user = await getAuthUser();
  let myPlants: string[] = [];
  if (user) {
    try {
      const overview = await getGardenOverview(user.email);
      myPlants = overview?.plants.map((p) => p.species) ?? [];
    } catch {
      myPlants = [];
    }
  }

  return (
    <div className="min-h-screen bg-[#FFF8EE] text-[#26352C] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-3xl border-2 border-[#8FBC96] bg-white/95 px-6 py-5 shadow-sm">
          <PageHeader
            title="Rootly"
            subtitle="Your plant-care helper. Rootly only answers from Canopy's plant file — if something isn't in there yet, it will say so."
          />
        </div>

        <div className="rounded-3xl border-2 border-[#8FBC96] bg-[#DCEFE1]/40 p-4 md:p-6 shadow-sm">
          <RootlyChat
            supported={getSupportedPlantNames()}
            myPlants={Array.from(new Set(myPlants))}
            aiConfigured={Boolean(process.env.OPENAI_API_KEY?.trim())}
          />
        </div>
      </div>
    </div>
  );
}