
import { useEffect, useState } from "react";
import { getAnalytics } from "./api";
import type { ExperimentMetric } from "./api";

function Analytics() {
  const [metrics, setMetrics] = useState<ExperimentMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getAnalytics()
      .then(data => {
        if (active) setMetrics(data);
      })
      .catch(err => {
        if (active) setError(String(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const experimentCount = new Set(
    metrics.map(item => item.experiment_id)
  ).size;

  const totalReadings = metrics.reduce(
    (sum, item) => sum + item.reading_count,
    0
  );

  const measurementTypes = new Set(
    metrics.map(item => item.measurement_type)
  ).size;

  // Scale bars independently for visual comparison.
  // Bars compare only values with the same type and unit.
  const getBarWidth = (item: ExperimentMetric) => {
    const comparable = metrics.filter(
      row =>
        row.measurement_type === item.measurement_type &&
        row.measurement_unit === item.measurement_unit
    );

    const max = Math.max(
      0,
      ...comparable.map(row => row.avg_value)
    );

    if (max <= 0 || item.avg_value <= 0) return 0;
    return (item.avg_value / max) * 100;
  };

  if (loading) return <p>Loading analytics...</p>;
  if (error) return <p role="alert">{error}</p>;

  return (
    <section>
      <h2>Scientific Analytics Dashboard</h2>
      <p>Source: Databricks Gold snapshot</p>

      <div className="kpi-grid">
        <article className="kpi-card">
          <h3>Experiments</h3>
          <strong>{experimentCount}</strong>
        </article>

        <article className="kpi-card">
          <h3>Total Readings</h3>
          <strong>{totalReadings}</strong>
        </article>

        <article className="kpi-card">
          <h3>Measurement Types</h3>
          <strong>{measurementTypes}</strong>
        </article>
      </div>

      <h3>Average Measurements</h3>
      <p>
        Bars are normalized within each measurement type
        and unit. Bar lengths from different groups
        are not comparable.
      </p>

      {metrics.length === 0 && <p>No analytics data available.</p>}

      <div className="chart-list">
        {metrics.map(item => (
          <div
            className="chart-row"
            key={`${item.experiment_id}-${item.measurement_type}-${item.measurement_unit}`}
          >
            <div>
              <strong>{item.experiment_name}</strong>
              <small>
                {item.measurement_type} ({item.measurement_unit})
              </small>
            </div>

            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${getBarWidth(item)}%` }}
              />
            </div>

            <strong>
              {item.avg_value.toFixed(2)} {item.measurement_unit}
            </strong>
          </div>
        ))}
      </div>

      <h3>Detailed Results</h3>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Experiment</th>
              <th>Scientist</th>
              <th>Measurement</th>
              <th>Readings</th>
              <th>Average</th>
              <th>Min</th>
              <th>Max</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map(item => (
              <tr
                key={`${item.experiment_id}-${item.measurement_type}-${item.measurement_unit}`}
              >
                <td>{item.experiment_name}</td>
                <td>{item.scientist}</td>
                <td>{item.measurement_type}</td>
                <td>{item.reading_count}</td>
                <td>{item.avg_value.toFixed(2)} {item.measurement_unit}</td>
                <td>{item.min_value.toFixed(2)}</td>
                <td>{item.max_value.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Analytics;
