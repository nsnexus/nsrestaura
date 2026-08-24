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
    const renderFactor = parseInt(formData.get('renderFactor')) || 35;

    console.log(`🎨 Colorizando com DeOldify (render_factor: ${renderFactor})...`);
    const output = await replicate.run(
      "arielreplicate/deoldify_image",
      {
        input: {
          input_image: dataUri,
          render_factor: renderFactor
        }
      }
    );

    return NextResponse.json({ resultUrl: output });

  } catch (error) {
    console.error('❌ Erro ao colorizar:', error);
    return NextResponse.json({ error: `Erro ao colorizar: ${error.message}` }, { status: 500 });
  }
}
