'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Bot, Send, User, Loader2, Database } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Message = {
  id: number;
  role: 'user' | 'assistant';
  text: string;
};

type ParsedDataRow = Record<string, string | number | null>;

interface DataChatbotProps {
  data: ParsedDataRow[];
  columns: string[];
  numericColumns: string[];
}

export default function DataChatbot({ data, columns, numericColumns }: DataChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const nextId = useRef(Date.now());

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const analyzeData = (query: string): string => {
    const lowerQuery = query.toLowerCase();
    
    // Basic data statistics
    if (lowerQuery.includes('total') || lowerQuery.includes('count') || lowerQuery.includes('how many')) {
      return `The dataset contains **${data.length}** total records with **${columns.length}** columns.`;
    }
    
    if (lowerQuery.includes('columns') || lowerQuery.includes('fields')) {
      return `The dataset has the following columns: **${columns.join(', ')}**. ${numericColumns.length > 0 ? `Numeric columns include: **${numericColumns.join(', ')}**.` : ''}`;
    }
    
    // Numeric analysis
    if (numericColumns.length > 0 && (lowerQuery.includes('average') || lowerQuery.includes('mean'))) {
      const numericStats = numericColumns.map(col => {
        const values = data.map(row => row[col]).filter(val => typeof val === 'number') as number[];
        if (values.length === 0) return null;
        const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
        return `**${col}**: ${avg.toFixed(2)}`;
      }).filter(Boolean);
      
      if (numericStats.length > 0) {
        return `Average values:\n${numericStats.join('\n')}`;
      }
    }
    
    if (numericColumns.length > 0 && (lowerQuery.includes('max') || lowerQuery.includes('maximum') || lowerQuery.includes('highest'))) {
      const maxStats = numericColumns.map(col => {
        const values = data.map(row => row[col]).filter(val => typeof val === 'number') as number[];
        if (values.length === 0) return null;
        const max = Math.max(...values);
        return `**${col}**: ${max}`;
      }).filter(Boolean);
      
      if (maxStats.length > 0) {
        return `Maximum values:\n${maxStats.join('\n')}`;
      }
    }
    
    if (numericColumns.length > 0 && (lowerQuery.includes('min') || lowerQuery.includes('minimum') || lowerQuery.includes('lowest'))) {
      const minStats = numericColumns.map(col => {
        const values = data.map(row => row[col]).filter(val => typeof val === 'number') as number[];
        if (values.length === 0) return null;
        const min = Math.min(...values);
        return `**${col}**: ${min}`;
      }).filter(Boolean);
      
      if (minStats.length > 0) {
        return `Minimum values:\n${minStats.join('\n')}`;
      }
    }
    
    // Data preview
    if (lowerQuery.includes('sample') || lowerQuery.includes('preview') || lowerQuery.includes('first few')) {
      const sampleSize = Math.min(5, data.length);
      const sample = data.slice(0, sampleSize);
      const sampleText = sample.map((row, idx) => {
        const rowData = columns.map(col => `${col}: ${row[col] || 'N/A'}`).join(', ');
        return `${idx + 1}. ${rowData}`;
      }).join('\n');
      
      return `Here are the first ${sampleSize} records:\n\`\`\`\n${sampleText}\n\`\`\``;
    }
    
    // Column-specific queries
    const mentionedColumn = columns.find(col => lowerQuery.includes(col.toLowerCase()));
    if (mentionedColumn) {
      const values = data.map(row => row[mentionedColumn]).filter(val => val !== null && val !== '');
      const uniqueValues = [...new Set(values.map(String))];
      
      if (typeof data[0]?.[mentionedColumn] === 'number') {
        const numericValues = values as number[];
        const avg = numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length;
        const max = Math.max(...numericValues);
        const min = Math.min(...numericValues);
        return `**${mentionedColumn}** statistics:\n- Average: ${avg.toFixed(2)}\n- Maximum: ${max}\n- Minimum: ${min}\n- Total values: ${values.length}`;
      } else {
        return `**${mentionedColumn}** contains ${values.length} values with ${uniqueValues.length} unique entries. ${uniqueValues.length <= 10 ? `Unique values: ${uniqueValues.join(', ')}` : `First few unique values: ${uniqueValues.slice(0, 5).join(', ')}...`}`;
      }
    }
    
    // Default response
    return `I can help you analyze this dataset! Here's what I can tell you about:

- **Dataset size**: ${data.length} records, ${columns.length} columns
- **Numeric columns**: ${numericColumns.length > 0 ? numericColumns.join(', ') : 'None detected'}
- **All columns**: ${columns.join(', ')}

Try asking me about:
- "What are the average values?"
- "Show me the maximum values"
- "What columns are in this data?"
- "Give me a sample of the data"
- "Tell me about [column name]"`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    const userMessage: Message = { id: nextId.current++, role: 'user', text: trimmedInput };
    const assistantMessageId = nextId.current++;

    setInput('');

    // Add user message and loading state
    setMessages(prev => [...prev, userMessage, { id: assistantMessageId, role: 'assistant', text: '...' }]);

    // Simulate processing time for better UX
    setTimeout(() => {
      const response = analyzeData(trimmedInput);
      setMessages(prev => prev.map(m => (m.id === assistantMessageId ? { ...m, text: response } : m)));
    }, 500);
  };

  const renderMessageContent = (text: string) => {
    if (text === '...') {
      return <Loader2 className="h-5 w-5 animate-spin" />;
    }
    
    // Convert markdown-style formatting to HTML
    let html = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>')
      .replace(/```\n([\s\S]*?)\n```/g, '<pre class="bg-muted p-2 rounded-md text-xs overflow-x-auto"><code>$1</code></pre>');
    
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return (
    <div className="flex h-[500px] w-full max-w-2xl flex-col rounded-xl border bg-card shadow-2xl">
      <div className="flex items-center p-3 border-b">
        <Database className="h-6 w-6 text-primary" />
        <h3 className="text-lg font-semibold ml-2">Data Analysis Assistant</h3>
        <div className="ml-auto text-xs text-muted-foreground">
          {data.length} records loaded
        </div>
      </div>
      <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <div className="p-3 space-y-6">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">Ask me anything about your uploaded data!</p>
              <p className="text-xs mt-2">Try: "What columns are in this data?" or "Show me the average values"</p>
            </div>
          )}
          {messages.map(message => (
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
                    <Database size={20} />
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
      <div className="p-3 border-t">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your data..."
            className="flex-1 text-base"
            disabled={isPending}
          />
          <Button type="submit" size="icon" disabled={!input.trim() || isPending}>
            <Send className="h-5 w-5" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Ask questions about your uploaded dataset
        </p>
      </div>
    </div>
  );
}
