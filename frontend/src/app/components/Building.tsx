"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";
import { useSimulationSocket } from "@/app/contexts/SimulationSocketContext";
import { ElevatorSnapshot, useSimulationStore } from "@/app/stores/useSimulationStore";
import PersonFigure from "@/app/components/PersonFigure";

const arrows = { up: "↑", down: "↓", idle: "" } as const;

const walkTime = 900;

interface Walker {
  key: string;
  id: string;
  floor: number;
  lift: number;
  leaving: boolean;
}

/** Compares two updates from the server and returns everyone who has just stepped in or out of a lift. */
function useWalkers(elevators: ElevatorSnapshot[]) {
  const before = useRef<ElevatorSnapshot[]>([]);
  const [walkers, setWalkers] = useState<Walker[]>([]);

  useEffect(() => {
    const previous = before.current;
    before.current = elevators;
    if (previous.length !== elevators.length) return;

    const moved = elevators.flatMap((elevator, lift) => {
      const was = new Set(previous[lift].people.map((person) => person.id));
      const now = new Set(elevator.people.map((person) => person.id));
      const walk = (id: string, floor: number, leaving: boolean) => ({ key: `${id}-${leaving}`, id, floor, lift, leaving });
      return [
        ...elevator.people.filter(({ id }) => !was.has(id)).map((person) => walk(person.id, person.currentFloor, false)),
        // A reset empties every lift at once. Only people who reached their floor walk out.
        ...previous[lift].people
          .filter(({ id, destinationFloor }) => !now.has(id) && destinationFloor === previous[lift].currentFloor)
          .map((person) => walk(person.id, person.destinationFloor, true)),
      ];
    });
    if (moved.length === 0) return;

    setWalkers((current) => [...current, ...moved]);
    const done = new Set(moved.map(({ key }) => key));
    setTimeout(() => setWalkers((current) => current.filter(({ key }) => !done.has(key))), walkTime);
  }, [elevators]);

  return walkers;
}

export default function Building() {
  const { config, connected, elevators, requests } = useSimulationStore();
  const { handleFloorRequest } = useSimulationSocket();

  const floors = Array.from({ length: config.numFloors }, (_, index) => config.numFloors - index);
  const floorHeight = Math.round(Math.min(58, Math.max(30, 640 / config.numFloors)));

  const walkers = useWalkers(elevators);

  const riding = new Set(elevators.flatMap((elevator) => elevator.people.map((person) => person.id)));
  const waiting = new Map<number, string[]>();
  for (const request of requests) {
    if (request.completed || riding.has(request.person?.id)) continue;
    waiting.set(request.originFloor, [...(waiting.get(request.originFloor) ?? []), request.person?.id ?? request.id]);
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
                  <>
                    <span className="crowd">
                      {waiting.get(floor)?.slice(0, 10).map((id) => (
                        <PersonFigure key={id} id={id} />
                      ))}
                    </span>
                    <span className="waiting" title={`${waiting.get(floor)?.length} waiting on floor ${floor}`}>
                      {waiting.get(floor)?.length}
                      <span className="sr-only"> waiting</span>
                    </span>
                  </>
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
                    <span className="load">
                      {arrows[elevator.direction]}
                      {elevator.people.length}/{elevator.capacity}
                    </span>
                    <span className="riders">
                      {elevator.people.map((person) => (
                        <PersonFigure key={person.id} id={person.id} />
                      ))}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {walkers.map(({ key, id, floor, lift, leaving }) => (
            <span
              className={`walker ${leaving ? "leaving" : ""}`}
              key={key}
              style={{ "--at": floor, "--lane": (lift + 0.5) / elevators.length } as CSSProperties}
            >
              <PersonFigure id={id} walking />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
