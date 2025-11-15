"use client";
import Chatbot from '@/components/chatbot';
import { Button } from '@/components/ui/button';
import { MessageSquare, Bell } from 'lucide-react';
import { useI18n } from '@/contexts/i18n';
import QuickAccessButton from '@/components/quick-access-button';
import Link from 'next/link';

export default function HeroChatSection() {
  const { t } = useI18n();
  return (
    <section id="home" className="relative w-full bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 min-h-screen py-0 overflow-hidden">
        {/* Professional gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/60" />
        
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>
        
        <section id="chat" className="relative container mx-auto px-4 md:px-6 min-h-[calc(100vh-5rem)] py-8 md:py-20">
        <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-start md:items-center">
            <div className="flex flex-col items-start text-left justify-center order-2 md:order-1 space-y-6">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-tight">
                <span className="gradient-text bg-gradient-to-r from-green-400 via-blue-400 to-green-300 bg-clip-text text-transparent">
                  {t('hero_title')}
                </span>
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl text-white/80 max-w-xl leading-relaxed">
                {t('hero_desc')}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto pt-4">
                <Button size="lg" asChild className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-professional-lg w-full sm:w-auto transition-all duration-300 transform hover:scale-105">
                <a href="https://wa.me" target="_blank" rel="noopener noreferrer">
                    <MessageSquare className="mr-2 h-5 w-5" /> {t('whatsapp_quick')}
                </a>
                </Button>
                <Button size="lg" asChild variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20 shadow-professional w-full sm:w-auto transition-all duration-300 transform hover:scale-105">
                  <Link href="/dashboard">
                    <Bell className="mr-2 h-5 w-5" /> Daily Updates
                  </Link>
                </Button>
            </div>
            </div>
            <div className="flex items-center justify-center order-1 md:order-2 w-full">
            <div className="w-full max-w-2xl transform transition-all duration-300 hover:scale-[1.02] space-y-4">
              <Chatbot />
              <div className="flex justify-center">
                <QuickAccessButton />
              </div>
            </div>
            </div>
        </div>
        </section>
    </section>
  );
}
