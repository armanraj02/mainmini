"use client";
import Chatbot from '@/components/chatbot';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import { useI18n } from '@/contexts/i18n';
import QuickAccessButton from '@/components/quick-access-button';

export default function HeroChatSection() {
  const { t } = useI18n();
  return (
    <section id="home" className="relative w-full bg-cover bg-center bg-no-repeat min-h-screen py-0" style={{ backgroundImage: "url('/licensed-image.jpeg')" }}>
        <div className="absolute inset-0 bg-black/40" />
        <section id="chat" className="relative container mx-auto px-4 md:px-6 h-[calc(100vh-5rem)] pt-20">
        <div className="grid md:grid-cols-2 gap-12 items-center h-full">
            <div className="flex flex-col items-start text-left justify-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-white mb-4 font-headline">
                {t('hero_title')}
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-xl mb-8">
                {t('hero_desc')}
            </p>
            <div className="flex gap-4">
                <Button size="lg" asChild className="bg-green-500 hover:bg-green-600 text-white">
                <a href="https://wa.me" target="_blank" rel="noopener noreferrer">
                    <MessageSquare className="mr-2 h-5 w-5" /> {t('whatsapp_quick')}
                </a>
                </Button>
                <QuickAccessButton />
            </div>
            </div>
            <div className="flex items-center justify-center h-full">
            <Chatbot />
            </div>
        </div>
        </section>
    </section>
  );
}
