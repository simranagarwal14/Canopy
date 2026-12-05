import { evaluatePlantHealth } from "./healthAlgorithm";
import { getPlantSpeciesData } from "./plantData";
import type { AuthedUser } from "./auth";
import type { GardenOverview } from "./gardenService";
import type { PlantView, TaskType } from "./types";

export { isDevAuthBypass } from "./devAuthFlag";

export const MOCK_AUTH_USER: AuthedUser = {
  id: "dev-user-00000000-0000-4000-8000-000000000001",
  email: "dev@canopy.local",
  name: "Dev Gardener",
};

const DAY_MS = 86_400_000;
const daysAgo = (days: number): Date => new Date(Date.now() - days * DAY_MS);

interface MockPlantRecord {
  id: string;
  name: string;
  species: string;
  growthStage: string;
  createdAt: Date;
  lastWatered: Date | null;
  lastSunMoved: Date | null;
  lastFertilized: Date | null;
}

interface MockCareEntry {
  id: string;
  plantId: string;
  taskType: TaskType;
  completed: boolean;
  timestamp: Date;
}

interface MockGardenRecord {
  id: string;
  humidity: string;
  sunlight: string;
  soiltype: string;
  placement: string;
}

const mockGarden: MockGardenRecord = {
  id: "dev-garden-1",
  humidity: "tropical-humid",
  sunlight: "bright-indirect",
  soiltype: "alluvial",
  placement: "balcony",
};

let mockPlants: MockPlantRecord[] = [
  {
    id: "dev-plant-cactus",
    name: "Spike",
    species: "Cactus",
    growthStage: "Mature",
    createdAt: daysAgo(40),
    lastWatered: daysAgo(4),
    lastSunMoved: daysAgo(2),
    lastFertilized: daysAgo(20),
  },
  {
    id: "dev-plant-neem",
    name: "Nimbu",
    species: "Neem",
    growthStage: "Sprout",
    createdAt: daysAgo(18),
    lastWatered: daysAgo(2),
    lastSunMoved: daysAgo(6),
    lastFertilized: daysAgo(10),
  },
  {
    id: "dev-plant-rose",
    name: "Gulab",
    species: "Rose",
    growthStage: "Mature",
    createdAt: daysAgo(25),
    lastWatered: daysAgo(5),
    lastSunMoved: daysAgo(8),
    lastFertilized: daysAgo(22),
  },
];

let mockCareLogs: MockCareEntry[] = [
  { id: "dev-log-1", plantId: "dev-plant-cactus", taskType: "water", completed: true, timestamp: daysAgo(4) },
  { id: "dev-log-2", plantId: "dev-plant-neem", taskType: "water", completed: true, timestamp: daysAgo(2) },
  { id: "dev-log-3", plantId: "dev-plant-rose", taskType: "water", completed: true, timestamp: daysAgo(5) },
];

let plantSeq = 4;
let logSeq = 4;

function toPlantView(plant: MockPlantRecord, now: Date = new Date()): PlantView {
  const health = evaluatePlantHealth(plant, now);
  return {
    id: plant.id,
    name: plant.name,
    species: plant.species,
    growthStage: plant.growthStage,
    healthState: health.state,
    createdAt: plant.createdAt.toISOString(),
    lastWatered: plant.lastWatered?.toISOString() ?? null,
    lastSunMoved: plant.lastSunMoved?.toISOString() ?? null,
    lastFertilized: plant.lastFertilized?.toISOString() ?? null,
    health,
  };
}

const TIMESTAMP_FIELD = {
  water: "lastWatered",
  sunlight: "lastSunMoved",
  soil: "lastFertilized",
} as const satisfies Record<TaskType, keyof MockPlantRecord>;

export function getMockGardenOverview(): GardenOverview {
  return {
    garden: { ...mockGarden },
    plants: mockPlants.map((p) => toPlantView(p)),
  };
}

export function addMockPlant(input: { name: string; species: string; growthStage: string }): PlantView {
  const plant: MockPlantRecord = {
    id: `dev-plant-${plantSeq++}`,
    name: input.name,
    species: input.species,
    growthStage: input.growthStage,
    createdAt: new Date(),
    lastWatered: null,
    lastSunMoved: null,
    lastFertilized: null,
  };
  mockPlants = [...mockPlants, plant];
  return toPlantView(plant);
}

export function deleteMockPlant(id: string): { id: string; name: string } | null {
  const plant = mockPlants.find((p) => p.id === id);
  if (!plant) return null;
  mockPlants = mockPlants.filter((p) => p.id !== id);
  mockCareLogs = mockCareLogs.filter((l) => l.plantId !== id);
  return { id: plant.id, name: plant.name };
}

export function applyMockCareLog(input: {
  plantId: string;
  task: TaskType;
  action: "complete" | "undo";
}): { error?: string; status?: number; plant?: PlantView; timestamp?: string | null } {
  const plant = mockPlants.find((p) => p.id === input.plantId);
  if (!plant) return { error: "Plant not found.", status: 404 };
  if (toPlantView(plant).healthState === "dead") {
    return { error: "This plant has died. Delete it and plant a new one.", status: 409 };
  }

  const field = TIMESTAMP_FIELD[input.task];
  const now = new Date();

  if (input.action === "complete") {
    plant[field] = now;
    mockCareLogs = [
      ...mockCareLogs,
      { id: `dev-log-${logSeq++}`, plantId: plant.id, taskType: input.task, completed: true, timestamp: now },
    ];
    return { plant: toPlantView(plant, now), timestamp: now.toISOString() };
  }

  const completed = mockCareLogs
    .filter((l) => l.plantId === plant.id && l.taskType === input.task && l.completed)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  const latest = completed[0];
  if (!latest) return { error: "There's nothing to undo for this task.", status: 409 };
  latest.completed = false;
  const previous = completed[1]?.timestamp ?? null;
  plant[field] = previous;
  return { plant: toPlantView(plant, now), timestamp: null };
}

export function updateMockGarden(input: {
  humidity: string;
  sunlight: string;
  soiltype: string;
  placement: string;
  plantSpecies?: string | null;
}): { gardenId: string; plantId: string | null; plantCreated: boolean } {
  mockGarden.humidity = input.humidity;
  mockGarden.sunlight = input.sunlight;
  mockGarden.soiltype = input.soiltype;
  mockGarden.placement = input.placement;

  let plantId: string | null = null;
  let plantCreated = false;
  if (input.plantSpecies) {
    const species = getPlantSpeciesData(input.plantSpecies);
    if (species) {
      const created = addMockPlant({ name: species.name, species: species.name, growthStage: "Sprout" });
      plantId = created.id;
      plantCreated = true;
    }
  }
  return { gardenId: mockGarden.id, plantId, plantCreated };
}
