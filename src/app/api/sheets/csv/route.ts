import {NextRequest, NextResponse} from 'next/server';

function extractSheetId(url: string): string | null {
	// Accept full share URL or just the ID
	const idMatch = url.match(/docs.google.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)?.[1] ||
		(/^[a-zA-Z0-9-_]+$/.test(url) ? url : null);
	return idMatch || null;
}

export async function GET(req: NextRequest) {
	try {
		const {searchParams} = new URL(req.url);
		const url = searchParams.get('url');
		if (!url) {
			return NextResponse.json({error: 'Missing url param'}, {status: 400});
		}
		const id = extractSheetId(url);
		if (!id) {
			return NextResponse.json({error: 'Invalid Google Sheets url or id'}, {status: 400});
		}
		const exportUrl = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`;
		const resp = await fetch(exportUrl, {method: 'GET'});
		if (!resp.ok) {
			return NextResponse.json({error: `Failed to fetch sheet: ${resp.status}`}, {status: 502});
		}
		const csv = await resp.text();
		return new NextResponse(csv, {
			status: 200,
			headers: {
				'Content-Type': 'text/csv; charset=utf-8',
				'Cache-Control': 'no-store',
			},
		});
	} catch (err) {
		console.error('GET /api/sheets/csv error', err);
		return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
	}
}


