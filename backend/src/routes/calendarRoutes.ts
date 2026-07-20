import { Router, Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest, authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// GET /api/calendar - Retrieve scheduled posts
router.get('/', authMiddleware as any, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;

  try {
    const events = await prisma.calendarEvent.findMany({
      where: { userId },
      include: {
        generatedContent: {
          include: {
            document: true
          }
        }
      },
      orderBy: {
        scheduledFor: 'asc'
      }
    });

    return res.json(events);
  } catch (error: any) {
    return res.status(500).json({ error: `Failed to fetch calendar events: ${error.message}` });
  }
});

// POST /api/calendar - Schedule a generated post
router.post('/', authMiddleware as any, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id || '';
  const { generatedContentId, scheduledFor, status } = req.body;

  if (!generatedContentId || !scheduledFor) {
    return res.status(400).json({ error: 'generatedContentId and scheduledFor are required.' });
  }

  try {
    const generatedContent = await prisma.generatedContent.findFirst({
      where: { id: generatedContentId, userId }
    });

    if (!generatedContent) {
      return res.status(404).json({ error: 'Generated content not found for this user.' });
    }

    const event = await prisma.calendarEvent.create({
      data: {
        generatedContentId,
        userId,
        scheduledFor: new Date(scheduledFor),
        status: status || 'SCHEDULED'
      },
      include: {
        generatedContent: true
      }
    });

    return res.status(201).json(event);
  } catch (error: any) {
    return res.status(500).json({ error: `Failed to schedule post: ${error.message}` });
  }
});

// PATCH /api/calendar/:id - Update scheduling time or status
router.patch('/:id', authMiddleware as any, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const { id } = req.params;
  const { scheduledFor, status } = req.body;

  try {
    const event = await prisma.calendarEvent.findFirst({
      where: { id, userId }
    });

    if (!event) {
      return res.status(404).json({ error: 'Calendar event not found.' });
    }

    const updatedEvent = await prisma.calendarEvent.update({
      where: { id },
      data: {
        scheduledFor: scheduledFor ? new Date(scheduledFor) : event.scheduledFor,
        status: status || event.status
      }
    });

    return res.json(updatedEvent);
  } catch (error: any) {
    return res.status(500).json({ error: `Failed to update calendar event: ${error.message}` });
  }
});

// DELETE /api/calendar/:id - Remove a scheduled event
router.delete('/:id', authMiddleware as any, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const { id } = req.params;

  try {
    const event = await prisma.calendarEvent.findFirst({
      where: { id, userId }
    });

    if (!event) {
      return res.status(404).json({ error: 'Calendar event not found.' });
    }

    await prisma.calendarEvent.delete({
      where: { id }
    });

    return res.json({ success: true, message: 'Event successfully removed from calendar.' });
  } catch (error: any) {
    return res.status(500).json({ error: `Failed to delete calendar event: ${error.message}` });
  }
});

export default router;
