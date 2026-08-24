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

    const optionsStr = formData.get('options') || '{}';
    const options = JSON.parse(optionsStr);
    const {
      restore = true,
      removeScratches = false,
      fidelity = 0.7,
      colorize = false,
      upscale = false,
      upscaleScale = 2,
      faceEnhance = false
    } = options;

    const results = {};
    let currentImage = null;
    const dataUri = await fileToDataUri(image);

    // --- STEP 1: Restauração ---
    if (restore) {
      let restoreOutput;
      if (removeScratches) {
        console.log('🔧 [Pipeline 1/3] Microsoft Old Photos (riscos)...');
        restoreOutput = await replicate.run(
          "microsoft/bringing-old-photos-back-to-life:c75db81db6cbd809d93cc3b7e7a088a351a3349c9fa02b6d393e35e0d51ba799",
          { input: { image: dataUri, with_scratch: true, HR: true } }
        );
      } else {
        console.log(`🎨 [Pipeline 1/3] CodeFormer (fidelidade: ${fidelity})...`);
        restoreOutput = await replicate.run(
          "sczhou/codeformer:7de2ea26c616d5bf2245ad0d5e24f0ff9a6204578a5c876db53142edd9d2cd56",
          {
            input: {
              image: dataUri,
              codeformer_fidelity: fidelity,
              background_enhance: true,
              face_upsample: true,
              upscale: 2
            }
          }
        );
      }
      currentImage = restoreOutput;
      results.restore = restoreOutput;
    }

    // --- STEP 2: Colorização ---
    if (colorize) {
      const inputForColorize = currentImage || dataUri;
      console.log('🎨 [Pipeline 2/3] DeOldify...');
      const colorizeOutput = await replicate.run(
        "arielreplicate/deoldify_image",
        { input: { input_image: inputForColorize, render_factor: 35 } }
      );
      currentImage = colorizeOutput;
      results.colorize = colorizeOutput;
    }

    // --- STEP 3: Upscale ---
    if (upscale) {
      const inputForUpscale = currentImage || dataUri;
      console.log(`🔍 [Pipeline 3/3] Real-ESRGAN ${upscaleScale}x...`);
      const upscaleOutput = await replicate.run(
        "nightmareai/real-esrgan",
        {
          input: {
            image: inputForUpscale,
            scale: upscaleScale,
            face_enhance: faceEnhance
          }
        }
      );
      currentImage = upscaleOutput;
      results.upscale = upscaleOutput;
    }

    return NextResponse.json({
      resultUrl: currentImage || dataUri,
      steps: results
    });

  } catch (error) {
    console.error('❌ Erro no pipeline:', error);
    return NextResponse.json({ error: `Erro no pipeline: ${error.message}` }, { status: 500 });
  }
}
