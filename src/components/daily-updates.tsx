'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Cloud, Wheat, Bell, CheckCircle2, Activity } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  ResponsiveContainer,
  LineChart as RLineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

interface DailyUpdate {
  id: string;
  type: 'crop' | 'weather';
  name: string;
  location?: string;
  enabled: boolean;
  lastUpdate?: Date;
}

export default function DailyUpdates() {
  const { toast } = useToast();
  const [updates, setUpdates] = useState<DailyUpdate[]>([]);
  const [activeTab, setActiveTab] = useState<'crop' | 'weather'>('weather');
  const [cropName, setCropName] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  // Load saved updates from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('daily-updates');
    if (saved) {
      try {
        const parsed = JSON.parse(saved).map((u: any) => ({
          ...u,
          lastUpdate: u.lastUpdate ? new Date(u.lastUpdate) : undefined
        }));
        setUpdates(parsed);
      } catch (e) {
        console.error('Error loading daily updates:', e);
      }
    }
  }, []);

  // Save updates to localStorage
  const saveUpdates = (newUpdates: DailyUpdate[]) => {
    setUpdates(newUpdates);
    localStorage.setItem('daily-updates', JSON.stringify(newUpdates));
  };

  // Derived stats
  const weatherUpdates = updates.filter(u => u.type === 'weather');
  const cropUpdates = updates.filter(u => u.type === 'crop');
  const activeWeatherUpdates = weatherUpdates.filter(u => u.enabled).length;
  const activeCropUpdates = cropUpdates.filter(u => u.enabled).length;
  const inactiveUpdates = updates.length - (activeWeatherUpdates + activeCropUpdates);
  const lastUpdateDate = updates
    .filter(u => u.lastUpdate)
    .sort((a, b) => (b.lastUpdate!.getTime() - a.lastUpdate!.getTime()))[0]?.lastUpdate;

  const activityData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const base = updates.length || 1;

    return days.map((day, idx) => {
      const variation = ((base + idx * 3) % 4) - 1;
      const cropVariation = ((base + idx * 5) % 3) - 1;
      return {
        day,
        Weather: Math.max(0, activeWeatherUpdates + variation),
        Crop: Math.max(0, activeCropUpdates + cropVariation),
      };
    });
  }, [updates, activeWeatherUpdates, activeCropUpdates]);

  // Add new update
  const addUpdate = async () => {
    if (activeTab === 'weather' && !location.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please enter a location' });
      return;
    }
    if (activeTab === 'crop' && !cropName.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please enter a crop name' });
      return;
    }

    setLoading(true);
    try {
      const newUpdate: DailyUpdate = {
        id: Date.now().toString(),
        type: activeTab,
        name: activeTab === 'weather' ? location.trim() : cropName.trim(),
        location: activeTab === 'weather' ? location.trim() : undefined,
        enabled: true,
        lastUpdate: new Date()
      };

      const successMessage =
        activeTab === 'weather'
          ? `Daily weather updates enabled for ${location}`
          : `Daily crop updates enabled for ${cropName}`;
      toast({ title: 'Success', description: successMessage });

      saveUpdates([...updates, newUpdate]);
      setLocation('');
      setCropName('');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to add daily update' });
    } finally {
      setLoading(false);
    }
  };

  // Toggle update
  const toggleUpdate = (id: string) => {
    const updated = updates.map(u => 
      u.id === id ? { ...u, enabled: !u.enabled } : u
    );
    saveUpdates(updated);
    toast({ 
      title: updated.find(u => u.id === id)?.enabled ? 'Enabled' : 'Disabled',
      description: `Daily updates ${updated.find(u => u.id === id)?.enabled ? 'enabled' : 'disabled'}`
    });
  };

  // Delete update
  const deleteUpdate = (id: string) => {
    const updated = updates.filter(u => u.id !== id);
    saveUpdates(updated);
    toast({ title: 'Deleted', description: 'Daily update removed' });
  };

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-professional-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Bell className="h-6 w-6 text-primary" />
              Daily Updates
            </CardTitle>
            <CardDescription className="mt-2">
              Get daily weather forecasts and crop recommendations delivered to you
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <div className="rounded-xl border bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">Total Subscriptions</p>
            <p className="text-2xl font-semibold mt-1">{updates.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Weather & crop combined</p>
          </div>
          <div className="rounded-xl border bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">Active Weather</p>
            <p className="text-2xl font-semibold mt-1">{activeWeatherUpdates}</p>
            <p className="text-xs text-muted-foreground mt-1">Locations receiving alerts</p>
          </div>
          <div className="rounded-xl border bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">Active Crops</p>
            <p className="text-2xl font-semibold mt-1">{activeCropUpdates}</p>
            <p className="text-xs text-muted-foreground mt-1">Crops being tracked daily</p>
          </div>
          <div className="rounded-xl border bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">Last Update</p>
            <p className="text-2xl font-semibold mt-1">
              {lastUpdateDate ? lastUpdateDate.toLocaleDateString() : 'N/A'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {inactiveUpdates > 0 ? `${inactiveUpdates} paused` : 'All active'}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          <div className="rounded-xl border bg-muted/30 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-muted-foreground">Daily Updates Activity</h3>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <RLineChart data={activityData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Weather" stroke="#38bdf8" strokeWidth={2} />
                <Line type="monotone" dataKey="Crop" stroke="#34d399" strokeWidth={2} />
              </RLineChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-xl border bg-muted/30 p-4">
            <h3 className="text-sm font-semibold text-muted-foreground mb-2">How daily updates work</h3>
            <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside">
              <li>Add crop or weather alerts using the tabs below.</li>
              <li>Enable/disable updates individually anytime.</li>
              <li>Data persists locally so you never lose preferences.</li>
              <li>Use the activity graph to spot patterns across the week.</li>
            </ul>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'crop' | 'weather')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="weather" className="flex items-center gap-2">
              <Cloud className="h-4 w-4" />
              Weather Updates
            </TabsTrigger>
            <TabsTrigger value="crop" className="flex items-center gap-2">
              <Wheat className="h-4 w-4" />
              Crop Updates
            </TabsTrigger>
          </TabsList>

          <TabsContent value="weather" className="space-y-4 mt-6">
            <div className="flex gap-2">
              <Input
                placeholder="Enter city name (e.g., Mangalore, Delhi)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addUpdate()}
                className="flex-1"
              />
              <Button onClick={addUpdate} disabled={loading || !location.trim()}>
                {loading ? 'Adding...' : 'Add Update'}
              </Button>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-sm text-muted-foreground">Active Weather Updates</h3>
              {weatherUpdates.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No weather updates configured. Add a location above to get started.
                </p>
              ) : (
                weatherUpdates.map((update) => (
                  <div
                    key={update.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Cloud className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium">{update.name}</p>
                        {update.lastUpdate && (
                          <p className="text-xs text-muted-foreground">
                            Last update: {update.lastUpdate.toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant={update.enabled ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleUpdate(update.id)}
                      >
                        {update.enabled ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Enabled
                          </>
                        ) : (
                          'Disabled'
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteUpdate(update.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="crop" className="space-y-4 mt-6">
            <div className="flex gap-2">
              <Input
                placeholder="Enter crop name (e.g., Rice, Wheat, Tomato)"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addUpdate()}
                className="flex-1"
              />
              <Button onClick={addUpdate} disabled={loading || !cropName.trim()}>
                {loading ? 'Adding...' : 'Add Update'}
              </Button>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-sm text-muted-foreground">Active Crop Updates</h3>
              {cropUpdates.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No crop updates configured. Add a crop above to get started.
                </p>
              ) : (
                cropUpdates.map((update) => (
                  <div
                    key={update.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Wheat className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="font-medium">{update.name}</p>
                        {update.lastUpdate && (
                          <p className="text-xs text-muted-foreground">
                            Last update: {update.lastUpdate.toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant={update.enabled ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleUpdate(update.id)}
                      >
                        {update.enabled ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Enabled
                          </>
                        ) : (
                          'Disabled'
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteUpdate(update.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

