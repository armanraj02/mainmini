'use client';

import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { getFirebaseAuth } from '@/lib/firebase';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';

type UserInfo = { displayName: string | null; email: string | null; photoURL: string | null } | null;

export default function AuthButtons() {
  const [user, setUser] = useState<UserInfo>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fb = getFirebaseAuth();
    if (!fb) return; // Firebase not configured, stay in guest mode
    const unsub = onAuthStateChanged(fb.auth, (u) => {
      if (u) {
        setUser({ displayName: u.displayName, email: u.email, photoURL: u.photoURL });
      } else {
        setUser(null);
      }
    });
    return () => unsub();
  }, []);

  const handleLogin = async () => {
    const fb = getFirebaseAuth();
    if (!fb) {
      // graceful fallback demo
      setIsLoading(true);
      setTimeout(() => {
        setUser({ displayName: 'Researcher', email: 'researcher@example.com', photoURL: null });
        setIsLoading(false);
      }, 700);
      return;
    }
    try {
      setIsLoading(true);
      await signInWithPopup(fb.auth, fb.provider);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    const fb = getFirebaseAuth();
    if (!fb) {
      setUser(null);
      return;
    }
    try {
      setIsLoading(true);
      await signOut(fb.auth);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <Skeleton className="h-10 w-24" />;
  }

  if (user) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full">
            <Avatar className="h-10 w-10">
              {user.photoURL ? (
                <AvatarImage src={user.photoURL} alt="User Avatar" />
              ) : (
                <AvatarFallback>U</AvatarFallback>
              )}
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{user.displayName ?? 'User'}</p>
              {user.email && (
                <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
              )}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <UserIcon /> Profile
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button onClick={handleLogin} className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-sm hover:shadow-md transition-all duration-200">
      <LogIn className="h-4 w-4" /> Login with Google
    </Button>
  );
}
