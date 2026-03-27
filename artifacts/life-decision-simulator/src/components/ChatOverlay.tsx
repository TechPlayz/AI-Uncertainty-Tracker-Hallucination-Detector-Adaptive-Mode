import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Bot, User } from "lucide-react";
import { useChatStream } from "@/hooks/use-chat";
import { useCreateOpenaiConversation } from "@workspace/api-client-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface ChatOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  scenarioName: string;
  decisionContext: string;
}

export function ChatOverlay({ isOpen, onClose, scenarioName, decisionContext }: ChatOverlayProps) {
  const [conversationId, setConversationId] = React.useState<number | null>(null);
  const [input, setInput] = React.useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const createConv = useCreateOpenaiConversation();
  const { messages, sendMessage, isSending } = useChatStream(conversationId);

  useEffect(() => {
    if (isOpen && !conversationId) {
      // Initialize conversation when opened
      createConv.mutateAsync({ data: { title: `Deep Dive: ${scenarioName}` } })
        .then(res => setConversationId(res.id))
        .catch(console.error);
    }
  }, [isOpen, conversationId, scenarioName]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    
    // Provide some context implicitly if it's the first message
    const prefix = messages.length === 0 
      ? `Regarding my decision "${decisionContext}" and specifically the scenario "${scenarioName}": ` 
      : "";
      
    sendMessage(prefix + input);
    setInput("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-x-4 top-10 bottom-10 md:inset-auto md:right-10 md:top-10 md:bottom-10 md:w-[450px] bg-card border border-border rounded-2xl shadow-2xl shadow-black/50 z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-border bg-secondary/50 flex items-center justify-between">
              <div>
                <h3 className="font-display font-semibold text-foreground">Timeline Oracle</h3>
                <p className="text-xs text-primary">{scenarioName}</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6">
              {messages.length === 0 && (
                <div className="text-center text-muted-foreground my-10 flex flex-col items-center">
                  <Bot className="w-12 h-12 mb-4 opacity-50 text-primary" />
                  <p>Ask anything about this timeline.</p>
                  <p className="text-sm mt-2 opacity-70">"What is the biggest hidden risk?"<br/>"How do I prepare for year 3?"</p>
                </div>
              )}
              {messages.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={msg.id || i} 
                  className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === "user" ? "bg-accent/20 text-accent" : "bg-primary/20 text-primary"
                  }`}>
                    {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`px-4 py-3 rounded-2xl max-w-[80%] ${
                    msg.role === "user" 
                      ? "bg-accent text-accent-foreground rounded-tr-sm" 
                      : "bg-secondary text-secondary-foreground border border-border rounded-tl-sm"
                  }`}>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  </div>
                </motion.div>
              ))}
              {isSending && messages[messages.length - 1]?.role === "user" && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl bg-secondary border border-border rounded-tl-sm flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" />
                    <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "0.2s" }} />
                    <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "0.4s" }} />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-border bg-card">
              <div className="relative">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Query this timeline..."
                  className="pr-12 h-12 bg-background"
                  disabled={!conversationId || isSending}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  variant="glow"
                  className="absolute right-1 top-1 h-10 w-10 rounded-lg p-0"
                  disabled={!input.trim() || !conversationId || isSending}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
