"use client";

import { CSSProperties } from "react";
import { useSimulationSocket } from "@/app/contexts/SimulationSocketContext";
import { useSimulationStore } from "@/app/stores/useSimulationStore";

const arrows = { up: "↑", down: "↓", idle: "" } as const;

export default function Building() {
  const { config, connected, elevators, requests } = useSimulationStore();
  const { handleFloorRequest } = useSimulationSocket();

  const floors = Array.from({ length: config.numFloors }, (_, index) => config.numFloors - index);
  const floorHeight = Math.round(Math.min(58, Math.max(30, 640 / config.numFloors)));

  const riding = new Set(elevators.flatMap((elevator) => elevator.people.map((person) => person.id)));
  const waiting = new Map<number, number>();
  for (const request of requests) {
    if (request.completed || riding.has(request.person?.id)) continue;
    waiting.set(request.originFloor, (waiting.get(request.originFloor) ?? 0) + 1);
  }

  return (
    <section className="panel building" aria-label="Building" style={{ "--fh": `${floorHeight}px` } as CSSProperties}>
      {!connected && (
        <p className="waking" role="status">
          Waking the simulation server. This can take a minute.
        </p>
      )}
      <div className="building-scroll" tabIndex={0} role="group" aria-label="Floors and elevators">
        <div className="building-body">
          <div>
            {floors.map((floor) => (
              <div className="floor" key={floor}>
                <strong>{floor}</strong>
                <button
                  type="button"
                  disabled={floor === config.numFloors}
                  aria-label={`Call an elevator going up from floor ${floor}`}
                  onClick={() => handleFloorRequest(floor, "up")}
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={floor === 1}
                  aria-label={`Call an elevator going down from floor ${floor}`}
                  onClick={() => handleFloorRequest(floor, "down")}
                >
                  ↓
                </button>
                {waiting.has(floor) && (
                  <span className="waiting" title={`${waiting.get(floor)} waiting on floor ${floor}`}>
                    {waiting.get(floor)}
                    <span className="sr-only"> waiting</span>
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="shafts">
            {elevators.map((elevator) => (
              <div className="shaft" key={elevator.id}>
                <div
                  className={`car ${elevator.doorState === "open" || elevator.doorState === "opening" ? "open" : ""}`}
                  style={{ "--at": elevator.currentFloor } as CSSProperties}
                >
                  <div className="cabin">
                    <span>
                      {arrows[elevator.direction]}
                      {elevator.people.length}/{elevator.capacity}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
