
import { useEffect, useState } from "react";
import { createExperiment, getExperiments } from "./api";
import type { Experiment, ExperimentInput } from "./api";
import "./App.css";

const emptyForm: ExperimentInput = {
  name: "",
  scientist: "",
  sample_id: "",
  temperature_c: 25,
  duration_hours: 1,
};

function App() {
  const [page, setPage] = useState<"workbench" | "analytics">("workbench");
  const [form, setForm] = useState<ExperimentInput>({ ...emptyForm });
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getExperiments()
      .then((data) => {
        if (active) setExperiments(data);
      })
      .catch((err: unknown) => {
        if (active) setError(String(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const created = await createExperiment(form);
      setExperiments((previous) => [...previous, created]);
      setForm({ ...emptyForm });
    } catch (err) {
      setError(String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>LabFlow</h1>
      <p>Scientific Research Workbench</p>

      <nav>
        <button onClick={() => setPage("workbench")}>Workbench</button>
        <button onClick={() => setPage("analytics")}>Analytics</button>
      </nav>

      {page === "workbench" ? (
        <section>
          <h2>Create Experiment</h2>

          <form onSubmit={handleSubmit}>
            <input
              required
              placeholder="Experiment name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <input
              required
              placeholder="Scientist"
              value={form.scientist}
              onChange={(e) => setForm({ ...form, scientist: e.target.value })}
            />

            <input
              required
              placeholder="Sample ID"
              value={form.sample_id}
              onChange={(e) => setForm({ ...form, sample_id: e.target.value })}
            />

            <label>
              Temperature (°C)
              <input
                type="number"
                step="any"
                min="-273.15"
                required
                value={form.temperature_c}
                onChange={(e) => setForm({
                  ...form,
                  temperature_c: e.target.valueAsNumber
                })}
              />
            </label>

            <label>
              Duration (hours)
              <input
                type="number"
                min="1"
                step="1"
                required
                value={form.duration_hours}
                onChange={(e) => setForm({
                  ...form,
                  duration_hours: e.target.valueAsNumber
                })}
              />
            </label>

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Experiment"}
            </button>
          </form>

          {error && <p role="alert">{error}</p>}

          <h2>Experiments</h2>
          {loading ? <p>Loading...</p> : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Scientist</th>
                  <th>Sample</th>
                  <th>Temperature</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {experiments.map((experiment) => (
                  <tr key={experiment.id}>
                    <td>{experiment.id}</td>
                    <td>{experiment.name}</td>
                    <td>{experiment.scientist}</td>
                    <td>{experiment.sample_id}</td>
                    <td>{experiment.temperature_c}°C</td>
                    <td>{experiment.duration_hours}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ) : (
        <section>
          <h2>Analytics Dashboard</h2>
          <p>We'll connect Databricks analytical results here.</p>
        </section>
      )}
    </main>
  );
}

export default App;
