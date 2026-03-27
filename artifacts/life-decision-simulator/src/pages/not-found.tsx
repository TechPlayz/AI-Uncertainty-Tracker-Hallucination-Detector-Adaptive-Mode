import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <h1 className="text-9xl font-display font-black text-transparent bg-clip-text bg-gradient-to-b from-primary to-background opacity-50 mb-6">
        404
      </h1>
      <h2 className="text-3xl font-bold text-foreground mb-4">Timeline Not Found</h2>
      <p className="text-muted-foreground max-w-md mb-8">
        You've wandered into a probability wave that doesn't exist. Let's get you back to a stable reality.
      </p>
      <Link href="/">
        <Button variant="glow" size="lg">Return to Reality</Button>
      </Link>
    </div>
  );
}
