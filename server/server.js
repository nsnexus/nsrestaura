const express = require('express');
const cors = require('cors');
const multer = require('multer');
const Replicate = require('replicate');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Configura o multer para salvar o upload na memória temporária (Buffer)
const upload = multer({ storage: multer.memoryStorage() });

// Inicializa a API da Replicate com a chave definida no .env
const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
  useFileOutput: false,
});

// ============================================================
// Helper: Converte arquivo em Data URI para a API da Replicate
// ============================================================
function fileToDataUri(file) {
  const mimeType = file.mimetype;
  const base64 = file.buffer.toString('base64');
  return `data:${mimeType};base64,${base64}`;
}

// ============================================================
// 1. RESTAURAR — Magic Pipeline (Microsoft + CodeFormer)
// ============================================================
app.post('/api/restaurar', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem foi enviada.' });
    }
    if (!process.env.REPLICATE_API_TOKEN) {
      return res.status(500).json({ error: 'API Token da Replicate não configurado no backend.' });
    }

    const dataUri = fileToDataUri(req.file);
    const fidelity = parseFloat(req.body.fidelity) || 0.7;

    console.log('🔧 [1/2] Limpando foto inteira com Microsoft Old Photos...');
    const cleanedOutput = await replicate.run(
      "microsoft/bringing-old-photos-back-to-life:c75db81db6cbd809d93cc3b7e7a088a351a3349c9fa02b6d393e35e0d51ba799",
      {
        input: {
          image: dataUri,
          with_scratch: true,
          HR: true
        }
      }
    );

    console.log(`🎨 [2/2] Realçando rostos em HD com CodeFormer (fidelidade: ${fidelity})...`);
    const finalOutput = await replicate.run(
      "sczhou/codeformer:7de2ea26c616d5bf2245ad0d5e24f0ff9a6204578a5c876db53142edd9d2cd56",
      {
        input: {
          image: cleanedOutput,
          codeformer_fidelity: fidelity,
          background_enhance: true,
          face_upsample: true,
          upscale: 2
        }
      }
    );

    console.log('✅ Restauração mágica concluída!');
    res.json({ resultUrl: finalOutput });

  } catch (error) {
    console.error('❌ Erro ao restaurar:', error.message);
    res.status(500).json({ error: `Erro ao restaurar: ${error.message}` });
  }
});

// ============================================================
// 2. COLORIZAR — DeOldify
// ============================================================
app.post('/api/colorizar', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem foi enviada.' });
    }
    if (!process.env.REPLICATE_API_TOKEN) {
      return res.status(500).json({ error: 'API Token da Replicate não configurado no backend.' });
    }

    const dataUri = fileToDataUri(req.file);
    const renderFactor = parseInt(req.body.renderFactor) || 35;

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

    console.log('✅ Colorização concluída!');
    res.json({ resultUrl: output });

  } catch (error) {
    console.error('❌ Erro ao colorizar:', error.message);
    res.status(500).json({ error: `Erro ao colorizar: ${error.message}` });
  }
});

// ============================================================
// 3. UPSCALE — Real-ESRGAN
// ============================================================
app.post('/api/upscale', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem foi enviada.' });
    }
    if (!process.env.REPLICATE_API_TOKEN) {
      return res.status(500).json({ error: 'API Token da Replicate não configurado no backend.' });
    }

    const dataUri = fileToDataUri(req.file);
    const scale = parseInt(req.body.scale) || 2;
    const faceEnhance = req.body.faceEnhance === 'true';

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

    console.log('✅ Upscale concluído!');
    res.json({ resultUrl: output });

  } catch (error) {
    console.error('❌ Erro no upscale:', error.message);
    res.status(500).json({ error: `Erro no upscale: ${error.message}` });
  }
});

// ============================================================
// 4. PIPELINE — Encadeia: Restauração → Colorização → Upscale
// ============================================================
app.post('/api/pipeline', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem foi enviada.' });
    }
    if (!process.env.REPLICATE_API_TOKEN) {
      return res.status(500).json({ error: 'API Token da Replicate não configurado no backend.' });
    }

    // Parse das opções do pipeline
    const options = JSON.parse(req.body.options || '{}');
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
    let currentImageUrl = null;
    const dataUri = fileToDataUri(req.file);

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
      currentImageUrl = restoreOutput;
      results.restore = restoreOutput;
      console.log('✅ [Pipeline 1/3] Restauração concluída.');
    }

    // --- STEP 2: Colorização ---
    if (colorize) {
      const inputForColorize = currentImageUrl || dataUri;
      console.log('🎨 [Pipeline 2/3] DeOldify...');
      const colorizeOutput = await replicate.run(
        "arielreplicate/deoldify_image",
        { input: { input_image: inputForColorize, render_factor: 35 } }
      );
      currentImageUrl = colorizeOutput;
      results.colorize = colorizeOutput;
      console.log('✅ [Pipeline 2/3] Colorização concluída.');
    }

    // --- STEP 3: Upscale ---
    if (upscale) {
      const inputForUpscale = currentImageUrl || dataUri;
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
      currentImageUrl = upscaleOutput;
      results.upscale = upscaleOutput;
      console.log('✅ [Pipeline 3/3] Upscale concluído.');
    }

    console.log('🎉 Pipeline completo!');
    res.json({
      resultUrl: currentImageUrl || dataUri,
      steps: results
    });

  } catch (error) {
    console.error('❌ Erro no pipeline:', error.message);
    res.status(500).json({ error: `Erro no pipeline: ${error.message}` });
  }
});

// ============================================================
// 5. DOWNLOAD PROXY — Faz proxy da URL do Replicate para download
// ============================================================
app.post('/api/download-proxy', express.json(), async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: 'URL não fornecida.' });
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erro ao buscar imagem: ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || 'image/png';
    const buffer = Buffer.from(await response.arrayBuffer());

    res.set({
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="nsrevive_restaurada_${Date.now()}.png"`,
      'Content-Length': buffer.length
    });

    res.send(buffer);

  } catch (error) {
    console.error('❌ Erro no download proxy:', error.message);
    res.status(500).json({ error: `Erro ao fazer download: ${error.message}` });
  }
});

// ============================================================
// 6. CRIAR BOOK — InstantID (mantido sem alterações)
// ============================================================
app.post('/api/criar-book', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhuma imagem de rosto foi enviada.' });
    }

    if (!process.env.REPLICATE_API_TOKEN) {
        return res.status(500).json({ error: 'API Token da Replicate não configurado no backend.' });
    }

    const { themePrompt } = req.body;
    if (!themePrompt) {
        return res.status(400).json({ error: 'Nenhum tema foi selecionado.' });
    }

    const dataUri = fileToDataUri(req.file);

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
    // InstantID normally returns an array of URLs.
    const resultUrl = Array.isArray(output) ? output[0] : output;
    res.json({ resultUrl });
    
  } catch (error) {
    console.error('❌ Erro ao processar book:', error.message);
    res.status(500).json({ error: `Erro ao gerar book: ${error.message}` });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor backend rodando em http://localhost:${PORT}`);
  console.log('📋 Endpoints disponíveis:');
  console.log('   POST /api/restaurar    — CodeFormer / Microsoft Old Photos');
  console.log('   POST /api/colorizar    — DeOldify');
  console.log('   POST /api/upscale      — Real-ESRGAN');
  console.log('   POST /api/pipeline     — Pipeline completo');
  console.log('   POST /api/download-proxy — Proxy para download');
  console.log('   POST /api/criar-book   — InstantID');
});
