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
  { month: "Feb", temperature: 15.1, salinity: 34.7 },
  { month: "Apr", temperature: 16.3, salinity: 35.1 },
  { month: "Jun", temperature: 18.1, salinity: 35.4 },
  { month: "Aug", temperature: 19.7, salinity: 35.3 },
  { month: "Oct", temperature: 18.4, salinity: 35.1 },
  { month: "Dec", temperature: 16.0, salinity: 34.9 },
];

const speciesAbundance = [
  { name: "Atlantic Cod", value: 320 },
  { name: "Atlantic Salmon", value: 120 },
  { name: "Bluefin Tuna", value: 45 },
  { name: "Atlantic Mackerel", value: 540 },
  { name: "Atlantic Herring", value: 980 },
  { name: "Saithe (Pollock)", value: 210 },
];

export default function DashboardSection() {
  const [startDate, setStartDate] = useState<Date>(new Date(2023, 0, 1)); // Jan 1, 2023
  const [endDate, setEndDate] = useState<Date>(new Date(2023, 11, 31)); // Dec 31, 2023
  const [isStartDateOpen, setIsStartDateOpen] = useState(false);
  const [isEndDateOpen, setIsEndDateOpen] = useState(false);

  return (
    <section id="dashboard" className="bg-muted/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight font-headline">Unified Analytics Dashboard</h2>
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
                Dataset Dashboard
              </a>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader>
              <CardDescription>Total Records</CardDescription>
              <CardTitle className="text-3xl">1.2M</CardTitle>
              <p className="text-xs text-muted-foreground">+5.2% from last month</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Avg. Temperature</CardDescription>
              <CardTitle className="text-3xl">17.2°C</CardTitle>
              <p className="text-xs text-muted-foreground">+0.5°C from last year</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Unique Species</CardDescription>
              <CardTitle className="text-3xl">1,832</CardTitle>
              <p className="text-xs text-muted-foreground">+21 new species identified</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Avg. Salinity</CardDescription>
              <CardTitle className="text-3xl">34.9 PSU</CardTitle>
              <p className="text-xs text-muted-foreground">Stable trend</p>
            </CardHeader>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Oceanographic Trends</CardTitle>
              <CardDescription>Monthly average temperature and salinity.</CardDescription>
            </CardHeader>
            <CardContent style={{height: 380}}>
              <ResponsiveContainer width="100%" height="100%">
                <RLineChart data={monthlyTrend} margin={{top: 10, right: 20, left: 0, bottom: 10}}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="temperature" name="Temperature (°C)" stroke="#22c55e" activeDot={{r: 6}} />
                  <Line yAxisId="right" type="monotone" dataKey="salinity" name="Salinity (PSU)" stroke="#a3e635" />
                </RLineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fisheries Abundance</CardTitle>
              <CardDescription>Total abundance by common species.</CardDescription>
            </CardHeader>
            <CardContent style={{height: 380}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={speciesAbundance} layout="vertical" margin={{top: 10, right: 20, left: 40, bottom: 10}}>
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
                Upload Your Own Dataset
              </CardTitle>
              <CardDescription>
                Upload a CSV from Google Sheets and explore it interactively with our advanced analytics tools.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild size="lg" className="w-full">
                <a href="/dashboard">
                  <Database className="mr-2 h-4 w-4" />
                  Go to Dataset Dashboard
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
