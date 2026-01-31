import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pg from 'pg';
import crypto from 'crypto';
import * as geminiService from './gemini.service.js';
import * as cloudinaryService from './cloudinary.service.js';
import * as db from './db.js';
import * as godotService from './godot.service.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;


app.use(cors());
app.use(express.json());
app.use('/build', express.static('build', {
  setHeaders: (res) => {
    res.set('Cross-Origin-Opener-Policy', 'same-origin');
    res.set('Cross-Origin-Embedder-Policy', 'require-corp');
  }
}));

app.get('/', (req, res) => {
  res.send('StoryForge AI Stepwise Backend is running');
});

/**
 * Step 1: Generate Lore Stream (SSE)
 */
app.get('/generate/lore-stream', async (req, res) => {
  const { prompt } = req.query;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    // Check cache first (for immediate return if possible)
    const promptHash = crypto.createHash('md5').update(prompt).digest('hex');
    const cached = await db.getCachedPrompt(promptHash);

    if (cached) {
      res.write(`data: ${JSON.stringify({ type: 'final', data: { ...cached, universeId: await db.saveUniverse(cached.title, cached.description) } })}\n\n`);
      res.end();
      return;
    }

    await geminiService.generateLoreStream(prompt, (chunk) => {
      res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunk })}\n\n`);
    }).then(async (finalLore) => {
      const universeId = await db.saveUniverse(finalLore.title, finalLore.description);
      res.write(`data: ${JSON.stringify({ type: 'final', data: { ...finalLore, universeId } })}\n\n`);
      res.end();
    });
  } catch (error) {
    console.error("Lore stream error:", error);
    res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
    res.end();
  }
});

/**
 * Step 1: Generate Lore & Save (Legacy fallback)
 */
app.post('/generate/lore', async (req, res) => {
  const { prompt } = req.body;
  try {
    const lore = await geminiService.generateLore(prompt);
    const universeId = await db.saveUniverse(lore.title, lore.description);
    res.json({ ...lore, universeId });
  } catch (error) {
    console.error("LORE GENERATION ERROR:", error);
    res.status(500).json({ error: 'Failed to generate lore', details: error.message });
  }
});

/**
 * Step 2: Generate Characters & Save
 */
app.post('/generate/characters', async (req, res) => {
  const { universeId, lore } = req.body;
  try {
    const characters = await geminiService.generateCharacters(lore);
    for (const char of characters) {
      await db.saveCharacter(universeId, char);
    }
    res.json(characters);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate characters' });
  }
});

/**
 * Step 3: Generate Images & Upload to Cloudinary & Save
 */
app.post('/generate/images', async (req, res) => {
  const { universeId, lore } = req.body;
  try {
    const imagePrompts = await geminiService.generateImagePrompts(lore);

    const assets = await Promise.all(imagePrompts.map(async (item) => {
      const cloudinaryUrl = await cloudinaryService.uploadImage(item.temp_url);
      await db.saveAsset(universeId, 'image', cloudinaryUrl, item.prompt_used);
      return {
        url: cloudinaryUrl,
        prompt_used: item.prompt_used,
        caption: item.caption
      };
    }));

    res.json(assets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate images' });
  }
});

/**
 * Step 4: Generate Dialogue & Save
 */
app.post('/generate/dialogue', async (req, res) => {
  const { universeId, characterName, lore } = req.body;
  try {
    // 1. Generate text dialogue
    const dialogue = await geminiService.generateDialogues(characterName, lore);

    if (dialogue) {
      // 2. Generate audio for the main response
      console.log(`Generating audio for ${characterName}...`);
      try {
        const audioBuffer = await geminiService.generateAudio(dialogue.text);

        // 3. Upload to Cloudinary
        const audioUrl = await cloudinaryService.uploadAudio(audioBuffer);
        dialogue.audio_url = audioUrl;
        console.log(`Audio uploaded: ${audioUrl}`);
      } catch (audioErr) {
        console.error("Audio generation/upload failed:", audioErr);
        // We continue anyway with just the text
      }

      // 4. Save to DB
      await db.saveDialogue(universeId, dialogue);
    }

    res.json(dialogue);
  } catch (error) {
    console.error("DIALOGUE GENERATION ERROR:", error);
    res.status(500).json({ error: 'Failed to generate dialogue', details: error.message });
  }
});


/**
 * Step 5: Save Custom Quest
 */
app.post('/generate/quest', async (req, res) => {
  const { universeId, quest } = req.body;
  try {
    const savedQuest = await db.saveQuest(universeId, quest);
    res.json({ id: savedQuest, ...quest });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save quest' });
  }
});

/**
 * Godot Project Export
 */
app.post('/generate/godot-export', (req, res) => {
  const { storyData } = req.body;
  try {
    const archive = godotService.generateGodotProjectZip(storyData);

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename=storyforge-godot-${Date.now()}.zip`);

    archive.pipe(res);
  } catch (error) {
    console.error("GODOT EXPORT ERROR:", error);
    res.status(500).json({ error: 'Failed to generate Godot project' });
  }
});

/**
 * Automated Godot Build & Launch
 */
app.post('/generate/godot-build', async (req, res) => {
  const { storyData } = req.body;
  try {
    const result = await godotService.automateBuild(storyData);
    res.json(result);
  } catch (error) {
    console.error("GODOT BUILD ERROR:", error);
    res.status(500).json({ error: 'La forge Godot a échoué. Vérifiez que Godot est installé et configuré.' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
