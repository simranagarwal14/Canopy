import { getAuthUser } from "@/lib/auth";
import { getGardenOverview } from "@/lib/gardenService";
import { getSupportedPlantNames } from "@/lib/plantData";
import { RootlyChat } from "./RootlyChat";

export const dynamic = "force-dynamic";

function CuteRootlyCharacter() {
  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center sm:h-32 sm:w-32">
      {/* Soft sage halo behind Rootly */}
      <div
        aria-hidden="true"
        className="absolute inset-1 rounded-full border-2 border-dashed border-[#8FBC96] bg-[#DCEFE1]/80"
      />

      {/* Animated SVG Potted Plant Character (placeholder before Rive integration) */}
      <svg
        viewBox="0 0 140 140"
        className="relative z-10 h-26 w-26 overflow-visible sm:h-28 sm:w-28"
        role="img"
        aria-label="Cute Rootly potted plant mascot"
      >
        {/* Floating botanical sparkles */}
        <g fill="#8FBC96">
          <circle cx="24" cy="40" r="3">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2.6s" repeatCount="indefinite" />
          </circle>
          <circle cx="116" cy="36" r="3.5">
            <animate attributeName="opacity" values="1;0.35;1" dur="3s" repeatCount="indefinite" />
          </circle>
          <path d="M112 66 l2.5 5 l5 2.5 l-5 2.5 l-2.5 5 l-2.5-5 l-5-2.5 l5-2.5 z" fill="#315C46" opacity="0.55">
            <animateTransform
              attributeName="transform"
              type="scale"
              values="0.85;1.1;0.85"
              additive="sum"
              dur="2.8s"
              repeatCount="indefinite"
            />
          </path>
        </g>

        {/* Swaying stem & sprout leaves */}
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="-3 70 68; 3 70 68; -3 70 68"
            dur="3.6s"
            repeatCount="indefinite"
          />
          {/* Stem */}
          <path
            d="M70 68 C70 54, 70 46, 70 36"
            stroke="#315C46"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Left big leaf */}
          <path
            d="M70 46 C50 32, 34 38, 38 52 C42 62, 58 58, 70 48 Z"
            fill="#8FBC96"
            stroke="#315C46"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M66 47 C55 45, 48 47, 43 50" stroke="#315C46" strokeWidth="2" strokeLinecap="round" fill="none" />

          {/* Right big leaf */}
          <path
            d="M70 42 C90 26, 106 34, 102 48 C98 58, 82 54, 70 44 Z"
            fill="#8FBC96"
            stroke="#315C46"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M74 43 C85 41, 92 43, 97 46" stroke="#315C46" strokeWidth="2" strokeLinecap="round" fill="none" />

          {/* Tiny top baby leaf */}
          <path
            d="M70 36 C64 22, 76 18, 78 28 C79 33, 74 36, 70 36 Z"
            fill="#DCEFE1"
            stroke="#315C46"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>

        {/* Soil mound */}
        <ellipse cx="70" cy="69" rx="31" ry="7" fill="#5A4636" stroke="#315C46" strokeWidth="2.5" />

        {/* Cozy terracotta/cream pot rim */}
        <rect
          x="35"
          y="67"
          width="70"
          height="13"
          rx="6.5"
          fill="#F5DFC4"
          stroke="#315C46"
          strokeWidth="3"
        />

        {/* Pot body */}
        <path
          d="M41 80 L99 80 L92 117 C91 122, 87 125, 82 125 L58 125 C53 125, 49 122, 48 117 Z"
          fill="#EBC79E"
          stroke="#315C46"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Subtle pot belly highlight */}
        <path
          d="M48 86 L52 114"
          stroke="#FFF8EE"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Cute blinking eyes */}
        <g fill="#315C46">
          <ellipse cx="58" cy="96" rx="3.4" ry="4">
            <animate attributeName="ry" values="4;4;0.5;4;4" keyTimes="0;0.46;0.5;0.54;1" dur="4s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="82" cy="96" rx="3.4" ry="4">
            <animate attributeName="ry" values="4;4;0.5;4;4" keyTimes="0;0.46;0.5;0.54;1" dur="4s" repeatCount="indefinite" />
          </ellipse>
          {/* Eye shine dots */}
          <circle cx="57" cy="94.5" r="1.2" fill="#FFF8EE" />
          <circle cx="81" cy="94.5" r="1.2" fill="#FFF8EE" />
        </g>

        {/* Rosy cheeks */}
        <ellipse cx="50" cy="102" rx="4.5" ry="2.6" fill="#E8927C" opacity="0.65" />
        <ellipse cx="90" cy="102" rx="4.5" ry="2.6" fill="#E8927C" opacity="0.65" />

        {/* Happy little smile */}
        <path
          d="M64 102 Q70 108 76 102"
          stroke="#315C46"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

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

  const supported = getSupportedPlantNames();
  const uniqueMyPlants = Array.from(new Set(myPlants));

  return (
    <div className="min-h-screen bg-[#FFF8EE] px-4 py-6 text-[#26352C] md:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Decorated Rootly Hero Header Banner */}
        <section className="relative overflow-hidden rounded-3xl border-2 border-[#8FBC96] bg-gradient-to-br from-[#FFF8EE] via-[#DCEFE1]/55 to-[#DCEFE1] px-6 py-5 shadow-sm sm:px-8 sm:py-6">
          {/* Decorative corner leaf watermarks */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 text-[#8FBC96]/30"
          >
            <path
              d="M110 10 C60 15, 25 50, 20 100 C70 95, 105 60, 110 10 Z"
              fill="currentColor"
            />
            <path
              d="M105 15 C75 45, 50 70, 25 95"
              stroke="#315C46"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.45"
            />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="pointer-events-none absolute -bottom-5 -left-5 h-24 w-24 rotate-180 text-[#8FBC96]/25"
          >
            <path d="M90 10 C45 15, 15 45, 10 90 C55 85, 85 55, 90 10 Z" fill="currentColor" />
          </svg>

          <div className="relative z-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              {/* Cute Animated Rootly Character */}
              <CuteRootlyCharacter />

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8FBC96] bg-[#FFF8EE] px-3 py-0.5 text-xs font-bold tracking-wide text-[#315C46]">
                    🌱 Canopy Garden Companion
                  </span>
                  <span className="inline-flex items-center rounded-full bg-[#315C46] px-2.5 py-0.5 text-xs font-semibold text-[#FFF8EE]">
                    {supported.length} Plants Ready
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-[#315C46] sm:text-3xl">
                  Rootly
                </h1>

                <p className="max-w-2xl text-sm leading-relaxed text-[#26352C]/85 sm:text-base">
                  Your cozy plant-care helper. Rootly answers from Canopy&apos;s plant guide — if something isn&apos;t in there yet, it will tell you honestly.
                </p>

                {/* Decorative Garden Quick-Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {["💧 Watering", "☀️ Sunlight", "🌿 Manure & Soil", "🩺 Leaf Health"].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#8FBC96]/80 bg-[#FFF8EE]/90 px-2.5 py-0.5 text-xs font-medium text-[#315C46]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Rootly Chat Card */}
        <RootlyChat
          supported={supported}
          myPlants={uniqueMyPlants}
          aiConfigured={Boolean(process.env.OPENAI_API_KEY?.trim())}
        />
      </div>
    </div>
  );
}