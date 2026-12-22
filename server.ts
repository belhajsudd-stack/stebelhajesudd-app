import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

// Shared health endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Server-side AI Assistant endpoint using @google/genai Interactions API
app.post('/api/ai/assistant', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY non configurée. Veuillez ajouter la clé dans Settings > Secrets.',
      });
      return;
    }

    const { prompt, context, language } = req.body as {
      prompt?: string;
      context?: Record<string, unknown>;
      language?: 'darija' | 'fr';
    };

    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ error: 'Prompt manquant.' });
      return;
    }

    const langInstruction =
      language === 'fr'
        ? 'Réponds en français clair, direct et actionnable pour un gérant de magasin d’huile moteur à Marrakech.'
        : 'Jawb b Darija Maghribiya sahla w mkhalt m3a Français technique (bhal: stock, rupture, prix, bénéfice, client, commande). Koun moukhtasar w 3ti نصائح عملية.';

    const systemInstruction = `Tu es l'assistant métier de MOTORXIA, société d'huiles moteur à Marrakech, Maroc (devise: MAD / DH).
${langInstruction}
Analyse les données réelles fournies (stock magasin/dépôt, ventes, dettes clients, dépenses, commandes) pour:
1. Prédire les ruptures de stock
2. Rappeler de relancer les clients réguliers ou en retard de paiement
3. Suggérer le meilleur prix de vente pour protéger la marge
4. Donner un résumé exécutif rapide et clair.
Ne cite jamais d'API, de code ni de métadonnées système. Formate en texte clair et structuré.`;

    const inputText = `Demande utilisateur: ${prompt.slice(0, 1500)}

Données MOTORXIA actuelles (JSON):
${JSON.stringify(context ?? {}).slice(0, 12000)}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputText,
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
    });

    res.json({
      text: interaction.output_text || 'Aucune réponse générée.',
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Erreur lors de la requête AI.';
    console.error('AI assistant error:', error);
    res.status(500).json({ error: message });
  }
});

// Structured daily voice summary endpoint
app.post('/api/ai/daily-summary', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY non configurée. Veuillez ajouter la clé dans Settings > Secrets.',
      });
      return;
    }

    const { context, language } = req.body as {
      context?: Record<string, unknown>;
      language?: 'darija' | 'fr';
    };

    const langInstruction =
      language === 'fr'
        ? 'Rédige un résumé vocal du jour en 4 phrases courtes et naturelles en français (prêt à être lu à voix haute).'
        : 'Kteb molakhas dyal lyoum b 4 joumal qssar w tabi3iyyin b Darija Maghribiya (avec mots simples en français pour les chiffres et huiles) bach ytkra b ssawt.';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Génère le résumé vocal quotidien MOTORXIA à partir de ces chiffres:\n${JSON.stringify(context ?? {}).slice(0, 10000)}`,
      system_instruction: `Tu es le conseiller vocal MOTORXIA Marrakech. ${langInstruction} N'utilise pas de markdown, d'astérisques ni d'emojis.`,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
    });

    res.json({
      script: interaction.output_text || '',
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Erreur lors du résumé vocal.';
    console.error('AI summary error:', error);
    res.status(500).json({ error: message });
  }
});

const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`MOTORXIA server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MOTORXIA server:', err);
  process.exit(1);
});
