'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getFirebaseAuth } from '@/lib/firebase';
import { Google } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';

export default function LoginPage() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'noenv' | 'signedin'>('idle');
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    const fb = getFirebaseAuth();
    if (!fb) {
      setStatus('noenv');
      return;
    }
    setStatus('ready');
    const unsub = onAuthStateChanged(fb.auth, (u) => {
      if (u) {
        setUserName(u.displayName || u.email || 'User');
        setStatus('signedin');
      } else {
        setStatus('ready');
      }
    });
    return () => unsub();
  }, []);

  const handleGoogle = async () => {
    const fb = getFirebaseAuth();
    if (!fb) return;
    try {
      setStatus('loading');
      await signInWithPopup(fb.auth, fb.provider);
      setStatus('signedin');
    } catch (e) {
      console.error(e);
      setStatus('ready');
    }
  };

  const handleLogout = async () => {
    const fb = getFirebaseAuth();
    if (!fb) return;
    await signOut(fb.auth);
    setStatus('ready');
  };

  return (
    <section className="container mx-auto px-4 md:px-6 py-10">
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Sign in with your Google account to unlock full features.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === 'noenv' && (
            <div className="text-sm text-muted-foreground">
              Firebase is not configured. Add your keys to <code>.env.local</code> and restart the dev server.
            </div>
          )}
          {status !== 'signedin' ? (
            <Button onClick={handleGoogle} disabled={status === 'loading'} className="w-full">
              <Google className="h-4 w-4 mr-2" /> Continue with Google
            </Button>
          ) : (
            <div className="flex items-center justify-between">
              <div className="text-sm">Signed in as <span className="font-medium">{userName}</span></div>
              <Button variant="secondary" onClick={handleLogout}>Sign out</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}


