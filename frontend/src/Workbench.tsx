
import { useEffect, useState } from "react";
import type { SyntheticEvent } from "react";
import {
  createExperiment,
  deleteExperiment,
  getExperiments,
  updateExperiment,
} from "./api";
import type { Experiment, ExperimentInput } from "./api";

const emptyForm: ExperimentInput = {
  name: "",
  scientist: "",
  sample_id: "",
  temperature_c: 25,
  duration_hours: 1,
};

function Workbench() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [form, setForm] = useState<ExperimentInput>({ ...emptyForm });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    getExperiments()
      .then(data => {
        if (active) setExperiments(data);
      })
      .catch(err => {
        if (active) setError(String(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  function changeField<K extends keyof ExperimentInput>(
    field: K,
    value: ExperimentInput[K]
  ) {
    setForm(previous => ({ ...previous, [field]: value }));
  }

  function startEdit(experiment: Experiment) {
    const { name, scientist, sample_id, temperature_c, duration_hours } = experiment;
    setForm({ name, scientist, sample_id, temperature_c, duration_hours });
    setEditingId(experiment.id);
    setError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ ...emptyForm });
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (editingId === null) {
        const created = await createExperiment(form);
        setExperiments(previous => [...previous, created]);
      } else {
        const updated = await updateExperiment(editingId, form);
        setExperiments(previous =>
          previous.map(item => item.id === editingId ? updated : item)
        );
      }

      cancelEdit();
    } catch (err) {
      setError(String(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this experiment?")) return;

    setError("");

    try {
      await deleteExperiment(id);
      setExperiments(previous => previous.filter(item => item.id !== id));
      if (editingId === id) cancelEdit();
    } catch (err) {
      setError(String(err));
    }
  }

  const filtered = experiments.filter(experiment =>
    [experiment.name, experiment.scientist, experiment.sample_id]
      .some(value => value.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <section>
      <h2>{editingId === null ? "Create Experiment" : `Edit #${editingId}`}</h2>

      <form onSubmit={handleSubmit}>
        <label>
          Experiment name
          <input required maxLength={200} value={form.name}
            onChange={e => changeField("name", e.target.value)} />
        </label>

        <label>
          Scientist
          <input required maxLength={100} value={form.scientist}
            onChange={e => changeField("scientist", e.target.value)} />
        </label>

        <label>
          Sample ID
          <input required maxLength={50} value={form.sample_id}
            onChange={e => changeField("sample_id", e.target.value)} />
        </label>

        <label>
          Temperature (°C)
          <input type="number" required step="any" min="-273.15"
            value={form.temperature_c}
            onChange={e => changeField("temperature_c", e.target.valueAsNumber)} />
        </label>

        <label>
          Duration (hours)
          <input type="number" required min="1" step="1"
            value={form.duration_hours}
            onChange={e => changeField("duration_hours", e.target.valueAsNumber)} />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : editingId === null ? "Create" : "Update"}
        </button>

        {editingId !== null && (
          <button type="button" onClick={cancelEdit} disabled={saving}>
            Cancel
          </button>
        )}
      </form>

      {error && <p role="alert">{error}</p>}

      <h2>Experiments</h2>
      <label>
        Search experiments
        <input value={search} placeholder="Name, scientist or sample"
          onChange={e => setSearch(e.target.value)} />
      </label>

      {loading ? <p>Loading...</p> : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Scientist</th>
                <th>Sample</th><th>Temperature</th><th>Duration</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(experiment => (
                <tr key={experiment.id}>
                  <td>{experiment.id}</td>
                  <td>{experiment.name}</td>
                  <td>{experiment.scientist}</td>
                  <td>{experiment.sample_id}</td>
                  <td>{experiment.temperature_c}°C</td>
                  <td>{experiment.duration_hours}h</td>
                  <td>
                    <button type="button" onClick={() => startEdit(experiment)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(experiment.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p>No matching experiments.</p>}
        </div>
      )}
    </section>
  );
}

export default Workbench;
