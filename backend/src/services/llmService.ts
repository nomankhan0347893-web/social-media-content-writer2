import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createMistral } from '@ai-sdk/mistral';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

export const DEFAULT_SUMMARY_PROMPT = `
You are an expert content analyst.

Read the ARTICLE below and extract its main points as a short, neutral summary.
This summary will be used to generate social media posts, so it must:
- Capture the core message, key facts, and any numbers/names mentioned.
- Be written in plain, neutral language (no marketing tone yet -- that comes later).
- Be 80-120 words.
- Not add any opinion or information that isn't in the article.

ARTICLE:
{article}

Output ONLY the summary, nothing else.
`;

export const DEFAULT_PROMPTS = {
  TWITTER: `You are an expert social media copywriter who specializes in writing viral, high-engagement Twitter/X threads.

Your task: turn the ARTICLE SUMMARY below into a Twitter/X thread.

Rules for the output:
- Write between 4 and 7 tweets.
- Number each tweet like "1/", "2/", "3/" etc.
- Each tweet must be under 260 characters.
- Tweet 1 must be a strong hook that makes people want to keep reading. No boring intros like "In this article...".
- Use short punchy sentences. Line breaks are fine inside a tweet.
- The last tweet should invite engagement (a question, or "Follow for more on X").
- Do NOT change the core facts or meaning of the article summary.
- Do NOT invent facts that are not in the summary.
- Tone: {tone}

ARTICLE SUMMARY:
{summary}

Output ONLY the numbered tweets, nothing else (no preamble, no explanation).`,

  LINKEDIN: `You are an expert B2B social media strategist who writes professional, high-engagement LinkedIn posts.

Your task: turn the ARTICLE SUMMARY below into a single LinkedIn post.

Rules for the output:
- Length: 120 to 200 words.
- Start with a strong 1-2 line hook (not "I'm excited to share...").
- Use short paragraphs (1-3 lines each) with line breaks between them, this is how LinkedIn posts are formatted for readability.
- Professional but human tone, not corporate jargon.
- Include 3-5 relevant hashtags at the very end.
- End with a question or call-to-action to invite comments.
- Do NOT change the core facts or meaning of the article summary.
- Do NOT invent facts that are not in the summary.
- Tone: {tone}

ARTICLE SUMMARY:
{summary}

Output ONLY the LinkedIn post text, nothing else (no preamble, no explanation).`,

  NEWSLETTER: `You are an expert email newsletter writer who writes warm, friendly, conversational newsletters that readers love opening.

Your task: turn the ARTICLE SUMMARY below into a short email newsletter section.

Rules for the output:
- Format exactly as:
  Subject: <one catchy subject line, under 60 characters>

  <email body>
- Email body should be 100-180 words.
- Friendly, conversational tone, like writing to a friend, not corporate.
- Open with a relatable line or question, not "Hello subscriber".
- Include one short paragraph summarizing the main point.
- End with a friendly sign-off line and a call-to-action (e.g. "Read the full article here ->").
- Do NOT change the core facts or meaning of the article summary.
- Do NOT invent facts that are not in the summary.
- Tone: {tone}

ARTICLE SUMMARY:
{summary}

Output ONLY the "Subject:" line followed by the email body, nothing else (no preamble, no explanation).`
};

export interface GenerateParams {
  provider: string;
  apiKey?: string;
  modelName: string;
  temperature: number;
  tone: string;
  articleText: string;
  customTemplates?: {
    twitter?: string;
    linkedin?: string;
    newsletter?: string;
  };
}

export interface PipelineResult {
  summary: string;
  twitter: string;
  linkedin: string;
  newsletter: string;
}

function getModelInstance(provider: string, apiKey: string | undefined, modelName: string, temperature: number) {
  const finalKey = apiKey || "";
  
  if (provider === "Ollama (local)") {
    const ollama = createOpenAI({
      baseURL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1',
      apiKey: 'ollama',
    });
    return ollama(modelName);
  } else if (provider === "Gemini (google)" || provider === "Gemini (Google)") {
    const geminiGoogle = createGoogleGenerativeAI({
      apiKey: finalKey || process.env.GOOGLE_API_KEY || "",
    });
    return geminiGoogle(modelName);
  } else if (provider === "Mistral") {
    const mistralClient = createMistral({
      apiKey: finalKey || process.env.MISTRAL_API_KEY || "",
    });
    return mistralClient(modelName);
  }
  
  throw new Error(`Unsupported provider: ${provider}`);
}

export async function runGenerationPipeline(params: GenerateParams): Promise<PipelineResult> {
  const { provider, apiKey, modelName, temperature, tone, articleText, customTemplates } = params;

  // 1. Stage 1: Summarize (fixed low temperature of 0.3)
  const summaryModel = getModelInstance(provider, apiKey, modelName, 0.3);
  const summaryPrompt = DEFAULT_SUMMARY_PROMPT.replace('{article}', articleText);
  
  const summaryResponse = await generateText({
    model: summaryModel,
    prompt: summaryPrompt,
    temperature: 0.3,
  });
  
  const summary = summaryResponse.text.trim();

  // 2. Stage 2: Creative Generative steps
  const creativeModel = getModelInstance(provider, apiKey, modelName, temperature);
  
  const twitterPromptTemplate = customTemplates?.twitter || DEFAULT_PROMPTS.TWITTER;
  const linkedinPromptTemplate = customTemplates?.linkedin || DEFAULT_PROMPTS.LINKEDIN;
  const newsletterPromptTemplate = customTemplates?.newsletter || DEFAULT_PROMPTS.NEWSLETTER;

  const twitterPrompt = twitterPromptTemplate.replace('{summary}', summary).replace('{tone}', tone);
  const linkedinPrompt = linkedinPromptTemplate.replace('{summary}', summary).replace('{tone}', tone);
  const newsletterPrompt = newsletterPromptTemplate.replace('{summary}', summary).replace('{tone}', tone);

  // Run creative generation tasks in parallel
  const [twitterRes, linkedinRes, newsletterRes] = await Promise.all([
    generateText({
      model: creativeModel,
      prompt: twitterPrompt,
      temperature,
    }),
    generateText({
      model: creativeModel,
      prompt: linkedinPrompt,
      temperature,
    }),
    generateText({
      model: creativeModel,
      prompt: newsletterPrompt,
      temperature,
    }),
  ]);

  return {
    summary,
    twitter: twitterRes.text.trim(),
    linkedin: linkedinRes.text.trim(),
    newsletter: newsletterRes.text.trim(),
  };
}
