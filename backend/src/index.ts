import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import documentRoutes from './routes/documentRoutes';
import templateRoutes from './routes/templateRoutes';
import calendarRoutes from './routes/calendarRoutes';
import billingRoutes from './routes/billingRoutes';
import prisma from './config/db';
import { DEFAULT_PROMPTS } from './services/llmService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: '*', // For development accessibility
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Use express.json with a high limit to support base64 file payloads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/billing', billingRoutes);

// Seed default system templates in database
async function seedSystemTemplates() {
  try {
    const systemTemplates = [
      {
        platform: 'TWITTER',
        name: 'Twitter Thread Default',
        promptText: DEFAULT_PROMPTS.TWITTER,
        isSystem: true
      },
      {
        platform: 'LINKEDIN',
        name: 'LinkedIn Post Default',
        promptText: DEFAULT_PROMPTS.LINKEDIN,
        isSystem: true
      },
      {
        platform: 'NEWSLETTER',
        name: 'Newsletter Default',
        promptText: DEFAULT_PROMPTS.NEWSLETTER,
        isSystem: true
      }
    ];

    for (const temp of systemTemplates) {
      const existing = await prisma.promptTemplate.findFirst({
        where: {
          platform: temp.platform,
          isSystem: true
        }
      });

      if (!existing) {
        await prisma.promptTemplate.create({
          data: temp
        });
        console.log(`Seeded system template for ${temp.platform}`);
      }
    }
  } catch (error) {
    console.error('Error seeding system templates:', error);
  }
}

// Start Server (local development; Vercel handles invocation via default export)
if (!process.env.VERCEL) {
  app.listen(PORT, async () => {
    console.log(`Server running on http://localhost:${PORT}`);
    await seedSystemTemplates();
  });
}

export default app;
