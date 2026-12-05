"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Sparkles,
  Sun,
  Sprout,
} from "lucide-react";

interface CareLogClientProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialPlants: any[];
}

interface PlantRowState {
  id: string;
  name: string;
  zone: string;
  mood: string;
  waterDone: boolean;
  sunDone: boolean;
  feedDone: boolean;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function normalizePlant(plant: any, index: number): PlantRowState {
  return {
    id: String(plant?.id ?? plant?._id ?? index + 1),
    name: String(plant?.name ?? plant?.plantName ?? `Plant ${index + 1}`),
    zone: String(plant?.zone ?? plant?.location ?? "Balcony"),
    mood: String(plant?.mood ?? plant?.status ?? "Okay"),
    waterDone: Boolean(plant?.waterDone ?? plant?.wateredToday ?? false),
    sunDone: Boolean(plant?.sunDone ?? plant?.sunChecked ?? false),
    feedDone: Boolean(plant?.feedDone ?? plant?.fertilized ?? false),
  };
}

function computeMoodLabel(row: PlantRowState): string {
  const doneCount = [row.waterDone, row.sunDone, row.feedDone].filter(Boolean).length;
  if (doneCount === 3) return "Thriving";
  if (doneCount === 2) return "Happy";
  if (doneCount === 1) return "Okay";
  return "Needs Care";
}

export function CareLogClient({ initialPlants }: CareLogClientProps) {
  const [plants, setPlants] = useState<PlantRowState[]>(() =>
    (initialPlants ?? []).map(normalizePlant)
  );

  // Calendar state (defaults to November 24, 2026)
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(10); // 0-indexed: 10 = November
  const [selectedDay, setSelectedDay] = useState<number>(24);

  const monthLabel = useMemo(() => {
    return new Date(currentYear, currentMonth, 1).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [currentYear, currentMonth]);

  const selectedDateFormatted = useMemo(() => {
    const safeDay = Math.min(selectedDay, new Date(currentYear, currentMonth + 1, 0).getDate());
    return new Date(currentYear, currentMonth, safeDay).toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [currentYear, currentMonth, selectedDay]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [currentYear, currentMonth]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const toggleCareTask = (plantId: string, field: "waterDone" | "sunDone" | "feedDone") => {
    setPlants((prev) =>
      prev.map((p) => {
        if (p.id !== plantId) return p;
        const updated = { ...p, [field]: !p[field] };
        return { ...updated, mood: computeMoodLabel(updated) };
      })
    );
  };

  const totalChecks = plants.length * 3;
  const completedChecks = plants.reduce(
    (sum, p) => sum + (p.waterDone ? 1 : 0) + (p.sunDone ? 1 : 0) + (p.feedDone ? 1 : 0),
    0
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT / MAIN (8 cols): Date Bar + One Row Per Plant Care Log */}
      <div className="lg:col-span-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#8FBC96] bg-white px-4 py-3 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#DCEFE1]/70 px-3 py-1.5 text-xs font-extrabold text-[#315C46]">
            <CalendarIcon className="h-4 w-4" />
            <span>{selectedDateFormatted}</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-extrabold text-[#315C46]">
            <Sparkles className="h-4 w-4" />
            <span>
              {completedChecks} of {totalChecks} tasks ticked
            </span>
          </div>
        </div>

        {plants.length === 0 ? (
          <div className="rounded-3xl border-2 border-[#8FBC96] bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-bold text-[#26352C]">No plants found for this care log yet.</p>
            <p className="text-xs text-[#4B6356] mt-1">
              Add plants to your garden to tick off watering, sunlight, and feeding tasks.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {plants.map((plant) => (
              <div
                key={plant.id}
                className="rounded-3xl border-2 border-[#8FBC96] bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  {/* Plant Name, Zone & Live Mood */}
                  <div className="min-w-[170px]">
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold text-[#26352C]">{plant.name}</h2>
                      <span className="rounded-full bg-[#DCEFE1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#315C46]">
                        {plant.mood}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#4B6356] mt-0.5">{plant.zone}</p>
                  </div>

                  {/* Tickable Care Buttons: Water, Sun, Feed */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleCareTask(plant.id, "waterDone")}
                      className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-extrabold transition-all ${
                        plant.waterDone
                          ? "border-[#315C46] bg-[#DCEFE1] text-[#26352C]"
                          : "border-[#8FBC96]/70 bg-[#FFF8EE] text-[#26352C] hover:bg-[#DCEFE1]/40"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Droplets className="h-4 w-4 text-sky-600" />
                        <span>Water</span>
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          plant.waterDone
                            ? "border-[#315C46] bg-[#315C46] text-white"
                            : "border-[#8FBC96] bg-white"
                        }`}
                      >
                        {plant.waterDone && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCareTask(plant.id, "sunDone")}
                      className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-extrabold transition-all ${
                        plant.sunDone
                          ? "border-[#315C46] bg-[#DCEFE1] text-[#26352C]"
                          : "border-[#8FBC96]/70 bg-[#FFF8EE] text-[#26352C] hover:bg-[#DCEFE1]/40"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Sun className="h-4 w-4 text-amber-500" />
                        <span>Sun</span>
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          plant.sunDone
                            ? "border-[#315C46] bg-[#315C46] text-white"
                            : "border-[#8FBC96] bg-white"
                        }`}
                      >
                        {plant.sunDone && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCareTask(plant.id, "feedDone")}
                      className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-extrabold transition-all ${
                        plant.feedDone
                          ? "border-[#315C46] bg-[#DCEFE1] text-[#26352C]"
                          : "border-[#8FBC96]/70 bg-[#FFF8EE] text-[#26352C] hover:bg-[#DCEFE1]/40"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Sprout className="h-4 w-4 text-emerald-700" />
                        <span>Feed</span>
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                          plant.feedDone
                            ? "border-[#315C46] bg-[#315C46] text-white"
                            : "border-[#8FBC96] bg-white"
                        }`}
                      >
                        {plant.feedDone && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT (4 cols): Calendar Card Inspired by the Care Log Mockup */}
      <div className="lg:col-span-4 rounded-3xl border-2 border-[#8FBC96] bg-[#DCEFE1]/55 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 text-[#315C46] hover:bg-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <h3 className="text-sm font-extrabold text-[#26352C]">{monthLabel}</h3>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 text-[#315C46] hover:bg-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-extrabold text-[#4B6356] mb-2">
          {WEEKDAYS.map((day, idx) => (
            <div key={idx}>{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold">
          {calendarCells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} className="h-9" />;
            const isSelected = day === selectedDay;
            const hasCareDot = day % 3 === 0 || day === 24;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`relative flex flex-col items-center justify-center h-9 rounded-xl transition-all ${
                  isSelected
                    ? "bg-[#315C46] text-white font-extrabold shadow-sm"
                    : "bg-white/75 text-[#26352C] hover:bg-white"
                }`}
              >
                <span>{day}</span>
                {hasCareDot && (
                  <span
                    className={`h-1 w-1 rounded-full mt-0.5 ${
                      isSelected ? "bg-[#DCEFE1]" : "bg-[#315C46]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl bg-white/85 border border-[#8FBC96]/60 p-3 text-xs text-[#4B6356]">
          <span className="font-extrabold text-[#315C46]">Selected day:</span>{" "}
          {selectedDateFormatted}
        </div>
      </div>
    </div>
  );
}