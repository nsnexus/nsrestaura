export const runtime = 'edge';
import { NextResponse } from 'next/server';
import { replicate, fileToDataUri } from '@/lib/replicate-helper';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const image = formData.get('image');
    
    if (!image) {
      return NextResponse.json({ error: 'Nenhuma imagem de rosto foi enviada.' }, { status: 400 });
    }

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json({ error: 'API Token da Replicate não configurado.' }, { status: 500 });
    }

    const themePrompt = formData.get('themePrompt');
    if (!themePrompt) {
      return NextResponse.json({ error: 'Nenhum tema foi selecionado.' }, { status: 400 });
    }

    const dataUri = await fileToDataUri(image);

    console.log(`📸 Enviando rosto para a IA (InstantID) com o tema: ${themePrompt}`);

    const output = await replicate.run(
      "zsxkib/instant-id:965db2664428311c75f49036a8ff261e1972ac714efd7d7a1c15c808db021b0e",
      {
        input: {
          image: dataUri,
          prompt: themePrompt,
          negative_prompt: "ugly, deformed, noisy, blurry, low contrast, text, watermark",
          width: 800,
          height: 800,
          guidance_scale: 5,
          num_inference_steps: 30,
          ip_adapter_scale: 0.8
        }
      }
    );

    console.log('✅ Book gerado!');
    const resultUrl = Array.isArray(output) ? output[0] : output;
    
    return NextResponse.json({ resultUrl });
    
  } catch (error) {
    console.error('❌ Erro ao processar book:', error);
    return NextResponse.json({ error: `Erro ao gerar book: ${error.message}` }, { status: 500 });
  }
}
