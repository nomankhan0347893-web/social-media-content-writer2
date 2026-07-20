import { Router, Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest, authMiddleware } from '../middleware/authMiddleware';
import { DEFAULT_PROMPTS } from '../services/llmService';

const router = Router();

// GET /api/templates - Get all active templates (defaults with user custom overrides)
router.get('/', authMiddleware as any, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;

  try {
    // 1. Get all system templates and user templates
    const templates = await prisma.promptTemplate.findMany({
      where: {
        OR: [
          { isSystem: true },
          { userId: userId }
        ]
      }
    });

    // 2. Format response: map by platform. User templates take precedence over system ones.
    const responseTemplates = {
      TWITTER: templates.find(t => t.userId === userId && t.platform === 'TWITTER')?.promptText || 
               templates.find(t => t.isSystem && t.platform === 'TWITTER')?.promptText || 
               DEFAULT_PROMPTS.TWITTER,
      LINKEDIN: templates.find(t => t.userId === userId && t.platform === 'LINKEDIN')?.promptText || 
                templates.find(t => t.isSystem && t.platform === 'LINKEDIN')?.promptText || 
                DEFAULT_PROMPTS.LINKEDIN,
      NEWSLETTER: templates.find(t => t.userId === userId && t.platform === 'NEWSLETTER')?.promptText || 
                  templates.find(t => t.isSystem && t.platform === 'NEWSLETTER')?.promptText || 
                  DEFAULT_PROMPTS.NEWSLETTER,
    };

    return res.json(responseTemplates);
  } catch (error: any) {
    return res.status(500).json({ error: `Failed to retrieve templates: ${error.message}` });
  }
});

// POST /api/templates - Upsert custom user template
router.post('/', authMiddleware as any, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const { platform, promptText } = req.body;

  if (!platform || !promptText) {
    return res.status(400).json({ error: 'Platform and promptText are required.' });
  }

  if (!['TWITTER', 'LINKEDIN', 'NEWSLETTER'].includes(platform)) {
    return res.status(400).json({ error: 'Invalid platform. Must be TWITTER, LINKEDIN, or NEWSLETTER.' });
  }

  try {
    // Check if user template already exists for this platform
    const existing = await prisma.promptTemplate.findFirst({
      where: {
        userId,
        platform,
      }
    });

    let template;
    if (existing) {
      template = await prisma.promptTemplate.update({
        where: { id: existing.id },
        data: { promptText }
      });
    } else {
      template = await prisma.promptTemplate.create({
        data: {
          name: `${platform.charAt(0) + platform.slice(1).toLowerCase()} User Custom`,
          platform,
          promptText,
          isSystem: false,
          userId,
        }
      });
    }

    return res.json(template);
  } catch (error: any) {
    return res.status(500).json({ error: `Failed to save template: ${error.message}` });
  }
});

export default router;
