export const runtime = 'edge';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { url } = await req.json();
    
    if (!url) {
      return NextResponse.json({ error: 'URL não fornecida.' }, { status: 400 });
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erro ao buscar imagem: ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || 'image/png';
    const buffer = Buffer.from(await response.arrayBuffer());

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="nsrevive_restaurada_${Date.now()}.png"`,
        'Content-Length': buffer.length.toString()
      }
    });

  } catch (error) {
    console.error('❌ Erro no download proxy:', error);
    return NextResponse.json({ error: `Erro ao fazer download: ${error.message}` }, { status: 500 });
  }
}
