import { NextResponse } from 'next/server';

// Mock commodity/crop prices - replace with real API or database
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const commodity = searchParams.get('commodity') || 'rice';

    // Mock commodity prices for Indian agricultural products
    // In production, integrate with: mandi.gov.in API or agricultural data services
    const commodityPrices: Record<string, any> = {
      rice: {
        name: 'Rice',
        currentPrice: 2450,
        unit: '₹/quintal',
        priceChange: 2.5,
        high24h: 2500,
        low24h: 2400,
        marketTrend: 'up',
        markets: [
          { market: 'Delhi', price: 2450, change: 1.2 },
          { market: 'Mumbai', price: 2480, change: 2.1 },
          { market: 'Bangalore', price: 2420, change: 0.5 },
          { market: 'Chennai', price: 2460, change: 3.0 },
        ],
      },
      wheat: {
        name: 'Wheat',
        currentPrice: 2200,
        unit: '₹/quintal',
        priceChange: -1.5,
        high24h: 2250,
        low24h: 2180,
        marketTrend: 'down',
        markets: [
          { market: 'Delhi', price: 2200, change: -1.0 },
          { market: 'Punjab', price: 2180, change: -2.0 },
          { market: 'Haryana', price: 2210, change: -1.5 },
        ],
      },
      sugarcane: {
        name: 'Sugarcane',
        currentPrice: 3100,
        unit: '₹/quintal',
        priceChange: 0.8,
        high24h: 3150,
        low24h: 3050,
        marketTrend: 'stable',
        markets: [
          { market: 'Uttar Pradesh', price: 3100, change: 0.5 },
          { market: 'Maharashtra', price: 3120, change: 1.2 },
        ],
      },
      cotton: {
        name: 'Cotton',
        currentPrice: 5850,
        unit: '₹/bale',
        priceChange: 3.2,
        high24h: 6000,
        low24h: 5700,
        marketTrend: 'up',
        markets: [
          { market: 'Gujarat', price: 5850, change: 2.8 },
          { market: 'Maharashtra', price: 5900, change: 3.5 },
        ],
      },
    };

    const data = commodityPrices[commodity.toLowerCase()] || commodityPrices['rice'];

    return NextResponse.json(data);
  } catch (error) {
    console.error('Price API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch commodity prices' },
      { status: 500 }
    );
  }
}

// Get list of available commodities
export async function POST(request: Request) {
  try {
    const commodities = [
      { id: 'rice', name: 'Rice', icon: '🌾' },
      { id: 'wheat', name: 'Wheat', icon: '🌽' },
      { id: 'sugarcane', name: 'Sugarcane', icon: '🎋' },
      { id: 'cotton', name: 'Cotton', icon: '☁️' },
      { id: 'milk', name: 'Milk', icon: '🥛' },
      { id: 'vegetables', name: 'Vegetables', icon: '🥬' },
    ];

    return NextResponse.json({ commodities });
  } catch (error) {
    console.error('Commodities list error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch commodities list' },
      { status: 500 }
    );
  }
}
