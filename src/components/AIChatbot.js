'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Send, Sparkles, Loader2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const INITIAL_GREETING = {
  role: 'assistant',
  message: 'Hi! I am your TrackWise AI. Ask me anything about your finances.'
};

// ── Lightweight markdown → JSX renderer ───────────────────────────────────────
function renderMarkdown(text) {
  const lines = text.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line → spacer
    if (line.trim() === '') {
      elements.push(<div key={i} className="h-2" />);
      i++;
      continue;
    }

    // Bullet list item (* or -)
    if (/^[\*\-]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[\*\-]\s+/.test(lines[i])) {
        items.push(
          <li key={i} className="ml-4 list-disc marker:text-subtle-foreground">
            {inlineFormat(lines[i].replace(/^[\*\-]\s+/, ''))}
          </li>
        );
        i++;
      }
      elements.push(<ul key={`ul-${i}`} className="space-y-0.5 my-1">{items}</ul>);
      continue;
    }

    // Numbered list item
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(
          <li key={i} className="ml-4 list-decimal marker:text-subtle-foreground">
            {inlineFormat(lines[i].replace(/^\d+\.\s+/, ''))}
          </li>
        );
        i++;
      }
      elements.push(<ol key={`ol-${i}`} className="space-y-0.5 my-1">{items}</ol>);
      continue;
    }

    // Regular paragraph line
    elements.push(
      <p key={i} className="leading-relaxed">
        {inlineFormat(line)}
      </p>
    );
    i++;
  }

  return elements;
}

// Handle **bold** and *italic* inline
function inlineFormat(text) {
  const parts = [];
  // Split on **bold** or *italic*
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*)/g;
  let last = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(text.slice(last, match.index));
    }
    if (match[0].startsWith('**')) {
      parts.push(<strong key={match.index} className="font-semibold">{match[2]}</strong>);
    } else {
      parts.push(<em key={match.index}>{match[3]}</em>);
    }
    last = regex.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.length > 0 ? parts : text;
}
// ──────────────────────────────────────────────────────────────────────────────

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const cardRef = useRef(null);

  // Close when clicking outside the chat card
  useEffect(() => {
    function handleClickOutside(e) {
      if (cardRef.current && !cardRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const clearChat = () => {
    setMessages([INITIAL_GREETING]);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    const nextMessages = [...messages, { role: 'user', message: userMessage }];
    setMessages(nextMessages);
    setIsLoading(true);

    try {
      // Send active session history so context is scoped to current session
      const historyContext = nextMessages
        .filter(m => m.message !== INITIAL_GREETING.message)
        .slice(-8);

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: historyContext
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, { role: 'assistant', message: data.message }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', message: 'Sorry, I encountered an error. Please try again.' }]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setMessages(prev => [...prev, { role: 'assistant', message: 'Network error. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        aria-label="Open TrackWise AI chat"
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 h-11 px-4 gap-2.5 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.18)] hover:shadow-[0_8px_35px_rgba(217,119,6,0.3)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 border border-primary/20 bg-primary text-primary-foreground sm:right-6 sm:bottom-6"
      >
        <span className="relative flex size-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full size-2.5 bg-white" />
        </span>
        <Sparkles className="size-4 shrink-0" />
        <span className="text-xs font-semibold tracking-wide">AI Assistant</span>
      </Button>
    );
  }

  return (
    <Card
      ref={cardRef}
      role="dialog"
      aria-label="TrackWise AI chat"
      className="pop-in fixed right-3 bottom-3 z-50 flex h-[min(34rem,calc(100dvh-1.5rem))] w-[calc(100vw-1.5rem)] max-w-[26rem] flex-col gap-0 overflow-hidden border-border-strong bg-popover/95 backdrop-blur-xl py-0 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.35)] sm:right-6 sm:bottom-6 ring-1 ring-white/10 rounded-2xl"
    >
      {/* Header */}
      <CardHeader className="flex shrink-0 flex-row items-center justify-between border-b px-4 py-3 bg-muted/30">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="flex size-6 items-center justify-center rounded-md bg-accent text-primary ring-1 ring-primary/20">
            <Sparkles className="size-3.5" />
          </span>
          TrackWise AI
        </CardTitle>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" onClick={clearChat} title="Clear chat" aria-label="Clear chat" className="size-8">
            <RotateCcw />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} aria-label="Close chat" className="size-8">
            <X />
          </Button>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-background/60 px-4 py-4" aria-live="polite">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[88%] px-3.5 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'rounded-2xl rounded-br-md bg-primary text-primary-foreground'
                  : 'rounded-2xl rounded-bl-md border bg-card text-card-foreground shadow-[var(--shadow-1)]'
              }`}
            >
              {msg.role === 'assistant'
                ? <div className="space-y-1">{renderMarkdown(msg.message)}</div>
                : msg.message
              }
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border bg-card px-4 py-3 shadow-[var(--shadow-1)]" role="status" aria-label="TrackWise AI is typing">
              {[0, 1, 2].map((n) => (
                <span
                  key={n}
                  className="size-1.5 rounded-full bg-muted-foreground"
                  style={{ animation: 'typing 1.2s ease-in-out infinite', animationDelay: `${n * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </CardContent>

      {/* Input */}
      <CardFooter className="shrink-0 border-t bg-popover p-3">
        <form onSubmit={sendMessage} className="flex w-full gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your finances"
            aria-label="Message"
            className="flex-1 text-sm"
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={!input.trim() || isLoading} aria-label="Send message" className="shrink-0">
            {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
