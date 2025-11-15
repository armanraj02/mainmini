'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { handleUserQuery } from '@/lib/actions';
import { cn } from '@/lib/utils';
import { Bot, Send, User, Loader2, History, Clock, Trash2, Camera, X, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useI18n } from '@/contexts/i18n';

type Message = {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  image?: string; // Base64 image data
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [useOCR, setUseOCR] = useState(false);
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
    setSelectedImage(null);
    toast({ title: 'Chat cleared' });
  };

  // Handle image selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check if file is an image
    if (!file.type.startsWith('image/')) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please select an image file' });
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'Error', description: 'Image size should be less than 5MB' });
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle camera click
  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  // Remove selected image
  const removeSelectedImage = () => {
    setSelectedImage(null);
    setUseOCR(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedInput = input.trim();
    
    // Allow submission if there's text or an image
    if (!trimmedInput && !selectedImage) return;

    // Save image before clearing state - CRITICAL: Don't clear until after sending
    const imageToSend = selectedImage;
    const ocrMode = useOCR;

    console.log('Chatbot handleSubmit - START:', {
      hasInput: !!trimmedInput,
      hasImage: !!imageToSend,
      imageLength: imageToSend?.length || 0,
      imageType: typeof imageToSend,
      imageIsString: typeof imageToSend === 'string',
      imageStartsWith: imageToSend?.substring(0, 30) || 'none',
      ocrMode,
      imagePreview: imageToSend?.substring(0, 100) || 'none'
    });

    // Validate image before proceeding
    if (imageToSend && typeof imageToSend !== 'string') {
      console.error('ERROR: Image is not a string:', typeof imageToSend);
      toast({ variant: 'destructive', title: 'Error', description: 'Invalid image format. Please try again.' });
      return;
    }

    if (imageToSend && !imageToSend.startsWith('data:image/')) {
      console.warn('WARNING: Image does not start with data:image/');
    }

    const userMessage: Message = { 
      id: nextId.current++, 
      role: 'user', 
      text: trimmedInput || (imageToSend ? 'Image uploaded' : ''),
      image: imageToSend || undefined
    };
    const assistantMessageId = nextId.current++;

    // Clear input and image state
    setInput('');
    setSelectedImage(null);
    setUseOCR(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    // Push user + loading assistant into a single messages array to avoid key duplication
    setMessages(prev => [...prev, userMessage, { id: assistantMessageId, role: 'assistant', text: '...' }]);

    // If OCR is enabled and image is present, extract text first
    let finalQuery = trimmedInput || '';
    
    // If there's an image but no text, add a default query
    if (imageToSend && !finalQuery) {
      finalQuery = 'Please analyze this image and provide agricultural insights.';
    }
    
    if (ocrMode && imageToSend) {
      try {
        const ocrResponse = await fetch('/api/ocr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: imageToSend }),
        });
        
        if (ocrResponse.ok) {
          const ocrResult = await ocrResponse.json();
          if (ocrResult.success && ocrResult.text) {
            finalQuery = `${finalQuery ? finalQuery + ' ' : ''}Extracted text from image: "${ocrResult.text}". Please analyze this text in the context of agriculture.`;
            toast({ title: 'Text extracted from image', description: `${ocrResult.text.substring(0, 50)}...` });
          }
        }
      } catch (ocrError) {
        console.error('OCR error:', ocrError);
        // Continue with regular image analysis if OCR fails
      }
    }

    // Send image data to the backend (for vision analysis) or OCR-extracted text
    // IMPORTANT: Only send image if OCR mode is OFF
    let imageForBackend = ocrMode ? undefined : (imageToSend || undefined);
    
    // Prepare conversation history (last 10 messages, excluding current user message)
    const conversationHistory = messages
      .filter(m => m.text !== '...') // Exclude loading messages
      .slice(-10) // Last 10 messages
      .map(m => ({
        role: m.role,
        text: m.text
      }));
    
    // Validate and fix image format if needed
    if (imageForBackend && typeof imageForBackend === 'string') {
      // Ensure image is a valid base64 string
      if (!imageForBackend.startsWith('data:image/')) {
        console.warn('Image format warning - adding data URL prefix if needed');
        // Try to fix if it's just base64
        if (imageForBackend.match(/^[A-Za-z0-9+/=\s]+$/)) {
          console.log('Detected plain base64, converting to data URL');
          imageForBackend = `data:image/jpeg;base64,${imageForBackend.replace(/\s/g, '')}`;
        }
      }
    }
    
    console.log('Sending to backend:', {
      query: finalQuery.substring(0, 50),
      hasImage: !!imageForBackend,
      imageLength: imageForBackend?.length || 0,
      imagePreview: imageForBackend?.substring(0, 100) || 'none',
      ocrMode,
      imageStartsWith: imageForBackend?.substring(0, 20) || 'none',
      historyLength: conversationHistory.length
    });
    
    // Ensure image is a valid base64 string if provided
    if (imageForBackend && typeof imageForBackend !== 'string') {
      console.error('Invalid image format:', typeof imageForBackend);
      toast({ variant: 'destructive', title: 'Error', description: 'Invalid image format. Please try again.' });
      setMessages(prev => prev.filter(m => m.id !== assistantMessageId));
      return;
    }
    
    try {
      // Use API route for images (handles larger payloads better than server actions)
      let result;
      if (imageForBackend) {
        // Use API route for image requests (better for large payloads)
        console.log('Using API route for image request...');
        const apiResponse = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: finalQuery || 'Please analyze this image and provide agricultural insights.',
            image: imageForBackend,
            conversationHistory: conversationHistory
          }),
        });
        
        if (!apiResponse.ok) {
          const errorText = await apiResponse.text();
          console.error('API error response:', errorText);
          throw new Error(`API request failed: ${apiResponse.status} - ${errorText.substring(0, 100)}`);
        }
        
        result = await apiResponse.json();
      } else {
        // Use server action for text-only requests
        result = await handleUserQuery(finalQuery, imageForBackend, conversationHistory);
      }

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
    } catch (error: any) {
      console.error('Error calling handleUserQuery:', error);
      toast({ variant: 'destructive', title: 'Error', description: error?.message || 'Failed to process request. Please try again.' });
      // Remove the loading bubble on error
      setMessages(prev => prev.filter(m => m.id !== assistantMessageId));
    }
  };

  const renderMessageContent = (text: string, image?: string) => {
    if (text === '...') {
      return <Loader2 className="h-5 w-5 animate-spin" />;
    }
    const html = text.replace(/```json\n([\s\S]*?)\n```/g, '<pre class="bg-muted p-2 rounded-md"><code>$1</code></pre>');
    return (
      <div>
        {image && (
          <div className="mb-2 rounded-md overflow-hidden">
            <img src={image} alt="Uploaded" className="max-w-full h-auto max-h-64 object-contain" />
          </div>
        )}
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    );
  };

  return (
    <div className="flex h-[400px] sm:h-[450px] md:h-[500px] lg:h-[550px] w-full max-w-2xl flex-col rounded-2xl border border-white/20 bg-card/95 backdrop-blur-md shadow-professional-lg">
      <div className="flex items-center justify-between p-3 sm:p-4 border-b border-border/50 bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <Bot className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          </div>
          <h3 className="text-base sm:text-lg font-semibold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {t('ai_chat_assistant')}
          </h3>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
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
        <div className="p-2 sm:p-3 space-y-4 sm:space-y-6">
          {messages.map(message => (
            <div
              key={message.id}
              className={cn(
                'flex items-start gap-2 sm:gap-3',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.role === 'assistant' && (
                <Avatar className="w-7 h-7 sm:w-8 sm:h-8 border-2 border-primary/50 flex-shrink-0">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    <Bot size={18} className="sm:w-5 sm:h-5" />
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  'max-w-[85%] sm:max-w-xs md:max-w-md rounded-lg p-2.5 sm:p-3 text-xs sm:text-sm prose prose-sm prose-p:my-0 prose-pre:my-0 prose-pre:p-0 prose-pre:bg-transparent',
                  message.role === 'user'
                    ? 'rounded-br-none bg-primary text-primary-foreground'
                    : 'rounded-bl-none bg-muted text-foreground'
                )}
              >
                {renderMessageContent(message.text, message.image)}
              </div>
              {message.role === 'user' && (
                <Avatar className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0">
                  <AvatarFallback>
                    <User size={18} className="sm:w-5 sm:h-5" />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="p-2 sm:p-3 border-t">
        {selectedImage && (
          <div className="mb-2 relative inline-block">
            <div className="relative">
              <img 
                src={selectedImage} 
                alt="Selected" 
                className="max-w-[150px] sm:max-w-[200px] max-h-[100px] sm:max-h-[150px] rounded-md object-cover border"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 h-5 w-5 sm:h-6 sm:w-6 rounded-full"
                onClick={removeSelectedImage}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex items-center gap-1.5 sm:gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
            capture="environment"
          />
          <div className="flex gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleCameraClick}
              disabled={isPending}
              title="Upload image or take photo"
              className="h-9 w-9 sm:h-10 sm:w-10"
            >
              <Camera className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="sr-only">Upload image</span>
            </Button>
            {selectedImage && (
              <Button
                type="button"
                variant={useOCR ? "default" : "outline"}
                size="icon"
                onClick={() => setUseOCR(!useOCR)}
                disabled={isPending}
                title={useOCR ? "Using OCR mode - Click to use vision analysis" : "Use OCR to extract text from image"}
                className="h-9 w-9 sm:h-10 sm:w-10"
              >
                <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="sr-only">Toggle OCR</span>
              </Button>
            )}
          </div>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('ask_anything')}
            className="flex-1 text-sm sm:text-base h-9 sm:h-10"
            disabled={isPending}
          />
          <Button type="submit" size="icon" disabled={(!input.trim() && !selectedImage) || isPending} className="h-9 w-9 sm:h-10 sm:w-10">
            <Send className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
        <p className="text-[10px] sm:text-xs text-muted-foreground mt-1.5 sm:mt-2 text-center">
          {t('guest_limited')}
        </p>
      </div>
    </div>
  );
}