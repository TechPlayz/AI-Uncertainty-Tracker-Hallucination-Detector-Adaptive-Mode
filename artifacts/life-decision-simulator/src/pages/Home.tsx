import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Network, Sparkles, BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { LoadingSimulation } from "@/components/LoadingSimulation";
import { ScenarioCard } from "@/components/ScenarioCard";
import { ChatOverlay } from "@/components/ChatOverlay";
import { useSimulationStream, Scenario } from "@/hooks/use-simulation";

const formSchema = z.object({
  decision: z.string().min(10, "Please describe the decision in more detail."),
  context: z.string().optional(),
  riskTolerance: z.enum(["low", "medium", "high"]),
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const { simulate, isSimulating, statusMessage, result, error } = useSimulationStream();
  const [activeChat, setActiveChat] = useState<{ scenarioName: string, decision: string } | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      decision: "",
      context: "",
      riskTolerance: "medium",
    }
  });

  const onSubmit = async (data: FormValues) => {
    await simulate(data);
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-20 flex-1 flex flex-col">
      <AnimatePresence mode="wait">
        {!isSimulating && !result && (
          <motion.div 
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-3xl mx-auto flex flex-col items-center"
          >
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-6 py-1.5 px-4 bg-primary/10 border-primary/30 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 mr-2 text-primary" /> AI Timeline Engine
              </Badge>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-black tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-br from-white via-primary-foreground to-muted">
                Simulate your future.
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-light">
                Describe a life-altering decision. We'll consult the quantum timeline to project alternate outcomes, risks, and probabilities.
              </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="w-full bg-card/40 backdrop-blur-2xl border border-border/50 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
              
              <div className="space-y-8 relative z-10">
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Network className="w-4 h-4 text-primary" /> 
                    The Decision
                  </label>
                  <Input 
                    placeholder="e.g. Should I quit my job at the law firm to build a tech startup?"
                    {...form.register("decision")}
                  />
                  {form.formState.errors.decision && (
                    <p className="text-destructive text-sm font-medium">{form.formState.errors.decision.message}</p>
                  )}
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <BrainCircuit className="w-4 h-4 text-accent" /> 
                    Context & Variables (Optional)
                  </label>
                  <Textarea 
                    placeholder="e.g. I have 6 months of savings, no dependents, but I'm burnt out. I have a co-founder ready."
                    {...form.register("context")}
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-semibold text-foreground">Risk Tolerance</label>
                  <div className="grid grid-cols-3 gap-4">
                    {(["low", "medium", "high"] as const).map((level) => (
                      <label 
                        key={level}
                        className={`cursor-pointer rounded-xl border-2 p-4 text-center transition-all ${
                          form.watch("riskTolerance") === level 
                            ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(168,85,247,0.2)]" 
                            : "border-border bg-background hover:bg-card hover:border-border/80"
                        }`}
                      >
                        <input 
                          type="radio" 
                          className="hidden" 
                          value={level} 
                          {...form.register("riskTolerance")} 
                        />
                        <span className="capitalize font-medium block text-foreground">{level}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive text-sm font-medium">
                    {error}
                  </div>
                )}

                <Button type="submit" size="lg" variant="glow" className="w-full text-lg h-16 font-bold tracking-wide">
                  Simulate Timelines
                </Button>
              </div>
            </form>
          </motion.div>
        )}

        {isSimulating && (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full flex-1 flex items-center justify-center"
          >
            <LoadingSimulation />
          </motion.div>
        )}

        {!isSimulating && result && (
          <motion.div 
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full"
          >
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4 bg-primary/10 border-primary/30">Simulation Complete</Badge>
              <h2 className="text-3xl lg:text-4xl font-display font-bold text-foreground mb-4">Alternate Futures Projected</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">{form.getValues("decision")}</p>
            </div>

            {result.overallInsight && (
              <div className="mb-10 p-6 bg-primary/5 border border-primary/20 rounded-2xl max-w-4xl mx-auto">
                <p className="text-sm font-semibold text-primary mb-2">Overall Insight</p>
                <p className="text-foreground">{result.overallInsight}</p>
                {result.recommendedScenario && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    <span className="font-medium text-primary">Recommendation:</span> {result.recommendedScenario}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {result.scenarios.map((scenario, idx) => (
                <ScenarioCard 
                  key={idx} 
                  scenario={scenario} 
                  index={idx} 
                  onDiveDeeper={() => setActiveChat({ scenarioName: scenario.scenarioName, decision: form.getValues("decision") })}
                />
              ))}
            </div>

            <div className="mt-16 text-center">
              <Button onClick={() => window.location.reload()} variant="outline" size="lg">
                Run New Simulation
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ChatOverlay 
        isOpen={!!activeChat} 
        onClose={() => setActiveChat(null)} 
        scenarioName={activeChat?.scenarioName || ""}
        decisionContext={activeChat?.decision || ""}
      />
    </div>
  );
}
