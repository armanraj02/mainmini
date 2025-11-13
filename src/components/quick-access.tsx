'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Cloud, TrendingUp, TrendingDown, Droplets, Wind } from 'lucide-react';

interface WeatherData {
  location: string;
  country?: string;
  temperature: number;
  condition: string;
  description?: string;
  humidity: number;
  windSpeed: number;
  feelsLike: number;
  uvIndex: number;
  visibility: number | string;
  pressure: number;
  icon: string;
  forecast: Array<{ day: string; high: number; low: number; condition: string }>;
}

interface CommodityPrice {
  name: string;
  currentPrice: number;
  unit: string;
  priceChange: number;
  high24h: number;
  low24h: number;
  marketTrend: string;
  markets: Array<{ market: string; price: number; change: number }>;
}

export default function QuickAccessModal() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [prices, setPrices] = useState<CommodityPrice | null>(null);
  const [selectedCommodity, setSelectedCommodity] = useState('rice');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [locationInput, setLocationInput] = useState('Delhi');

  useEffect(() => {
    fetchWeather(locationInput);
    fetchPrices(selectedCommodity);
  }, []);

  const fetchWeather = async (location: string = locationInput) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/weather?location=${encodeURIComponent(location)}`);
      if (!response.ok) throw new Error('Failed to fetch weather');
      const data = await response.json();
      setWeather(data);
      setLocationInput(location);
    } catch (err) {
      console.error('Error fetching weather:', err);
      setError('Failed to load weather data');
    } finally {
      setLoading(false);
    }
  };

  const fetchPrices = async (commodity: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/prices?commodity=${commodity}`);
      if (!response.ok) throw new Error('Failed to fetch prices');
      const data = await response.json();
      setPrices(data);
      setSelectedCommodity(commodity);
    } catch (err) {
      console.error('Error fetching prices:', err);
      setError('Failed to load prices');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl">
      <Tabs defaultValue="weather" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="weather" className="flex items-center gap-2">
            <Cloud className="h-4 w-4" />
            Weather
          </TabsTrigger>
          <TabsTrigger value="prices" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Prices
          </TabsTrigger>
        </TabsList>

        <TabsContent value="weather">
          {loading ? (
            <div className="text-center py-8">Loading weather...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">{error}</div>
          ) : weather ? (
            <Card>
              <CardHeader>
                <CardTitle>{weather.location}{weather.country && `, ${weather.country}`}</CardTitle>
                <CardDescription>{weather.condition} - {weather.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Location Search */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    placeholder="Enter location (e.g., Delhi, Mumbai)"
                    className="flex-1 px-3 py-2 border rounded-md text-sm"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        fetchWeather(locationInput);
                      }
                    }}
                  />
                  <button
                    onClick={() => fetchWeather(locationInput)}
                    disabled={loading}
                    className="px-3 py-2 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600 disabled:opacity-50"
                  >
                    Search
                  </button>
                </div>
                {/* Current Weather */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-lg">
                    <div className="text-5xl font-bold text-blue-600 mb-2">
                      {weather.temperature}°C
                    </div>
                    <div className="text-sm text-gray-600">
                      Feels like {weather.feelsLike}°C
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Humidity: {weather.humidity}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wind className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Wind: {weather.windSpeed} km/h</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-600">Pressure: {weather.pressure} hPa</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-600">UV Index: {weather.uvIndex}</span>
                    </div>
                  </div>
                </div>

                {/* Forecast */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">3-Day Forecast</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {weather.forecast.map((day, idx) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-lg text-center text-sm">
                        <div className="font-medium">{day.day}</div>
                        <div className="text-gray-600">{day.condition}</div>
                        <div className="mt-2 text-xs">
                          <span className="text-red-500">{day.high}°</span> /
                          <span className="text-blue-500"> {day.low}°</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Button onClick={() => fetchWeather()} disabled={loading} className="w-full">
                  Refresh Weather
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>

        <TabsContent value="prices">
          {loading ? (
            <div className="text-center py-8">Loading prices...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">{error}</div>
          ) : prices ? (
            <Card>
              <CardHeader>
                <CardTitle>{prices.name} Prices</CardTitle>
                <CardDescription>Current market rates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Current Price */}
                <div className="grid grid-cols-2 gap-4">
                  <div className={`bg-gradient-to-br p-6 rounded-lg ${
                    prices.priceChange >= 0
                      ? 'from-green-50 to-emerald-50'
                      : 'from-red-50 to-rose-50'
                  }`}>
                    <div className={`text-5xl font-bold mb-2 ${
                      prices.priceChange >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {prices.currentPrice}
                    </div>
                    <div className="text-sm text-gray-600">{prices.unit}</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {prices.priceChange >= 0 ? (
                        <TrendingUp className="h-5 w-5 text-green-500" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-red-500" />
                      )}
                      <span className={`font-semibold ${
                        prices.priceChange >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {prices.priceChange > 0 ? '+' : ''}{prices.priceChange}%
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      24h High: ₹{prices.high24h}
                    </div>
                    <div className="text-sm text-gray-600">
                      24h Low: ₹{prices.low24h}
                    </div>
                    <div className="text-sm">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        prices.marketTrend === 'up'
                          ? 'bg-green-100 text-green-800'
                          : prices.marketTrend === 'down'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {prices.marketTrend.charAt(0).toUpperCase() + prices.marketTrend.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Market Prices */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Market-wise Prices</h3>
                  <div className="space-y-2">
                    {prices.markets.map((market, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <div className="font-medium">{market.market}</div>
                          <div className="text-sm text-gray-600">₹{market.price}</div>
                        </div>
                        <div className={`font-semibold ${
                          market.change >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {market.change > 0 ? '+' : ''}{market.change}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Commodity Selector */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Other Commodities</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={selectedCommodity === 'rice' ? 'default' : 'outline'}
                      onClick={() => fetchPrices('rice')}
                      disabled={loading}
                    >
                      🌾 Rice
                    </Button>
                    <Button
                      variant={selectedCommodity === 'wheat' ? 'default' : 'outline'}
                      onClick={() => fetchPrices('wheat')}
                      disabled={loading}
                    >
                      🌽 Wheat
                    </Button>
                    <Button
                      variant={selectedCommodity === 'sugarcane' ? 'default' : 'outline'}
                      onClick={() => fetchPrices('sugarcane')}
                      disabled={loading}
                    >
                      🎋 Sugarcane
                    </Button>
                    <Button
                      variant={selectedCommodity === 'cotton' ? 'default' : 'outline'}
                      onClick={() => fetchPrices('cotton')}
                      disabled={loading}
                    >
                      ☁️ Cotton
                    </Button>
                  </div>
                </div>

                <Button onClick={() => fetchPrices(selectedCommodity)} disabled={loading} className="w-full">
                  Refresh Prices
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
