export const runtime = 'edge';
import { NextResponse } from 'next/server';
import { replicate, fileToDataUri } from '@/lib/replicate-helper';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const image = formData.get('image');
    
    if (!image) {
      return NextResponse.json({ error: 'Nenhuma imagem foi enviada.' }, { status: 400 });
    }

    const dataUri = await fileToDataUri(image);
    const scale = parseInt(formData.get('scale')) || 2;
    const faceEnhance = formData.get('faceEnhance') === 'true';

    console.log(`🔍 Upscale ${scale}x com Real-ESRGAN (face_enhance: ${faceEnhance})...`);
    const output = await replicate.run(
      "nightmareai/real-esrgan",
      {
        input: {
          image: dataUri,
          scale: scale,
          face_enhance: faceEnhance
        }
      }
    );

    return NextResponse.json({ resultUrl: output });

  } catch (error) {
    console.error('❌ Erro no upscale:', error);
    return NextResponse.json({ error: `Erro no upscale: ${error.message}` }, { status: 500 });
  }
}
