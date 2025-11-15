import React from 'react';
import Logo from '@/components/logo';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-slate-900 to-slate-800 border-t border-slate-700/50">
      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Logo />
              <span className="text-lg font-bold text-white">FarmChat AI</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              AI-powered agricultural assistant helping farmers make better decisions with real-time weather data and expert advice.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="#chat" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Chat Assistant
                </a>
              </li>
              <li>
                <a href="#dashboard" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Dashboard
                </a>
              </li>
              <li>
                <a href="/login" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Login
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Legal</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-700/50 pt-8">
          <p className="text-sm text-slate-500 text-center">
            © {new Date().getFullYear()} FarmChat AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
