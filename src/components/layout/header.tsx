'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AuthButtons from '@/components/auth-buttons';
import Logo from '@/components/logo';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/i18n';

const navLinks = [
  { name: 'Chat', href: '#chat' },
];

export default function Header() {
  const { lang, setLang, t } = useI18n();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        isScrolled 
          ? 'border-b border-border/40 bg-background/95 backdrop-blur-md shadow-professional' 
          : 'bg-transparent'
      )}
    >
      <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <a href="#home" onClick={(e) => handleNavClick(e, '#home')} className="flex items-center gap-3 group">
          <Logo />
          <span className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{t('app_name')}</span>
        </a>
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="text-md font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {link.name}
            </a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-4">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as any)}
            className="rounded-md border bg-background px-2 py-1 text-sm"
            aria-label={t('language')}
          >
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="kn">Kannada</option>
            <option value="hi">हिंदी</option>
            <option value="ml">Malayalam</option>
          </select>
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
            <span className="sr-only">Notifications</span>
          </Button>
          <AuthButtons />
        </div>
        <div className="md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
            <span className="sr-only">Toggle menu</span>
          </Button>
        </div>
      </div>
      {isMenuOpen && (
        <div className="md:hidden bg-background/95 backdrop-blur-sm border-t">
          <nav className="flex flex-col items-center gap-4 p-4">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-lg font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {link.name}
              </a>
            ))}
            <div className="flex flex-col items-center gap-4 mt-4 w-full">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as any)}
                className="w-full rounded-md border bg-background px-2 py-2 text-sm"
                aria-label={t('language')}
              >
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="kn">Kannada</option>
                <option value="hi">हिंदी</option>
                <option value="ml">Malayalam</option>
              </select>
              <Button variant="ghost" size="icon">
                <Bell className="h-6 w-6" />
                <span className="sr-only">Notifications</span>
              </Button>
              <AuthButtons />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
