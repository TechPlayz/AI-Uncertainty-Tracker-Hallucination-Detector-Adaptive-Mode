import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const PHRASES = [
  "Consulting quantum timelines...",
  "Analyzing multidimensional risks...",
  "Collapsing probability waves...",
  "Projecting 10-year ripples...",
  "Consulting alternate versions of you...",
  "Calculating regret vectors...",
];

export function LoadingSimulation() {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] w-full py-20 relative">
      <div className="relative flex items-center justify-center mb-12">
        <motion.div 
          className="absolute w-32 h-32 rounded-full border border-primary/30 border-t-primary"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
        <motion.div 
          className="absolute w-24 h-24 rounded-full border border-accent/40 border-b-accent"
          animate={{ rotate: -360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
        <motion.div 
          className="absolute w-16 h-16 rounded-full bg-gradient-to-tr from-primary to-accent opacity-20 blur-xl"
          animate={{ scale: [1, 1.5, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="w-12 h-12 rounded-full bg-card border border-border shadow-[0_0_20px_rgba(168,85,247,0.5)] z-10" />
      </div>
      
      <div className="h-8 overflow-hidden relative w-full max-w-md text-center">
        <motion.p
          key={phraseIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="text-lg font-medium text-muted-foreground absolute w-full"
        >
          {PHRASES[phraseIndex]}
        </motion.p>
      </div>
    </div>
  );
}
