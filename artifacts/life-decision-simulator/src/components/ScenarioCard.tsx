import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Clock, Sparkles, TrendingUp, ChevronRight } from "lucide-react";
import { Scenario } from "@/hooks/use-simulation";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

interface ScenarioCardProps {
  scenario: Scenario;
  index: number;
  onDiveDeeper: () => void;
}

export function ScenarioCard({ scenario, index, onDiveDeeper }: ScenarioCardProps) {
  // Determine gradient based on overall score or index
  const gradients = [
    "from-purple-500/20 to-indigo-500/20 border-purple-500/30",
    "from-cyan-500/20 to-blue-500/20 border-cyan-500/30",
    "from-fuchsia-500/20 to-pink-500/20 border-fuchsia-500/30",
  ];
  
  const textGradients = [
    "from-purple-400 to-indigo-400",
    "from-cyan-400 to-blue-400",
    "from-fuchsia-400 to-pink-400",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.2 }}
      className={`bg-card/40 backdrop-blur-xl border-2 rounded-3xl p-6 flex flex-col h-full relative overflow-hidden group hover:shadow-2xl transition-all duration-500 bg-gradient-to-b ${gradients[index % 3]}`}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/90 z-0" />
      
      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <Badge variant="outline" className="mb-2 bg-background/50 backdrop-blur-md">
              Timeline {index + 1}
            </Badge>
            <h3 className={`text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r ${textGradients[index % 3]}`}>
              {scenario.scenarioName}
            </h3>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-3xl font-display font-black text-foreground">
              {scenario.probability}%
            </div>
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Probability</span>
          </div>
        </div>

        {/* Timelines */}
        <div className="space-y-4 mb-8">
          <div className="relative pl-6 border-l-2 border-primary/30 pb-4">
            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-background border-2 border-primary" />
            <h4 className="text-sm font-semibold text-primary mb-1 flex items-center gap-2">
              <Clock className="w-3 h-3" /> Year 1
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{scenario.shortTermOutcome}</p>
          </div>
          
          <div className="relative pl-6 border-l-2 border-primary/30 pb-4">
            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-background border-2 border-primary/70" />
            <h4 className="text-sm font-semibold text-primary/80 mb-1 flex items-center gap-2">
              <Clock className="w-3 h-3" /> Year 3
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{scenario.midTermOutcome}</p>
          </div>
          
          <div className="relative pl-6">
            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-background border-2 border-primary/40" />
            <h4 className="text-sm font-semibold text-primary/60 mb-1 flex items-center gap-2">
              <Clock className="w-3 h-3" /> Year 5-10
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{scenario.longTermOutcome}</p>
          </div>
        </div>

        {/* Pros & Cons */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-emerald-950/30 rounded-xl p-4 border border-emerald-900/50">
            <h4 className="flex items-center gap-2 text-emerald-400 font-medium mb-3 text-sm">
              <CheckCircle2 className="w-4 h-4" /> Benefits
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              {scenario.keyBenefits.map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">•</span> {b}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="bg-rose-950/30 rounded-xl p-4 border border-rose-900/50">
            <h4 className="flex items-center gap-2 text-rose-400 font-medium mb-3 text-sm">
              <AlertTriangle className="w-4 h-4" /> Risks
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              {scenario.keyRisks.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-rose-500 mt-0.5">•</span> {r}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-border/50">
          <div className="mb-6 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Recommendation</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{scenario.recommendation}</p>
            </div>
          </div>
          
          <Button 
            onClick={onDiveDeeper}
            variant="outline" 
            className="w-full justify-between bg-background/50 border-primary/20 hover:bg-primary/10 hover:border-primary/50 group/btn"
          >
            <span className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Dive Deeper
            </span>
            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover/btn:text-primary transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
