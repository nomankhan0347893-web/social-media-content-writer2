import axios from 'axios';
import * as cheerio from 'cheerio';
import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export async function parsePdf(buffer: Buffer): Promise<string> {
  try {
    const data = await pdf(buffer);
    return data.text || '';
  } catch (error: any) {
    throw new Error(`Failed to parse PDF document: ${error.message}`);
  }
}

export async function parseDocx(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  } catch (error: any) {
    throw new Error(`Failed to parse DOCX document: ${error.message}`);
  }
}

export async function parseUrl(url: string): Promise<string> {
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);
    
    // Remove scripts, styles, header, footer, nav elements to avoid noise
    $('script, style, header, footer, nav, iframe, noscript').remove();
    
    // Gather text from paragraphs
    const paragraphs: string[] = [];
    $('article p, main p, div.content p, p').each((_, el) => {
      const text = $(el).text().trim();
      if (text.length > 30) {
        paragraphs.push(text);
      }
    });

    if (paragraphs.length === 0) {
      // Fallback: extract all non-empty paragraphs
      $('p').each((_, el) => {
        const text = $(el).text().trim();
        if (text) paragraphs.push(text);
      });
    }

    const content = paragraphs.join('\n\n');
    if (!content.trim()) {
      throw new Error('No article body content could be extracted from this URL.');
    }

    return content;
  } catch (error: any) {
    throw new Error(`Failed to fetch or extract content from URL: ${error.message}`);
  }
}

export async function parseFile(mimeType: string, buffer: Buffer): Promise<string> {
  if (mimeType === 'application/pdf') {
    return parsePdf(buffer);
  }
  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
    mimeType === 'application/msword'
  ) {
    return parseDocx(buffer);
  }
  if (mimeType.startsWith('text/')) {
    return buffer.toString('utf-8');
  }
  throw new Error(`Unsupported file type: ${mimeType}`);
}
