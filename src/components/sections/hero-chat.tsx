import Chatbot from '@/components/chatbot';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';

export default function HeroChatSection() {
  return (
    <section id="home" className="relative w-full bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/ocean-bg.jpg')" }}>
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
        <section id="chat" className="relative container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col items-start text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-foreground mb-4 font-headline">
                Conversational <span className="text-primary">Ocean Data</span> Discovery
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mb-8">
                FloatChat AI provides an intuitive, AI-powered interface to explore and visualize complex ARGO ocean data. Just ask.
            </p>
            <div className="flex gap-4">
                <Button size="lg" asChild className="bg-green-500 hover:bg-green-600 text-white">
                <a href="https://wa.me" target="_blank" rel="noopener noreferrer">
                    <MessageSquare className="mr-2 h-5 w-5" /> Quick Access via WhatsApp
                </a>
                </Button>
            </div>
            </div>
            <div className="h-[600px] flex items-center justify-center">
            <Chatbot />
            </div>
        </div>
        </section>
    </section>
  );
}
