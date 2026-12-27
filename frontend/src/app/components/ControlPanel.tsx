"use client";

import { useSimulationSocket } from "@/app/contexts/SimulationSocketContext";
import { SimulationConfig, useSimulationStore } from "@/app/stores/useSimulationStore";
import { CONFIG } from "@/app/utils/config";

const ranges = [
  { key: "numElevators", label: "Elevators", min: 1, max: 8, step: 1, unit: "" },
  { key: "numFloors", label: "Floors", min: 5, max: 50, step: 1, unit: "" },
  { key: "requestFrequency", label: "New passenger every", min: 500, max: 5000, step: 100, unit: "s" },
] as const;

const scenarios = [
  { key: "normal", label: "Normal traffic" },
  { key: "rush", label: "Morning rush" },
  { key: "stress", label: "Stress test" },
] as const;

export default function ControlPanel() {
  const { config, connected, isRunning, setConfig } = useSimulationStore();
  const { start, stop, reset, updateConfig } = useSimulationSocket();

  function change<K extends keyof SimulationConfig>(key: K, value: SimulationConfig[K]) {
    setConfig({ [key]: value });
    updateConfig(key, value);
  }

  function applyScenario(key: (typeof scenarios)[number]["key"]) {
    const next = CONFIG.scenario[key];
    change("numElevators", next.numElevators);
    change("numFloors", next.numFloors);
    change("requestFrequency", next.requestFrequency);
    change("peakTrafficMode", next.peakTrafficMode);
    if (!isRunning) start();
  }

  return (
    <section className="panel controls" aria-label="Controls">
      <div className="run-buttons">
        <button type="button" className="go" disabled={isRunning || !connected} onClick={start}>
          Start
        </button>
        <button type="button" className="plain" disabled={!isRunning} onClick={stop}>
          Stop
        </button>
        <button type="button" className="plain" disabled={!connected} onClick={reset}>
          Reset
        </button>
      </div>

      <fieldset className="speeds">
        <legend>Speed</legend>
        {[1, 2, 5].map((speed) => (
          <button
            key={speed}
            type="button"
            className="plain"
            aria-pressed={config.simulationSpeed === speed}
            onClick={() => change("simulationSpeed", speed)}
          >
            {speed}x
          </button>
        ))}
      </fieldset>

      {ranges.map(({ key, label, min, max, step, unit }) => (
        <label className="range" key={key}>
          <span>
            {label}
            <output>{unit ? `${(config[key] / 1000).toFixed(1)}${unit}` : config[key]}</output>
          </span>
          <input type="range" min={min} max={max} step={step} value={config[key]} onChange={(event) => change(key, Number(event.target.value))} />
        </label>
      ))}

      <label className="check">
        <input type="checkbox" checked={config.peakTrafficMode} onChange={(event) => change("peakTrafficMode", event.target.checked)} />
        Most people start on floor 1
      </label>

      <fieldset className="scenarios">
        <legend>Try a scenario</legend>
        {scenarios.map(({ key, label }) => (
          <button key={key} type="button" className="plain" onClick={() => applyScenario(key)}>
            {label}
          </button>
        ))}
      </fieldset>
    </section>
  );
}
