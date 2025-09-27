'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { handleUserQuery } from '@/lib/actions';
import { cn } from '@/lib/utils';
import { Bot, Send, User, Loader2, History, Clock, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useI18n } from '@/contexts/i18n';

type Message = {
  id: number;
  role: 'user' | 'assistant';
  text: string;
};

type ChatHistory = {
  id: string;
  title: string;
  messages: Message[];
  timestamp: Date;
};

export default function Chatbot() {
  const { t, lang } = useI18n();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const nextId = useRef(Date.now());

  // Load chat history from localStorage on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('chatbot-history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setChatHistory(parsed.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        })));
      } catch (error) {
        console.error('Error loading chat history:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  // Save current chat to history
  const saveChatToHistory = (messages: Message[]) => {
    if (messages.length === 0) return;
    
    const firstUserMessage = messages.find(m => m.role === 'user');
    if (!firstUserMessage) return;
    
    const title = firstUserMessage.text.length > 30 
      ? firstUserMessage.text.substring(0, 30) + '...' 
      : firstUserMessage.text;
    
    const newHistoryItem: ChatHistory = {
      id: Date.now().toString(),
      title,
      messages: [...messages],
      timestamp: new Date()
    };
    
    const updatedHistory = [newHistoryItem, ...chatHistory].slice(0, 10); // Keep only last 10 chats
    setChatHistory(updatedHistory);
    localStorage.setItem('chatbot-history', JSON.stringify(updatedHistory));
  };

  // Load a chat from history
  const loadChatFromHistory = (historyItem: ChatHistory) => {
    setMessages(historyItem.messages);
    setIsHistoryOpen(false);
  };

  // Clear chat history
  const clearChatHistory = () => {
    setChatHistory([]);
    localStorage.removeItem('chatbot-history');
    toast({ title: 'Chat history cleared' });
  };

  // Clear current chat
  const clearCurrentChat = () => {
    setMessages([]);
    toast({ title: 'Chat cleared' });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    const userMessage: Message = { id: nextId.current++, role: 'user', text: trimmedInput };
    const assistantMessageId = nextId.current++;

    setInput('');

    // Push user + loading assistant into a single messages array to avoid key duplication
    setMessages(prev => [...prev, userMessage, { id: assistantMessageId, role: 'assistant', text: '...' }]);

    const result = await handleUserQuery(trimmedInput);

    if (result.success) {
      // Replace the loading assistant message with the final reply, preserving the same id
      setMessages(prev => {
        const updatedMessages = prev.map(m => (m.id === assistantMessageId ? { ...m, text: result.message } : m));
        // Save to history after successful response
        setTimeout(() => saveChatToHistory(updatedMessages), 100);
        return updatedMessages;
      });
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.message });
      // Remove the loading bubble on error
      setMessages(prev => prev.filter(m => m.id !== assistantMessageId));
    }
  };

  const renderMessageContent = (text: string) => {
    if (text === '...') {
      return <Loader2 className="h-5 w-5 animate-spin" />;
    }
    const html = text.replace(/```json\n([\s\S]*?)\n```/g, '<pre class="bg-muted p-2 rounded-md"><code>$1</code></pre>');
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return (
    <div className="flex h-[380px] w-full max-w-2xl flex-col rounded-xl border bg-card shadow-2xl">
      <div className="flex items-center justify-between p-3 border-b">
        <div className="flex items-center">
          <Bot className="h-6 w-6 text-primary" />
          <h3 className="text-lg font-semibold ml-2">{t('ai_chat_assistant')}</h3>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearCurrentChat}
              className="text-xs"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
          <DropdownMenu open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-xs">
                <History className="h-4 w-4 mr-1" />
                History
                {chatHistory.length > 0 && (
                  <span className="ml-1 bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 text-xs">
                    {chatHistory.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="p-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Chat History</span>
                  {chatHistory.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearChatHistory}
                      className="text-xs text-destructive"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Clear All
                    </Button>
                  )}
                </div>
                {chatHistory.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No chat history yet
                  </p>
                ) : (
                  <div className="max-h-60 overflow-y-auto">
                    {chatHistory.map((item) => (
                      <DropdownMenuItem
                        key={item.id}
                        onClick={() => loadChatFromHistory(item)}
                        className="flex flex-col items-start p-3 cursor-pointer"
                      >
                        <div className="flex items-center w-full">
                          <Clock className="h-3 w-3 mr-2 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {item.timestamp.toLocaleDateString()} {item.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                        <span className="text-sm font-medium mt-1 line-clamp-2">
                          {item.title}
                        </span>
                        <span className="text-xs text-muted-foreground mt-1">
                          {item.messages.length} messages
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </div>
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <div className="p-3 space-y-6">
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
      <div className="p-3 border-t">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('ask_anything')}
            className="flex-1 text-base"
            disabled={isPending}
          />
          <Button type="submit" size="icon" disabled={!input.trim() || isPending}>
            <Send className="h-5 w-5" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          {t('guest_limited')}
        </p>
      </div>
    </div>
  );
}