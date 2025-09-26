import {NextRequest, NextResponse} from 'next/server';
import {generalChat} from '@/ai/flows/general-chat';

export async function POST(req: NextRequest) {
	try {
		const body = await req.json().catch(() => ({} as any));
		const message = typeof body?.message === 'string' ? body.message.trim() : '';
		if (!message) {
			return NextResponse.json({error: 'Missing "message"'}, {status: 400});
		}
		const result = await generalChat({message});
		return NextResponse.json({reply: result.reply});
	} catch (err) {
		console.error('POST /api/chat error', err);
		return NextResponse.json({error: 'Internal Server Error'}, {status: 500});
	}
}


