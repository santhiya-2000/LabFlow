
export interface ExperimentInput {
  name: string;
  scientist: string;
  sample_id: string;
  temperature_c: number;
  duration_hours: number;
}

export interface Experiment extends ExperimentInput {
  id: number;
  created_at: string;
}

const API_BASE = "/api";

export async function getExperiments(): Promise<Experiment[]> {
  const response = await fetch(`${API_BASE}/experiments`);

  if (!response.ok) {
    throw new Error(`Unable to load experiments: ${response.status}`);
  }

  return response.json();
}

export async function createExperiment(
  data: ExperimentInput
): Promise<Experiment> {
  const response = await fetch(`${API_BASE}/experiments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Unable to create experiment: ${response.status}`);
  }

  return response.json();
}
