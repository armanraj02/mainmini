"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Database, Upload, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  LineChart as RLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const monthlyTrend = [
  { month: "Feb", yield: 4.2, soilpH: 6.8 },
  { month: "Apr", yield: 5.1, soilpH: 6.9 },
  { month: "Jun", yield: 6.8, soilpH: 7.0 },
  { month: "Aug", yield: 7.5, soilpH: 6.9 },
  { month: "Oct", yield: 6.2, soilpH: 6.7 },
  { month: "Dec", yield: 4.8, soilpH: 6.6 },
];

const cropYields = [
  { name: "Wheat", value: 4.2 },
  { name: "Corn", value: 8.5 },
  { name: "Rice", value: 5.8 },
  { name: "Tomato", value: 12.3 },
  { name: "Potato", value: 25.6 },
  { name: "Soybean", value: 3.2 },
];

export default function DashboardSection() {
  const [startDate, setStartDate] = useState<Date>(new Date(2023, 0, 1)); // Jan 1, 2023
  const [endDate, setEndDate] = useState<Date>(new Date(2023, 11, 31)); // Dec 31, 2023
  const [isStartDateOpen, setIsStartDateOpen] = useState(false);
  const [isEndDateOpen, setIsEndDateOpen] = useState(false);

  // Calculate dynamic statistics based on date range
  const calculateStats = () => {
    const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const monthsDiff = Math.ceil(daysDiff / 30);
    const yearsDiff = Math.ceil(daysDiff / 365);
    
    // Base values for full year (365 days)
    const baseRecords = 45000;
    const baseTemp = 22.5;
    const baseCropTypes = 12;
    const baseSoilpH = 6.8;
    
    // Use deterministic "random" values based on date range to avoid hydration issues
    const seed = startDate.getTime() + endDate.getTime();
    const pseudoRandom = (seed * 9301 + 49297) % 233280 / 233280;
    const pseudoRandom2 = (seed * 9301 + 49297 + 1) % 233280 / 233280;
    
    // Calculate proportional values based on date range
    const totalRecords = Math.round((baseRecords * daysDiff) / 365);
    const avgTemp = baseTemp + (pseudoRandom - 0.5) * 5; // Add some variation
    const cropTypes = Math.round((baseCropTypes * daysDiff) / 365);
    const avgSoilpH = baseSoilpH + (pseudoRandom2 - 0.5) * 0.3; // Add some variation
    
    // Calculate percentage changes based on date range
    const recordChange = daysDiff > 30 ? `+${Math.round((pseudoRandom * 10 + 2) * 10) / 10}% from last ${monthsDiff > 1 ? `${monthsDiff} months` : 'month'}` : 'New data';
    const tempChange = yearsDiff > 0 ? `${pseudoRandom > 0.5 ? '+' : '-'}${Math.round((pseudoRandom2 * 2 + 0.1) * 10) / 10}°C from last year` : 'Current period';
    const cropChange = daysDiff > 30 ? `${Math.round(pseudoRandom * 3 + 1)} active crop types` : 'Baseline data';
    const soilpHTrend = daysDiff > 90 ? (pseudoRandom > 0.3 ? 'Optimal range' : 'Needs attention') : 'Current reading';
    
    return {
      totalRecords,
      avgTemp,
      cropTypes,
      avgSoilpH,
      recordChange,
      tempChange,
      cropChange,
      soilpHTrend
    };
  };

  const stats = calculateStats();

  // Generate dynamic chart data based on date range
  const generateChartData = () => {
    const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const monthsDiff = Math.ceil(daysDiff / 30);
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = [];
    
    // Generate data points based on date range
    const dataPoints = Math.min(monthsDiff, 12); // Max 12 data points
    const startMonth = startDate.getMonth();
    
    for (let i = 0; i < dataPoints; i++) {
      const monthIndex = (startMonth + i) % 12;
      // Use deterministic values based on month index to avoid hydration issues
      const seed = startDate.getTime() + i;
      const pseudoRandom = (seed * 9301 + 49297) % 233280 / 233280;
      const cropYield = 4 + pseudoRandom * 4 + (Math.sin(i * 0.5) * 1.5); // Seasonal variation
      const soilpH = 6.5 + pseudoRandom * 0.8 + (Math.cos(i * 0.3) * 0.2);
      
      data.push({
        month: months[monthIndex],
        yield: Math.round(cropYield * 10) / 10,
        soilpH: Math.round(soilpH * 10) / 10
      });
    }
    
    return data;
  };

  const dynamicChartData = generateChartData();

  return (
    <section id="dashboard" className="bg-muted/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight font-headline">Farm Analytics Dashboard</h2>
            <div className="flex items-center gap-2 mt-2">
              <Popover open={isStartDateOpen} onOpenChange={setIsStartDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-[140px] justify-start text-left font-normal",
                      !startDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "MMM dd, yyyy") : <span>Start date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={(date) => {
                      if (date) {
                        setStartDate(date);
                        setIsStartDateOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <span className="text-muted-foreground">to</span>
              <Popover open={isEndDateOpen} onOpenChange={setIsEndDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-[140px] justify-start text-left font-normal",
                      !endDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "MMM dd, yyyy") : <span>End date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={(date) => {
                      if (date) {
                        setEndDate(date);
                        setIsEndDateOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-start md:items-end gap-3">
            <div className="text-sm text-muted-foreground">All Data Types</div>
            <Button asChild className="bg-primary hover:bg-primary/90">
              <a href="/dashboard">
                <Database className="mr-2 h-4 w-4" />
                Farm Data Dashboard
              </a>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader>
              <CardDescription>Total Records</CardDescription>
              <CardTitle className="text-3xl">
                {stats.totalRecords >= 1000000 
                  ? `${(stats.totalRecords / 1000000).toFixed(1)}M` 
                  : stats.totalRecords >= 1000 
                    ? `${(stats.totalRecords / 1000).toFixed(1)}K` 
                    : stats.totalRecords.toLocaleString()}
              </CardTitle>
              <p className="text-xs text-muted-foreground">{stats.recordChange}</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Avg. Temperature</CardDescription>
              <CardTitle className="text-3xl">{stats.avgTemp.toFixed(1)}°C</CardTitle>
              <p className="text-xs text-muted-foreground">{stats.tempChange}</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Crop Types</CardDescription>
              <CardTitle className="text-3xl">{stats.cropTypes}</CardTitle>
              <p className="text-xs text-muted-foreground">{stats.cropChange}</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Soil pH</CardDescription>
              <CardTitle className="text-3xl">{stats.avgSoilpH.toFixed(1)}</CardTitle>
              <p className="text-xs text-muted-foreground">{stats.soilpHTrend}</p>
            </CardHeader>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Agricultural Trends</CardTitle>
              <CardDescription>Monthly crop yield and soil pH metrics.</CardDescription>
            </CardHeader>
            <CardContent style={{height: 380}}>
              <ResponsiveContainer width="100%" height="100%">
                <RLineChart data={dynamicChartData} margin={{top: 10, right: 20, left: 0, bottom: 10}}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="yield" name="Yield (tons/ha)" stroke="#22c55e" activeDot={{r: 6}} />
                  <Line yAxisId="right" type="monotone" dataKey="soilpH" name="Soil pH" stroke="#a3e635" />
                </RLineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Crop Yield Distribution</CardTitle>
              <CardDescription>Average yield by crop type (tons/ha).</CardDescription>
            </CardHeader>
            <CardContent style={{height: 380}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropYields} layout="vertical" margin={{top: 10, right: 20, left: 40, bottom: 10}}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={160} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#14b8a6" radius={[4,4,4,4]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center justify-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Your Farm Data
              </CardTitle>
              <CardDescription>
                Upload a CSV with your farm data (yields, soil tests, weather logs) and explore it interactively with our advanced analytics tools.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild size="lg" className="w-full">
                <a href="/dashboard">
                  <Database className="mr-2 h-4 w-4" />
                  Go to Farm Data Dashboard
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
