import { useState, useRef, useEffect } from "react";
import { useAiChat, useGetAiChatHistory } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { getStoredUser } from "@/lib/auth";
import { Bot, Send, User, Sparkles } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const CONTEXTS = [
  { value: "general", label: "General" },
  { value: "career_guidance", label: "Career Guidance" },
  { value: "job_recommendation", label: "Job Recommendations" },
  { value: "cv_assistance", label: "CV Assistance" },
  { value: "interview_prep", label: "Interview Prep" },
  { value: "pricing_advice", label: "Pricing Advice" },
];

const SUGGESTED_PROMPTS = [
  "How do I become a software developer?",
  "What jobs match my skills?",
  "How should I price my design services?",
  "Help me prepare for a job interview",
  "How do I improve my CV?",
  "What skills should I learn in 2026?",
];

export default function AiCoach() {
  const user = getStoredUser();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Welcome, ${user?.fullName?.split(" ")[0] ?? "there"}! I'm your AI Career Coach, here to help you navigate your professional journey in Africa.\n\nI can help with career guidance, job recommendations, CV tips, interview preparation, and pricing advice. What would you like to explore today?`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState("");
  const [context, setContext] = useState("general");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const aiChatMutation = useAiChat();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function handleSend(messageText?: string) {
    const text = messageText ?? input.trim();
    if (!text) return;

    setInput("");
    setMessages(prev => [...prev, { role: "user", content: text, timestamp: new Date() }]);
    setIsTyping(true);

    aiChatMutation.mutate({ data: { message: text, context: context as "general" } }, {
      onSuccess: (result) => {
        setIsTyping(false);
        setMessages(prev => [...prev, { role: "assistant", content: result.message, timestamp: new Date() }]);
      },
      onError: () => {
        setIsTyping(false);
        setMessages(prev => [...prev, {
          role: "assistant",
          content: "I apologize, I'm having trouble connecting right now. Please try again.",
          timestamp: new Date(),
        }]);
      },
    });
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <AppLayout>
      <div className="flex flex-col h-screen">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-4 border-b border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold">AI Career Coach</h1>
              <p className="text-xs text-muted-foreground">Powered by SkillMatch Africa AI</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm text-muted-foreground font-medium">Context:</label>
            <Select value={context} onValueChange={setContext}>
              <SelectTrigger className="w-44" data-testid="select-ai-context">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONTEXTS.map(c => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn("flex gap-3 max-w-3xl", msg.role === "user" ? "ml-auto flex-row-reverse" : "")}
              data-testid={`message-${msg.role}-${i}`}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
                msg.role === "assistant" ? "bg-primary/10" : "bg-secondary/10"
              )}>
                {msg.role === "assistant" ? (
                  <Bot className="w-4 h-4 text-primary" />
                ) : (
                  <User className="w-4 h-4 text-secondary" />
                )}
              </div>
              <div className={cn(
                "px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap max-w-xl",
                msg.role === "assistant"
                  ? "bg-card border border-border text-foreground"
                  : "bg-primary text-primary-foreground"
              )}>
                {msg.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3 max-w-3xl" data-testid="indicator-typing">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-4 h-4 text-primary" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-card border border-border">
                <div className="flex gap-1 items-center h-5">
                  <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Suggested Prompts */}
        {messages.length <= 1 && (
          <div className="px-8 py-3 border-t border-border bg-muted/30">
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Suggested questions
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map(prompt => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="text-xs px-3 py-1.5 bg-background border border-border rounded-full hover:border-primary hover:text-primary transition-colors"
                  data-testid={`button-suggested-prompt-${prompt.slice(0, 20).replace(/\s/g, "-")}`}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="px-8 py-4 border-t border-border bg-card">
          <div className="flex gap-3 items-center max-w-4xl mx-auto">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about your career..."
              className="flex-1"
              disabled={isTyping}
              data-testid="input-ai-message"
            />
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="bg-primary text-primary-foreground shrink-0"
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
