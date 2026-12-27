"use client";

import { useSimulationStore } from "@/app/stores/useSimulationStore";

export default function MetricsPanel() {
  const { metrics, elevators } = useSimulationStore();
  const fill = elevators.length
    ? (elevators.reduce((sum, elevator) => sum + elevator.people.length / elevator.capacity, 0) / elevators.length) * 100
    : 0;

  const rows = [
    ["Average wait", `${metrics.avgWaitTime.toFixed(1)}s`],
    ["Longest wait now", `${metrics.maxWaitTime.toFixed(1)}s`],
    ["Average trip", `${metrics.avgTravelTime.toFixed(1)}s`],
    ["Seats in use", `${fill.toFixed(0)}%`],
    ["Requests", metrics.totalRequests],
    ["Completed", metrics.completedRequests],
  ];

  return (
    <section className="panel">
      <h2>Performance</h2>
      <dl className="metrics">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
