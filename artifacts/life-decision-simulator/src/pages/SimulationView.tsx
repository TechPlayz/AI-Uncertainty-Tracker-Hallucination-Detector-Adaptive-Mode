import React, { useState } from "react";
import { useRoute } from "wouter";
import { motion } from "framer-motion";
import { useGetSimulation } from "@workspace/api-client-react";
import { ScenarioCard } from "@/components/ScenarioCard";
import { ChatOverlay } from "@/components/ChatOverlay";
import { Badge } from "@/components/ui/badge";
import { Scenario, SimulationResult } from "@/hooks/use-simulation";

export default function SimulationView() {
  const [, params] = useRoute("/simulations/:id");
  const id = parseInt(params?.id || "0", 10);
  
  const { data: simulation, isLoading, isError } = useGetSimulation(id, {
    query: {
      enabled: !!id,
    }
  });

  const [activeChat, setActiveChat] = useState<{ scenarioName: string, decision: string } | null>(null);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <div className="w-12 h-12 rounded-full border-t-2 border-primary animate-spin" />
      </div>
    );
  }

  if (isError || !simulation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Timeline Lost</h2>
        <p className="text-muted-foreground mb-6">We couldn't locate this simulation in the archives.</p>
      </div>
    );
  }

  let simResult: SimulationResult | null = null;
  try {
    const parsed = JSON.parse(simulation.result);
    simResult = {
      scenarios: Array.isArray(parsed.scenarios) ? parsed.scenarios : Array.isArray(parsed) ? parsed : [],
      overallInsight: parsed.overallInsight || "",
      recommendedScenario: parsed.recommendedScenario || "",
    };
  } catch (e) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <p className="text-destructive">Data corruption in this timeline simulation.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-20 flex-1 flex flex-col">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <div className="mb-12">
          <Badge variant="outline" className="mb-4 bg-primary/10 border-primary/30">Archived Simulation</Badge>
          <h2 className="text-3xl lg:text-4xl font-display font-bold text-foreground mb-4">
            {simulation.decision}
          </h2>
          {simulation.context && (
            <p className="text-muted-foreground max-w-3xl">Context: {simulation.context}</p>
          )}
        </div>

        {simResult.overallInsight && (
          <div className="mb-10 p-6 bg-primary/5 border border-primary/20 rounded-2xl">
            <p className="text-sm font-semibold text-primary mb-2">Overall Insight</p>
            <p className="text-foreground">{simResult.overallInsight}</p>
            {simResult.recommendedScenario && (
              <p className="mt-3 text-sm text-muted-foreground">
                <span className="font-medium text-primary">Recommendation:</span> {simResult.recommendedScenario}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {simResult.scenarios.map((scenario: Scenario, idx: number) => (
            <ScenarioCard 
              key={idx} 
              scenario={scenario} 
              index={idx} 
              onDiveDeeper={() => setActiveChat({ scenarioName: scenario.scenarioName, decision: simulation.decision })}
            />
          ))}
        </div>
      </motion.div>

      <ChatOverlay 
        isOpen={!!activeChat} 
        onClose={() => setActiveChat(null)} 
        scenarioName={activeChat?.scenarioName || ""}
        decisionContext={activeChat?.decision || ""}
      />
    </div>
  );
}
