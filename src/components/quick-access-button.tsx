'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Cloud, DollarSign } from 'lucide-react';
import QuickAccessModal from './quick-access';

export default function QuickAccessButton() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          size="lg" 
          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-professional transition-all duration-300 transform hover:scale-105"
          title="View weather and commodity prices"
        >
          <Cloud className="mr-2 h-5 w-5" />
          Quick Access
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto shadow-professional-lg border-border/50">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
            <div className="p-1.5 rounded-lg bg-blue-500/10">
              <Cloud className="h-5 w-5 text-blue-600" />
            </div>
            Quick Access
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Get real-time weather updates and commodity prices
          </DialogDescription>
        </DialogHeader>
        <QuickAccessModal />
      </DialogContent>
    </Dialog>
  );
}
