import { Router, Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest, authMiddleware } from '../middleware/authMiddleware';
import { parseFile, parseUrl } from '../services/parserService';
import { runGenerationPipeline, DEFAULT_PROMPTS } from '../services/llmService';

const router = Router();

// GET /api/documents - Get user documents with their generations
router.get('/', authMiddleware as any, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;

  try {
    const documents = await prisma.document.findMany({
      where: { userId },
      include: {
        generations: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.json(documents);
  } catch (error: any) {
    return res.status(500).json({ error: `Failed to fetch documents: ${error.message}` });
  }
});

// POST /api/documents/generate - Core extraction, summarization & generation endpoint
router.post('/generate', authMiddleware as any, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id || '';
  const {
    articleText,
    url,
    file, // Expects { fileName, fileData (base64 string), mimeType }
    provider,
    apiKey,
    modelName,
    temperature,
    tone
  } = req.body;

  if (!provider || !modelName) {
    return res.status(400).json({ error: 'Provider and Model Name are required.' });
  }

  try {
    let extractedText = '';
    let title = 'Pasted Text Content';
    let sourceUrl = null;
    let fileUrl = null;

    // 1. Determine source and extract text
    if (file && file.fileData && file.mimeType) {
      const buffer = Buffer.from(file.fileData, 'base64');
      extractedText = await parseFile(file.mimeType, buffer);
      title = file.fileName || 'Uploaded File';
      fileUrl = file.fileName; // Visual placeholder/ref
    } else if (url) {
      extractedText = await parseUrl(url);
      title = `Article from ${new URL(url).hostname}`;
      sourceUrl = url;
    } else if (articleText) {
      extractedText = articleText;
      title = articleText.split('\n')[0].slice(0, 50) || 'Pasted Article';
    } else {
      return res.status(400).json({ error: 'Please provide articleText, a url, or an uploaded file.' });
    }

    if (!extractedText.trim()) {
      return res.status(400).json({ error: 'Extracted content was empty.' });
    }

    // 2. Load User's custom templates (if any) or fallback to defaults
    const customTemplatesFromDb = await prisma.promptTemplate.findMany({
      where: { userId }
    });

    const customTemplates = {
      twitter: customTemplatesFromDb.find(t => t.platform === 'TWITTER')?.promptText || DEFAULT_PROMPTS.TWITTER,
      linkedin: customTemplatesFromDb.find(t => t.platform === 'LINKEDIN')?.promptText || DEFAULT_PROMPTS.LINKEDIN,
      newsletter: customTemplatesFromDb.find(t => t.platform === 'NEWSLETTER')?.promptText || DEFAULT_PROMPTS.NEWSLETTER,
    };

    // 3. Save initial document to DB
    const document = await prisma.document.create({
      data: {
        userId,
        title,
        originalText: extractedText,
        sourceUrl,
        fileUrl,
      }
    });

    // 4. Run Summarization & Generation pipeline
    const pipelineResult = await runGenerationPipeline({
      provider,
      apiKey,
      modelName,
      temperature: Number(temperature) ?? 0.6,
      tone,
      articleText: extractedText,
      customTemplates,
    });

    // 5. Update summary in DB
    const updatedDocument = await prisma.document.update({
      where: { id: document.id },
      data: {
        summary: pipelineResult.summary
      }
    });

    // 6. Save generations (Twitter, LinkedIn, Newsletter) to DB
    const generationsData = [
      {
        documentId: document.id,
        userId,
        platform: 'TWITTER',
        content: pipelineResult.twitter,
        tone,
        temperature: Number(temperature) ?? 0.6,
      },
      {
        documentId: document.id,
        userId,
        platform: 'LINKEDIN',
        content: pipelineResult.linkedin,
        tone,
        temperature: Number(temperature) ?? 0.6,
      },
      {
        documentId: document.id,
        userId,
        platform: 'NEWSLETTER',
        content: pipelineResult.newsletter,
        tone,
        temperature: Number(temperature) ?? 0.6,
      }
    ];

    await prisma.generatedContent.createMany({
      data: generationsData
    });

    // Retrieve saved generations to return correct IDs
    const savedGenerations = await prisma.generatedContent.findMany({
      where: { documentId: document.id }
    });

    return res.status(201).json({
      document: updatedDocument,
      generations: savedGenerations,
      results: {
        summary: pipelineResult.summary,
        twitter: pipelineResult.twitter,
        linkedin: pipelineResult.linkedin,
        newsletter: pipelineResult.newsletter,
      }
    });

  } catch (error: any) {
    console.error('Generation Pipeline error:', error);
    return res.status(500).json({ error: `Generation pipeline failed: ${error.message}` });
  }
});

export default router;
