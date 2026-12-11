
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
    throw new Error(`Fetch failed: ${response.status}`);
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
    throw new Error(`Create failed: ${response.status}`);
  }

  return response.json();
}

export async function updateExperiment(
  id: number,
  data: ExperimentInput
): Promise<Experiment> {
  const response = await fetch(`${API_BASE}/experiments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Update failed: ${response.status}`);
  }

  return response.json();
}

export async function deleteExperiment(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/experiments/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Delete failed: ${response.status}`);
  }
}


export interface ExperimentMetric {
  experiment_id: number;
  experiment_name: string;
  scientist: string;
  sample_id: string;
  measurement_type: string;
  measurement_unit: string;
  reading_count: number;
  avg_value: number;
  min_value: number;
  max_value: number;
}

export async function getAnalytics(): Promise<ExperimentMetric[]> {
  const response = await fetch(`${API_BASE}/analytics/summary`);

  if (!response.ok) {
    throw new Error(`Analytics request failed: ${response.status}`);
  }

  return response.json();
}
