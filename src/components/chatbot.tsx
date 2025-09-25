'use client';

import { useState, useRef, useEffect, useOptimistic } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { handleUserQuery } from '@/lib/actions';
import { cn } from '@/lib/utils';
import { Bot, Send, User, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Message = {
  id: number;
  role: 'user' | 'assistant';
  text: string;
};

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [optimisticMessages, addOptimisticMessage] = useOptimistic<Message[], { user: Message, assistant: Message }>(
    messages,
    (state, { user, assistant }) => [...state, user, assistant]
  );
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [optimisticMessages]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    const userMessage: Message = { id: Date.now(), role: 'user', text: trimmedInput };
    const assistantLoadingMessage: Message = { id: Date.now() + 1, role: 'assistant', text: '...' };

    setInput('');
    addOptimisticMessage({ user: userMessage, assistant: assistantLoadingMessage });
    
    setMessages(prev => [...prev, userMessage]);

    const result = await handleUserQuery(trimmedInput);

    if (result.success) {
      const assistantMessage: Message = { id: Date.now() + 1, role: 'assistant', text: result.message };
      setMessages(prev => [...prev, assistantMessage]);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.message,
      });
       setMessages(prev => [...prev.filter(m => m.id !== userMessage.id)]);
    }
  };

  const renderMessageContent = (text: string) => {
    if (text === '...') {
      return <Loader2 className="h-5 w-5 animate-spin" />;
    }
    // Using a regex to replace ```json ... ``` with a <pre><code> block
    const html = text.replace(/```json\n([\s\S]*?)\n```/g, '<pre class="bg-muted p-2 rounded-md"><code>$1</code></pre>');
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  }

  return (
    <div className="flex h-full w-full max-w-2xl flex-col rounded-xl border bg-card shadow-2xl">
      <div className="flex items-center p-4 border-b">
        <Bot className="h-6 w-6 text-primary" />
        <h3 className="text-lg font-semibold ml-2">ARGO Data Assistant</h3>
      </div>
      <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <div className="p-4 space-y-6">
          {optimisticMessages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex items-start gap-3',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.role === 'assistant' && (
                <Avatar className="w-8 h-8 border-2 border-primary/50">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    <Bot size={20} />
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  'max-w-xs md:max-w-md rounded-lg p-3 text-sm prose prose-sm prose-p:my-0 prose-pre:my-0 prose-pre:p-0 prose-pre:bg-transparent',
                  message.role === 'user'
                    ? 'rounded-br-none bg-primary text-primary-foreground'
                    : 'rounded-bl-none bg-muted text-foreground'
                )}
              >
                {renderMessageContent(message.text)}
              </div>
              {message.role === 'user' && (
                <Avatar className="w-8 h-8">
                  <AvatarFallback>
                    <User size={20} />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="p-4 border-t">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about ocean data, e.g., 'Show me temperature anomalies in the Pacific'"
            className="flex-1 text-base"
          />
          <Button type="submit" size="icon" disabled={!input.trim()}>
            <Send className="h-5 w-5" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
         <p className="text-xs text-muted-foreground mt-2 text-center">
            Guest users have limited chatbot features. Login for full access.
          </p>
      </div>
    </div>
  );
}