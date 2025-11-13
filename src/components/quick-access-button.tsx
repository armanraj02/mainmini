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
          className="bg-blue-500 hover:bg-blue-600 text-white"
          title="View weather and commodity prices"
        >
          <Cloud className="mr-2 h-5 w-5" />
          Quick Access
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            Quick Access
          </DialogTitle>
          <DialogDescription>
            Get real-time weather updates and commodity prices
          </DialogDescription>
        </DialogHeader>
        <QuickAccessModal />
      </DialogContent>
    </Dialog>
  );
}
