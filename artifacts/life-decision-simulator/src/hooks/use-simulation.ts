import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getListSimulationsQueryKey } from "@workspace/api-client-react";

export interface Scenario {
  scenarioName: string;
  probability: number;
  timelineYears: string;
  shortTermOutcome: string;
  midTermOutcome: string;
  longTermOutcome: string;
  keyRisks: string[];
  keyBenefits: string[];
  overallScore: number;
  recommendation: string;
  emotionalJourney?: string;
  financialImpact?: string;
}

export interface SimulationResult {
  scenarios: Scenario[];
  overallInsight: string;
  recommendedScenario: string;
}

export function useSimulationStream() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const simulate = async (payload: { decision: string; context?: string; riskTolerance?: string }) => {
    setIsSimulating(true);
    setError(null);
    setStatusMessage("Initializing simulation...");
    setResult(null);

    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Failed to start simulation");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6).trim();
              if (!dataStr || dataStr === "[DONE]") continue;

              try {
                const data = JSON.parse(dataStr);

                if (data.status === "thinking" || data.status === "simulating" || data.status === "processing") {
                  setStatusMessage(data.message || "Processing...");
                }

                if (data.status === "done" && data.result) {
                  const parsed = data.result;
                  const simResult: SimulationResult = {
                    scenarios: Array.isArray(parsed.scenarios) ? parsed.scenarios : [],
                    overallInsight: parsed.overallInsight || "",
                    recommendedScenario: parsed.recommendedScenario || "",
                  };
                  setResult(simResult);
                  queryClient.invalidateQueries({ queryKey: getListSimulationsQueryKey() });
                }

                if (data.status === "error") {
                  setError(data.message || "Simulation failed. Please try again.");
                }
              } catch (e) {
                // Ignore partial JSON parse errors
              }
            }
          }
        }
      }
    } catch (err: any) {
      setError(err.message || "An unexpected anomaly occurred.");
    } finally {
      setIsSimulating(false);
    }
  };

  return { simulate, isSimulating, statusMessage, result, error };
}
