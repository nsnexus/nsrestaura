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
    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json({ error: 'API Token da Replicate não configurado.' }, { status: 500 });
    }

    const dataUri = await fileToDataUri(image);
    const fidelity = parseFloat(formData.get('fidelity')) || 0.7;
    const removeScratches = formData.get('removeScratches') === 'true';

    let currentImage = dataUri;

    if (removeScratches) {
      console.log('🔧 [1/2] Limpando foto inteira com Microsoft Old Photos...');
      currentImage = await replicate.run(
        "microsoft/bringing-old-photos-back-to-life:c75db81db6cbd809d93cc3b7e7a088a351a3349c9fa02b6d393e35e0d51ba799",
        {
          input: {
            image: currentImage,
            with_scratch: true,
            HR: true
          }
        }
      );
    }

    console.log(`🎨 [2/2] Realçando rostos em HD com CodeFormer (fidelidade: ${fidelity})...`);
    const finalOutput = await replicate.run(
      "sczhou/codeformer:7de2ea26c616d5bf2245ad0d5e24f0ff9a6204578a5c876db53142edd9d2cd56",
      {
        input: {
          image: currentImage,
          codeformer_fidelity: fidelity,
          background_enhance: true,
          face_upsample: true,
          upscale: 2
        }
      }
    );

    return NextResponse.json({ resultUrl: finalOutput });

  } catch (error) {
    console.error('❌ Erro ao restaurar:', error);
    return NextResponse.json({ error: `Erro ao restaurar: ${error.message}` }, { status: 500 });
  }
}
