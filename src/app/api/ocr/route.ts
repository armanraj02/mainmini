import { NextRequest, NextResponse } from 'next/server';

const OCR_SERVICE_URL = process.env.OCR_SERVICE_URL || 'http://localhost:5000';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({} as any));
    const image = typeof body?.image === 'string' ? body.image : '';

    if (!image) {
      return NextResponse.json(
        { error: 'Missing "image" data' },
        { status: 400 }
      );
    }

    // Call Python OCR service
    const response = await fetch(`${OCR_SERVICE_URL}/ocr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ image }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'OCR service error' }));
      return NextResponse.json(
        { error: errorData.error || 'OCR service unavailable' },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('POST /api/ocr error', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Health check - proxy to OCR service
  try {
    const response = await fetch(`${OCR_SERVICE_URL}/health`);
    const data = await response.json();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { status: 'unhealthy', model_loaded: false, error: 'OCR service not reachable' },
      { status: 503 }
    );
  }
}

