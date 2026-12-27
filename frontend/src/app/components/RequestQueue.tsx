"use client";

import { useSimulationStore } from "@/app/stores/useSimulationStore";

export default function RequestQueue() {
  const { requests } = useSimulationStore();
  const shown = requests.slice(0, 8);

  return (
    <section className="panel">
      <h2>Request queue</h2>
      {shown.length === 0 ? (
        <p className="soft">No one is waiting. Start the simulation, or call an elevator from any floor.</p>
      ) : (
        <ul className="queue">
          {shown.map((request) => (
            <li key={request.id}>
              <span>
                Floor {request.originFloor} to {request.destinationFloor}
              </span>
              <strong>{request.assigned && request.elevatorId !== null ? `E${request.elevatorId + 1}` : ""}</strong>
              <span className="soft">{(request.waitTime / 1000).toFixed(0)}s</span>
            </li>
          ))}
        </ul>
      )}
      {requests.length > shown.length && <p className="soft">and {requests.length - shown.length} more</p>}
    </section>
  );
}
