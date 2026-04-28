import { NextResponse } from 'next/server';

const API_USER = process.env.SIGHTENGINE_USER;
const API_SECRET = process.env.SIGHTENGINE_SECRET;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('media');
    const models = formData.get('models') || 'genai,deepfake';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!API_USER || !API_SECRET) {
      return NextResponse.json({ error: 'Sightengine credentials not configured on server' }, { status: 500 });
    }

    const proxied = new FormData();
    proxied.append('media', file as File);
    proxied.append('models', String(models));
    proxied.append('api_user', String(API_USER));
    proxied.append('api_secret', String(API_SECRET));

    const res = await fetch('https://api.sightengine.com/1.0/check.json', {
      method: 'POST',
      body: proxied,
    });

    const text = await res.text();

    // Mirror status and content-type from upstream
    const headers: Record<string, string> = {};
    const contentType = res.headers.get('content-type');
    if (contentType) headers['content-type'] = contentType;

    return new NextResponse(text, { status: res.status, headers });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Unknown error' }, { status: 500 });
  }
}
