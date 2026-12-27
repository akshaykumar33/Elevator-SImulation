import Building from "@/app/components/Building";
import ControlPanel from "@/app/components/ControlPanel";
import Header from "@/app/components/Header";
import MetricsPanel from "@/app/components/MetricsPanel";
import RequestQueue from "@/app/components/RequestQueue";
import { SimulationSocketProvider } from "@/app/contexts/SimulationSocketContext";
import { ThemeProvider } from "@/app/contexts/ThemeContext";

export default function Home() {
  return (
    <ThemeProvider>
      <SimulationSocketProvider>
        <main className="sim">
          <Header />
          <div className="layout">
            <ControlPanel />
            <Building />
            <div className="side">
              <MetricsPanel />
              <RequestQueue />
            </div>
          </div>
        </main>
      </SimulationSocketProvider>
    </ThemeProvider>
  );
}
